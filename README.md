# Gym Guide — Beginner to Monster

A complete gym and gymnastics guide in simple words. It starts from zero and keeps working for years.

## What is inside

| Folder or file | What it is |
|---|---|
| `src/pages/` | One file for each page of the site. |
| `src/data/` | All the words of the guide: every exercise, tool, food and table. |
| `public/photos/` | The site's own copy of every photo. |

This is a normal React site. There are no Markdown pages. **To change any text, edit the matching file in `src/data/`.**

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

## Install on a phone and use offline

The built site can be installed like an app ("Install app" button, or "Add to Home screen" in the browser menu). After the first visit it saves the pages and every photo, so it works with no internet. This only works on the built site served over https (or on localhost).

| File | What it does |
|---|---|
| `public/manifest.webmanifest` | The app name, colours and icons. |
| `public/sw.js` | Serves the saved copies when there is no internet. |
| `src/offline.js` | Turns the helper on and saves the photos. |
| `scripts/make-icons.mjs` | Draws the app icons. |

To try the built site on your computer: `npm run build` then `npm run preview` and open http://localhost:4174

## Photos

Every photo is stored in `public/photos`. To check that none is missing:

```
npm run photos
```

## Where the code is

| File | What it does |
|---|---|
| `src/App.jsx` | Layout, side menu and the list of routes. |
| `src/nav.js` | The pages in the menu. |
| `src/ui.jsx` | Shared parts: cards, tables, tabs, photos (tap to zoom), tick boxes, icons, counting numbers. |
| `src/pages/Workouts.jsx` | Day 1 to Day 6 tabs with one card for each exercise. |
| `src/pages/Equipment.jsx` | Photo cards for every tool, with search and filters. |
| `src/pages/System.jsx` | The level picker: your week, exercises and test. |
| `src/pages/Diet.jsx` | The food pages and the calorie and protein calculator. |
| `src/pages/Motivation.jsx` | Links to motivation channels and gym music on YouTube. The list of links is at the top of this file: add or remove a line to change it. |
| `src/pages/Plan.jsx` | The personal 3-month plan with goals you can tick. |
| `src/Home.jsx`, `src/quotes.js` | The home page and its quotes. |
| `src/styles.css` | The whole look: colours, sizes, motion, dark mode, phone layout. Colours are at the top. |

Ticks, the chosen level and numbers typed into the calculator are saved in the visitor's own browser. Nothing is sent anywhere.

## Credits

- Exercise photos: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain).
- Some skill photos: Wikimedia Commons. Each page lists them with links to the author and licence.

This guide is general training advice, not medical advice.
