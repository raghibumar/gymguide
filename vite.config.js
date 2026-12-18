import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Writes photos.json: the list of every photo in public/photos.
// The offline helper (src/offline.js) uses it to save all photos on the phone.
function photoList() {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)]))
  return {
    name: 'photo-list',
    generateBundle() {
      const root = path.resolve('public')
      const list = walk(path.join(root, 'photos')).map((f) => '/' + path.relative(root, f).split(path.sep).map(encodeURIComponent).join('/'))
      this.emitFile({ type: 'asset', fileName: 'photos.json', source: JSON.stringify(list) })
    },
  }
}

export default defineConfig({
  plugins: [react(), photoList()],
  server: { port: 5174, strictPort: true },
  preview: { port: 4174, strictPort: true },
})
