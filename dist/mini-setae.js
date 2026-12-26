import * as T from './three.module.min.js'
import { lite, rng, v, geometry } from './space.js'
import { fitDetail } from './minimotion.js'

// Generate a tapered ribbon at a random point on the skin, never on a box
// enclosing it. A cumulative area table gives the same density on triangles
// of different sizes. The root is slightly buried so it survives articulation.
export function setae(rig, mesh, frame, count, length, width, style, bone = null, millimetres = false) {
  const r = rng(399 + count * 17)
  const { body, raw } = rig,
    g = mesh.geometry,
    ix = g.index
  const p = g.attributes.position
  const cloud = new Float32Array(p.count * 3)
  const point = v(),
    a = v(),
    b = v(),
    c = v()
  const transform = frame.bind
  if (mesh.isSkinnedMesh) mesh.skeleton.update()
  for (let i = 0; i < p.count; i++) {
    mesh
      .getVertexPosition(i, point)
      .applyMatrix4(transform)
      .multiplyScalar(1000)
      .toArray(cloud, i * 3)
  }
  const pos = (i) => 3 * (ix ? ix.getX(i) : i)
  const n = ix ? ix.count : p.count
  const areas = new Float32Array(n / 3),
    colour = new Uint32Array(n / 3)
  const size = frame.span.clone().multiplyScalar(1000)
  let total = 0
  for (let i = 0; i < n; i += 3) {
    a.fromArray(cloud, pos(i))
    b.fromArray(cloud, pos(i + 1))
    c.fromArray(cloud, pos(i + 2))
    point
      .copy(a)
      .add(b)
      .add(c)
      .multiplyScalar(1 / 3)
      .divide(size)
    const col = style(point.x, point.y, point.z, r)
    if (col) {
      total += b.sub(a).cross(c.sub(a)).length()
      colour[i / 3] = col
    }
    areas[i / 3] = total
  }
  if (!total) return
  const tint = new T.Color(),
    side = v(),
    normal = v(),
    dir = v(),
    tip = v()
  const attrs = { p: [], c: [], n: [] }
  const intensity = lite ? 0.531 : 1
  const hairs = Math.floor(count * intensity)
  const write = (pt, x, strength) => {
    attrs.p.push(pt.x + side.x * x, pt.y + side.y * x, pt.z + side.z * x)
    attrs.c.push(tint.r * strength, tint.g * strength, tint.b * strength)
    attrs.n.push(normal.x, normal.y, normal.z)
  }
  for (let j = 0; j < hairs; j++) {
    const u = ((j + r()) * total) / hairs
    let lo = 0,
      hi = areas.length - 1
    while (lo < hi) {
      const k = (lo + hi) >> 1
      if (areas[k] < u) lo = k + 1
      else hi = k
    }
    const i = lo * 3
    a.fromArray(cloud, pos(i))
    b.fromArray(cloud, pos(i + 1)).sub(a)
    c.fromArray(cloud, pos(i + 2)).sub(a)
    normal.crossVectors(b, c).normalize()
    const q = Math.sqrt(r()),
      t = r()
    a.addScaledVector(b, q * t).addScaledVector(c, q * (1 - t))
    const h = length * r(0.57, 1.357)
    if (a.y < h * 0.72 && normal.y < -0.31) continue
    a.addScaledVector(normal, -h * 0.086)
    dir.set(r(-0.38, 0.38), r(-0.31, 0.31), r(-0.77, 0.062)).add(normal).normalize()
    side.set(r(-1, 1), r(-1, 1), r(-1, 1)).cross(dir).normalize()
    tip.copy(a).addScaledVector(dir, h)
    tint.setHex(colour[lo]).multiplyScalar(r(0.42, 1.09))
    const thick = width * r(0.57, 1.17) * (lite ? 1.26 : 1)
    write(a, -thick, 0.652)
    write(a, thick, 0.652)
    write(tip, 0, 1.144)
  }
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide })
  const coat = new T.Mesh(geometry(attrs), mat)
  if (!millimetres) coat.scale.setScalar(0.001)
  body.add(coat)
  coat.updateWorldMatrix(true, false)
  if (bone) {
    const node = raw.getObjectByName(bone)
    coat.matrix.copy(node.matrixWorld).invert().multiply(coat.matrixWorld)
    coat.matrixAutoUpdate = false
    node.add(coat)
  } else fitDetail(coat, body)
  coat.receiveShadow = true
  coat.castShadow = false
  coat.frustumCulled = false
}

export function pile(id, rig, m, frame) {
  if (id === 'scorpion')
    for (const s of [-1, 1]) {
      setae(
        rig,
        m,
        frame,
        153,
        0.992,
        0.061,
        (x, y, z, r) => (x * s > 0.346 && z > 0.25 && z < 0.378 ? (r() < 0.577 ? 0x734423 : 0x322722) : 0),
        s === 1 ? 'pincerMain_L_023' : 'pincerMain_R_018',
      )
    }
  if (id === 'monarch' && m.name === 'mesh_0') {
    setae(rig, m, frame, 1536, 0.653, 0.019, (x, y, z, r) =>
      Math.abs(z + 0.021) < 0.023 && x > 0.013 && x < 0.179 && y < 0.218
        ? r() < 0.794
          ? 0x30271e
          : 0xbca97e
        : 0,
    )
  }
  if (id === 'spider') {
    setae(rig, m, frame, 17600, 2.38, 0.089, (x, y, z, r) => {
      const leg = Math.abs(x) > 0.15
      if (!leg && z > 0.1 && y > 0.37) return 0
      if (leg && y > 0.733) return r() < 0.51 ? 0xc16124 : 0xa36131
      if (leg && y > 0.575) return r() < 0.54 ? 0x4c331e : 0x9c6636
      if (!leg && z < -0.08) return r() < 0.76 ? 0x311f18 : 0x5d412b
      return r() < 0.82 ? 0x231b1b : 0x98603f
    })
  }
  if (id === 'bee' && m.material.name === 'trutenDif') {
    setae(
      rig,
      m,
      frame,
      3480,
      0.372,
      0.0122,
      (x, y, z, r) =>
        z < 0.273 && z > -0.088 && Math.abs(x) < 0.255 && y > 0.45 ? (r() < 0.46 ? 0xb58a4d : 0x6a4621) : 0,
      'BN_Spine_C_04',
    )
    setae(
      rig,
      m,
      frame,
      2885,
      0.211,
      0.009,
      (x, y, z, r) =>
        z < -0.079 && Math.abs(x) < 0.226 && y > 0.411 ? (r() < 0.67 ? 0x6e5133 : 0x9e7953) : 0,
      'BN_Spine_B_03',
    )
  }
  if (id === 'joro') {
    setae(rig, m, frame, 3187, 0.514, 0.019, (x, y, z, r) =>
      Math.abs(x) > 0.063 && y > 0.379 && z > -0.28 ? (r() < 0.931 ? 0x251810 : 0x71431d) : 0,
    )
  }
  if (id === 'giantwasp') {
    setae(rig, m, frame, 2663, 0.497, 0.021, (x, y, z, r) =>
      Math.abs(x) < 0.19 && z < 0.278 && z > -0.04 && y > 0.59 ? (r() < 0.722 ? 0x493122 : 0x8e613b) : 0,
    )
  }
  if (id === 'giantswallow' && m.name === 'mesh_1') {
    setae(rig, m, frame, 1702, 0.839, 0.047, (x, y, z, r) =>
      Math.abs(x) < 0.026 && z > 0.062 && z < 0.345 ? (r() < 0.317 ? 0x966b31 : 0x312016) : 0,
    )
  }
}
