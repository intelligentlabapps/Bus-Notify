# NSU Bus Notify — Terms & Conditions

A lightweight, standalone website that serves the **Terms & Conditions** for the
NSU Bus Notify Android app. It recreates the Terms page of
<https://busnotify-website.vercel.app/terms> — same text, section order, dark theme,
fonts and layout — as a single static page. Opening the site URL shows the Terms
immediately.

> NSU Bus Notify is a student project built for CSE299 at North South University.
> It is not an official North South University service.

## Project structure

```
.
├── index.html              # The Terms & Conditions page (the whole site)
├── assets/
│   ├── css/styles.css      # All styles (design tokens, layout, responsive rules)
│   ├── js/main.js          # Header on scroll, mobile menu, table-of-contents behaviour
│   ├── fonts/              # Self-hosted Inter, Space Grotesk, JetBrains Mono (woff2)
│   └── img/                # Logo / icons
├── scripts/serve.mjs       # Zero-dependency local preview server
├── tests/site.test.mjs     # Structure and content tests (Node built-in test runner)
├── vercel.json             # Vercel static hosting config
└── package.json
```

No framework, build step, backend or database. There are **no npm dependencies**.

## Run locally

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm start            # serves the site at http://localhost:3000
npm start -- 8080    # or pick a port
```

Any static server works too, for example `python -m http.server 3000`, or simply
open `index.html` in a browser.

## Run tests

```bash
npm test
```

The tests check that all 17 sections appear in the reference order, that the
table of contents and every `#anchor` link resolve, that ids are unique, that the
student-project disclaimer is present, that there is no placeholder/draft text,
that all referenced assets exist, and that `vercel.json` is valid.

## Deploy to Vercel

**Option A – Vercel dashboard**

1. Push this folder to a **new** Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel, click **Add New → Project** and import that repository.
3. Framework preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**.

**Option B – Vercel CLI**

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

`vercel.json` enables clean URLs, also serves the page at `/terms`, caches fonts
long-term and adds basic security headers.

## Editing

- **Legal text:** edit the `<article class="prose-legal">` block in `index.html`.
  If you add, remove or rename a section, update the matching `<li>` in the
  "On this page" list (`href="#id"` must match the heading's `id`) and the
  `expectedSections` list in `tests/site.test.mjs`.
- **Last updated date:** the `page-meta` paragraph near the top of `index.html`.
- **Colours / fonts / spacing:** the `:root` variables at the top of
  `assets/css/styles.css`.
- **Header / footer links:** these point to the main NSU Bus Notify website
  (`https://busnotify-website.vercel.app`), because this site intentionally
  contains only the Terms page. Change the URLs in `index.html` if needed.

## Responsive behaviour

| Width          | Layout                                                           |
| -------------- | ---------------------------------------------------------------- |
| < 640 px       | Mobile: menu button, collapsible "On this page" card, single column |
| 640 – 1023 px  | Tablet: "Get the App" button visible, collapsible contents card   |
| ≥ 1024 px      | Desktop/laptop: full nav bar, sticky sidebar contents with active-section highlight |
