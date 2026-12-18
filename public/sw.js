// Lets the site work with no internet, once it has been opened one time.
// Change the number when you want every phone to fetch everything fresh.
const SHELL = 'gym-guide-shell-v2'
const PHOTOS = 'gym-guide-photos-v1' // filled by src/offline.js

// On install: save the page itself and the files it needs (code, styles, fonts).
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL)
    const page = await fetch('/', { cache: 'reload' })
    const html = await page.clone().text()
    await cache.put('/', page)
    const files = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await cache.addAll([...files, '/manifest.webmanifest', '/favicon.svg', '/icon-192.png'])
    // the font files are named inside the style file
    for (const file of files.filter((f) => f.endsWith('.css'))) {
      const css = await (await cache.match(file, { ignoreVary: true })).text()
      const fonts = [...css.matchAll(/url\((\/assets\/[^)]+\.woff2)\)/g)].map((m) => m[1])
      await Promise.allSettled(fonts.map((f) => cache.add(f)))
    }
    self.skipWaiting()
  })())
})

// On start: throw away old saved copies.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== SHELL && name !== PHOTOS) await caches.delete(name)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return

  // Opening a page: try the internet first (to get the newest site), else the saved page.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(SHELL).then((c) => c.put('/', copy)); return res }).catch(() => caches.match('/', { ignoreVary: true }))
    )
    return
  }
  // Photos, code, styles and fonts never change under the same name:
  // use the saved copy if there is one, and save new ones as they load.
  if (url.pathname.startsWith('/photos/') || url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const saved = await caches.match(req, { ignoreVary: true }) // some servers add a 'Vary' note that would hide the saved copy
      if (saved) return saved
      const res = await fetch(req)
      if (res.ok) (await caches.open(url.pathname.startsWith('/photos/') ? PHOTOS : SHELL)).put(req, res.clone())
      return res
    })())
    return
  }
  // Everything else (icons, the app info file, the photo list): newest from the internet, saved copy if offline.
  if (url.pathname === '/sw.js') return
  event.respondWith(
    fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)) } return res })
      .catch(() => caches.match(req, { ignoreVary: true }))
  )
})
