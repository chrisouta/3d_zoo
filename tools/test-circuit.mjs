import { HUB, circuit, frames, paths, pointOn, publicId, junctions, links, bridges } from '../dist/delta.js'
// Exercise actual keyboard movement on either side of each transition.
// Also check that ambience stays silent until enabled, and suspends when muted.
import assert from 'node:assert/strict'
import { browser, root, watch } from './browser.mjs'
const b = await browser()
try {
  const p = await b.newPage({ viewport: { width: 936, height: 574 }, deviceScaleFactor: 1 })
  const errors = watch(p),
    logs = []
  p.on('response', (r) => {
    if (r.url().includes('sound/')) logs.push(r.url().split('/').pop())
  })
  await p.addInitScript(() => {
    const Base = window.AudioContext
    window.AudioContext = class extends Base {
      constructor() {
        super()
        window.ac = this
      }
      createBufferSource() {
        window.started = (window.started || 0) + 1
        return super.createBufferSource()
      }
    }
  })
  await p.goto(new URL('?quality=low', root).href)
  await p.waitForFunction(() => window.zoo?.ready && !zoo.static, null, { timeout: 52000 })
  assert.equal(logs.length, 0)
  await p.locator('.ambience').click()
  await p.waitForFunction(() => window.started >= 3, null, { timeout: 20000 })
  assert.equal(await p.evaluate(() => ac.state), 'running')
  console.log('ambience upon activation', logs)
  // Walk through each junction from an entering trail to a departing one.
  // The heading is sampled from the next few metres instead of assuming a regular polygon.
  const ids = process.argv.slice(2).map(Number)
  const visits = ids.length ? ids : circuit
  for (const id of visits) {
    const path = paths[id],
      f = frames[id]
    let next = links
      .filter((item) => !item.fork && item !== path && (item.from === path.to || item.to === path.to))
      .sort((a, b) => Number(a.from !== path.to) - Number(b.from !== path.to) || a.zone - b.zone)[0]
    const start = pointOn(path, path.length - 2.16)
    const dest = pointOn(next, next.from === path.to ? 2.89 : next.length - 2.89)
    const [x, z] = f.local(start[0], start[1]),
      [u, w] = f.local(dest[0], dest[1])
    await p.evaluate(
      async ([id, x, z, y, u, w]) => {
        if (zoo.zone !== id) await zoo.go(id)
        zoo.look(x, z, u, y, w, 63, y)
      },
      [id, x, z, start[2] - f.y + 1.65, u, w],
    )
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    try {
      await p.waitForFunction((j) => zoo.zone === j, next.zone, { timeout: 17000 })
    } finally {
      await p.keyboard.up('w')
      await p.keyboard.up('Shift')
    }
    const entered = await p.evaluate(() => [location.hash, zoo.stats.fps, zoo.pos.y, zoo.zones.live.size])
    assert.equal(entered[0], '#zone/' + publicId(next.zone))
    assert.ok(Math.abs(entered[2] - junctions[path.to][2] - 1.65) < 0.92)
    console.log(path.id, 'through', path.to, 'to', next.id, ...entered)
  }
  // Take a self-guided walk between districts, including all four spokes.
  const steps = ids.length ? [HUB, 0] : [HUB, 0, HUB, 8, 3, 5, 7, 9, HUB, 17, HUB]
  for (const id of steps) {
    const begin = Date.now()
    await p.evaluate((id) => {
      zoo.travel(id)
      zoo.journey.speed = 8
    }, id)
    await p.waitForFunction(() => !zoo.journey, null, { timeout: 120000 })
    const result = await p.evaluate(() => [
      zoo.zone,
      zoo.path,
      zoo.stats.textures,
      location.hash,
      document.body.classList.contains('roaming'),
    ])
    assert.equal(result[0], id)
    assert.equal(result[3], '#zone/' + publicId(id))
    assert.equal(result[4], false)
    console.log('Walked to', id, Date.now() - begin, 'ms', ...result)
  }
  await p.evaluate(() => zoo.travel(8))
  await p.keyboard.press('ArrowRight', { delay: 450 })
  await p.waitForFunction(() => !zoo.journey)
  await p.locator('.ambience').click()
  await p.waitForFunction(() => ac.state === 'suspended')
  console.log('audio off', logs, await p.evaluate(() => [ac.state, window.started]))
  assert.deepEqual(errors, [])
  console.log('OK')
} finally {
  await b.close()
}
