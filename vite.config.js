import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Markdown pages live one folder up (../universal and ../personal),
// so the dev server must be allowed to read outside this folder.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true, fs: { allow: ['..'] } },
})
