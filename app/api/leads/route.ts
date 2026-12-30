import { NextResponse } from 'next/server';
import {
  getLeadConfig,
  isHoneypotFilled,
  isRateLimited,
  sendLeadEmail,
  validateLead,
  type LeadRequestBody,
} from '@/lib/leadEmail';

export const runtime = 'nodejs';

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(request: Request) {
  let body: LeadRequestBody;

  try {
    body = (await request.json()) as LeadRequestBody;
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 });
  }

  if (isHoneypotFilled(body)) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests' },
      { status: 429 }
    );
  }

  const validated = validateLead(body);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  const config = getLeadConfig();
  if (!config.ok) {
    console.error(`[leads] ${config.error}`);
    return NextResponse.json(
      { ok: false, error: 'Lead delivery is not configured' },
      { status: 503 }
    );
  }

  try {
    await sendLeadEmail(validated.lead);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[leads] Failed to send lead email', error);
    return NextResponse.json(
      { ok: false, error: 'Unable to send message' },
      { status: 502 }
    );
  }
}
