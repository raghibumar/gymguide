// Offline support. Only runs on the built site, not while developing.
//  1. turns on the helper file (public/sw.js) that serves saved copies with no internet
//  2. quietly saves every photo of the guide, a few at a time, so the gym pages work offline
async function savePhotos() {
  if (navigator.connection?.saveData) return // the person asked their phone to save data
  const cache = await caches.open('gym-guide-photos-v1')
  const have = new Set((await cache.keys()).map((r) => new URL(r.url).pathname))
  const all = await (await fetch('/photos.json')).json() // made when the site is built (see vite.config.js)
  const need = all.filter((p) => !have.has(p))
  for (let i = 0; i < need.length; i += 4) {
    await Promise.allSettled(need.slice(i, i + 4).map((p) => cache.add(p)))
  }
}

export function startOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
      setTimeout(savePhotos, 4000) // wait a little so the first page loads fast
    } catch {
      // no offline support in this browser: the site still works online
    }
  })
}
