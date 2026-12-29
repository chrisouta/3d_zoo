import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, extname } from 'node:path'

const root = fileURLToPath(new URL('./dist/', import.meta.url))
const args = process.argv.slice(2)
const option = (name, value) =>
  args.find((v) => v.startsWith(name + '='))?.slice(name.length + 1) ||
  (args.includes(name) ? args[args.indexOf(name) + 1] || value : value)
const port = Number(option('--port', process.env.PORT || 4173))
const host = option('--host', '127.0.0.1')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.bin': 'application/octet-stream',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost/').pathname)
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(root) || !['HEAD', 'GET'].includes(req.method)) throw new Error('Not found')
    const content = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': content.length,
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(req.method === 'HEAD' ? undefined : content)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' })
    res.end('Not found')
  }
})
server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e
  console.error('Port ' + port + ' is in use. Try: npm start -- --port ' + (port + 1))
  process.exit(1)
})
server.listen(port, host, () => console.log('Wild Isle Zoo · http://' + host + ':' + port + '/'))
