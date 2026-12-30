import { LEAD_INBOX } from '@/lib/site';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const rateLimitHits = new Map<string, number[]>();

export type LeadFormType = 'contact' | 'newsletter';

export type LeadRequestBody = {
  formType?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  interest?: unknown;
  message?: unknown;
  botField?: unknown;
};

export type ValidLead =
  | {
      formType: 'contact';
      name: string;
      email: string;
      phone: string;
      interest: string;
      message: string;
    }
  | {
      formType: 'newsletter';
      email: string;
    };

function asTrimmedString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isHoneypotFilled(body: LeadRequestBody): boolean {
  return asTrimmedString(body.botField, 200).length > 0;
}

export function validateLead(body: LeadRequestBody):
  | { ok: true; lead: ValidLead }
  | { ok: false; error: string } {
  const formType = body.formType;
  const email = asTrimmedString(body.email, 254).toLowerCase();

  if (formType !== 'contact' && formType !== 'newsletter') {
    return { ok: false, error: 'Unknown form type' };
  }

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'A valid email address is required' };
  }

  if (formType === 'newsletter') {
    return { ok: true, lead: { formType, email } };
  }

  const name = asTrimmedString(body.name, 120);
  if (!name) {
    return { ok: false, error: 'Name is required' };
  }

  return {
    ok: true,
    lead: {
      formType,
      name,
      email,
      phone: asTrimmedString(body.phone, 40),
      interest: asTrimmedString(body.interest, 80),
      message: asTrimmedString(body.message, 4000),
    },
  };
}

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateLimitHits.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitHits.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateLimitHits.set(ip, recent);
  return false;
}

export function getLeadConfig():
  | { ok: true; apiKey: string; toEmail: string; fromEmail: string }
  | { ok: false; error: string } {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? '';
  const toEmail = process.env.LEAD_TO_EMAIL?.trim() || LEAD_INBOX;
  const fromEmail = process.env.LEAD_FROM_EMAIL?.trim() ?? '';

  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY is not configured' };
  }

  if (!fromEmail) {
    return { ok: false, error: 'LEAD_FROM_EMAIL is not configured' };
  }

  if (!EMAIL_PATTERN.test(toEmail)) {
    return { ok: false, error: 'LEAD_TO_EMAIL is invalid' };
  }

  return { ok: true, apiKey, toEmail, fromEmail };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildEmail(lead: ValidLead): { subject: string; text: string; html: string } {
  if (lead.formType === 'newsletter') {
    const text = `New newsletter signup from the Team Robert Morris website.\n\nEmail: ${lead.email}`;
    return {
      subject: 'New newsletter signup from Team Robert Morris',
      text,
      html: `<p>New newsletter signup from the Team Robert Morris website.</p><p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>`,
    };
  }

  const lines = [
    'New website lead from Team Robert Morris.',
    '',
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone || '(not provided)'}`,
    `Interest: ${lead.interest || '(not provided)'}`,
    '',
    'Message:',
    lead.message || '(not provided)',
  ];

  return {
    subject: `New website lead from ${lead.name}`,
    text: lines.join('\n'),
    html: `
      <p>New website lead from Team Robert Morris.</p>
      <p><strong>Name:</strong> ${escapeHtml(lead.name)}<br/>
      <strong>Email:</strong> ${escapeHtml(lead.email)}<br/>
      <strong>Phone:</strong> ${escapeHtml(lead.phone || '(not provided)')}<br/>
      <strong>Interest:</strong> ${escapeHtml(lead.interest || '(not provided)')}</p>
      <p><strong>Message:</strong><br/>${escapeHtml(lead.message || '(not provided)').replace(/\n/g, '<br/>')}</p>
    `,
  };
}

export async function sendLeadEmail(lead: ValidLead): Promise<void> {
  const config = getLeadConfig();
  if (!config.ok) {
    console.error(`[leads] ${config.error}`);
    throw new Error(config.error);
  }

  const email = buildEmail(lead);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.fromEmail,
      to: [config.toEmail],
      reply_to: lead.email,
      subject: email.subject,
      text: email.text,
      html: email.html,
    }),
  });

  if (!response.ok) {
    const details = await response.text().catch(() => '');
    console.error('[leads] Resend send failed', response.status, details);
    throw new Error('Email send failed');
  }
}
