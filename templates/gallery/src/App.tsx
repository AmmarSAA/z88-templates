import { useEffect, useMemo, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight, Menu, Play, X } from 'lucide-react';
import {
  site, firstName, initials, shortBio, bioParagraphs, nicheLabel, stats, socials, works,
  videos, categories, show, navLinks, portraitSources, watchUrl, year,
} from './lib/site';
import { Img } from './components/Img';
import { SocialIcon } from './components/SocialIcon';
import { CollabForm, NewsletterForm } from './components/ContactForm';

const reveal: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};
const group: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.09 } } };
const inView = { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.12 } } as const;

const contactType = site.sections.contact;

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] ${dark ? 'text-stoneDark' : 'text-primary'}`}>
      <span className="h-px w-8 gold-line" aria-hidden />{children}
    </p>
  );
}

const btnGold = 'inline-flex items-center justify-center gap-2 rounded-full gold-fill px-7 py-3.5 text-sm font-bold text-deep shadow-[0_10px_30px_-12px_rgb(var(--primary)/.7)] transition-transform hover:-translate-y-0.5';
const btnLine = 'inline-flex items-center justify-center gap-2 rounded-full border border-primary/50 px-7 py-3.5 text-sm font-semibold text-ivory transition-colors hover:border-primary hover:bg-primary/10';

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md transition-colors ${scrolled || open ? 'bg-deep/90 border-b border-white/5' : 'bg-bg/70'}`}>
      <div className="mx-auto flex h-20 max-w-6xl items-center gap-6 px-6">
        <a href="#top" className="mr-auto grid leading-none">
          <span className="font-display text-2xl font-bold tracking-[0.08em] gold-text">{site.name}</span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.3em] text-stone">{nicheLabel()}</span>
        </a>
        <nav className="hidden md:block">
          <ul className="flex gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group relative inline-flex h-11 items-center px-3 text-sm font-semibold tracking-wide text-cream hover:text-ivory">
                  {l.label}
                  <span className="absolute inset-x-3 bottom-2 h-[1.5px] origin-left scale-x-0 spectrum transition-transform group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-primary md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-white/5 px-6 pb-4 md:hidden">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex h-14 items-center border-b border-white/5 font-display text-2xl text-ivory">{l.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}

function Threads() {
  const paths = [
    { d: 'M-60 610 C 180 520 300 700 540 600 S 860 300 1040 380 S 1300 620 1500 340', c: 'rgb(var(--primary))', w: 2.2, o: 0.9 },
    { d: 'M-60 660 C 220 600 360 760 600 650 S 900 420 1080 470 S 1320 640 1500 470', c: 'rgb(var(--accent))', w: 1.8, o: 0.7 },
    { d: 'M-60 560 C 160 470 320 620 520 540 S 840 220 1020 300 S 1280 540 1500 250', c: 'rgb(var(--primary) / .55)', w: 1.4, o: 0.6 },
    { d: 'M-60 700 C 260 640 420 740 660 690 S 960 520 1140 560 S 1360 700 1500 600', c: 'rgb(var(--primary))', w: 1.2, o: 0.45, dash: '6 10' },
  ];
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full translate-y-[6%] opacity-70" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {paths.map((p, i) => (
        <path key={i} d={p.d} fill="none" stroke={p.c} strokeWidth={p.w} strokeOpacity={p.o} strokeLinecap="round"
          pathLength={1000} strokeDasharray={p.dash ?? '1000'}
          className={p.dash ? '' : 'animate-draw'} style={{ animationDelay: `${i * 0.35}s`, strokeDashoffset: p.dash ? 0 : 1000 }} />
      ))}
    </svg>
  );
}

function Hero() {
  const words = site.tagline.split(/\s+/).filter(Boolean);
  const mid = Math.min(Math.max(1, Math.floor(words.length / 2)), words.length - 1);
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgb(var(--primary)/.10),transparent_55%)]" />
      <Threads />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 sm:py-28 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div variants={group} initial="hidden" animate="visible">
          <motion.div variants={reveal}><Eyebrow>{site.name} · {nicheLabel()}</Eyebrow></motion.div>
          <motion.h1 variants={reveal} className="mt-6 text-5xl font-semibold leading-[1.02] sm:text-7xl">
            {words.slice(0, mid).join(' ')}{' '}
            <em className="gold-text not-italic sm:italic">{words[mid]}</em>{' '}
            {words.slice(mid + 1).join(' ')}
          </motion.h1>
          <motion.p variants={reveal} className="mt-6 max-w-xl text-lg leading-relaxed text-cream">{shortBio()}</motion.p>
          <motion.div variants={reveal} className="mt-9 flex flex-wrap gap-4">
            {show.work && <a href="#work" className={btnGold}>View the collection</a>}
            {show.contact && (
              <a href="#contact" className={show.work ? btnLine : btnGold}>
                {contactType === 'newsletter' ? 'Join the list' : 'Commission a piece'}
              </a>
            )}
          </motion.div>
          {stats.length > 0 && (
            <motion.ul variants={reveal} className="relative mt-10 grid max-w-lg grid-cols-3 gap-6 rounded-md border-t border-white/10 bg-bg/80 px-4 pb-4 pt-5 backdrop-blur-sm">
              {stats.slice(0, 3).map((s) => (
                <li key={s.big + s.small}>
                  <p className="font-display text-3xl font-semibold gold-text">{s.big}</p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-stone">{s.small}</p>
                </li>
              ))}
            </motion.ul>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }}
          className="relative mx-auto aspect-square w-full max-w-[400px]">
          <svg className="absolute inset-0 h-full w-full animate-spin-slow" viewBox="0 0 400 400" aria-hidden>
            <circle cx="200" cy="200" r="194" fill="none" stroke="rgb(var(--primary))" strokeOpacity=".55" strokeWidth="2" strokeDasharray="10 8" />
          </svg>
          <div className="absolute inset-[18px] rounded-full p-[10px]" style={{ background: 'linear-gradient(135deg, rgb(var(--primary)/.65), rgb(var(--primary)/.2) 50%, rgb(var(--primary)/.6))' }}>
            <div className="relative h-full w-full overflow-hidden rounded-full bg-panel">
              <Img sources={portraitSources()} alt={site.name} loading="eager" className="absolute inset-0 h-full w-full object-cover"
                fallback={
                  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_30%,rgb(var(--primary)/.25),transparent_60%)]">
                    <span className="font-display text-8xl font-semibold gold-text">{initials()}</span>
                  </div>
                } />
            </div>
          </div>
          <span className="absolute -right-1 top-10 h-9 w-9 rounded-full bg-accent shadow-[inset_-4px_-4px_0_rgb(0_0_0/.25)] animate-bob" aria-hidden />
          <span className="absolute -left-2 bottom-16 h-7 w-7 rounded-full bg-primary shadow-[inset_-4px_-4px_0_rgb(0_0_0/.25)] animate-bob [animation-delay:1.2s]" aria-hidden />
          <span className="absolute bottom-0 right-14 h-5 w-5 rounded-full bg-cream shadow-[inset_-3px_-3px_0_rgb(0_0_0/.25)] animate-bob [animation-delay:2.4s]" aria-hidden />
        </motion.div>
      </div>
    </section>
  );
}

function Featured() {
  const [cat, setCat] = useState('All');
  const list = useMemo(() => (cat === 'All' ? works : works.filter((w) => w.category === cat)), [cat]);
  return (
    <section id="work" className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div variants={group} {...inView}>
          <motion.div variants={reveal} className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>The collection</Eyebrow>
              <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Featured works</h2>
            </div>
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {['All', ...categories].map((c) => (
                  <button key={c} onClick={() => setCat(c)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-widest transition-colors ${cat === c ? 'gold-fill text-deep' : 'border border-white/10 text-stone hover:border-primary/60 hover:text-ivory'}`}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((w) => (
              <motion.article variants={reveal} key={w.id} className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-panel transition-shadow duration-500 group-hover:frame-gold">
                  <Img sources={[w.imageUrl, '/images/placeholder.jpg']} alt={w.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <p className="absolute inset-x-4 bottom-4 translate-y-2 text-sm text-ivory opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 line-clamp-3">{w.description}</p>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold">{w.title}</h3>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-primary">{w.category}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function VideosStrip() {
  return (
    <section id="videos" className="bg-deep py-24">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div variants={group} {...inView}>
          <motion.div variants={reveal} className="mb-10 text-center">
            <div className="flex justify-center"><Eyebrow>From the studio</Eyebrow></div>
            <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">Watch the work come alive</h2>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-3">
            {videos.map((v) => (
              <motion.a variants={reveal} key={v.id} href={watchUrl(v)} target="_blank" rel="noopener noreferrer"
                className="group block overflow-hidden rounded-md border border-white/5 bg-panel transition-colors hover:border-primary/50">
                <div className="relative aspect-video">
                  <Img sources={[v.thumbnailUrl, '/images/placeholder.jpg']} alt={v.title} className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center bg-deep/35 group-hover:bg-deep/15 transition-colors">
                    <span className="grid h-14 w-14 place-items-center rounded-full gold-fill text-deep transition-transform group-hover:scale-110">
                      <Play size={20} className="ml-1" fill="currentColor" />
                    </span>
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-semibold leading-snug">{v.title}</h3>
                  <p className="mt-2 text-xs uppercase tracking-widest text-stone">
                    {[v.category, v.duration, v.views && `${v.views} views`].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function About() {
  const pic = works.map((w) => w.imageUrl).find((u) => u && !u.includes('placeholder'));
  return (
    <section id="about" className="bg-paper py-24 text-stoneDark">
      <motion.div variants={group} {...inView} className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2">
        <motion.div variants={reveal} className="mx-auto w-full max-w-sm">
          <figure className="overflow-hidden rounded-md p-3 bg-ivory shadow-[0_0_0_1px_rgb(var(--primary)/.5),0_30px_60px_-30px_rgb(0_0_0/.45)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-cream/40">
              <Img sources={[...portraitSources().slice(0, 3), pic ?? '', '/images/placeholder.jpg']} alt={site.name}
                className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </figure>
          <p className="mt-6 text-center font-display text-2xl italic text-[#2b2b33]">&ldquo;{site.tagline}&rdquo;</p>
        </motion.div>
        <motion.div variants={reveal}>
          <Eyebrow dark>The {site.niche === 'artist' ? 'artist' : 'person'}</Eyebrow>
          <h2 className="mt-3 text-4xl font-semibold !text-[#151518] sm:text-5xl">Meet {firstName()}</h2>
          <div className="mt-6 space-y-4 leading-relaxed">
            {bioParagraphs().map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {socials.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                  className="grid h-11 w-11 place-items-center rounded-full border border-[#d3c6ab] text-[#2b2b33] transition-colors hover:border-primary hover:bg-primary/15">
                  <SocialIcon name={s.name} url={s.url} />
                </a>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}

const field = 'mt-2 w-full rounded-md border border-white/10 bg-panel2 px-4 py-3 text-ivory placeholder:text-stone/60 focus:border-primary focus:outline-none';

function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgb(var(--accent)/.10),transparent_50%)]" />
      <motion.div variants={group} {...inView} className="relative mx-auto max-w-3xl px-6 text-center">
        <motion.div variants={reveal} className="flex justify-center">
          <Eyebrow>{contactType === 'newsletter' ? 'Letters from the studio' : 'Commissions & enquiries'}</Eyebrow>
        </motion.div>
        <motion.h2 variants={reveal} className="mt-4 text-4xl font-semibold sm:text-6xl">
          {contactType === 'newsletter' ? <>Be first to see <em className="gold-text">new work</em></> : <>Let&apos;s make something <em className="gold-text">yours</em></>}
        </motion.h2>
        <motion.p variants={reveal} className="mx-auto mt-5 max-w-lg text-cream">
          {contactType === 'newsletter'
            ? `Join ${firstName()}'s list for new pieces, events and news.`
            : `Tell ${firstName()} about the piece you have in mind, or ask anything at all.`}
        </motion.p>
        <motion.div variants={reveal} className="mx-auto mt-10 max-w-xl space-y-8 rounded-lg border border-primary/25 bg-panel p-8 text-left">
          {(contactType === 'collab' || contactType === 'both') && (
            <CollabForm buttonLabel="Send enquiry" c={{
              form: 'space-y-5', row: 'grid gap-5 sm:grid-cols-2', label: 'block text-xs font-semibold uppercase tracking-widest text-stone',
              input: field, textarea: field + ' resize-none', button: btnGold + ' w-full', error: 'text-sm text-[#f07a7a]',
              success: 'font-display text-2xl text-ivory text-center',
            }} />
          )}
          {(contactType === 'newsletter' || contactType === 'both') && (
            <div>
              {contactType === 'both' && <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-stone">Or join the newsletter</p>}
              <NewsletterForm c={{
                row: 'flex flex-col gap-3 sm:flex-row', input: field + ' mt-0 flex-1', button: btnLine,
                error: 'mt-2 text-sm text-[#f07a7a]', success: 'font-display text-xl text-ivory',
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
    <footer className="bg-deep">
      <div className="h-[2px] spectrum opacity-70" />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-12 text-center">
        <span className="font-display text-3xl font-bold tracking-[0.08em] gold-text">{site.name}</span>
        <p className="font-display text-lg italic text-stone">{site.tagline}</p>
        {socials.length > 0 && (
          <div className="flex gap-3">
            {socials.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-cream hover:border-primary hover:text-primary">
                <SocialIcon name={s.name} url={s.url} size={16} />
              </a>
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-stone sm:flex-row sm:justify-between">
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
  return (
    <>
      <Header />
      <main>
        {site.sections.hero && <Hero />}
        {show.work && <Featured />}
        {show.videos && <VideosStrip />}
        {show.about && <About />}
        {show.contact && <Contact />}
      </main>
      <Footer />
    </>
  );
}
