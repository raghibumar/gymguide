# Gym Guide — Beginner to Monster

A complete gym and gymnastics guide in simple words. It starts from zero and keeps working for years.

## What is inside

| Folder or file | What it is |
|---|---|
| `content/universal/` | The guide pages: start page, gym equipment, the 5-level training system, daily workouts, diet. |
| `content/personal/` | One person's own 3-month plan. It is not shown on the public site. |
| `src/` | The React code that shows the pages. |
| `public/photos/` | The site's own copy of every photo. |

The site reads the Markdown files directly. **To change any text, edit the `.md` file in `content/`.** Nothing is copied into the code.

## Run it on your computer

```
npm install
npm run dev
```

Then open http://localhost:5174

## Build it for hosting

```
npm run build
```

The finished site is in `dist/`. That folder can go on any static web host.
The personal plan is left out of the built site. You still see it with `npm run dev`.

## Adding a photo

Add the image to a Markdown page, then run this so the site keeps its own copy:

```
npm run photos
```

## Where the code is

| File | What it does |
|---|---|
| `src/pages.js` | The list of pages and which Markdown file each one shows. |
| `src/App.jsx` | Layout, side menu, page, and the "On this page" list. |
| `src/Home.jsx` | The home page: quote banner, today's workout, page cards. |
| `src/quotes.js` | The quotes and the photos behind them. Add your own here. |
| `src/photos.js` | Swaps internet photo addresses for the site's own copies. |
| `scripts/fetch-photos.mjs` | Copies the photos into `public/photos`. |
| `src/styles.css` | All colours and sizes, including dark mode. |

## Credits

- Exercise photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
- Some skill photos: Wikimedia Commons. Each page lists them with links to the author and licence.

This guide is general training advice, not medical advice.
