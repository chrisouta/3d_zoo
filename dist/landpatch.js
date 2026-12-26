import * as T from './three.module.min.js'

// One pass of tangent-plane subdivision on the sparser scans. Move each
// midpoint towards both tangent planes, preserving hard edges. Position-only
// neighbours share a normal at UV seams but retain their own UVs and weights.
export function refine(source, bend, fixed) {
  const { position, normal } = source.attributes
  if (!source.index || !bend || Object.keys(source.morphAttributes).length) return source
  const g = new T.BufferGeometry(),
    indices = source.index.array
  const count = position.count,
    columns = Object.entries(source.attributes)
  const attrs = []
  for (const [name, attr] of columns) {
    const dst = []
    for (let i = 0; i < attr.count; i++)
      for (let j = 0; j < attr.itemSize; j++) dst.push(attr.getComponent(i, j))
    attrs.push([name, attr.itemSize, dst])
  }
  const points = attrs.find((a) => a[0] === 'position')[2]
  const normals = attrs.find((a) => a[0] === 'normal')?.[2]
  const weights = attrs.find((a) => a[0] === 'skinWeight')?.[2]
  const joints = attrs.find((a) => a[0] === 'skinIndex')?.[2]
  const cache = new Map()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    p = new T.Vector3(),
    d = new T.Vector3()
  const nA = new T.Vector3(),
    nB = new T.Vector3()
  function edge(i, j) {
    const key = i > j ? i * count + j : j * count + i
    if (cache.has(key)) return cache.get(key)
    const k = points.length / 3
    cache.set(key, k)
    for (const [name, size, data] of attrs) {
      if (name === 'skinIndex' || name === 'skinWeight') continue
      for (let c = 0; c < size; c++) data.push((data[i * size + c] + data[j * size + c]) * 0.5)
    }
    if (weights) {
      const skin = new Map()
      for (const m of [i, j])
        for (let n = m * 4; n < m * 4 + 4; n++) skin.set(joints[n], (skin.get(joints[n]) || 0) + weights[n])
      const values = [...skin].sort((a, b) => b[1] - a[1]).slice(0, 4)
      const sum = values.reduce((s, v) => s + v[1], 0) || 1
      for (let h = 0; h < 4; h++) {
        joints.push(values[h]?.[0] || 0)
        weights.push((values[h]?.[1] || 0) / sum)
      }
    }
    if (normal) {
      a.fromBufferAttribute(position, i)
      b.fromBufferAttribute(position, j)
      nA.fromBufferAttribute(normal, i).normalize()
      nB.fromBufferAttribute(normal, j).normalize()
      const h = nA.dot(nB)
      if (h > 0.361 && h < 0.99999 && !fixed[i] && !fixed[j]) {
        d.subVectors(b, a)
        const f = bend * 0.25 * Math.min(1, (h - 0.361) * 3)
        p.lerpVectors(a, b, 0.5)
          .addScaledVector(nA, -d.dot(nA) * f)
          .addScaledVector(nB, d.dot(nB) * f)
        p.toArray(points, k * 3)
      }
      nA.add(nB)
        .normalize()
        .toArray(normals, k * 3)
    }
    return k
  }
  const next = []
  for (let k = 0; k < indices.length; k += 3) {
    const i = indices[k],
      j = indices[k + 1],
      m = indices[k + 2]
    const u = edge(i, j),
      v = edge(j, m),
      w = edge(m, i)
    next.push(i, u, w, u, j, v, w, v, m, u, v, w)
  }
  for (const [name, n, data] of attrs) {
    g.setAttribute(
      name,
      name === 'skinIndex' ? new T.Uint16BufferAttribute(data, n) : new T.Float32BufferAttribute(data, n),
    )
  }
  g.setIndex(next)
  if (!normal) g.computeVertexNormals()
  g.computeBoundingSphere()
  g.userData.shared = true
  source.addEventListener('dispose', () => g.dispose())
  return g
}

// Blend normals at coincident front-facing seam vertices. Preserve the edge
// between a folded feather's adjacent sheets and between lips and nostrils.
export function polish(g) {
  if (!g.attributes.normal) g.computeVertexNormals()
  const { position, normal } = g.attributes
  const fixed = new Uint8Array(position.count)
  const groups = new Map(),
    tmp = new T.Vector3(),
    sum = new T.Vector3()
  for (let i = 0; i < position.count; i++) {
    const k = position.getX(i) * 4294967296 + position.getY(i) * 65536 + position.getZ(i)
    const old = groups.get(k)
    if (old === undefined) groups.set(k, i)
    else if (typeof old === 'number') groups.set(k, [old, i])
    else old.push(i)
  }
  for (const ids of groups.values()) {
    if (typeof ids === 'number') continue
    sum.set(0, 0, 0)
    for (const i of ids) sum.add(tmp.fromBufferAttribute(normal, i))
    if (ids.length > 12 || sum.lengthSq() < 0.87 * 0.87 * ids.length * ids.length) {
      // Both sides of a hard seam must agree on the midpoint. Projecting
      // them on different tangent planes would leave a bright hairline gap.
      for (const i of ids) fixed[i] = 1
      continue
    }
    sum.normalize()
    for (const i of ids) normal.setXYZ(i, sum.x, sum.y, sum.z)
  }
  normal.needsUpdate = true
  return fixed
}
