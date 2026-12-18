// Photos are written in the Markdown as internet addresses.
// The site keeps its own copy of each one (in public/photos) so pages load
// fast and still work when those other websites are slow or down.
import saved from './photo-list.json'

const savedSet = new Set(saved)

// Internet address -> path of our own copy. Returns null if we have no rule for it.
export function localPath(url) {
  let m = /raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/main\/exercises\/([^/]+)\/(\d+)\.jpg/.exec(url)
  if (m) return `/photos/ex/${m[1]}/${m[2]}.jpg`
  m = /commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?]+)/.exec(url)
  if (m) return `/photos/commons/${m[1]}`
  return null
}

// What the page should really load: our copy if we have it, else the internet one.
export function photoSrc(url) {
  return savedSet.has(url) ? localPath(url) : url
}
