// Shared helpers for z88 templates (contract v1).
// Everything a template shows comes from src/data/siteData.ts, which the
// z88 API writes for each site. Nothing here is specific to one person.
import {
  SITE_CONFIG, STATS_DATA, SOCIAL_LINKS, PORTFOLIO_ITEMS, VIDEOS_DATA,
} from '../data/siteData';
import type { VideoItem } from '../types';

export type ContactType = 'collab' | 'newsletter' | 'both' | 'none';

/** SITE_CONFIG with its literal types widened, so templates can branch on them. */
export interface Site {
  template: string; handle: string; name: string; tagline: string; bio: string; niche: string;
  sections: { hero: boolean; about: boolean; portfolio: boolean; videos: boolean; contact: ContactType };
  theme: { primaryColor: string; accentColor: string; bgColor: string; style: string };
  contact: { type: ContactType; token?: string };
}
export const site = SITE_CONFIG as unknown as Site;

const hexToRgb = (hex: string): string => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = parseInt(m ? m[1] : '000000', 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** Expose the site's colours as CSS variables (R G B triplets) for Tailwind. */
export function applyTheme(): void {
  const root = document.documentElement.style;
  root.setProperty('--primary', hexToRgb(SITE_CONFIG.theme.primaryColor));
  root.setProperty('--accent', hexToRgb(SITE_CONFIG.theme.accentColor));
  root.setProperty('--bg', hexToRgb(SITE_CONFIG.theme.bgColor));
}

export const firstName = (): string => SITE_CONFIG.name.trim().split(/\s+/)[0] ?? SITE_CONFIG.name;

export const initials = (): string =>
  SITE_CONFIG.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');

/** First one or two sentences of the bio, for a hero line. */
export const shortBio = (max = 180): string => {
  const parts = SITE_CONFIG.bio.split(/(?<=[.!?])\s+/);
  let out = '';
  for (const p of parts) {
    if ((out + ' ' + p).trim().length > max && out) break;
    out = (out + ' ' + p).trim();
  }
  return out || SITE_CONFIG.bio.slice(0, max);
};

export const bioParagraphs = (): string[] =>
  SITE_CONFIG.bio.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

const NICHE_LABELS: Record<string, string> = {
  cosplay: 'Cosplay artist', developer: 'Developer', musician: 'Musician', artist: 'Artist',
  photographer: 'Photographer', fitness: 'Fitness coach', gaming: 'Gamer & streamer',
  education: 'Educator', fashion: 'Fashion', food: 'Food creator', travel: 'Travel creator',
  business: 'Business', other: 'Creator',
};
export const nicheLabel = (): string => NICHE_LABELS[SITE_CONFIG.niche] ?? 'Creator';

/** Stats come as { label, value } with either side holding the number. */
export const stats = STATS_DATA.map((s) => {
  const labelIsNumber = /^[\d~<>+$£€.,]/.test(s.label.trim());
  return labelIsNumber ? { big: s.label, small: s.value } : { big: s.value, small: s.label };
});

export const socials = SOCIAL_LINKS.filter((s) => /^https?:\/\//.test(s.url));
export const works = PORTFOLIO_ITEMS;
export const videos = VIDEOS_DATA;

export const categories = Array.from(new Set(PORTFOLIO_ITEMS.map((i) => i.category).filter(Boolean)));

export const show = {
  about: site.sections.about,
  work: site.sections.portfolio && PORTFOLIO_ITEMS.length > 0,
  videos: site.sections.videos && VIDEOS_DATA.length > 0,
  contact: site.sections.contact !== 'none',
};

export const navLinks = [
  show.about && { href: '#about', label: 'About' },
  show.work && { href: '#work', label: 'Work' },
  show.videos && { href: '#videos', label: 'Videos' },
  show.contact && { href: '#contact', label: 'Contact' },
].filter(Boolean) as { href: string; label: string }[];

/** Picture for the hero: an uploaded profile photo, else the first work, else none. */
export const portraitSources = (): string[] =>
  ['/images/profile.jpg', '/images/profile.png', '/images/profile.webp',
    ...PORTFOLIO_ITEMS.map((p) => p.imageUrl).filter((u) => u && !u.includes('placeholder'))];

const YOUTUBE_PROFILE = SOCIAL_LINKS.find((s) => /youtu/i.test(s.url))?.url ?? '';

/** Where a video card links: the video itself, else the creator's YouTube page. */
export const watchUrl = (v: VideoItem): string => {
  const u = v.embedUrl ?? '';
  const id = u.match(/(?:embed\/|v=|youtu\.be\/|shorts\/)([\w-]{6,})/)?.[1];
  if (id) return `https://www.youtube.com/watch?v=${id}`;
  return /^https?:\/\//.test(u) ? u : YOUTUBE_PROFILE || '#';
};

/** z88 email relay for this site's forms (the creator's address is never shown). */
export const contactUrl = (): string => {
  const api = (import.meta.env.VITE_API_URL as string | undefined) || 'https://api.z88.tech';
  return `${api.replace(/\/$/, '')}/v1/sites/${SITE_CONFIG.handle}/contact`;
};

/** The creator's email, encrypted by the API. Sent back with every form message. */
export const contactToken = (): string => site.contact.token ?? '';

export const year = new Date().getFullYear();
