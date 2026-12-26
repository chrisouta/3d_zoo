import * as T from './three.module.min.js'

// The same source can be displayed in the field guide. Build a separate
// geometry for the school, once per source primitive. The source stays intact.
const remeshed = new WeakMap()

// Split only coarse surfaces. Midpoints lie on a cubic defined by the
// endpoint tangent planes. A sharp edge stays sharp and UV islands stay apart.
const levels = {
  reefshark: 1,
  tang: 2,
  clown: 2,
  butterflyfish: 1,
  bluewhale: 2,
  orca: 1,
  tigershark: 1,
  neon: 2,
  goblin: 1,
  saury: 1,
}
export function refine(g) {
  const pos = g.attributes.position,
    norm = g.attributes.normal
  const indices = g.index.array
  const count = pos.count
  const edges = new Map(),
    first = [],
    second = []
  const index = []
  const middle = (a, b) => {
    const key = Math.max(a, b) * count + Math.min(a, b)
    let k = edges.get(key)
    if (k === undefined) {
      k = count + first.length
      edges.set(key, k)
      first.push(a)
      second.push(b)
    }
    return k
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2]
    const ab = middle(a, b),
      bc = middle(b, c),
      ca = middle(c, a)
    index.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca)
  }
  const out = new T.BufferGeometry()
  out.setIndex(index)
  const n = count + first.length
  for (const [name, attr] of Object.entries(g.attributes)) {
    const size = attr.itemSize
    const values = name === 'skinIndex' ? new Uint16Array(n * size) : new Float32Array(n * size)
    const result = new T.BufferAttribute(values, size)
    for (let i = 0; i < count; i++)
      for (let j = 0; j < size; j++) values[i * size + j] = attr.getComponent(i, j)
    if (name !== 'skinIndex' && name !== 'skinWeight') {
      for (let i = 0; i < first.length; i++) {
        const a = first[i],
          b = second[i]
        for (let j = 0; j < size; j++)
          values[(count + i) * size + j] = (values[a * size + j] + values[b * size + j]) * 0.5
      }
    }
    out.setAttribute(name, result)
  }
  const p = new T.Vector3(),
    e = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3()
  const at = out.attributes
  for (let i = 0; i < first.length; i++) {
    const u = first[i],
      v = second[i],
      k = count + i
    p.fromBufferAttribute(pos, u)
    e.fromBufferAttribute(pos, v).sub(p)
    a.fromBufferAttribute(norm, u).normalize()
    b.fromBufferAttribute(norm, v).normalize()
    p.addScaledVector(e, 0.5)
    if (a.dot(b) > 0.32) {
      const amount = 0.111
      p.addScaledVector(a, -e.dot(a) * amount).addScaledVector(b, e.dot(b) * amount)
    }
    p.toArray(at.position.array, 3 * k)
    a.add(b)
      .normalize()
      .toArray(at.normal.array, 3 * k)
    if (at.skinIndex) {
      // Bone indices are identifiers. Merge the two sets of influences
      // before selecting and normalising the four strongest weights.
      const influences = new Map()
      for (const src of [u, v])
        for (let j = src * 4; j < src * 4 + 4; j++) {
          const ix = at.skinIndex.array[j],
            w = at.skinWeight.array[j]
          if (w > 0) influences.set(ix, (influences.get(ix) || 0) + w)
        }
      const top = [...influences].sort((a, b) => b[1] - a[1]).slice(0, 4)
      let total = 0
      for (const [, weight] of top) total += weight
      for (let j = 0; j < top.length; j++) {
        at.skinIndex.array[4 * k + j] = top[j][0]
        at.skinWeight.array[4 * k + j] = top[j][1] / total
      }
    }
  }
  return out
}

// Scan boundaries often duplicate vertices with opposing shading normals.
// Average the true incident surface normals without welding UVs or folding
// the two surfaces of a thin fin into each other.
function soften(geometry, amount) {
  const p = geometry.attributes.position,
    n = geometry.attributes.normal
  const index = geometry.index.array
  const groups = new Map(),
    members = []
  const averages = new Float32Array(n.count * 3)
  const point = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  for (let j = 0; j < p.count; j++) {
    point.fromBufferAttribute(p, j)
    const key = point.x + '~' + point.y + '~' + point.z
    let row = groups.get(key)
    if (!row) {
      row = []
      groups.set(key, row)
    }
    row.push(j)
    members[j] = row
  }
  for (let j = 0; j < index.length; j += 3) {
    a.fromBufferAttribute(p, index[j])
    b.fromBufferAttribute(p, index[j + 1]).sub(a)
    c.fromBufferAttribute(p, index[j + 2]).sub(a)
    b.cross(c).normalize()
    for (let k = j; k < j + 3; k++) {
      for (const v of members[index[k]]) {
        if (point.fromBufferAttribute(n, v).dot(b) < 0.245) continue
        averages[3 * v] += b.x
        averages[3 * v + 1] += b.y
        averages[3 * v + 2] += b.z
      }
    }
  }
  for (let j = 0; j < n.count; j++) {
    point.fromBufferAttribute(n, j)
    b.fromArray(averages, 3 * j).normalize()
    point
      .lerp(b, amount)
      .normalize()
      .toArray(averages, 3 * j)
  }
  geometry.setAttribute('normal', new T.BufferAttribute(averages, 3))
}
const blends = {
  lunulata: 0.82,
  kingcrab: 0.81,
  pumpkinseed: 0.62,
  greatwhite: 0.61,
  clown: 0.46,
  butterflyfish: 0.56,
  tang: 0.47,
  neon: 0.39,
  bluewhale: 0.46,
  orca: 0.43,
  dugong: 0.55,
  limulus: 0.47,
  balloon: 0.315,
  bluefin: 0.394,
  knifejaw: 0.414,
  monkfish: 0.39,
  crayfish: 0.39,
  loach: 0.48,
  goblin: 0.48,
}
function prepare(a, m, basis) {
  const source = m.geometry
  const local = basis.clone().multiply(m.matrixWorld)
  const key = local.elements.map((n, i) => (i === 15 ? 0 : Math.round((n / a.d) * 1e9))).join()
  let variants = remeshed.get(source)
  if (!variants) {
    variants = new Map()
    remeshed.set(source, variants)
  }
  const prior = variants.get(key)
  if (prior) {
    m.geometry = prior
    return
  }
  let g = source.clone()
  const { name } = a
  const depth = levels[name] || 0
  if (depth && g.index && g.attributes.position.count >= 225 && !m.morphTargetInfluences) {
    if (name !== 'tigershark' || m.material.name !== 'Tooth') {
      for (let k = 0; k < depth; k++) g = refine(g)
    }
  }
  if (blends[name] && g.index) soften(g, blends[name])
  g.userData.shared = false
  m.geometry = g
  const span = new T.Vector3(a.w, a.h, a.d)
  const point = new T.Vector3()
  const count = g.attributes.position.count
  const rest = new T.Int16BufferAttribute(new Int16Array(count * 3), 3, true)
  for (let i = 0; i < count; i++) {
    m.getVertexPosition(i, point).applyMatrix4(local).divide(span)
    rest.setXYZ(i, point.x, (point.y - 0.5) * 0.5, point.z)
  }
  g.setAttribute('anatomy', rest)
  variants.set(key, g)
}

export function aquaticSurface(a) {
  a.mixer?.stopAllAction()
  a.home.updateWorldMatrix(true, false)
  a.home.updateMatrixWorld(true)
  const basis = a.body.matrixWorld.clone().invert()
  const parts = []
  a.raw.traverse((m) => {
    if (!m.isMesh) return
    prepare(a, m, basis)
    parts.push(m)
  })
  return parts
}
