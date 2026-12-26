// Optional Playwright helper. Only used for verification and asset rendering.
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
export const root = new URL(process.env.ZOO_URL || 'http://127.0.0.1:4173/')
export async function browser() {
  const args = process.env.CHROME_ARGS?.split(/\s+/).filter(Boolean) || []
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args })
  const page = await b.newPage()
  // Warm up the browser's graphics process so slow driver start is not mistaken for a failed scene.
  const version = await page.evaluate(async () => {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return 'WebGL 2 unavailable'
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    await new Promise((ok) => {
      canvas.addEventListener('webglcontextlost', (e) => e.preventDefault())
      canvas.addEventListener('webglcontextrestored', () => setTimeout(ok, 380))
      function draw() {
        gl.clear(gl.COLOR_BUFFER_BIT)
        requestAnimationFrame(draw)
      }
      draw()
      setTimeout(ok, 3300)
    })
    return name
  })
  console.log(version)
  await page.close()
  return b
}
export function watch(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 480))
  })
  page.setDefaultTimeout(50000)
  return errors
}
