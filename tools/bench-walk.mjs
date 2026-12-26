import { browser, root, watch } from './browser.mjs'
import assert from 'node:assert/strict'

// Fixed paths at 60 simulation steps/s. A single-pixel read waits for GPU
// completion. These are frame costs, independent of the display refresh rate.
async function measure([zone, path]) {
  if (zoo.zone !== zone) await zoo.go(zone)
  const r = zoo.stage.renderer
  const gl = r.getContext(),
    pixel = new Uint8Array(4)
  const render = r.render
  let faces = 0,
    calls = 0
  r.render = function (...args) {
    render.apply(this, args)
    faces += r.info.render.triangles
    calls += r.info.render.calls
  }
  function frame(t, dt) {
    const turn = 2 * Math.PI * t
    if (path === 'entrance') {
      const x = 42 - 12 * t
      zoo.look(x, 0, x - 10, 4 + 2 * Math.cos(turn), 4 * Math.sin(turn), 72, 1.65, dt)
    } else {
      const x = path === 'reef' ? 8 * t : 0
      zoo.look(x, 0, x + 10 * Math.sin(turn), 1.85 + 1.6 * Math.cos(turn), -10 * Math.cos(turn), 65, 1.65, dt)
    }
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
  }
  try {
    for (let i = 0; i < 24; i++) {
      await new Promise(requestAnimationFrame)
      frame(i / 24, 0)
    }
    const costs = []
    calls = faces = 0
    const frames = 150
    for (let i = 0; i < frames; i++) {
      await new Promise(requestAnimationFrame)
      const start = performance.now()
      frame(i / frames, 1 / 60)
      costs.push(performance.now() - start)
    }
    costs.sort((a, b) => a - b)
    const at = (p) => Number(costs[Math.floor(p * frames)].toFixed(2))
    return {
      path,
      medianMs: at(0.5),
      p95Ms: at(0.95),
      calls: Math.round(calls / frames),
      triangles: Math.round(faces / frames),
    }
  } finally {
    r.render = render
  }
}
const b = await browser()
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = watch(page)
  const mode = process.env.ZOO_QUALITY === 'low' ? 'low' : 'high'
  await page.goto(new URL('?lang=zh&quality=' + mode + '#zone/8', root).href)
  await page.waitForFunction(() => window.zoo?.ready && !zoo.busy)
  await page.evaluate(() => zoo.stop())
  const rows = []
  for (const entry of [
    [7, 'entrance'],
    [7, 'ocean'],
    [6, 'reef'],
    [0, 'savanna'],
  ])
    rows.push(await page.evaluate(measure, entry))
  console.log(mode, '1440 × 900')
  console.table(rows)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
