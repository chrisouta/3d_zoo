import { approach, gapWidth } from './sea-door.js'
import { lecture } from './commons.js'
import { buildPortal } from './den-portal.js'
export { onPath } from './navigation.js'
import { HUB, isSea, isGallery } from './delta.js'
import { distances } from './navigation.js'
import { observer } from './screening.js'
import { releaseModels } from './specimen.js'
import * as T from './three.module.min.js'
import {
  precinct,
  deferHidden,
  group,
  point,
  local,
  PI,
  turn,
  clamp,
  cycle,
  v,
  half,
  radius,
  waitImages,
  lite,
} from './space.js'
import { promenade } from './promenade.js'
import { areas } from './plan.js'
import { stops, byId } from './collection.js'
import { pavilionRadius } from './lagoon.js'
import { populateLand } from './range-build.js'
async function build(block) {
  let { i, root } = block
  const list = stops[i]
  const room = areas[i].room
  if (room === 'land') {
    const arch = (block.arch = group(root))
    promenade(arch, i, list)
    block.portal = buildPortal(arch, i, 0)
    if (block.portal)
      block.portal.group.traverse((m) => {
        if (m.isMesh) m.userData.link = 'den/' + block.portal.id
      })
    await populateLand(block, i)
  } else if (room === 'glass') {
    const { buildHall } = await import('./vitrines.js')
    await buildHall(block, i)
  } else {
    const { oceans } = await import('./aquarium.js')
    await oceans(block, i)
  }

  lecture(block)
  block.step(0, 0)
  await waitImages()
  root.updateWorldMatrix(true, true)
  root.traverse((n) => {
    if (n.userData.link && n.isMesh) block.signs.push(n)
  })
  block.cull = observer(block)
  block.complete = true
  return block
}
function sectorBlock(i) {
  const root = deferHidden(precinct(i)),
    entries = [],
    frames = [],
    primary = {},
    signs = []
  const block = {
    i,
    root,
    frames,
    entries,
    primary,
    signs,
    complete: false,
    disposed: false,
    onFrame(fn) {
      frames.push(fn)
    },
    locate(id, pivot, first, src, size, opt = {}) {
      const mark = {
        id,
        zone: i,
        pivot,
        first,
        src,
        size,
        opt,
        info: byId[id],
        center: v(),
        visible: true,
        position() {
          pivot.updateWorldMatrix(true, false)
          return this.center.copy(src).applyMatrix4(pivot.matrixWorld)
        },
      }
      entries.push(mark)
      if (first) primary[id] = mark
      return mark
    },
    step(dt, t) {
      for (let f of frames) f(dt, t)
    },
    release() {
      block.disposed = true
      block.portal?.inside?.dispose()
      releaseModels(root)
      root.removeFromParent()
      root.userData.disposed = true
      const pending = new Set()
      root.traverse((m) => {
        if (m.isInstancedMesh && m.dispose) pending.add(m)
        if (m.isSkinnedMesh && m.skeleton?.boneTexture) pending.add(m.skeleton.boneTexture)
        if (m.userData.localMap && m.material?.map) pending.add(m.material.map)
        if (m.material?.map?.userData.local) pending.add(m.material.map)
        if (m.material?.bumpMap?.userData.local) pending.add(m.material.bumpMap)
        if (m.customDepthMaterial) pending.add(m.customDepthMaterial)
        if (m.geometry && !m.geometry.userData.shared) pending.add(m.geometry)
        if (m.material && !m.material.userData.shared) pending.add(m.material)
      })
      for (let d of pending) d.dispose()
      root.clear()
    },
  }
  root.userData.borrowed = new Set()
  root.visible = false
  return block
}
export function areasManager(scene) {
  const live = new Map()
  let counter = 0,
    active = 0
  function unload() {
    const extra = Array.from(live.values()).filter((b) => b.i !== active && b.complete && !b.pending)
    extra.sort((a, b) => b.age - a.age)
    while (extra.length > (lite ? 1 : 2)) {
      const block = extra.pop()
      live.delete(block.i)
      block.release()
    }
  }
  function request(i) {
    if (i === HUB) return Promise.resolve(null)
    let block = live.get(i)
    if (!block) {
      block = sectorBlock(i)
      live.set(i, block)
      block.job = build(block)
        .then((b) => {
          scene.add(b.root)
          return b
        })
        .catch((e) => {
          live.delete(i)
          block.release()
          throw e
        })
    }
    block.age = ++counter
    return block.job
  }
  function get(i) {
    return live.get(i)
  }
  let fetching = 0
  function stream(i, pos, heading, arm, move) {
    if (fetching) return
    let near = distances(pos.x, pos.z)
    const choices = near.filter(([k, d]) => k !== i && d < (lite ? 34 : 43)).slice(0, lite ? 1 : 2)
    for (const [k] of choices) if (live.has(k)) live.get(k).age = ++counter
    const upcoming = choices.find(([k]) => !live.has(k))
    if (!upcoming) return
    fetching++
    request(upcoming[0])
      .catch((e) => console.warn('Approach', e))
      .finally(() => {
        fetching--
        unload()
      })
  }
  function prepare(i) {
    active = i
    if (live.has(i)) live.get(i).age = ++counter
    unload()
  }
  function show(i, p, arm, view, dt, t, facing, overhead = false) {
    const near = []
    const x = isSea(i) || isGallery(i) ? Math.abs(local(i, p).x) : Infinity
    const interior = (isSea(i) && x < approach) || (isGallery(i) && x < 27.44)
    for (let b of live.values()) {
      if (!b.complete) continue
      const j = b.i
      const spot = local(j, p)
      const same = j === i
      let visible =
        !overhead &&
        (same ||
          (!view &&
            !interior &&
            Math.hypot(Math.max(0, Math.abs(spot.x) - 34), spot.z) < (isSea(j) ? 18 : 40)))
      b.root.visible = visible
      if (!visible) continue
      if (b.arch) b.arch.visible = !view
      if (areas[j].room === 'sea') {
        const open = same && gapWidth(x) > 0
        for (let tank of b.root.children)
          if (tank.userData.pool) {
            tank.visible = view ? tank === view.opt.tank : open
            for (let corner of tank.children) if (corner.userData.front) corner.visible = !!view
          }
      }
      b.step(dt, t)
      b.visitors?.(dt, t, spot)
      near.push(j)
    }
    return near
  }
  function cull(camera, view) {
    for (let b of live.values()) if (b.complete && b.root.visible) b.cull(camera, view)
  }
  async function visit(i) {
    const task = request(i),
      b = live.get(i)
    if (b) b.pending = (b.pending || 0) + 1
    try {
      return await task
    } finally {
      if (b) b.pending--
    }
  }
  return { live, request, get, stream, show, prepare, cull, visit }
}
