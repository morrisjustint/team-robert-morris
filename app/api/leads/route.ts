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

function firstHeaderIp(value: string | null): string | null {
  if (!value) return null;
  const ip = value.split(',')[0]?.trim();
  return ip || null;
}

function getClientIp(request: Request): string {
  // Trust only the current host's own client-IP header. A Netlify
  // caller can supply x-vercel-forwarded-for, and a Vercel caller
  // can supply Netlify's header.
  if (process.env.VERCEL) {
    return (
      firstHeaderIp(request.headers.get('x-vercel-forwarded-for')) ||
      firstHeaderIp(request.headers.get('x-real-ip')) ||
      'unknown'
    );
  }

  if (process.env.NETLIFY) {
    return (
      firstHeaderIp(request.headers.get('x-nf-client-connection-ip')) ||
      'unknown'
    );
  }

  return firstHeaderIp(request.headers.get('x-real-ip')) || 'unknown';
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
  if (ip !== 'unknown' && isRateLimited(`ip:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests' },
      { status: 429 }
    );
  }

  const validated = validateLead(body);
  if (!validated.ok) {
    return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
  }

  if (isRateLimited(`email:${validated.lead.email}`)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests' },
      { status: 429 }
    );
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
