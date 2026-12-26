# Contributing a template

Thanks for making something for z88.tech. Every template you see here builds
real people's websites, so the rules below keep those sites safe, fast and
theirs.

## How it works

1. Copy `starter/` to `templates/<your-id>/` and build your design (see the
   [README](README.md) for the contract).
2. Run `node tools/check.mjs --variants <your-id>` until it passes.
3. Open a pull request that changes only your template's folder, one template
   per pull request.
4. The same checks run automatically on your pull request. The maintainer
   reviews the ones that pass, by eye and by reading the code.
5. Merging is the approval. The template goes live in the z88.tech picker on
   the API's next deploy.

Changes to an existing template follow the same path. Bump `version` in its
`template.json`. Sites already built keep the version they were built with.

## Rules

The checks enforce most of these. The review covers the rest.

### Content

- Everything a site shows comes from `src/data/siteData.ts`. Never hard-code a
  person, brand, client, link, photo or contact detail.
- The sample data in your folder must be made up. No real people.
- The design, code, fonts and pictures must be your own work or under a
  licence that allows this use. Say where the design came from in
  `inspiration` if it was inspired by something.
- Every page shows a visible "Made with z88.tech" link to `https://z88.tech`.
- Nothing offensive, misleading, or built to look like another company's site.

### No tracking and no extra network calls

- No analytics, ads, pixels, heatmaps, error reporting or other tracking, in
  your code or in your dependencies' output.
- The only request a page makes is the contact form to the z88 API, with the
  contact token (see the README).
- Outside addresses in your code must be on this list: `z88.tech`,
  `api.z88.tech`, `fonts.googleapis.com`, `fonts.gstatic.com`, YouTube
  (`www.youtube.com`, `youtube.com`, `youtu.be`, `www.youtube-nocookie.com`,
  `img.youtube.com`, `i.ytimg.com`) and Vimeo (`player.vimeo.com`,
  `vimeo.com`). Creators' own links come from the site data and don't count.
- `index.html` loads your code with `<script type="module" src="/src/...">`
  only. No outside or inline scripts.
- Not allowed: `navigator.sendBeacon`, WebSockets, `EventSource`,
  `XMLHttpRequest`, `eval`, `new Function`, `document.cookie`, importing code
  from a URL, service workers, and asking for location, camera or clipboard.

### Size

- Each file 1 MB or smaller; the whole folder (without `node_modules`) 3 MB or
  smaller; the built site 8 MB or smaller.
- `public/images/` holds only `placeholder.jpg`. Creators bring their own
  pictures. Keep any decoration in `src/` as small SVG or CSS.

### Dependencies and build

- npm only, with a committed `package-lock.json` (lockfile version 2 or 3).
- Every package comes from `https://registry.npmjs.org/` with an integrity
  hash. No git, URL, file or linked dependencies, no workspaces, no bundled
  dependencies.
- No packages that run install scripts, except `esbuild` and `fsevents` (which
  Vite needs).
- `build` is `vite build` or `tsc && vite build`. No `preinstall`,
  `postinstall`, `prepare`, `prebuild` or similar scripts.
- Keep dependencies few and well known (React, Vite, Tailwind, small icon or
  animation libraries). The review may ask you to drop one.
- No `.github` folder, `.npmrc`, `netlify.toml`, `_redirects`, `_headers` or
  other files that change how z88 installs, builds or serves a site.

### No secrets

- No keys, tokens, passwords, private URLs or `.env` files, ever. The checks
  scan for common key formats. Templates need no secrets: the contact form
  uses the per-site token that the API writes.

## Licence

By opening a pull request you agree that your template is released under the
MIT licence in this repository, and that z88.tech may use it, change it and
offer it to everyone who builds a site on z88.tech. Keep your name in
`author` so people know who made it.

## Running the checks

```bash
node tools/check.mjs                      # every template and the starter
node tools/check.mjs --variants harbor    # one template, plus edge cases
node tools/check.mjs --no-build harbor    # rules only
```

The checks need Node 20 or newer and nothing else installed. The build step
runs `npm ci` and `npm run build` in a temporary folder, with none of your
environment's tokens passed in.
