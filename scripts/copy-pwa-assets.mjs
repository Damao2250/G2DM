import fs from 'node:fs'
import path from 'node:path'

const outDir = path.resolve('dist/build/h5')
const publicDir = path.resolve('public')

fs.mkdirSync(outDir, { recursive: true })

for (const file of ['manifest.webmanifest', 'sw.js']) {
  fs.copyFileSync(path.join(publicDir, file), path.join(outDir, file))
}

console.log('Copied PWA assets to dist/build/h5')
