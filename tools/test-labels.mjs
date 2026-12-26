import assert from 'node:assert/strict'
import { browser, root, watch } from './browser.mjs'

// Advance the normal animation loop. Explicit zoo.draw() forces a refresh and
// would mask regressions such as markers updating only every third frame.
async function pan(mode) {
  const { hamlets } = await import('./delta.js')
  const { mark } = await import('./atlas.js')
  const { v, clamp } = await import('./space.js')
  const previous = new Map()
  const sky = mode === 'aerial' || mode === 'district'
  const mobile = innerWidth < 700
  let checked = 0,
    visible = 0,
    pairs = 0,
    maxError = 0
  function match(id, dx, dy, tolerance = 0.06) {
    const err = Math.hypot(dx, dy)
    if (!(err <= tolerance))
      throw Error(mode + ' / ' + id + ' drifted ' + err.toFixed(3) + ' px on frame ' + zoo.frame)
    maxError = Math.max(maxError, err)
  }
  for (let n = 0; n < 24; n++) {
    // Sweep back through the same screen positions; a label must not switch
    // anchoring sides when its subject crosses the middle of the viewport.
    const delta = n < 12 ? 1 : -1
    const yaw = sky ? 0.018 : mode === 'screen' ? 0.008 : mobile ? -0.016 : 0.015
    const frame = zoo.frame
    zoo.drag(delta * yaw, delta * 0.002)
    for (let k = 0; zoo.frame === frame; k++) {
      if (k === 75) throw Error('No new animation frame')
      await new Promise(requestAnimationFrame)
    }
    if (sky) {
      for (const pin of document.querySelectorAll('.skyTag')) {
        const id = pin.dataset.action
        const i = +id.split('/')[1]
        const [x, z, y] = mode === 'district' ? mark(i) : [...hamlets[i].place, 4]
        const anchor = zoo.project(v(x, y, z))
        const b = pin.getBoundingClientRect()
        match(
          id,
          b.left + b.width * 0.5 - clamp(anchor.x, mobile ? 50 : 66, innerWidth - (mobile ? 50 : 66)),
          b.top + b.height * 0.85 - clamp(anchor.y, mobile ? 83 : 101, innerHeight - 48),
        )
        const prev = previous.get(id)
        if (prev?.frame === frame) {
          if (prev.node !== pin) throw Error('Lost aerial button identity: ' + id)
          pairs++
        }
        previous.set(id, { node: pin, frame: zoo.frame })
        checked++
      }
      continue
    }
    const block = zoo.zones.get(zoo.zone)
    for (const h of zoo.hints) {
      if (h.landmark && h.id !== 'talk/0') continue
      const center = h.landmark ? block.root.localToWorld(block.reader.anchor.clone()) : h.e.position()
      const pt = zoo.project(center)
      match(h.id, h.x - pt.x, h.y - pt.y)
      checked++
    }
    for (const tag of document.querySelectorAll('#markers .tag')) {
      const id = tag.dataset.id
      const h = zoo.hints.find((p) => p.id === id && p.e.first)
      if (!h) throw Error('Stale marker ' + id)
      if (mode === 'screen' ? id !== 'talk/0' : h.landmark) continue
      const rect = tag.getBoundingClientRect()
      const x = rect.left - h.x,
        y = rect.top - h.y
      const prev = previous.get(id)
      if (prev?.frame === frame) {
        if (prev.node !== tag) throw Error('Lost marker identity: ' + id)
        // The layout offset may grow with the animal's projected size, but
        // motion of the subject itself must pass through on the same frame.
        const slack = 1.3 * (Math.abs(h.r - prev.r) + Math.abs(h.h - prev.h))
        match(id, x - prev.x, y - prev.y, 0.06 + slack)
        pairs++
      }
      previous.set(id, { x, y, r: h.r, h: h.h, node: tag, frame: zoo.frame })
      visible++
    }
  }
  return { checked, visible, pairs, maxError }
}

const b = await browser()
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage(
      mobile
        ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
        : { viewport: { width: 1344, height: 791 } },
    )
    const errors = watch(p)
    await p.goto(new URL('?lang=zh', root).href)
    await p.waitForFunction(() => window.zoo?.ready)
    assert.equal(await p.evaluate(() => !!zoo.static), false)
    await p.locator('#markers .tag').first().waitFor()
    for (const mode of ['animals', 'screen', 'aerial', 'district']) {
      if (mode === 'screen') {
        await p.evaluate(() => {
          location.hash = 'screen/0'
        })
        await p.locator('#markers [data-id="talk/0"]').waitFor()
      }
      if (mode === 'aerial') {
        await p.locator('[data-action="sky"]:visible').first().click()
        await p.locator('#skyPins .skyTag').first().waitFor()
      }
      if (mode === 'district') {
        await p.locator('#skyPins [data-action="sector/3"]').click()
        await p.locator('#skyPins [data-action^="visit/"]').first().waitFor()
      }
      const result = await p.evaluate(pan, mode)
      console.log(mobile ? 'touch' : 'desktop', mode, result)
      assert.ok(result.checked >= 20 && result.pairs >= 16, 'Insufficient consecutive marker samples')
    }
    assert.deepEqual(errors, [])
    await p.close()
  }
} finally {
  await b.close()
}
