export type LeadPayload = {
  formType: 'contact' | 'newsletter';
  name?: string;
  email: string;
  phone?: string;
  interest?: string;
  message?: string;
  botField?: string;
};

export async function submitLead(payload: LeadPayload): Promise<void> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Lead submission failed (${response.status})`);
  }

  const data = (await response.json().catch(() => null)) as
    | { ok?: boolean }
    | null;

  if (!data?.ok) {
    throw new Error('Lead submission failed');
  }
}
