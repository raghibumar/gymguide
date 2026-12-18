# Gym Guide website

A React (Vite) site that shows the Markdown pages in `../universal` and `../personal`.
Edit a `.md` file and the site updates — the text is never copied into the code.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:5174

## Build it for hosting

```
npm run build
```

The finished site is in `dist/`. Upload that folder to any static host (Netlify, Vercel, GitHub Pages).
The host must send every address to `index.html` (a "single-page app" setting; `public/_redirects` already does this on Netlify).

**My Plan is left out of the built site** so it never goes public by mistake. You still see it with `npm run dev`.
To include it on purpose: set `VITE_SHOW_PERSONAL=true` before `npm run build`.

## Photos

Every photo used in the pages is copied into `public/photos`, so the site does not depend on other websites.
After you add a new photo to a Markdown page, run:

```
npm run photos
```

## Where things are

| File | What it does |
|---|---|
| `src/pages.js` | The list of pages and which Markdown file each one shows. |
| `src/App.jsx` | Layout, side menu, page, and the "On this page" list. |
| `src/Home.jsx` | The home page: the quote banner (edit the `QUOTES` list), today's workout, page cards. |
| `src/photos.js` | Swaps internet photo addresses for the site's own copies. |
| `scripts/fetch-photos.mjs` | Copies the photos into `public/photos`. |
| `src/styles.css` | All colours and sizes, including dark mode. |
