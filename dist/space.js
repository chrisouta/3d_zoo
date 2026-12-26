import { frames, HUB } from './delta.js'
// One metre per unit. Each gallery has a local east-going walk, with the perimeter at -Z.
import * as T from './three.module.min.js'
export const PI = Math.PI,
  TAU = 2 * PI,
  DEG = PI / 180,
  N = HUB,
  turn = TAU / 12,
  half = 35.5,
  width = 2 * half,
  radius = half / Math.tan(turn / 2)
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b)),
  mix = (a, b, t) => a + (b - a) * t
export const smooth = (a, b, x) => {
  let t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const rng =
  (seed) =>
  (a = 0, b = 1) =>
    a + (b - a) * ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
export const cycle = (i, n = N) => ((i % n) + n) % n
export const angleDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export function point(i, x, y, z) {
  const f = frames[i]
  return v(f.x + x * f.cos - z * f.sin, y + f.y, f.z + x * f.sin + z * f.cos)
}
export function local(i, p) {
  const f = frames[i],
    x = p.x - f.x,
    z = p.z - f.z
  return v(x * f.cos + z * f.sin, p.y - f.y, z * f.cos - x * f.sin)
}
export function precinct(i) {
  const root = new T.Group()
  root.position.copy(point(i, 0, 0, 0))
  root.rotation.y = -frames[i].angle
  return root
}
export function noise(x, z) {
  let a = Math.floor(x),
    b = Math.floor(z),
    u = smooth(0, 1, x - a),
    t = smooth(0, 1, z - b)
  function hash(a, b) {
    let q = (Math.imul(a, 1597334677) ^ Math.imul(b, 3812015801)) >>> 0
    q = Math.imul(q ^ (q >>> 16), 2246822519)
    return ((q ^ (q >>> 15)) >>> 0) / 4294967296
  }
  return mix(mix(hash(a, b), hash(a + 1, b), u), mix(hash(a, b + 1), hash(a + 1, b + 1), u), t)
}
export function fb(x, z) {
  return (
    noise(x, z) * 0.5 +
    noise(2.02 * x - 49, 2.02 * z) * 0.29 +
    noise(x * 5, z * 5 + 7) * 0.15 +
    noise(x * 11, z * 11) * 0.06
  )
}
// Three's default scene traversal also visits hidden descendants. Only defer
// whole groups whose transforms can be refreshed when they reappear. Explicit
// updateWorldMatrix calls for world-space picking and tracking still work.
function updateVisibleGroup(force) {
  if (this.visible) T.Group.prototype.updateMatrixWorld.call(this, force)
}
export function deferHidden(node) {
  node.updateMatrixWorld = updateVisibleGroup
  return node
}
export function group(root, x = 0, y = 0, z = 0, rot = 0) {
  const g = new T.Group()
  root.add(g)
  g.position.set(x, y, z)
  g.rotation.y = rot
  return g
}
export const time = { value: 0 },
  wind = { value: 1 },
  night = { value: 0 }
export const isMobile = matchMedia('(pointer:coarse)').matches || innerWidth < 650
export let lite = isMobile
export function setLite(x) {
  lite = x
}
const textures = new Map(),
  materials = new Map(),
  loader = new T.TextureLoader()
const pending = new Set()
export function texture(key, { repeat = 1, normal = false, flip = true, clamped = false } = {}) {
  const id = [key, repeat, normal, flip, clamped].join('/')
  if (textures.has(id)) return textures.get(id)
  let done
  const job = new Promise((ok) => (done = ok))
  pending.add(job)
  const onload = () => {
    done()
    pending.delete(job)
  }
  const t = loader.load(key, onload, undefined, () => {
    console.warn('Texture unavailable', key)
    onload()
  })
  t.colorSpace = normal ? T.NoColorSpace : T.SRGBColorSpace
  t.flipY = flip
  if (!clamped) t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.setScalar(repeat)
  t.anisotropy = lite ? 2 : 6
  textures.set(id, t)
  return t
}
export async function waitImages() {
  await Promise.allSettled([...pending])
}
export const colorMap = (s, r = 1) =>
  texture('materials/' + s + (s.includes('.') ? '' : '_c.webp'), { repeat: r })
export function surface(base, color = 0xffffff, span = 2, roughness = 0.84, metalness = 0, depth = 0.52) {
  const id = [base, color, span, roughness, metalness, depth].join(',')
  if (!materials.has(id)) {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness })
    if (base) {
      m.map = colorMap(base, 1 / span)
      if (depth && !base.includes('.')) {
        m.normalMap = texture('materials/' + base + '_n.jpg', { normal: true, repeat: 1 / span })
        m.normalScale.setScalar(depth)
      }
    }
    m.userData.shared = true
    materials.set(id, m)
  }
  return materials.get(id)
}
export function unlit(col) {
  if (!materials.has(col)) {
    const mat = new T.MeshBasicMaterial({ color: col, toneMapped: false })
    mat.userData.shared = true
    materials.set(col, mat)
  }
  return materials.get(col)
}
export function mesh(root, geo, mat, x = 0, y = 0, z = 0, cast = true, receive = true) {
  let m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = cast
  m.receiveShadow = receive
  root.add(m)
  return m
}
const boxGeo = new T.BoxGeometry(),
  rodGeo = new T.CylinderGeometry(1, 1, 1, 12),
  pearl = new T.SphereGeometry(1, 14, 9)
const model = new T.Object3D(),
  Y = v(0, 1, 0)
export function matrix(x, y, z, sx = 1, sy = sx, sz = sx, yaw = 0, rx = 0, rz = 0) {
  model.position.set(x, y, z)
  model.rotation.set(rx, yaw, rz, 'YXZ')
  model.scale.set(sx, sy, sz)
  model.updateMatrix()
  return model.matrix.clone()
}
export function instances(root, geo, mat, items, cast = true, receive = true) {
  const node = new T.InstancedMesh(geo, mat, items.length)
  for (let j = 0; j < items.length; j++) {
    const it = items[j]
    node.setMatrixAt(j, it.isMatrix4 ? it : it[0])
    if (!it.isMatrix4 && it[1] != null) node.setColorAt(j, it[1].isColor ? it[1] : new T.Color(it[1]))
  }
  node.castShadow = cast
  node.receiveShadow = receive
  root.add(node)
  return node
}
// Bake architectural solids into one draw per finish. UVs have real-world tile spacing.
export class Build {
  constructor(root) {
    this.root = root
    this.blocks = new Map()
    this.clusters = new Map()
  }
  box(mat, x, y, z, w, h, d, yaw = 0, rx = 0, rz = 0) {
    if (typeof mat === 'number') mat = surface(null, mat)
    if (!this.blocks.has(mat)) this.blocks.set(mat, { p: [], n: [], u: [], ix: [] })
    const b = this.blocks.get(mat),
      { position, normal, uv } = boxGeo.attributes
    const first = b.p.length / 3
    const M = matrix(x, y, z, w, h, d, yaw, rx, rz),
      N = new T.Matrix3().getNormalMatrix(M),
      a = v()
    for (let j = 0; j < position.count; j++) {
      a.fromBufferAttribute(position, j).applyMatrix4(M)
      b.p.push(a.x, a.y, a.z)
      a.fromBufferAttribute(normal, j).applyNormalMatrix(N)
      b.n.push(a.x, a.y, a.z)
      let u = uv.getX(j) * (j < 8 ? d : w),
        t = uv.getY(j) * (j >= 8 && j < 16 ? d : h)
      // Run the grain along the long side for wood boards and pillars.
      if (j < 8 ? d < h : j >= 8 && j < 16 ? w < d : w < h) {
        let f = u
        u = t
        t = -f
      }
      b.u.push(u + x * 0.79 + 0.51 * z, t + y + z * 0.31)
    }
    for (const j of boxGeo.index.array) b.ix.push(j + first)
  }
  add(geo, mat, M, col) {
    const key = geo.id + '-' + mat.id
    if (!this.clusters.has(key)) this.clusters.set(key, { geo, mat, items: [] })
    this.clusters.get(key).items.push([M, col])
  }
  pole(mat, a, b, r = 0.04, col) {
    if (typeof mat === 'number') mat = surface(null, mat)
    const delta = v().subVectors(b, a),
      len = delta.length()
    this.add(
      rodGeo,
      mat,
      new T.Matrix4().compose(
        v().lerpVectors(a, b, 0.5),
        new T.Quaternion().setFromUnitVectors(Y, delta.normalize()),
        v(r, len, r),
      ),
      col,
    )
  }
  ball(mat, x, y, z, r, h = r, d = r, col) {
    this.add(pearl, mat, matrix(x, y, z, r, h, d), col)
  }
  finish(cast = true, receive = true) {
    for (const [mat, b] of this.blocks) {
      const g = geometry(b)
      mesh(this.root, g, mat, 0, 0, 0, cast && !mat.transparent && !mat.isMeshBasicMaterial, receive)
    }
    for (let { geo, mat, items } of this.clusters.values())
      instances(this.root, geo, mat, items, cast && !mat.transparent && !mat.isMeshBasicMaterial, receive)
    this.blocks.clear()
    this.clusters.clear()
  }
}
export function geometry({ p, ix, n, u, c }) {
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  if (ix) g.setIndex(ix)
  if (n) g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  else g.computeVertexNormals()
  if (u) g.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
  if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  return g
}
const plane = new T.PlaneGeometry(1, 1)
for (const g of [boxGeo, rodGeo, pearl, plane]) g.userData.shared = true
let shadeMap
export function shadowMap() {
  if (shadeMap) return shadeMap
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d'),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [r, a] of [
    [0, 0.98],
    [0.26, 0.89],
    [0.48, 0.56],
    [0.68, 0.29],
    [0.83, 0.1],
    [1, 0],
  ])
    grad.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  return (shadeMap = new T.CanvasTexture(c))
}
export function shade(root, items, opacity = 0.57) {
  if (!items.length) return
  let mat = new T.MeshBasicMaterial({
    transparent: true,
    opacity,
    map: shadowMap(),
    depthWrite: false,
    color: 0x211a10,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  let node = instances(
    root,
    plane,
    mat,
    items.map(([x, y, z, w, d, r = 0]) => matrix(x, y, z, w, d, 1, r, -PI / 2)),
    false,
    false,
  )
  node.renderOrder = 1
  return node
}
