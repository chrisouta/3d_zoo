// Rebuild the stills and orthographic size plates from the same in-park meshes.
// The two HTML fixtures are intercepted locally. Nothing is added to the production app.
import { readFile, writeFile } from 'node:fs/promises'
import { browser, root, watch } from './browser.mjs'
import { profiles } from '../dist/profiles/sizes.js'
import { byId, exhibits } from '../dist/collection.js'
import assert from 'node:assert/strict'
const dist = new URL('../dist/', import.meta.url)
const zonesOnly = process.argv.includes('--zones')
const requested = process.argv.slice(2).filter((x) => x !== '--zones')
for (const id of requested) assert(Object.hasOwn(byId, id), 'Unknown exhibit ' + id)
const ids = requested.length ? requested : exhibits.map((e) => e.id)
const all = !requested.length
const b = await browser()
let errors = []
async function fixture(body, width, height) {
  const page = await b.newPage({ viewport: { width, height } })
  const uri = new URL('__fixture__.html', root).href
  errors.push(watch(page))
  await page.route(uri, (r) => r.fulfill({ contentType: 'text/html', body }))
  await page.goto(uri)
  await page.waitForFunction(() => window.ready)
  return page
}
const file = (key, src) => writeFile(new URL(key + '.webp', dist), Buffer.from(src, 'base64'))
async function outlines() {
  const body = await readFile(new URL('./shadow.html', import.meta.url), 'utf8')
  const out = { ...profiles }
  const p = await fixture(body, 1200, 750)
  for (const id of ids) {
    const { w, h, src } = await p.evaluate((id) => paint(id), id)
    await file('profiles/' + id, src)
    out[id] = [+w.toPrecision(6), +h.toPrecision(6)]
  }
  await p.close()
  await writeFile(
    new URL('profiles/sizes.js', dist),
    'export const profiles=' + JSON.stringify(out, null, 1) + '\n',
  )
}
const stage = `<!doctype html><meta charset="utf-8"><link rel="icon" href="assets/emblem.svg">
<style>*{margin:0}canvas{display:block;width:100vw;height:100vh}</style>
<canvas id="screen3d"></canvas><script type="module">
import {engine} from './engine.js'
await Promise.all(['16px Marcellus','16px "Noto Serif SC"','16px "Noto Sans SC"'].map(f=>document.fonts.load(f)))
window.zoo=engine(document.querySelector('#screen3d'),{mode:'high',motion:false,fixed:true})
window.ready=true
</script>`
async function save(p, i, id, name, quality = 0.837) {
  const pixels = await p.evaluate(
    async ([area, id, q]) => {
      await zoo.go(area, id)
      if (area === 21) zoo.look(3.21, 4.31, -4.32, 2.38, -8.71, 79)
      zoo.draw()
      return document.querySelector('#screen3d').toDataURL('image/webp', q).split(',')[1]
    },
    [i, id, quality],
  )
  await file('views/' + name, pixels)
}
async function views() {
  const areas = all ? Array.from({ length: 22 }, (_, i) => i) : [...new Set(ids.map((id) => byId[id].zone))]
  if (!all) areas.push(21)
  for (let j = 0; j < areas.length; j += 4) {
    const p = await fixture(stage, 1280, 760)
    for (const i of areas.slice(j, j + 4)) {
      await save(p, i, null, 'zone-' + i)
      if (!zonesOnly) for (const id of ids.filter((id) => byId[id].zone === i)) await save(p, i, id, id)
      console.log('Rendered', i)
    }
    await p.close()
  }
  if (areas.includes(0))
    for (const [name, w, h] of [
      ['arrival', 1920, 1080],
      ['arrival-mobile', 650, 1180],
    ]) {
      const p = await fixture(stage, w, h)
      await save(p, 0, null, name, 0.89)
      await p.close()
    }
}
try {
  if (!zonesOnly) await outlines()
  await views()
  assert.deepEqual(errors.flat(), [])
} finally {
  await b.close()
}
