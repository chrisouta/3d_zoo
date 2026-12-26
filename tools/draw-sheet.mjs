import { browser, root, watch } from './browser.mjs'
import { readFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
const dir = path.resolve(process.env.PLAN_DIR || 'output')
await mkdir(dir, { recursive: true })
const b = await browser()
try {
  const frame = await b.newPage({ viewport: { width: 1180, height: 716 } })
  const errors = watch(frame)
  await frame.goto(new URL('?lang=zh&quality=high#zone/13', root).href)
  await frame.waitForFunction(() => window.zoo?.ready && !zoo.static)
  const files = await frame.evaluate(async () => {
    const { links, frames, pointOn } = await import('./delta.js')
    const result = {}
    zoo.stop()
    zoo.still = true
    function save(key) {
      const src = document.querySelector('#world').toDataURL('image/webp', 0.91)
      result[key] = src.split(',')[1]
    }
    async function pathView(id, t, field, rise = 0) {
      const path = links.find((e) => e.id === id),
        f = frames[path.zone]
      await zoo.go(path.zone)
      const d = path.length * t
      const a = pointOn(path, d),
        b = pointOn(path, d + 8.54)
      const [x, z] = f.local(...a),
        [u, w] = f.local(...b)
      zoo.look(x, z, u, b[2] - f.y + 1.32 + rise, w, field, a[2] - f.y + 1.65)
    }
    await zoo.base.boards()
    zoo.look(3.21, 4.31, -4.32, 2.38, -8.71, 79)
    save('pavilion')
    await pathView('WL', 0.445, 59, 0.52)
    save('gate')
    await pathView('spur3', 0.31, 73, 0.78)
    save('canopy')
    return result
  })
  await frame.close()
  const p = await b.newPage({ viewport: { width: 1600, height: 1080 }, deviceScaleFactor: 1.75 })
  const logs = watch(p)
  const src = await readFile(new URL('./visitor-map.html', import.meta.url), 'utf8')
  for (const [name, data] of Object.entries(files))
    await p.route(new URL(name + '.webp', root).href, (r) =>
      r.fulfill({ contentType: 'image/webp', body: Buffer.from(data, 'base64') }),
    )
  await p.route('**/sheet.html', (r) => r.fulfill({ contentType: 'text/html', body: src }))
  await p.emulateMedia({ media: 'print' })
  await p.goto(new URL('sheet.html', root).href)
  await p.waitForFunction(() => window.ready)
  const info = await p.evaluate(async (base) => {
    await Promise.all([...document.images].map((e) => e.decode()))
    await document.fonts.ready
    for (const a of document.links) a.href = new URL(a.getAttribute('href'), base).href
    const gap = (box, end) =>
      document.querySelector(end).getBoundingClientRect().top -
      document.querySelector(box).getBoundingClientRect().bottom
    return [
      gap('.layout', '#one .foot'),
      gap('#trips', '#two .foot'),
      document.links.length,
      document.body.scrollWidth,
    ]
  }, process.env.PUBLIC_ZOO || root.href)
  console.log('Footer clearance, link count, width', info)
  assert.deepEqual([...errors, ...logs], [])
  assert(info[0] > 0 && info[1] > 0 && info[3] <= 1600)
  await p.locator('#one').screenshot({ path: path.join(dir, 'wild-isle-overview.png') })
  // Keep the captions, ink and clickable paths as vectors. Give Chromium
  // JPEGs for the image layers so it can embed them directly in the PDF.
  await p.evaluate(async () => {
    const background = document.querySelector('.atlas image')
    const map = new Image()
    map.src = background.getAttribute('href')
    const paper = document.createElement('canvas')
    async function jpeg(img, width, q) {
      await img.decode()
      paper.width = Math.min(width, img.naturalWidth)
      paper.height = Math.round((paper.width * img.naturalHeight) / img.naturalWidth)
      const brush = paper.getContext('2d')
      brush.fillStyle = '#fffdf8'
      brush.fillRect(0, 0, paper.width, paper.height)
      brush.imageSmoothingQuality = 'high'
      brush.drawImage(img, 0, 0, paper.width, paper.height)
      return paper.toDataURL('image/jpeg', q)
    }
    const url = await jpeg(map, Infinity, 0.949)
    await new Promise((ok, fail) => {
      background.addEventListener('load', ok, { once: true })
      background.addEventListener('error', fail, { once: true })
      background.setAttribute('href', url)
    })
    for (const img of document.querySelectorAll('img.photo')) {
      img.src = await jpeg(img, 1000, 0.919)
      await img.decode()
    }
  })
  await p.pdf({ path: path.join(dir, 'wild-isle-map.pdf'), preferCSSPageSize: true, printBackground: true })
} finally {
  await b.close()
}
