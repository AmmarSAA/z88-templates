#!/usr/bin/env node
/**
 * z88 template checker.
 *
 * Runs every rule in CONTRIBUTING.md against one or more templates, then
 * generates a site from each one exactly the way the z88 API does (sample
 * data, colours, page title, pictures) and builds it with `npm ci && npm run build`.
 *
 *   node tools/check.mjs                 # every template in templates/, plus starter/
 *   node tools/check.mjs my-template     # one template (templates/my-template)
 *   node tools/check.mjs --no-build x    # rules only, no build
 *   node tools/check.mjs --variants x    # also build the edge cases (no contact form, sparse site)
 *
 * No dependencies: plain Node 20+. The site generation below mirrors
 * generateDataFile(), generateTailwindConfig() and generateIndexHtml() in the
 * z88 API (contract version 1). If those change, this file changes with them.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATES = path.join(ROOT, 'templates');
const STARTER = path.join(ROOT, 'starter');
const SAMPLES = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'sample-sites.json'), 'utf8'));

const args = process.argv.slice(2);
const noBuild = args.includes('--no-build');
const variants = args.includes('--variants');
const only = args.filter((a) => !a.startsWith('--'));

// ─── Limits and lists (keep in step with CONTRIBUTING.md) ────────────────────

const CONTRACT_VERSION = 1;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,31}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const RESERVED_IDS = new Set(['auto', 'default', 'none', 'starter', 'template', 'templates', 'z88']);
const MAX_FILE_BYTES = 1024 * 1024;          // 1 MB per file
const MAX_TEMPLATE_BYTES = 3 * 1024 * 1024;  // 3 MB per template (without node_modules)
const MAX_DIST_BYTES = 8 * 1024 * 1024;      // 8 MB built site
const REQUIRED_FILES = [
  'template.json', 'package.json', 'package-lock.json', 'index.html',
  'src/data/siteData.ts', 'src/types/index.ts', 'public/images/placeholder.jpg',
];
const REQUIRED_TYPES = ['StatItem', 'SocialLink', 'CosplayItem', 'VideoItem'];
const BUILD_SCRIPT_RE = /^(tsc( -b| --build)? && )?vite build$/;
const INSTALL_SCRIPT_ALLOWED = new Set(['esbuild', 'fsevents']);
const REGISTRY = 'https://registry.npmjs.org/';

/** Hosts a template's own code may name. Creators' links come from site data, not code. */
const ALLOWED_HOSTS = new Set([
  'z88.tech', 'api.z88.tech',
  'fonts.googleapis.com', 'fonts.gstatic.com',
  'www.youtube.com', 'youtube.com', 'youtu.be', 'www.youtube-nocookie.com', 'img.youtube.com', 'i.ytimg.com',
  'player.vimeo.com', 'vimeo.com',
  'www.w3.org', 'localhost',
]);

/** Analytics, ads and tracking. None of these may appear in a template or its build. */
const TRACKER_RE = new RegExp([
  'google-analytics\\.com', 'googletagmanager\\.com', 'gtag\\(', 'googlesyndication\\.com', 'doubleclick\\.net',
  'connect\\.facebook\\.net', 'fbq\\(', 'hotjar\\.', 'clarity\\.ms', 'segment\\.(com|io)', 'mixpanel\\.com',
  'amplitude\\.com', 'heap(analytics)?\\.(com|io)', 'fullstory\\.com', 'plausible\\.io', 'umami\\.', 'posthog\\.',
  'matomo', 'yandex\\.ru/metrika', 'mc\\.yandex', 'tiktok\\.com/i18n/pixel', 'snap\\.licdn\\.com', 'ads-twitter\\.com',
  'static\\.ads', 'quantserve\\.com', 'scorecardresearch\\.com', 'newrelic\\.com', 'sentry\\.io', 'logrocket\\.',
].join('|'), 'i');

/** Browser features a portfolio page has no use for, mostly ways to send data elsewhere. */
const FORBIDDEN_CODE = [
  [/navigator\.sendBeacon/, 'navigator.sendBeacon'],
  [/new\s+WebSocket\s*\(/, 'WebSocket'],
  [/new\s+EventSource\s*\(/, 'EventSource'],
  [/XMLHttpRequest/, 'XMLHttpRequest'],
  [/\beval\s*\(/, 'eval()'],
  [/new\s+Function\s*\(/, 'new Function()'],
  [/document\.cookie/, 'document.cookie'],
  [/import\s*\(\s*['"`]https?:/, 'importing code from a URL'],
  [/navigator\.(geolocation|mediaDevices|clipboard\.read)/, 'device access (location, camera, clipboard)'],
  [/\bimportScripts\s*\(/, 'importScripts'],
  [/serviceWorker\.register/, 'service workers'],
];

/** Things that look like keys or passwords. */
const SECRET_PATTERNS = [
  [/gh[pousr]_[A-Za-z0-9]{30,}/, 'GitHub token'],
  [/github_pat_[A-Za-z0-9_]{40,}/, 'GitHub token'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'API secret key'],
  [/\bsk_(live|test)_[A-Za-z0-9]{16,}/, 'Stripe key'],
  [/\bgsk_[A-Za-z0-9]{20,}/, 'Groq key'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'AWS key'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'Google API key'],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}/, 'Slack token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/\bnfp_[A-Za-z0-9]{20,}/, 'Netlify token'],
  [/hooks\.slack\.com\/services\//, 'Slack webhook'],
  [/discord(app)?\.com\/api\/webhooks\//, 'Discord webhook'],
  [/(password|passwd|secret|api[_-]?key|auth[_-]?token)\s*[:=]\s*['"][^'"\s]{8,}['"]/i, 'hard-coded password or key'],
];

const TEXT_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.css', '.scss', '.md', '.txt', '.svg', '.yml', '.yaml', '.toml', '']);
const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.html', '.css', '.scss', '.svg']);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Every file under dir (relative paths), plus any symlinks found. */
function walk(dir, skip = new Set(['node_modules', 'dist', '.git'])) {
  const files = [], links = [];
  const go = (d, prefix) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${e.name}` : e.name;
      if (e.isSymbolicLink()) { links.push(rel); continue; }
      if (e.isDirectory()) { if (!skip.has(e.name)) go(path.join(d, e.name), rel); continue; }
      if (e.isFile()) files.push(rel);
    }
  };
  go(dir, '');
  return { files, links };
}

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const isText = (rel) => TEXT_EXT.has(path.extname(rel).toLowerCase());
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function dirSize(dir) {
  let total = 0;
  for (const rel of walk(dir, new Set(['node_modules', '.git'])).files) total += fs.statSync(path.join(dir, rel)).size;
  return total;
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

// ─── Rules ────────────────────────────────────────────────────────────────────

function checkManifest(dir, folder, errors) {
  let m;
  try { m = JSON.parse(read(dir, 'template.json')); } catch (e) { errors.push(`template.json is not valid JSON: ${e.message}`); return null; }
  if (!ID_RE.test(m.id ?? '')) errors.push('template.json: id must be 2-32 lowercase letters, digits or hyphens');
  if (m.id !== folder) errors.push(`template.json: id "${m.id}" must match the folder name "${folder}"`);
  if (RESERVED_IDS.has(m.id) && dir !== STARTER) errors.push(`template.json: id "${m.id}" is reserved, pick another`);
  for (const k of ['name', 'description', 'author', 'version']) if (!m[k] || typeof m[k] !== 'string') errors.push(`template.json: ${k} is required`);
  if (m.name && m.name.length > 40) errors.push('template.json: name must be 40 characters or fewer');
  if (m.description && m.description.length > 200) errors.push('template.json: description must be 200 characters or fewer');
  if (!Array.isArray(m.bestFor) || !m.bestFor.length) errors.push('template.json: bestFor must list at least one niche');
  if (m.contractVersion !== CONTRACT_VERSION) errors.push(`template.json: contractVersion must be ${CONTRACT_VERSION}`);
  if (m.themeMode !== 'tailwind-config' && m.themeMode !== 'css-vars') errors.push('template.json: themeMode must be "css-vars" or "tailwind-config"');
  if (m.tone !== 'dark' && m.tone !== 'light') errors.push('template.json: tone must be "dark" or "light"');
  for (const k of ['primaryColor', 'accentColor', 'bgColor']) {
    if (!HEX_RE.test(m.palette?.[k] ?? '')) errors.push(`template.json: palette.${k} must be a #RRGGBB colour`);
  }
  for (const k of m.lockedColors ?? []) {
    if (!['primaryColor', 'accentColor', 'bgColor'].includes(k)) errors.push(`template.json: lockedColors has an unknown key "${k}"`);
  }
  if (!m.preview) errors.push('template.json: preview is required (a 1280x800 picture, usually "preview.png")');
  else if (!/^[\w.-]+\.(png|jpg|jpeg|webp)$/.test(m.preview) || !fs.existsSync(path.join(dir, m.preview))) {
    errors.push(`template.json: preview "${m.preview}" must be a picture file in the template folder`);
  }
  return m;
}

function checkFiles(dir, errors) {
  for (const f of REQUIRED_FILES) if (!fs.existsSync(path.join(dir, f))) errors.push(`missing required file ${f}`);
  const { files, links } = walk(dir, new Set(['.git']));
  for (const l of links) errors.push(`symlinks are not allowed: ${l}`);
  let total = 0;
  for (const rel of files) {
    const size = fs.statSync(path.join(dir, rel)).size;
    const parts = rel.split('/');
    total += parts.includes('node_modules') ? 0 : size;
    if (parts.includes('node_modules')) { errors.push('node_modules must not be committed'); break; }
    if (parts[0] === 'dist') errors.push(`build output must not be committed: ${rel}`);
    if (parts.includes('.github')) errors.push(`a template may not contain a .github folder (it would run in z88's GitHub account): ${rel}`);
    if (/^\.env/.test(path.basename(rel)) && path.basename(rel) !== '.env.example') errors.push(`environment files are not allowed: ${rel}`);
    if (['.npmrc', '.yarnrc', '.yarnrc.yml', '.pnpmfile.cjs', 'netlify.toml', '_redirects', '_headers'].includes(path.basename(rel))) {
      errors.push(`${rel} is not allowed (it changes how z88 installs, builds or serves the site)`);
    }
    if (/^(yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/.test(path.basename(rel))) errors.push(`use npm and package-lock.json only: ${rel}`);
    if (size > MAX_FILE_BYTES) errors.push(`${rel} is ${mb(size)}; files must be 1 MB or smaller`);
    if (parts[0] === 'public' && parts[1] === 'images' && rel !== 'public/images/placeholder.jpg') {
      errors.push(`${rel}: only public/images/placeholder.jpg is allowed there (sites get the creator's own pictures)`);
    }
  }
  if (total > MAX_TEMPLATE_BYTES) errors.push(`the template is ${mb(total)}; it must be 3 MB or smaller`);
  if (fs.existsSync(path.join(dir, 'index.html'))) {
    const html = read(dir, 'index.html');
    if (!/<title>[\s\S]*?<\/title>/i.test(html)) errors.push('index.html must have a <title> (the API rewrites it per site)');
    if (!/<meta\s+name="description"[^>]*>/i.test(html)) errors.push('index.html must have <meta name="description" ...> (the API rewrites it per site)');
  }
  if (fs.existsSync(path.join(dir, 'src/types/index.ts'))) {
    const types = read(dir, 'src/types/index.ts');
    for (const t of REQUIRED_TYPES) {
      if (!new RegExp(`export\\s+(interface|type)\\s+${t}\\b`).test(types)) errors.push(`src/types/index.ts must export ${t}`);
    }
  }
  return files;
}

function checkPackage(dir, errors) {
  let pkg, lock;
  try { pkg = JSON.parse(read(dir, 'package.json')); } catch { errors.push('package.json is not valid JSON'); return; }
  try { lock = JSON.parse(read(dir, 'package-lock.json')); } catch { errors.push('package-lock.json is not valid JSON'); return; }

  const scripts = pkg.scripts ?? {};
  if (!scripts.build) errors.push('package.json needs a "build" script');
  else if (!BUILD_SCRIPT_RE.test(scripts.build.trim())) errors.push(`package.json: "build" must be "vite build" or "tsc && vite build" (found "${scripts.build}")`);
  const hooks = new Set(['preinstall', 'install', 'postinstall', 'prepublish', 'preprepare', 'prepare', 'postprepare',
    'prepack', 'postpack', 'prepublishOnly', 'publish', 'postpublish', 'preversion', 'version', 'postversion',
    'predependencies', 'dependencies', 'postdependencies', 'prerestart', 'restart', 'postrestart', 'prestart', 'poststart']);
  for (const name of Object.keys(scripts)) {
    const wraps = /^(pre|post)(.+)$/.exec(name)?.[2];
    if (hooks.has(name) || (wraps && wraps in scripts)) {
      errors.push(`package.json: the "${name}" script is not allowed (npm runs it automatically)`);
    }
  }
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    for (const [name, spec] of Object.entries(pkg[field] ?? {})) {
      if (typeof spec !== 'string' || /[:/]/.test(spec) || /^(\.|~\/)/.test(spec)) {
        errors.push(`package.json: ${name} must come from the npm registry with a version range (found "${spec}")`);
      }
    }
  }
  if (pkg.bundledDependencies || pkg.bundleDependencies) errors.push('package.json: bundled dependencies are not allowed');
  if (pkg.workspaces) errors.push('package.json: workspaces are not allowed');

  if ((lock.lockfileVersion ?? 1) < 2) errors.push('package-lock.json must be lockfileVersion 2 or 3 (use npm 7 or newer)');
  for (const [key, entry] of Object.entries(lock.packages ?? {})) {
    if (!key) continue;
    const name = key.split('node_modules/').pop();
    if (entry.link) { errors.push(`package-lock.json: linked package ${name} is not allowed`); continue; }
    if (!entry.resolved || !entry.resolved.startsWith(REGISTRY)) errors.push(`package-lock.json: ${name} must resolve from ${REGISTRY} (found "${entry.resolved ?? 'nothing'}")`);
    if (!entry.integrity) errors.push(`package-lock.json: ${name} has no integrity hash`);
    if (entry.hasInstallScript && !INSTALL_SCRIPT_ALLOWED.has(name)) {
      errors.push(`package-lock.json: ${name} runs an install script; only ${[...INSTALL_SCRIPT_ALLOWED].join(', ')} may`);
    }
  }
}

function checkCode(dir, files, errors) {
  let credit = false, contactUse = false, contactToken = false;
  for (const rel of files) {
    if (!isText(rel) || rel === 'package-lock.json') continue;
    const text = read(dir, rel);

    for (const [re, label] of SECRET_PATTERNS) {
      const m = re.exec(text);
      if (m) errors.push(`${rel}:${lineOf(text, m.index)}: looks like a ${label}; never commit keys or passwords`);
    }
    // Sample data is replaced for every site, so its links don't count.
    if (rel === 'src/data/siteData.ts' || !CODE_EXT.has(path.extname(rel).toLowerCase())) continue;

    const t = TRACKER_RE.exec(text);
    if (t) errors.push(`${rel}:${lineOf(text, t.index)}: analytics, ads and tracking are not allowed ("${t[0]}")`);
    for (const [re, label] of FORBIDDEN_CODE) {
      const m = re.exec(text);
      if (m) errors.push(`${rel}:${lineOf(text, m.index)}: ${label} is not allowed in a template`);
    }
    for (const m of text.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,}|localhost)/gi)) {
      const host = m[1].toLowerCase();
      if (!ALLOWED_HOSTS.has(host)) errors.push(`${rel}:${lineOf(text, m.index)}: ${host} is not on the allowed list of outside addresses (see CONTRIBUTING.md)`);
    }
    if (text.includes('/v1/sites/')) { contactUse = true; if (/\btoken\b/.test(text)) contactToken = true; }
    if (/https:\/\/z88\.tech/.test(text) && /z88\.tech/i.test(text)) credit = true;

    if (rel === 'index.html') {
      for (const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(m[1])?.[1];
        if (!src || !src.startsWith('/src/')) errors.push(`index.html:${lineOf(text, m.index)}: only <script type="module" src="/src/..."> is allowed`);
        else if (m[2].trim()) errors.push(`index.html:${lineOf(text, m.index)}: inline script code is not allowed`);
      }
      for (const m of text.matchAll(/<(link|img|iframe|object|embed)\b[^>]*\b(href|src)\s*=\s*["'](https?:)?\/\/([^/"']+)/gi)) {
        if (!ALLOWED_HOSTS.has(m[4].toLowerCase())) errors.push(`index.html:${lineOf(text, m.index)}: loading from ${m[4]} is not allowed`);
      }
    }
  }
  if (!credit) errors.push('the page must show a visible "Made with z88.tech" link to https://z88.tech');
  if (!contactUse) errors.push('the template needs a contact form that posts to {api}/v1/sites/<handle>/contact (see README)');
  else if (!contactToken) errors.push('the contact form must send SITE_CONFIG.contact.token as "token"');
}

// ─── Site generation (mirrors the z88 API) ───────────────────────────────────

const CHECK_TOKEN = 'v1.CHECK-ONLY-not-a-real-contact-token';

function publicContact(config) {
  const type = config.contact?.type ?? 'none';
  const email = config.contact?.email?.trim();
  return { type, token: email && type !== 'none' ? CHECK_TOKEN : '' };
}

function generateDataFile(config) {
  const j = (v) => JSON.stringify(v, null, 2);
  return `// AUTO-GENERATED BY z88-personal-website-generator — DO NOT EDIT
// Regenerate via POST /v1/sites/generate

import type { StatItem, SocialLink, CosplayItem, VideoItem } from '../types';

// Typed with an annotation, not \`as const\`: a literal type such as
// contact: "collab" makes every comparison with another contact type a
// TypeScript error, and the template's \`tsc && vite build\` then fails.
export const SITE_CONFIG: {
  template: string; handle: string; name: string; tagline: string; bio: string; niche: string;
  sections: { hero: boolean; about: boolean; portfolio: boolean; videos: boolean; contact: 'collab' | 'newsletter' | 'both' | 'none' };
  theme: { primaryColor: string; accentColor: string; bgColor: string; style: string };
  // token: the creator's email, encrypted so only api.z88.tech can read it.
  // Forms send it back with each message (POST /v1/sites/:handle/contact).
  contact: { type: 'collab' | 'newsletter' | 'both' | 'none'; token: string };
} = ${j({
    template: config.template,
    handle: config.handle,
    name: config.name,
    tagline: config.tagline,
    bio: config.bio,
    niche: config.niche,
    sections: config.sections,
    theme: config.theme,
    contact: publicContact(config),
  })};

export const STATS_DATA: StatItem[] = ${j(config.stats)};

export const SOCIAL_LINKS: SocialLink[] = ${j(config.socialLinks)};

export const PORTFOLIO_ITEMS: CosplayItem[] = ${j(config.portfolioItems)};

export const VIDEOS_DATA: VideoItem[] = ${j(config.videos)};

export const CATEGORIES: string[] = [
  'All',
  ...Array.from(new Set(PORTFOLIO_ITEMS.map((i) => i.category))),
];
`;
}

function generateTailwindConfig(config) {
  const { primaryColor, accentColor, bgColor } = config.theme;
  return `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '${bgColor}',
        surface: '#18181B',
        border:  '#27272A',
        primary: '${primaryColor}',
        accent:  '${accentColor}',
        text:    '#FAFAFA',
        muted:   '#A1A1AA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        glow: 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%':   { boxShadow: '0 0 20px ${primaryColor}4D' },
          '100%': { boxShadow: '0 0 40px ${primaryColor}99' },
        },
      },
    },
  },
  plugins: [],
};
`;
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function generateIndexHtml(config, html) {
  const title = escapeHtml(config.tagline ? `${config.name} | ${config.tagline}` : config.name);
  const desc = escapeHtml((config.bio || config.name).replace(/\s+/g, ' ').trim().slice(0, 160));
  return html
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, () => `<meta name="description" content="${desc}" />`);
}

function sampleConfig(manifest) {
  const base = SAMPLES[manifest.id] ?? { ...SAMPLES.studio, template: manifest.id };
  const theme = { ...base.theme, style: base.theme.style ?? manifest.id };
  // Like the API's fitPalette(): locked colours always come from the manifest.
  for (const k of manifest.lockedColors ?? []) theme[k] = manifest.palette[k];
  return { ...base, template: manifest.id, theme };
}

/** Write a generated site to `out`, the way the API pushes it to a new repo. */
function writeSite(dir, manifest, config, out, withImages) {
  fs.rmSync(out, { recursive: true, force: true });
  const skipRoot = new Set(['template.json', manifest.preview ?? 'preview.png']);
  for (const rel of walk(dir, new Set(['node_modules', '.git', 'dist', '.cache', '.github'])).files) {
    if (!rel.includes('/') && skipRoot.has(rel)) continue;
    if (rel.startsWith('public/images/')) continue;
    fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
    fs.copyFileSync(path.join(dir, rel), path.join(out, rel));
  }
  const put = (rel, content) => { fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true }); fs.writeFileSync(path.join(out, rel), content); };
  put('src/data/siteData.ts', generateDataFile(config));
  if (manifest.themeMode === 'tailwind-config') put('tailwind.config.js', generateTailwindConfig(config));
  put('index.html', generateIndexHtml(config, read(dir, 'index.html')));
  const placeholder = fs.readFileSync(path.join(dir, 'public/images/placeholder.jpg'));
  put('public/images/placeholder.jpg', placeholder);
  if (withImages) for (let i = 1; i <= 9; i++) put(`public/images/sample-${i}.jpg`, placeholder);
}

/** Only what npm and the build need: no tokens or other secrets from the caller's environment. */
const buildEnv = () => ({
  PATH: process.env.PATH, HOME: process.env.HOME ?? os.homedir(), CI: 'true',
  npm_config_cache: path.join(os.tmpdir(), 'z88-npm-cache'), NODE_ENV: 'production',
  npm_config_production: 'false', npm_config_update_notifier: 'false',
  // Network settings only (proxies and certificates), so the checks work behind a proxy.
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    /^(https?_proxy|no_proxy|node_extra_ca_certs|ssl_cert_file|npm_config_(cafile|proxy|https_proxy|noproxy|registry))$/i.test(k))),
});

function run(cmd, cmdArgs, cwd, timeout) {
  execFileSync(cmd, cmdArgs, { cwd, env: buildEnv(), stdio: ['ignore', 'pipe', 'pipe'], timeout, maxBuffer: 64 * 1024 * 1024 });
}

function checkBuilt(out, config, label, errors) {
  const index = path.join(out, 'dist', 'index.html');
  if (!fs.existsSync(index)) { errors.push(`${label}: the build made no dist/index.html`); return; }
  const html = fs.readFileSync(index, 'utf8');
  if (!html.includes(`<title>${escapeHtml(config.name)}`)) errors.push(`${label}: the page title was not set from the site data`);
  const size = dirSize(path.join(out, 'dist'));
  if (size > MAX_DIST_BYTES) errors.push(`${label}: the built site is ${mb(size)}; it must be 8 MB or smaller`);
  for (const rel of walk(path.join(out, 'dist')).files) {
    if (!isText(rel)) continue;
    const text = fs.readFileSync(path.join(out, 'dist', rel), 'utf8');
    const t = TRACKER_RE.exec(text);
    if (t) errors.push(`${label}: the built site contains tracking code ("${t[0]}" in ${rel})`);
    if (config.contact?.email && text.includes(config.contact.email)) errors.push(`${label}: the creator's email reached the built site (${rel})`);
  }
}

function build(dir, manifest, errors, notes) {
  const work = path.join(os.tmpdir(), 'z88-template-check');
  const config = sampleConfig(manifest);
  const out = path.join(work, manifest.id);
  writeSite(dir, manifest, config, out, true);
  const started = Date.now();
  try {
    run('npm', ['ci', '--no-audit', '--no-fund', '--loglevel=error'], out, 10 * 60_000);
  } catch (e) { errors.push(`npm ci failed:\n${String(e.stderr || e.message).slice(-3000)}`); return; }
  try {
    run('npm', ['run', 'build'], out, 5 * 60_000);
  } catch (e) { errors.push(`npm run build failed:\n${String(e.stdout || '').slice(-2000)}\n${String(e.stderr || e.message).slice(-2000)}`); return; }
  checkBuilt(out, config, 'sample site', errors);
  notes.push(`sample site built in ${Math.round((Date.now() - started) / 1000)}s`);

  if (!variants) return;
  const cases = [
    ['no contact form', { contact: { email: '', type: 'none' }, sections: { ...config.sections, contact: 'none' } }],
    ['newsletter only', { contact: { email: 'x@example.com', type: 'newsletter' }, sections: { ...config.sections, contact: 'newsletter' } }],
    ['sparse site', { stats: [], portfolioItems: [], videos: [], socialLinks: [], sections: { hero: true, about: true, portfolio: false, videos: false, contact: 'collab' } }],
  ];
  for (const [label, over] of cases) {
    const c = { ...config, ...over };
    const vout = path.join(work, `${manifest.id}--${label.replace(/\W+/g, '-')}`);
    writeSite(dir, manifest, c, vout, false);
    fs.symlinkSync(path.join(out, 'node_modules'), path.join(vout, 'node_modules'));
    try { run('npm', ['run', 'build'], vout, 5 * 60_000); }
    catch (e) { errors.push(`${label}: build failed:\n${String(e.stdout || '').slice(-1500)}\n${String(e.stderr || e.message).slice(-1500)}`); continue; }
    checkBuilt(vout, c, label, errors);
    notes.push(`${label}: builds`);
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function targets() {
  const all = fs.existsSync(TEMPLATES)
    ? fs.readdirSync(TEMPLATES, { withFileTypes: true }).filter((e) => e.isDirectory() || e.isSymbolicLink()).map((e) => path.join(TEMPLATES, e.name))
    : [];
  if (!only.length) return [...all, STARTER];
  return only.map((a) => (a === 'starter' ? STARTER : path.join(TEMPLATES, a.replace(/^templates\//, '').replace(/\/$/, ''))));
}

const ids = new Map();
let failed = 0;
const summary = ['## Template checks', ''];

for (const dir of targets()) {
  const folder = path.basename(dir);
  const errors = [], notes = [];
  if (!fs.existsSync(dir)) {
    // A deleted template is fine; there is nothing to check.
    console.log(`- ${folder}: not present (removed?), skipped`);
    continue;
  }
  if (fs.lstatSync(dir).isSymbolicLink()) errors.push('the template folder must not be a symlink');
  else {
    const files = checkFiles(dir, errors);
    const manifest = fs.existsSync(path.join(dir, 'template.json')) ? checkManifest(dir, folder, errors) : null;
    if (manifest?.id) {
      if (ids.has(manifest.id)) errors.push(`id "${manifest.id}" is already used by ${ids.get(manifest.id)}`);
      ids.set(manifest.id, folder);
    }
    if (fs.existsSync(path.join(dir, 'package.json'))) checkPackage(dir, errors);
    checkCode(dir, files, errors);
    if (!noBuild && !errors.length && manifest) build(dir, manifest, errors, notes);
    else if (!noBuild && errors.length) notes.push('not built, because of the problems above');
  }
  const rel = path.relative(ROOT, dir);
  if (errors.length) {
    failed++;
    console.log(`\n✗ ${rel}`);
    for (const e of errors) console.log(`  - ${e}`);
    summary.push(`### ✗ ${rel}`, '', ...errors.map((e) => `- ${e.split('\n')[0]}`), '');
  } else {
    console.log(`\n✓ ${rel}${notes.length ? `: ${notes.join('; ')}` : ''}`);
    summary.push(`### ✓ ${rel}`, '', ...notes.map((n) => `- ${n}`), '');
  }
}

if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join('\n') + '\n');
if (failed) { console.log(`\n${failed} template(s) failed the checks.`); process.exit(1); }
console.log('\nAll checked templates pass.');
