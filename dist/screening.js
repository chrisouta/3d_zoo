import * as T from './three.module.min.js'
import { doorPlanes } from './sea-door.js'
import { v, lite, deferHidden } from './space.js'
// Retain one instanced draw per material. Compact the transforms of plants and
// rocks against the camera planes, with a margin for the sun and reflections.
function fitsOpening(edges, sphere) {
  if (edges)
    for (const plane of edges) if (plane.distanceToPoint(sphere.center) < -sphere.radius) return false
  return true
}
function plot(batch) {
  if (!batch.boundingSphere) batch.computeBoundingSphere()
  const g = batch.geometry
  if (!g.boundingSphere) g.computeBoundingSphere()
  const matrices = batch.instanceMatrix.array.slice(),
    colors = batch.instanceColor?.array.slice()
  const count = batch.count,
    temp = new T.Matrix4(),
    used = new Int32Array(count).fill(-1)
  const fixed = new Array(count)
  for (let i = 0; i < count; i++) {
    batch.getMatrixAt(i, temp)
    temp.premultiply(batch.matrixWorld)
    let sphere = g.boundingSphere.clone().applyMatrix4(temp)
    sphere.radius = sphere.radius * (batch.castShadow ? 1.56 : 1.14) + 0.23
    fixed[i] = sphere
  }
  const draws = g.index?.count ?? g.attributes.position.count
  const visibleArea = draws > 1100 && lite ? 0.0047 : 0
  return (frustum, camera, edges) => {
    let n = 0
    let fresh = false
    for (let i = 0; i < count; i++) {
      const shape = fixed[i]
      if (!frustum.intersectsSphere(shape) || !fitsOpening(edges, shape)) continue
      if (
        visibleArea &&
        shape.center.distanceToSquared(camera.position) * visibleArea ** 2 > shape.radius ** 2
      )
        continue
      if (used[n] !== i) {
        fresh = true
        used[n] = i
        for (let k = 0; k < 16; k++) batch.instanceMatrix.array[n * 16 + k] = matrices[i * 16 + k]
        if (colors) for (let k = 0; k < 3; k++) batch.instanceColor.array[n * 3 + k] = colors[3 * i + k]
      }
      n++
    }
    if (fresh) {
      batch.instanceMatrix.needsUpdate = true
      if (colors) batch.instanceColor.needsUpdate = true
    }
    batch.count = n
    batch.visible = n > 0
  }
}
export function observer(block) {
  const groups = []
  const tanks = block.root.children.filter((n) => n.userData.window)
  block.root.traverse((o) => {
    if (
      o.isInstancedMesh &&
      o.userData.nursery &&
      o.count > (tanks.length ? 1 : 5) &&
      o.geometry.attributes.position.count > 300
    ) {
      groups.push(plot(o))
    }
  })
  const units = block.root.children.filter((n) => n.userData.case)
  for (const unit of units) deferHidden(unit)
  const gallery = new T.Frustum()
  const frustum = new T.Frustum(),
    m = new T.Matrix4()
  const ball = new T.Sphere(),
    centre = v(),
    delta = v(),
    toward = v()
  return (camera, view) => {
    frustum.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const walking = tanks.length > 0 && !view
    const edges = walking ? doorPlanes(camera, block.root) : null
    if (walking) {
      gallery.setFromProjectionMatrix(m.multiply(block.root.matrixWorld))
      for (const tank of tanks)
        if (tank.visible && !gallery.intersectsBox(tank.userData.window)) tank.visible = false
    }
    for (let unit of units) {
      const record = block.primary[unit.userData.link],
        site = record.info.site
      ball.center.copy(record.position())
      ball.radius = Math.max(site.w, site.d, site.h) * 0.946 + 0.148
      unit.visible = view ? record === view : frustum.intersectsSphere(ball)
      // Above a few dozen metres the 8 mm and 15 mm residents take up less
      // than a pixel. The physical cabinets, habitat photographs and signs remain.
      if (unit.visible && !view && !site.opt.anatomy) {
        record.pivot.visible =
          ball.center.distanceTo(camera.position) < Math.max(lite ? 13 : 18, record.size.length() * 104)
      }
      if (view && record === view) record.pivot.visible = true
      for (let child of unit.children) if (child.userData.scenery) child.visible = !!view
    }
    let dist = 0
    if (view) {
      centre.copy(view.position())
      toward.copy(centre).sub(camera.position)
      dist = toward.length()
      toward.normalize()
    }
    for (let e of block.entries) {
      if (e.opt.micro) continue
      if (view === e) {
        e.pivot.visible = true
        e.sample?.()
        continue
      }
      if (e.opt.tank && !e.opt.tank.visible) {
        e.pivot.visible = false
        continue
      }
      ball.center.copy(e.position())
      ball.radius = 0.934 * Math.max(e.size.x, e.size.y, e.size.z) + 0.043
      e.pivot.visible = frustum.intersectsSphere(ball) && fitsOpening(edges, ball)
      if (e.pivot.visible && view && e.opt.sea) {
        delta.copy(ball.center).sub(camera.position)
        const t = delta.dot(toward)
        const reach = 0.59 * ball.radius + Math.max(view.size.x, view.size.z) * 0.24
        if (t < dist + 0.62 * reach && t > 0 && delta.addScaledVector(toward, -t).lengthSq() < reach * reach)
          e.pivot.visible = false
      }
      if (e.pivot.visible) e.sample?.()
    }
    for (let pass of groups) pass(frustum, camera, edges)
  }
}
