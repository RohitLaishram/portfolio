'use client';

import { CircleAlert, Mail } from 'lucide-react';
import { useActionState } from 'react';
import { submitContact, type ContactState, type ContactValues } from '@/app/(site)/contact/actions';
import { Button } from '@/components/primitives/Button';
import { cn } from '@/lib/cn';

const reasons = [
  { value: 'JOB', label: 'Job opportunity' },
  { value: 'FREELANCE', label: 'Freelance' },
  { value: 'COLLABORATION', label: 'Collaboration' },
  { value: 'HELLO', label: 'Just saying hi' },
];

const inputClass =
  'w-full rounded-control border border-line bg-surface-2 px-3 py-2 text-body text-fg placeholder:text-fg-faint hover:border-line-strong aria-[invalid=true]:border-danger';

function mailtoHref(to: string, v: ContactValues) {
  const reason = reasons.find((r) => r.value === v.reason)?.label ?? 'Hello';
  const subject = `${reason} — from ${v.name}`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(v.message)}`;
}

export function ContactForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, {
    status: 'idle',
  });
  const values =
    state.status === 'invalid' || state.status === 'unavailable' ? state.values : undefined;
  const errors = state.status === 'invalid' ? state.errors : {};

  if (state.status === 'sent') {
    return (
      <div role="status" className="rounded-card border border-line bg-surface-2 p-6">
        <p className="font-mono text-mono-sm text-accent">exit 0</p>
        <p className="mt-2 text-body">Message sent. Thanks for reaching out.</p>
      </div>
    );
  }

  const field = (name: keyof ContactValues) => ({
    id: `contact-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    defaultValue: values?.[name] ?? '',
    disabled: pending,
  });

  const errorText = (name: keyof ContactValues) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="flex items-center gap-1.5 text-small text-danger">
        <CircleAlert aria-hidden="true" className="size-4" />
        {errors[name]}
      </p>
    ) : null;

  return (
    // key remounts the form so defaultValues reflect the latest submitted values
    <form
      key={JSON.stringify(values ?? {})}
      action={action}
      noValidate
      className="flex flex-col gap-5"
    >
      {state.status === 'unavailable' && values ? (
        <div role="status" className="rounded-card border border-line bg-surface-2 p-4 text-small">
          <p className="text-fg">
            The form isn’t connected to email yet — your message is ready to send directly.
          </p>
          <a
            href={mailtoHref(email, values)}
            className="mt-3 inline-flex items-center gap-2 font-medium text-accent hover:underline"
          >
            <Mail aria-hidden="true" className="size-4" />
            Send via your email app
          </a>
        </div>
      ) : null}
      {state.status === 'invalid' ? (
        <p role="alert" className="text-small text-danger">
          Please fix the highlighted fields.
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-name" className="text-small font-medium">
            Name
          </label>
          <input
            {...field('name')}
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            className={inputClass}
          />
          {errorText('name')}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className="text-small font-medium">
            Email
          </label>
          <input
            {...field('email')}
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            className={inputClass}
          />
          {errorText('email')}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-reason" className="text-small font-medium">
          Reason
        </label>
        <select {...field('reason')} required className={cn(inputClass, 'appearance-none')}>
          <option value="" disabled>
            Choose one…
          </option>
          {reasons.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        {errorText('reason')}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-message" className="text-small font-medium">
          Message
        </label>
        <textarea
          {...field('message')}
          required
          minLength={20}
          maxLength={2000}
          rows={6}
          className={cn(inputClass, 'resize-y')}
        />
        {errorText('message')}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? 'Sending…' : 'Send message'}
        </Button>
      </div>
    </form>
  );
}
