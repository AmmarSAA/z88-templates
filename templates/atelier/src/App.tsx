import { useMemo, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Menu, Play, X } from 'lucide-react';
import {
  site, firstName, initials, shortBio, bioParagraphs, nicheLabel, stats, socials, works,
  videos, categories, show, navLinks, portraitSources, watchUrl, year,
} from './lib/site';
import { Img } from './components/Img';
import { SocialIcon } from './components/SocialIcon';
import { CollabForm, NewsletterForm } from './components/ContactForm';

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const group: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const inView = { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.15 } } as const;

const contactType = site.sections.contact;
const ctaLabel = contactType === 'newsletter' ? 'Join the list' : 'Get in touch';

function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${light ? 'text-primary' : 'text-accent'}`}>{children}</p>
  );
}

function Monogram({ className = '' }: { className?: string }) {
  return (
    <div className={`grid place-items-center bg-gradient-to-br from-primary/25 via-ink to-ink ${className}`}>
      <span className="font-serif text-6xl text-bg/90">{initials()}</span>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <a href="#top" className="font-serif text-xl font-semibold tracking-wide">
          {site.name}<span className="ml-1 text-primary">.</span>
        </a>
        <nav className="hidden gap-8 text-sm font-medium text-ink/75 sm:flex">
          {navLinks.map((l) => <a key={l.href} href={l.href} className="transition-colors hover:text-primary">{l.label}</a>)}
        </nav>
        {show.contact ? (
          <a href="#contact" className="hidden rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent sm:inline-block">
            {ctaLabel}
          </a>
        ) : <span className="hidden sm:block" />}
        <button className="sm:hidden p-1" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col border-t border-line px-6 py-2 text-sm font-medium sm:hidden">
          {navLinks.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3">{l.label}</a>)}
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const pics = works.map((w) => w.imageUrl).filter((u) => u && !u.includes('placeholder'));
  const [a, b, c] = [pics[0], pics[1] ?? pics[0], pics[2] ?? pics[0]];
  return (
    <section id="top" className="relative overflow-hidden bg-ink text-bg">
      <div className="pointer-events-none absolute inset-0 opacity-40"
        style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, rgb(var(--primary)) 0%, transparent 45%), radial-gradient(circle at 80% 0%, rgb(var(--accent)) 0%, transparent 40%)' }} />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div variants={group} initial="hidden" animate="visible" className="flex flex-col items-start gap-6">
          <motion.p variants={rise} className="rounded-full border border-primary/40 bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
            {nicheLabel()}
          </motion.p>
          <motion.h1 variants={rise} className="max-w-xl font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl">{site.name}</motion.h1>
          <motion.p variants={rise} className="max-w-xl font-serif text-xl italic text-primary">{site.tagline}</motion.p>
          <motion.p variants={rise} className="max-w-xl text-lg text-bg/75">{shortBio()}</motion.p>
          <motion.div variants={rise} className="flex flex-wrap gap-4 pt-2">
            {show.contact && (
              <a href="#contact" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent">{ctaLabel}</a>
            )}
            {show.work && (
              <a href="#work" className="rounded-full border border-bg/30 px-6 py-3 text-sm font-semibold transition-colors hover:border-bg hover:bg-bg/10">See my work</a>
            )}
          </motion.div>
          {socials[0] && (
            <motion.a variants={rise} href={socials[0].url} target="_blank" rel="noopener noreferrer"
              className="text-sm text-bg/60 underline-offset-4 hover:text-primary hover:underline">
              Follow on {socials[0].name} &rarr;
            </motion.a>
          )}
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto grid w-full max-w-sm grid-cols-2 gap-4">
          <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-2xl border border-bg/10">
            <Img sources={[...portraitSources(), a ?? '']} alt={site.name} loading="eager" className="absolute inset-0 h-full w-full object-cover object-top"
              fallback={<Monogram className="absolute inset-0" />} />
          </div>
          {[b, c].map((src, i) => (
            <div key={i} className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-bg/10">
              <Img sources={[src ?? '']} alt="" className="absolute inset-0 h-full w-full object-cover object-top"
                fallback={<div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-accent/20" />} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Collections({ onPick }: { onPick: (c: string) => void }) {
  if (categories.length < 2) return null;
  const cards = categories.slice(0, 3).map((c) => {
    const items = works.filter((w) => w.category === c);
    return { name: c, image: items[0]?.imageUrl, text: items[0]?.description ?? '', count: items.length };
  });
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <motion.div variants={group} {...inView}>
        <motion.div variants={rise} className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <Kicker>What I offer</Kicker>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Collections</h2>
            <p className="mt-3 text-ink/70">A look at the kinds of work {firstName()} does most.</p>
          </div>
          <a href="#work" className="text-sm font-semibold text-accent underline-offset-4 hover:underline">View everything &rarr;</a>
        </motion.div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <motion.a variants={rise} key={c.name} href="#work" onClick={() => onPick(c.name)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md">
              <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                <Img sources={[c.image ?? '', '/images/placeholder.jpg']} alt={c.name}
                  className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-serif text-xl font-semibold">{c.name}</h3>
                  <p className="mt-2 text-sm text-ink/70 line-clamp-2">{c.text}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  {c.count} {c.count === 1 ? 'piece' : 'pieces'}
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">&rarr;</span>
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function Work({ cat, setCat }: { cat: string; setCat: (c: string) => void }) {
  const list = useMemo(() => (cat === 'All' ? works : works.filter((w) => w.category === cat)), [cat]);
  return (
    <section id="work" className="border-y border-line bg-muted/50">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <motion.div variants={group} {...inView}>
          <motion.div variants={rise} className="mb-10 text-center">
            <Kicker>Portfolio</Kicker>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Selected work</h2>
          </motion.div>
          {categories.length > 1 && (
            <motion.div variants={rise} className="mb-10 flex flex-wrap justify-center gap-2">
              {['All', ...categories].map((c) => (
                <button key={c} onClick={() => setCat(c)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-ink/75 hover:border-primary'}`}>
                  {c}
                </button>
              ))}
            </motion.div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((w) => (
              <motion.article variants={rise} key={w.id} className="group overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  <Img sources={[w.imageUrl, '/images/placeholder.jpg']} alt={w.title}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-bg/90 px-3 py-1 text-xs font-semibold text-ink">{w.category}</span>
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-xl font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{w.description}</p>
                  {w.tags?.length > 0 && (
                    <p className="mt-4 text-xs uppercase tracking-widest text-accent">{w.tags.slice(0, 3).join(' · ')}</p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-20">
      <motion.div variants={group} {...inView} className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <motion.div variants={rise}>
          <Kicker>About</Kicker>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">The story behind the work</h2>
          <div className="mt-6 space-y-4 text-ink/75 leading-relaxed">
            {bioParagraphs().map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {socials.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink/70 transition-colors hover:border-primary hover:text-primary">
                  <SocialIcon name={s.name} url={s.url} />
                </a>
              ))}
            </div>
          )}
        </motion.div>
        {stats.length > 0 && (
          <motion.div variants={group} className="grid grid-cols-2 gap-4">
            {stats.slice(0, 4).map((s) => (
              <motion.div variants={rise} key={s.big + s.small} className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
                <p className="font-serif text-4xl font-semibold text-primary">{s.big}</p>
                <p className="mt-2 text-sm text-ink/70">{s.small}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}

function Videos() {
  return (
    <section id="videos" className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <motion.div variants={group} {...inView}>
          <motion.div variants={rise} className="mb-10">
            <Kicker>Watch</Kicker>
            <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">Videos</h2>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <motion.a variants={rise} key={v.id} href={watchUrl(v)} target="_blank" rel="noopener noreferrer" className="group block">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-muted">
                  <Img sources={[v.thumbnailUrl, '/images/placeholder.jpg']} alt={v.title} className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center bg-ink/20 transition-colors group-hover:bg-ink/10">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-bg/95 text-ink shadow-lg transition-transform group-hover:scale-110">
                      <Play size={20} className="ml-1" fill="currentColor" />
                    </span>
                  </span>
                  {v.duration && <span className="absolute bottom-3 right-3 rounded-full bg-ink/80 px-2.5 py-0.5 text-xs text-bg">{v.duration}</span>}
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold group-hover:text-primary">{v.title}</h3>
                <p className="mt-1 text-sm text-ink/60">{[v.category, v.views && `${v.views} views`].filter(Boolean).join(' · ')}</p>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const field = 'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-ink placeholder:text-ink/40 focus:border-primary focus:outline-none';

function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-ink text-bg">
      <div className="pointer-events-none absolute inset-0 opacity-30"
        style={{ backgroundImage: 'radial-gradient(circle at 85% 80%, rgb(var(--primary)) 0%, transparent 45%)' }} />
      <motion.div variants={group} {...inView} className="relative mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center">
        <motion.div variants={rise}>
          <Kicker light>{contactType === 'newsletter' ? 'Stay close' : "Let's work together"}</Kicker>
          <h2 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">
            {contactType === 'newsletter' ? 'New work, straight to your inbox' : `Write to ${firstName()}`}
          </h2>
          <p className="mt-4 max-w-md text-bg/70">
            {contactType === 'newsletter'
              ? 'Sign up and be the first to hear about new pieces and news.'
              : 'Orders, collaborations or a simple question: send a note and you will get a reply soon.'}
          </p>
        </motion.div>
        <motion.div variants={rise} className="rounded-3xl bg-surface p-8 text-ink shadow-xl space-y-8">
          {(contactType === 'collab' || contactType === 'both') && (
            <CollabForm c={{
              form: 'space-y-4', row: 'grid gap-4 sm:grid-cols-2', label: 'block text-sm font-medium text-ink/70',
              input: field, textarea: field + ' resize-none',
              button: 'w-full rounded-full bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent disabled:opacity-60',
              error: 'text-sm text-red-700', success: 'font-serif text-xl',
            }} />
          )}
          {(contactType === 'newsletter' || contactType === 'both') && (
            <div>
              {contactType === 'both' && <p className="mb-3 text-sm text-ink/60">Or get updates by email</p>}
              <NewsletterForm c={{
                row: 'flex flex-col gap-3 sm:flex-row', input: field + ' mt-0 flex-1',
                button: 'rounded-full bg-ink px-6 py-3 text-sm font-semibold text-bg transition-colors hover:bg-accent disabled:opacity-60',
                error: 'mt-2 text-sm text-red-700', success: 'font-serif text-lg',
              }} />
            </div>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-serif text-lg font-semibold">{site.name}<span className="text-primary">.</span></p>
          <p className="mt-1 text-sm text-ink/60">{site.tagline}</p>
        </div>
        {socials.length > 0 && (
          <div className="flex gap-3">
            {socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink/70 hover:border-primary hover:text-primary">
                <SocialIcon name={s.name} url={s.url} size={16} />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-ink/55 sm:flex-row sm:justify-between">
          <span>© {year} {site.name}</span>
          <a href="https://z88.tech" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-primary">
            Made with z88.tech <ArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [cat, setCat] = useState('All');
  return (
    <>
      <Header />
      <main>
        {site.sections.hero && <Hero />}
        {show.work && <Collections onPick={setCat} />}
        {show.work && <Work cat={cat} setCat={setCat} />}
        {show.about && <About />}
        {show.videos && <Videos />}
        {show.contact && <Contact />}
        {!show.contact && socials[0] && (
          <section className="py-16 text-center">
            <a href={socials[0].url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white">
              Follow {firstName()} <ArrowRight size={16} />
            </a>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
