import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const root = resolve(repoRoot, 'public')
const webManifestPath = resolve(repoRoot, 'config/web-manifest.json')
const port = Number(process.env.PORT || 4173)

const types = {
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8'
}

const server = createServer((request, response) => {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://127.0.0.1:${port}`).pathname)
  } catch {
    response.writeHead(400).end('Bad request')
    return
  }

  if (pathname === '/manifest.json' && !existsSync(resolve(root, 'manifest.json'))) {
    response.setHeader('Content-Type', 'application/manifest+json; charset=utf-8')
    createReadStream(webManifestPath).pipe(response)
    return
  }

  const aman = normalize(pathname).replace(/^([/\\]|\.\.[/\\])+/, '')
  let filePath = resolve(root, `.${pathname.startsWith('/') ? pathname : `/${aman}`}`)

  if (!filePath.startsWith(root)) {
    response.writeHead(403).end('Forbidden')
    return
  }

  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html')
  }

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404).end('Not found')
    return
  }

  response.setHeader('Content-Type', types[extname(filePath).toLowerCase()] || 'application/octet-stream')
  createReadStream(filePath).pipe(response)
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Melayani ${root} di http://127.0.0.1:${port}`)
})
