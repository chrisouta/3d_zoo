// Exercise the live controllers at multiple times. A second render removes
// environment, camera tracking and travel so they cannot mask a motionless rig.
// Set MOTION_DIR to keep filmstrips from the actual close-up and sampled stats.
import { browser, root, watch } from './browser.mjs'
import { byId, exhibits } from '../dist/collection.js'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const directory = process.env.MOTION_DIR
if (directory) await mkdir(directory, { recursive: true })
const ids = process.argv.slice(2)
for (const name of ids) assert(Object.hasOwn(byId, name), 'Unknown species ' + name)
const list = ids.length ? exhibits.filter((e) => ids.includes(e.id)) : exhibits
const zones = [...new Set(list.map((e) => e.zone))]
const mode = process.env.ZOO_QUALITY === 'low' ? 'low' : 'high'
const body = `<!doctype html><link rel="icon" href="assets/emblem.svg">
<style>*{margin:0}canvas{display:block;width:100vw;height:100vh}</style>
<canvas id="screen3d"></canvas><script type="module">
import {engine} from './engine.js'
import * as T from './three.module.min.js'
import {time} from './space.js'
import {setForeground} from './optics.js'
window.fixture={T,time,setForeground,zoo:engine(document.querySelector('canvas'),{mode:'${mode}',motion:false,fixed:true})}
</script>`
async function measure([id, zone, images]) {
  const { T, time, zoo, setForeground } = window.fixture
  const { renderer, camera } = zoo.stage
  const scene = new T.Scene()
  const key = new T.DirectionalLight(0xfffaf0, 2.4)
  key.position.set(-5, 7, 3)
  scene.add(key, new T.HemisphereLight(0xfffbff, 0xdeddec, 1.9))
  scene.background = new T.Color(0x899da6)
  await zoo.go(zone, id)
  zoo.draw()
  const { pivot } = zoo.focus
  // Check generated geometry in the running engine. This includes the near
  // models, their new plumage and face parts, and imported skin attributes.
  let surfaces = 0,
    triangles = 0,
    vertices = 0
  pivot.traverseVisible((node) => {
    if (!node.isMesh) return
    const { index, attributes } = node.geometry
    const n = attributes.position.count
    const label = id + ' / ' + (node.name || node.geometry.type)
    for (const [key, a] of Object.entries(attributes)) {
      if (a.isInstancedBufferAttribute) continue
      if (a.count !== n) throw Error('Mismatched ' + key + ' in ' + label)
      if (a.array instanceof Float32Array) {
        const arr = a.array
        for (let i = 0; i < arr.length; i++)
          if (!Number.isFinite(arr[i])) throw Error('Invalid ' + key + ' in ' + label + ' at ' + i)
      }
    }
    if (index) {
      for (let i = 0; i < index.count; i++) {
        if (index.array[i] >= n) throw Error('Index outside mesh in ' + label)
      }
    }
    if (node.isSkinnedMesh) {
      const ids = attributes.skinIndex,
        weights = attributes.skinWeight
      for (let i = 0; i < n; i++) {
        let sum = 0
        for (let j = 0; j < 4; j++) {
          const weight = weights.getComponent(i, j)
          if (weight < 0 || ids.getComponent(i, j) >= node.skeleton.bones.length)
            throw Error('Invalid joint in ' + label + ' at ' + i)
          sum += weight
        }
        if (Math.abs(sum - 1) > 0.021)
          throw Error('Non-unit skin weights ' + sum + ' in ' + label + ' at ' + i)
      }
    }
    surfaces++
    triangles += (index?.count ?? n) / 3
    vertices += n
  })
  if (!surfaces || !vertices || !triangles) throw Error('No visible model for ' + id)
  const cam = camera.clone()
  pivot.matrixWorld
    .clone()
    .invert()
    .multiply(camera.matrixWorld)
    .decompose(cam.position, cam.quaternion, cam.scale)
  cam.updateMatrixWorld(true)
  const strip = document.createElement('canvas'),
    w = 240,
    h = 144
  strip.width = w * 6
  strip.height = h + 20
  const x = strip.getContext('2d')
  x.fillStyle = '#182a2d'
  x.fillRect(0, h, strip.width, 20)
  x.font = '14px monospace'
  x.fillStyle = '#ffffff'
  const sample = document.createElement('canvas')
  sample.width = 400
  sample.height = 240
  const ctx = sample.getContext('2d', { willReadFrequently: true })
  // The park and isolated render share one renderer. Three can reuse a
  // skeleton uploaded by the shadow pass in the same frame. Refresh it
  // when moving a rig between world space and the isolated origin.
  const skeletons = new Set()
  pivot.traverse((o) => {
    if (o.isSkinnedMesh) skeletons.add(o.skeleton)
  })
  const getPose = () => {
    const parent = pivot.parent,
      auto = pivot.matrixAutoUpdate,
      visible = pivot.visible
    const saved = pivot.matrix.clone()
    scene.add(pivot)
    pivot.matrixAutoUpdate = false
    pivot.matrix.identity()
    pivot.visible = true
    scene.updateMatrixWorld(true)
    pivot.traverse((o) => {
      if (!o.matrixWorld.elements.every(Number.isFinite))
        throw Error('Non-finite transform ' + id + ' / ' + o.name)
    })
    for (const rig of skeletons) rig.update()
    // The close-up trims scenery with a plane in park coordinates. The next draw restores it.
    setForeground(cam)
    renderer.render(scene, cam)
    ctx.drawImage(renderer.domElement, 0, 0, sample.width, sample.height)
    parent.add(pivot)
    pivot.matrixAutoUpdate = auto
    pivot.matrix.copy(saved)
    pivot.visible = visible
    pivot.updateMatrixWorld(true)
    for (const rig of skeletons) rig.update()
    return ctx.getImageData(0, 0, sample.width, sample.height).data
  }
  function count(a, b) {
    let n = 0
    for (let i = 0; i < a.length; i += 4)
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 8)
        n++
    return n
  }
  const times = [0, 0.18, 0.52, 1.04, 1.83, 2.69, 3.8, 5.67, 7.88, 10.36, 13.69, 17.22]
  let last = 0,
    start,
    end,
    held = 0
  const values = []
  for (const [k, t] of times.entries()) {
    zoo.draw(t - last)
    last = t
    if (images && !(k % 2)) {
      const left = w * (k / 2)
      x.drawImage(renderer.domElement, left, 0, w, h)
      x.fillText(id + '  +' + t + ' s', left + 7, h + 15)
    }
    end = getPose()
    if (k === 0) start = end
    else values.push(count(end, start))
  }
  zoo.still = true
  const stop = time.value
  zoo.draw(0.42)
  held = count(end, getPose())
  if (time.value !== stop) throw Error('Pause drift ' + id)
  zoo.still = false
  for (const rate of [0.25, 0.5, 1]) {
    zoo.playback = rate
    const before = time.value
    zoo.draw(0.4)
    if (Math.abs(time.value - before - 0.4 * rate) > 1e-6) throw Error('Playback rate ' + id)
  }
  return {
    id,
    zone,
    surfaces,
    vertices,
    triangles,
    values,
    held,
    peak: Math.max(...values),
    image: images ? strip.toDataURL('image/jpeg', 0.91).split(',')[1] : null,
  }
}
const b = await browser(),
  reports = [],
  errors = []
try {
  for (let k = 0; k < zones.length; k += 4) {
    const p = await b.newPage({ viewport: { width: 640, height: 384 } })
    const uri = new URL('__motion__.html', root).href
    errors.push(watch(p))
    await p.route(uri, (r) => r.fulfill({ contentType: 'text/html', body }))
    await p.goto(uri)
    await p.waitForFunction(() => window.fixture)
    for (const { id, zone } of list.filter((e) => zones.slice(k, k + 4).includes(e.zone))) {
      const { image, ...row } = await p.evaluate(measure, [id, zone, !!directory])
      reports.push(row)
      if (directory) await writeFile(join(directory, id + '.jpg'), Buffer.from(image, 'base64'))
      console.log(id, row.peak, row.held)
    }
    await p.close()
  }
  if (directory) await writeFile(join(directory, 'poses.json'), JSON.stringify(reports, null, 2))
  assert.deepEqual(errors.flat(), [])
  assert.equal(reports.length, list.length)
  assert.deepEqual(
    reports.filter((s) => s.peak < 5 || s.held > 3),
    [],
  )
  console.log(reports.length, 'individually changing poses, stable pause and correct playback rates')
} finally {
  await b.close()
}
