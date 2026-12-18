// Checks that every photo the pages use is stored in public/photos.
// If one is missing, it downloads it. Run with: npm run photos
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const sources = [...fs.readdirSync(path.join(root, 'src/data')).map((f) => 'src/data/' + f), 'src/quotes.js']
const wanted = new Set()
for (const file of sources) {
  const text = fs.readFileSync(path.join(root, file), 'utf8')
  for (const m of text.matchAll(/\/photos\/(?:ex|commons)\/[^"'}\s]+/g)) wanted.add(m[0])
}

// Where each kind of photo comes from on the internet.
const remote = (p) => {
  const ex = /^\/photos\/ex\/(.+)$/.exec(p)
  if (ex) return 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/' + ex[1]
  return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + p.replace('/photos/commons/', '') + '?width=400'
}

let have = 0, got = 0
const failed = []
for (const p of wanted) {
  const file = path.join(root, 'public', decodeURIComponent(p))
  if (fs.existsSync(file)) { have++; continue }
  try {
    const res = await fetch(remote(p), { headers: { 'User-Agent': 'gym-guide-photo-check' } })
    if (!res.ok) throw new Error(res.status)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
    got++
  } catch (e) {
    failed.push(p + ' (' + e.message + ')')
  }
}
console.log(`${wanted.size} photos used. ${have} already stored, ${got} downloaded, ${failed.length} missing.`)
failed.forEach((f) => console.log('  missing:', f))
process.exit(failed.length ? 1 : 0)
