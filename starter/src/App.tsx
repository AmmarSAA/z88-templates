import { useState } from 'react';
import {
  SITE_CONFIG, STATS_DATA, SOCIAL_LINKS, PORTFOLIO_ITEMS, VIDEOS_DATA,
} from './data/siteData';

// Everything on the page comes from src/data/siteData.ts, which the z88 API
// writes for each site. Never hard-code a person, link or picture here.

type ContactType = 'collab' | 'newsletter' | 'both' | 'none';
const sections = SITE_CONFIG.sections as { hero: boolean; about: boolean; portfolio: boolean; videos: boolean; contact: ContactType };
const contactType = sections.contact;

const show = {
  about: sections.about,
  work: sections.portfolio && PORTFOLIO_ITEMS.length > 0,
  videos: sections.videos && VIDEOS_DATA.length > 0,
  contact: contactType !== 'none',
};

/** The z88 relay for this site's forms. The creator's email is never on the page. */
function contactUrl(): string {
  const api = import.meta.env.VITE_API_URL || 'https://api.z88.tech';
  return `${api.replace(/\/$/, '')}/v1/sites/${SITE_CONFIG.handle}/contact`;
}

async function sendMessage(body: { fromName: string; fromEmail: string; message: string; type: 'collab' | 'newsletter' }): Promise<void> {
  if (import.meta.env.VITE_DEMO) { await new Promise((r) => setTimeout(r, 500)); return; }
  const res = await fetch(contactUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // token: the creator's email, encrypted so only the z88 API can read it.
    body: JSON.stringify({ ...body, token: SITE_CONFIG.contact.token }),
  });
  const data = (await res.json().catch(() => null)) as { sent?: boolean } | null;
  if (!res.ok || data?.sent === false) throw new Error('send failed');
}

function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const newsletterOnly = contactType === 'newsletter';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendMessage({
        fromName: f.name || 'Newsletter subscriber',
        fromEmail: f.email,
        message: newsletterOnly ? 'Please add me to your newsletter.' : f.message,
        type: newsletterOnly ? 'newsletter' : 'collab',
      });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') return <p className="note">Thanks, your message is on its way.</p>;
  return (
    <form className="form" onSubmit={submit}>
      {!newsletterOnly && (
        <input required placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      )}
      <input required type="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      {!newsletterOnly && (
        <textarea required rows={5} placeholder="Your message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
      )}
      <button disabled={status === 'sending'}>{newsletterOnly ? 'Subscribe' : 'Send message'}</button>
      {status === 'error' && <p className="note error">That didn't go through. Please try again.</p>}
    </form>
  );
}

export default function App() {
  return (
    <>
      <header className="wrap top">
        <strong>{SITE_CONFIG.name}</strong>
        <nav>
          {show.about && <a href="#about">About</a>}
          {show.work && <a href="#work">Work</a>}
          {show.videos && <a href="#videos">Videos</a>}
          {show.contact && <a href="#contact">Contact</a>}
        </nav>
      </header>

      <main>
        {sections.hero && (
          <section className="wrap hero">
            <h1>{SITE_CONFIG.name}</h1>
            <p className="lead">{SITE_CONFIG.tagline}</p>
            {STATS_DATA.length > 0 && (
              <ul className="stats">
                {STATS_DATA.map((s) => (
                  <li key={s.label}><b>{s.label}</b><span>{s.value}</span></li>
                ))}
              </ul>
            )}
          </section>
        )}

        {show.about && (
          <section id="about" className="wrap">
            <h2>About</h2>
            {SITE_CONFIG.bio.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          </section>
        )}

        {show.work && (
          <section id="work" className="wrap">
            <h2>Work</h2>
            <div className="grid">
              {PORTFOLIO_ITEMS.map((item) => (
                <article key={item.id} className="card">
                  <img
                    src={item.imageUrl || '/images/placeholder.jpg'}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/placeholder.jpg'; }}
                  />
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {show.videos && (
          <section id="videos" className="wrap">
            <h2>Videos</h2>
            <ul className="list">
              {VIDEOS_DATA.map((v) => (
                <li key={v.id}>
                  {v.embedUrl ? <a href={v.embedUrl} target="_blank" rel="noopener noreferrer">{v.title}</a> : v.title}
                  {v.views && <span> · {v.views} views</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {show.contact && (
          <section id="contact" className="wrap">
            <h2>{contactType === 'newsletter' ? 'Newsletter' : 'Get in touch'}</h2>
            <ContactForm />
          </section>
        )}
      </main>

      <footer className="wrap foot">
        <span>
          {SOCIAL_LINKS.filter((s) => /^https?:\/\//.test(s.url)).map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>
          ))}
        </span>
        {/* Required on every template: the credit link to z88.tech. */}
        <a href="https://z88.tech" target="_blank" rel="noopener noreferrer">Made with z88.tech</a>
      </footer>
    </>
  );
}
