import assert from 'node:assert/strict'
import { browser, root, watch } from './browser.mjs'

// Compare two renders at the same simulation time. Removing the tanks must
// change the view through the door and the glass, but never the sky or lintel.
function inspect() {
  const room = zoo.zones.get(zoo.zone).root
  const tanks = room.children.filter((node) => node.userData.pool)
  const gl = zoo.stage.renderer.getContext()
  // Fractions of the WebGL framebuffer, measured from the bottom left.
  function changed(pose, x, y, w, h) {
    const { drawingBufferWidth: W, drawingBufferHeight: H } = gl
    const width = Math.floor(W * w)
    const height = Math.floor(H * h)
    function pixels() {
      zoo.look(...pose)
      const data = new Uint8Array(width * height * 4)
      gl.readPixels(x * W, y * H, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data)
      return data
    }
    const a = pixels()
    room.remove(...tanks)
    const b = pixels()
    room.add(...tanks)
    let count = 0
    for (let i = 0; i < a.length; i += 4) {
      const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])
      // Ignore small shading changes along post-processed edges.
      if (delta > 3 * 16) count++
    }
    return Number((count / (width * height)).toFixed(5))
  }
  const glass = changed([0, 0, 0, 3, -10, 63], 0.25, 0.25, 0.5, 0.5)
  return [-1, 1].map((s) => ({
    side: s,
    sky: changed([40 * s, 0, 20 * s, 13, 10 * s, 82], 0, 0.6, 1, 0.4),
    flank: changed([40 * s, 0, 20 * s, 9, 4, 82], s > 0 ? 0 : 0.8, 0.3, 0.2, 0.7),
    lintel: changed([34.39 * s, 1.9, 34.49 * s, 13, -4, 82], 0.4, 0.35, 0.2, 0.3),
    door: changed([36 * s, 0, 17 * s, 2, 0, 55], 0.32, 0.25, 0.36, 0.5),
    glass,
  }))
}

const b = await browser()
try {
  const p = await b.newPage({ viewport: { width: 720, height: 420 } })
  const errors = watch(p)
  await p.goto(new URL('?quality=high#zone/8', root).href)
  await p.waitForFunction(() => window.zoo?.ready)
  await p.evaluate(() => zoo.stop())
  const results = []
  for (const zone of [7, 19, 20, 6, 9]) {
    await p.evaluate((i) => zoo.go(i), zone)
    for (const result of await p.evaluate(inspect)) results.push({ zone, ...result })
  }
  console.table(results)
  assert.deepEqual(errors, [])
  for (const { zone, side, sky, flank, lintel, door, glass } of results) {
    const where = 'Zone ' + zone + ', side ' + side
    assert.ok(Math.max(sky, flank, lintel) < 0.001, where + ' leaked water outside the viewing area')
    assert.ok(door > 0.03 && glass > 0.25, where + ' lost its aquarium view')
  }
} finally {
  await b.close()
}
