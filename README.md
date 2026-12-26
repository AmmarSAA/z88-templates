# z88.tech templates

These are the site templates behind [z88.tech](https://z88.tech), the free
personal website generator. Someone fills in the z88.tech form (or calls the
open API at `https://api.z88.tech`), the AI writes their site's content, and
z88 builds it with one of these templates at `their-name.z88.tech`.

Anyone can add a template. Open a pull request with a new folder under
`templates/`. Automatic checks run on it, and once the maintainer reviews and
merges it, the template appears in the z88.tech picker and in
`GET https://api.z88.tech/v1/templates` for everyone.

| id | Look | Best for |
|----|------|----------|
| `neon` (default) | Dark and glowing, the original z88 template | cosplay, gaming, other |
| `studio` | Sleek dark layout with colour glows and a grid backdrop | developer, business, education |
| `atelier` | Warm light layout, serif headings, dark hero, photo cards | fashion, food, travel, fitness |
| `gallery` | Black and gold, flowing thread lines, framed portrait | artist, musician, photographer |

`starter/` is a plain template that shows every part of the contract. Copy it
to begin your own.

## Make a template

1. Fork this repository and copy `starter/` to `templates/<your-id>/`.
2. Set `id` in `template.json` to the folder name and fill in the rest.
3. Build your design. Run `npm install && npm run dev` inside the folder to
   see it with the sample data in `src/data/siteData.ts`.
4. Run the checks from the repository root:
   ```bash
   node tools/check.mjs --variants <your-id>
   ```
5. Open a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) has the rules the
   checks and the review apply.

## How z88 uses a template

1. The z88 API copies your folder into a new repository for each site,
   leaving out `template.json`, the preview picture, `node_modules`, `dist`,
   `.github` and everything in `public/images/` except `placeholder.jpg`.
2. It writes the creator's data into `src/data/siteData.ts`, sets the page's
   `<title>` and description in `index.html`, adds their pictures to
   `public/images/`, and for `tailwind-config` templates writes
   `tailwind.config.js` with their colours.
3. Netlify builds it with `npm ci && npm run build` and publishes `dist/`.

The API reads this repository's `main` branch when it deploys, so a merged
template goes live on the API's next deploy.

## Template contract (version 1)

A template is a Vite project that builds with `npm ci && npm run build` into
`dist/`.

### Required files

| File | Why |
|------|-----|
| `template.json` | Manifest, see below. Not copied into sites. |
| `preview.png` | 1280x800 picture shown in the picker. Not copied into sites. |
| `package.json`, `package-lock.json` | `npm ci` needs the lockfile. npm only. |
| `index.html` | Must have a `<title>` and `<meta name="description">`; the API rewrites both per site. |
| `src/data/siteData.ts` | Sample data for local work. The API overwrites it for every site. |
| `src/types/index.ts` | Must export `StatItem`, `SocialLink`, `CosplayItem`, `VideoItem` (the generated `siteData.ts` imports them). |
| `public/images/placeholder.jpg` | Neutral picture used when a creator uploads none. |

### Data the template reads

`src/data/siteData.ts` exports:

- `SITE_CONFIG`: `template`, `handle`, `name`, `tagline`, `bio`, `niche`,
  `sections` (`hero`, `about`, `portfolio`, `videos` as true or false, and
  `contact` as `"collab"`, `"newsletter"`, `"both"` or `"none"`), `theme`
  (`primaryColor`, `accentColor`, `bgColor`, `style`) and `contact`
  (`type` and `token`).
- `STATS_DATA` (`label`, `value`), `SOCIAL_LINKS` (`name`, `url`, `icon`,
  `hoverColor`), `PORTFOLIO_ITEMS` (`id`, `title`, `category`, `imageUrl`,
  `description`, `tags`), `VIDEOS_DATA` (`id`, `title`, `thumbnailUrl`, and
  optional `embedUrl`, `views`, `duration`, plus `category`) and `CATEGORIES`.

`tools/check.mjs` writes this file exactly the way the API does, so a template
that passes the checks reads real sites correctly.

Show or hide each section from `SITE_CONFIG.sections`, and handle empty lists
(a creator may have no photos, videos or stats). Never hard-code a person,
link or picture: a template must look right for anyone. Profile pictures, when
a creator uploads one, are at `/images/profile.jpg` (or `.png`, `.webp`);
portfolio pictures use the paths in `imageUrl`. Fall back to
`/images/placeholder.jpg` when a picture fails to load.

### Colours

`themeMode` in the manifest says how colours reach the template:

- `"css-vars"` (recommended): read `SITE_CONFIG.theme` at runtime and set CSS
  variables (see `starter/src/main.tsx`). Nothing is written.
- `"tailwind-config"`: the API writes `tailwind.config.js` from the theme,
  with the colour names `void`, `surface`, `border`, `primary`, `accent`,
  `text` and `muted` (used by `neon`).

The API adjusts the AI's colours to each template: `lockedColors` always come
from the manifest's `palette`, and any colour that would be hard to read on the
template's background falls back to the palette.

### Contact form

Every template needs one, shown when `SITE_CONFIG.sections.contact` isn't
`"none"`. Post JSON to
`${import.meta.env.VITE_API_URL || 'https://api.z88.tech'}/v1/sites/<handle>/contact`
with:

| Field | Value |
|-------|-------|
| `fromName` | Visitor's name (max 200 characters) |
| `fromEmail` | Visitor's email |
| `message` | The message (max 5,000 characters) |
| `type` | `"collab"` or `"newsletter"` |
| `token` | `SITE_CONFIG.contact.token` |
| `concept` | Optional, max 2,000 characters |

The token is the creator's email, encrypted so only the z88 API can read it.
The email itself never appears in a site. Treat `{ "sent": false }` and any
non-2xx answer as a failure. Demo builds set `VITE_DEMO=1`; forms should then
pretend to send.

### Manifest (`template.json`)

```jsonc
{
  "id": "harbor",                 // same as the folder name, 2-32 of a-z 0-9 -
  "name": "Harbor",               // shown in the picker, max 40 characters
  "description": "One line shown in the picker, max 200 characters.",
  "inspiration": "Where the design came from (optional).",
  "bestFor": ["developer", "business"],   // niches, used when the AI picks
  "author": "Your name or studio",
  "version": "1.0.0",
  "contractVersion": 1,
  "themeMode": "css-vars",
  "tone": "dark",                 // "dark" or "light"
  "palette": { "primaryColor": "#0047FF", "accentColor": "#FF6B00", "bgColor": "#0A0A0F" },
  "lockedColors": ["bgColor"],
  "preview": "preview.png"
}
```

Niches: `cosplay`, `developer`, `musician`, `artist`, `photographer`,
`fitness`, `gaming`, `education`, `fashion`, `food`, `travel`, `business`,
`other`.

## Licence

MIT, see [LICENSE](LICENSE). By sending a template you agree that it is
released under that licence and that z88.tech may use it and offer it to
everyone who builds a site on z88.tech.
