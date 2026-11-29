'use server';

import { ContactInput } from '@dev-os/shared';

export type ContactValues = { name: string; email: string; reason: string; message: string };

export type ContactState =
  | { status: 'idle' }
  | {
      status: 'invalid';
      values: ContactValues;
      errors: Partial<Record<keyof ContactValues, string>>;
    }
  | { status: 'unavailable'; values: ContactValues }
  | { status: 'sent' };

const read = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === 'string' ? v : '';
};

/**
 * Validates server-side with the shared schema. Delivery (API + email) arrives in
 * Phase 4; until then valid submissions return "unavailable" and the UI offers email.
 */
export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values: ContactValues = {
    name: read(formData, 'name'),
    email: read(formData, 'email'),
    reason: read(formData, 'reason'),
    message: read(formData, 'message'),
  };

  // Honeypot filled → silently pretend success.
  if (read(formData, 'website')) return { status: 'sent' };

  const parsed = ContactInput.safeParse({ ...values, website: '' });
  if (!parsed.success) {
    const errors: Partial<Record<keyof ContactValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContactValues;
      errors[key] ??= messageFor(key);
    }
    return { status: 'invalid', values, errors };
  }

  return { status: 'unavailable', values };
}

function messageFor(field: keyof ContactValues): string {
  switch (field) {
    case 'name':
      return 'Please enter your name (2–100 characters).';
    case 'email':
      return 'Please enter a valid email address.';
    case 'reason':
      return 'Please choose a reason.';
    case 'message':
      return 'Please write at least 20 characters (max 2000).';
  }
}
