import { useEffect, useMemo, useState } from 'react';
import { motion, useScroll, useTransform, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Menu, Play, X } from 'lucide-react';
import {
  site, firstName, initials, shortBio, bioParagraphs, nicheLabel, stats, socials, works,
  videos, categories, show, navLinks, portraitSources, watchUrl, year,
} from './lib/site';
import { Img } from './components/Img';
import { SocialIcon } from './components/SocialIcon';
import { CollabForm, NewsletterForm } from './components/ContactForm';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: 'easeOut' } },
};
const inView = { initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.15 } } as const;

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase">{children}</span>;
}

function SectionHead({ eyebrow, title, highlight, text }: { eyebrow: string; title: string; highlight: string; text?: string }) {
  return (
    <motion.div variants={fadeUp} className="text-center mb-14">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display font-bold text-4xl sm:text-5xl mt-2">
        {title} <span className="gradient-text">{highlight}</span>
      </h2>
      {text && <p className="text-dim mt-4 max-w-xl mx-auto">{text}</p>}
    </motion.div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all ${scrolled || open ? 'bg-bg/85 backdrop-blur-md border-b border-white/5' : ''}`}>
      <nav className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 font-display font-bold text-lg">
          <span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white text-sm">{initials()}</span>
          <span className="hidden sm:inline">{site.name}</span>
        </a>
        <div className="hidden md:flex items-center gap-8 text-sm">
          {navLinks.filter((l) => l.href !== '#contact').map((l) => (
            <a key={l.href} href={l.href} className="text-dim hover:text-ink transition-colors">{l.label}</a>
          ))}
          {show.contact && (
            <a href="#contact" className="px-5 py-2.5 rounded-full bg-primary text-white font-semibold glow hover:bg-primary/90 transition-colors">
              {site.sections.contact === 'newsletter' ? 'SUBSCRIBE' : "LET'S TALK"}
            </a>
          )}
        </div>
        <button className="md:hidden p-2 text-ink" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden px-5 pb-5 flex flex-col gap-1">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 border-b border-white/5 text-ink">{l.label}</a>
          ))}
        </div>
      )}
    </header>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], ['0%', '30%']);
  const fade = useTransform(scrollY, [0, 600], [1, 0]);
  const words = site.tagline.split(/\s+/).filter(Boolean);
  const longest = words.reduce((a, w, i) => (w.length > words[a].length ? i : a), 0);
  return (
    <section id="top" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <motion.div style={{ y }} className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-bg via-surface to-bg" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/15 rounded-full blur-[100px] animate-float" />
      </motion.div>
      <div className="absolute inset-0 grid-lines opacity-[0.03]" />
      <motion.div style={{ opacity: fade }} className="relative z-10 text-center px-5 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          {site.name} · {nicheLabel()}
        </motion.div>
        <motion.h1 variants={stagger} initial="hidden" animate="visible"
          className="font-display font-bold text-5xl sm:text-6xl md:text-7xl leading-[1.05] mb-6">
          {words.map((w, i) => (
            <motion.span key={`${w}-${i}`} variants={fadeUp} className="inline-block mr-[0.25em]">
              {i === longest ? <span className="gradient-text">{w}</span> : w}
            </motion.span>
          ))}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="text-dim text-lg sm:text-xl max-w-2xl mx-auto mb-10">{shortBio()}</motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center">
          {show.contact && (
            <a href="#contact" className="px-8 py-3.5 bg-primary text-white font-semibold rounded-full glow hover:bg-primary/90 transition-colors text-sm">
              {site.sections.contact === 'newsletter' ? 'JOIN THE LIST' : 'WORK WITH ME'}
            </a>
          )}
          <a href={show.work ? '#work' : '#about'}
            className="px-8 py-3.5 border border-white/20 font-semibold rounded-full hover:border-primary hover:text-primary transition-colors text-sm">
            {show.work ? 'SEE MY WORK' : 'LEARN MORE'}
          </a>
        </motion.div>
      </motion.div>
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-dim text-xs tracking-widest uppercase">Scroll</span>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-0.5 h-8 bg-gradient-to-b from-primary to-transparent" />
      </div>
    </section>
  );
}

function Stats() {
  if (!stats.length) return null;
  return (
    <section className="py-14 bg-surface border-y border-white/5">
      <div className={`max-w-5xl mx-auto px-5 grid grid-cols-2 gap-8 text-center ${stats.length >= 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
        {stats.slice(0, 4).map((s) => (
          <div key={s.big + s.small}>
            <div className="font-display font-bold text-3xl sm:text-4xl gradient-text mb-1">{s.big}</div>
            <div className="text-dim text-sm">{s.small}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="py-24 px-5 max-w-7xl mx-auto">
      <motion.div variants={stagger} {...inView}>
        <SectionHead eyebrow="Who I am" title="Meet" highlight={firstName()} />
        <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 items-stretch">
          <motion.div variants={scaleIn} className="relative rounded-2xl overflow-hidden bg-surface border border-white/5 min-h-[320px]">
            <Img sources={portraitSources()} alt={site.name} className="absolute inset-0 w-full h-full object-cover"
              fallback={
                <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/30 via-surface to-accent/20">
                  <span className="font-display font-bold text-7xl text-ink/90">{initials()}</span>
                </div>
              } />
          </motion.div>
          <motion.div variants={fadeUp} className="p-8 sm:p-10 bg-surface rounded-2xl border border-white/5 flex flex-col justify-center">
            {bioParagraphs().map((p, i) => <p key={i} className="text-dim leading-relaxed mb-4 last:mb-0">{p}</p>)}
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-8">
                {socials.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                    className="w-11 h-11 grid place-items-center rounded-xl bg-surface-2 border border-white/5 text-dim hover:text-white hover:border-primary/50 hover:bg-primary/20 transition-all">
                    <SocialIcon name={s.name} url={s.url} />
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function Work() {
  const [cat, setCat] = useState('All');
  const list = useMemo(() => (cat === 'All' ? works : works.filter((w) => w.category === cat)), [cat]);
  return (
    <section id="work" className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-5">
        <motion.div variants={stagger} {...inView}>
          <SectionHead eyebrow="Selected work" title="Featured" highlight="Projects" />
          {categories.length > 1 && (
            <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-2 mb-10">
              {['All', ...categories].map((c) => (
                <button key={c} onClick={() => setCat(c)}
                  className={`px-4 py-2 rounded-full text-sm border transition-colors ${cat === c ? 'bg-primary border-primary text-white' : 'border-white/10 text-dim hover:border-primary/50 hover:text-ink'}`}>
                  {c}
                </button>
              ))}
            </motion.div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((w) => (
              <motion.article key={w.id} variants={scaleIn}
                className="group bg-bg rounded-2xl border border-white/5 overflow-hidden hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 transition-all">
                <div className="aspect-[16/10] overflow-hidden bg-surface-2">
                  <Img sources={[w.imageUrl, '/images/placeholder.jpg']} alt={w.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6">
                  <span className="text-accent text-[11px] font-semibold tracking-widest uppercase">{w.category}</span>
                  <h3 className="font-display font-bold text-xl mt-1 mb-2 group-hover:text-primary transition-colors">{w.title}</h3>
                  <p className="text-dim text-sm leading-relaxed">{w.description}</p>
                  {w.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {w.tags.slice(0, 4).map((t) => (
                        <span key={t} className="px-2.5 py-1 rounded-md bg-surface-2 text-dim text-xs">{t}</span>
                      ))}
                    </div>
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

function Videos() {
  return (
    <section id="videos" className="py-24 px-5 max-w-7xl mx-auto">
      <motion.div variants={stagger} {...inView}>
        <SectionHead eyebrow="Watch" title="Latest" highlight="Videos" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((v) => (
            <motion.a key={v.id} variants={scaleIn} href={watchUrl(v)} target="_blank" rel="noopener noreferrer"
              className="group block rounded-2xl overflow-hidden bg-surface border border-white/5 hover:border-primary/40 transition-all">
              <div className="relative aspect-video bg-surface-2">
                <Img sources={[v.thumbnailUrl, '/images/placeholder.jpg']} alt={v.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-bg/40 group-hover:bg-bg/20 transition-colors grid place-items-center">
                  <span className="w-14 h-14 rounded-full bg-primary grid place-items-center glow group-hover:scale-110 transition-transform">
                    <Play size={22} className="text-white ml-1" fill="white" />
                  </span>
                </div>
                {v.duration && <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-bg/80 text-xs font-mono">{v.duration}</span>}
              </div>
              <div className="p-5">
                <h3 className="font-semibold leading-snug mb-1 line-clamp-2">{v.title}</h3>
                <p className="text-dim text-xs">{[v.category, v.views && `${v.views} views`].filter(Boolean).join(' · ')}</p>
              </div>
            </motion.a>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

const field = 'w-full mt-1.5 px-4 py-3 rounded-xl bg-bg border border-white/10 text-ink placeholder:text-dim/60 focus:outline-none focus:border-primary transition-colors';

function Contact() {
  const type = site.sections.contact;
  return (
    <section id="contact" className="py-24 px-5">
      <motion.div variants={stagger} {...inView} className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
        <motion.div variants={fadeUp}>
          <Eyebrow>{type === 'newsletter' ? 'Stay in the loop' : 'Get in touch'}</Eyebrow>
          <h2 className="font-display font-bold text-4xl sm:text-5xl mt-2 mb-5">
            {type === 'newsletter' ? <>Never miss an <span className="gradient-text">update</span></> : <>Let&apos;s build something <span className="gradient-text">together</span></>}
          </h2>
          <p className="text-dim max-w-md">
            {type === 'newsletter'
              ? `Get new work and news from ${firstName()} straight to your inbox.`
              : `Have a project, a collaboration or a question? Send ${firstName()} a message and you'll hear back soon.`}
          </p>
        </motion.div>
        <motion.div variants={scaleIn} className="p-8 rounded-2xl bg-surface border border-white/5 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative space-y-8">
            {(type === 'collab' || type === 'both') && (
              <CollabForm buttonLabel="SEND MESSAGE" c={{
                form: 'space-y-4', row: 'grid sm:grid-cols-2 gap-4', label: 'block text-sm text-dim',
                input: field, textarea: field + ' resize-none',
                button: 'w-full py-3.5 rounded-full bg-primary text-white font-semibold glow hover:bg-primary/90 disabled:opacity-60 transition-colors text-sm',
                error: 'text-sm text-red-400', success: 'text-ink text-lg',
              }} />
            )}
            {(type === 'newsletter' || type === 'both') && (
              <div>
                {type === 'both' && <p className="text-sm text-dim mb-3">Or join the newsletter</p>}
                <NewsletterForm buttonLabel="SUBSCRIBE" c={{
                  row: 'flex flex-col sm:flex-row gap-3', input: field + ' mt-0 flex-1',
                  button: 'px-7 py-3 rounded-full bg-accent text-white font-semibold hover:opacity-90 disabled:opacity-60 text-sm',
                  error: 'text-sm text-red-400 mt-2', success: 'text-ink',
                }} />
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-surface border-t border-white/5">
      <div className="max-w-7xl mx-auto px-5 py-14 grid md:grid-cols-3 gap-10">
        <div>
          <div className="flex items-center gap-2.5 font-display font-bold text-lg mb-3">
            <span className="grid place-items-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white text-sm">{initials()}</span>
            {site.name}
          </div>
          <p className="text-dim text-sm max-w-xs">{site.tagline}</p>
        </div>
        <div>
          <h4 className="font-semibold text-sm tracking-widest uppercase mb-4">Quick links</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#top" className="text-dim hover:text-primary transition-colors">Home</a></li>
            {navLinks.map((l) => <li key={l.href}><a href={l.href} className="text-dim hover:text-primary transition-colors">{l.label}</a></li>)}
          </ul>
        </div>
        {socials.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm tracking-widest uppercase mb-4">Connect</h4>
            <div className="flex flex-wrap gap-3">
              {socials.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                  className="w-10 h-10 grid place-items-center rounded-full bg-surface-2 text-dim hover:text-white hover:bg-primary transition-colors">
                  <SocialIcon name={s.name} url={s.url} size={16} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 py-6 flex flex-col sm:flex-row gap-2 justify-between text-xs text-dim">
          <span>© {year} {site.name}. All rights reserved.</span>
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
      <Navbar />
      <main>
        {site.sections.hero && <Hero />}
        <Stats />
        {show.about && <About />}
        {show.work && <Work />}
        {show.videos && <Videos />}
        {show.contact && <Contact />}
        {!show.contact && socials[0] && (
          <section className="py-20 text-center">
            <a href={socials[0].url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-white font-semibold glow">
              Follow {firstName()} <ArrowRight size={16} />
            </a>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
