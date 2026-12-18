// Copies every photo used in the Markdown pages into public/photos.
// Run it again after adding new photos to a page:   npm run photos
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
const mdDirs = [path.join(root, 'content', 'universal'), path.join(root, 'content', 'personal')]

function localPath(url) {
  let m = /raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/main\/exercises\/([^/]+)\/(\d+)\.jpg/.exec(url)
  if (m) return `/photos/ex/${m[1]}/${m[2]}.jpg`
  m = /commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?]+)/.exec(url)
  if (m) return `/photos/commons/${m[1]}`
  return null
}

const urls = new Set()
for (const dir of mdDirs) {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8')
    for (const m of text.matchAll(/<img[^>]+src="([^"]+)"/g)) urls.add(m[1])
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const saved = []
let fetched = 0
for (const url of urls) {
  const local = localPath(url)
  if (!local) {
    console.log('no rule, left on the internet:', url)
    continue
  }
  const target = path.join(root, 'public', local)
  if (!fs.existsSync(target)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'gym-guide-builder/1.0' } })
    const type = res.headers.get('content-type') || ''
    if (!res.ok || !type.startsWith('image/')) {
      console.log('FAILED', res.status, url)
      continue
    }
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, Buffer.from(await res.arrayBuffer()))
    fetched++
    if (url.includes('wikimedia')) await sleep(1000)
  }
  saved.push(url)
}
fs.writeFileSync(path.join(root, 'src', 'photo-list.json'), JSON.stringify(saved.sort(), null, 2) + '\n')
console.log(`${saved.length} of ${urls.size} photos are stored in the site (${fetched} new).`)
