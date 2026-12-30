export const NETLIFY_FORMS_PATH = '/__forms.html';

export async function submitNetlifyForm(
  form: HTMLFormElement,
  formName: string
): Promise<void> {
  const formData = new FormData(form);
  formData.set('form-name', formName);

  const body = new URLSearchParams();
  formData.forEach((value, key) => {
    if (typeof value === 'string') {
      body.append(key, value);
    }
  });

  const response = await fetch(NETLIFY_FORMS_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error(`Form submission failed (${response.status})`);
  }
}
