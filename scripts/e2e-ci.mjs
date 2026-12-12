import { execSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import process from 'node:process'

const PORT = Number(process.env.E2E_PORT || 5181)
const BASE_URL = `http://localhost:${PORT}`
const DIST = path.resolve('dist/build/h5')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2'
}

const run = (command, options = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, {
      stdio: 'inherit',
      shell: true,
      ...options
    })

    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`${command} exited with code ${code}`))
      }
    })
  })

const createStaticServer = () =>
  http.createServer((request, response) => {
    const urlPath = decodeURIComponent((request.url || '/').split('?')[0])
    let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath)

    if (!filePath.startsWith(DIST)) {
      response.writeHead(403)
      response.end('Forbidden')
      return
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST, 'index.html')
    }

    const ext = path.extname(filePath)
    response.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream'
    })
    fs.createReadStream(filePath).pipe(response)
  })

const main = async () => {
  console.log('1/3 构建 H5...')
  await run('npm run build:h5')

  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    throw new Error(`未找到 ${DIST}/index.html`)
  }

  console.log('2/3 启动静态服务...')
  const server = createStaticServer()
  await new Promise((resolve) => server.listen(PORT, resolve))

  try {
    console.log('3/3 运行 E2E...')
    await run('node scripts/e2e.mjs', {
      env: {
        ...process.env,
        E2E_BASE_URL: BASE_URL
      }
    })
  } finally {
    server.closeAllConnections?.()
    await new Promise((resolve) => server.close(resolve))
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
