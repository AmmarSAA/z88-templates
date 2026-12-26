import { useState } from 'react';
import { contactUrl, contactToken, firstName } from '../lib/site';

export interface FormClasses {
  form?: string;
  row?: string;
  label?: string;
  input?: string;
  textarea?: string;
  button?: string;
  error?: string;
  success?: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Demo builds (VITE_DEMO=1) show the forms working without sending anything. */
const DEMO = Boolean(import.meta.env.VITE_DEMO);

async function send(body: Record<string, string>): Promise<void> {
  if (DEMO) { await new Promise((r) => setTimeout(r, 600)); return; }
  const res = await fetch(contactUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, token: contactToken() }),
  });
  const data = (await res.json().catch(() => null)) as { sent?: boolean; error?: string; errors?: unknown } | null;
  if (!res.ok || data?.sent === false) throw new Error('send failed');
}

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/** Collaboration / enquiry form, sent through the z88 relay. */
export function CollabForm({ c, buttonLabel = 'Send message' }: { c: FormClasses; buttonLabel?: string }) {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !emailOk(f.email) || !f.message.trim()) {
      setErr('Please add your name, a valid email and a message.');
      return;
    }
    setErr(''); setStatus('sending');
    try {
      await send({ fromName: f.name, fromEmail: f.email, type: 'collab', message: f.message });
      setStatus('sent'); setF({ name: '', email: '', message: '' });
    } catch {
      setStatus('error'); setErr('Your message could not be sent. Please try again later.');
    }
  };

  if (status === 'sent') {
    return (
      <p className={c.success} role="status">
        {DEMO ? 'This is a demo site, so nothing was sent.' : `Thanks! Your message is on its way to ${firstName()}.`}
      </p>
    );
  }

  return (
    <form className={c.form} onSubmit={submit} noValidate>
      <div className={c.row}>
        <label className={c.label}>
          <span>Name</span>
          <input className={c.input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" />
        </label>
        <label className={c.label}>
          <span>Email</span>
          <input className={c.input} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" />
        </label>
      </div>
      <label className={c.label}>
        <span>Message</span>
        <textarea className={c.textarea} rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })}
          placeholder={`Tell ${firstName()} what you have in mind...`} />
      </label>
      {err && <p className={c.error} role="alert">{err}</p>}
      <button className={c.button} type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending...' : buttonLabel}
      </button>
    </form>
  );
}

/** Newsletter sign-up, sent through the z88 relay. */
export function NewsletterForm({ c, buttonLabel = 'Subscribe' }: { c: FormClasses; buttonLabel?: string }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOk(email)) { setErr('Please enter a valid email.'); return; }
    setErr(''); setStatus('sending');
    try {
      await send({ fromName: email, fromEmail: email, type: 'newsletter', message: 'Please add me to your newsletter.' });
      setStatus('sent'); setEmail('');
    } catch {
      setStatus('error'); setErr('That did not go through. Please try again later.');
    }
  };

  if (status === 'sent') {
    return <p className={c.success} role="status">{DEMO ? 'This is a demo site, so nothing was sent.' : 'You are on the list. Thank you!'}</p>;
  }

  return (
    <form className={c.form} onSubmit={submit} noValidate>
      <div className={c.row}>
        <input className={c.input} type="email" aria-label="Email" placeholder="you@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <button className={c.button} type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? '...' : buttonLabel}
        </button>
      </div>
      {err && <p className={c.error} role="alert">{err}</p>}
    </form>
  );
}
