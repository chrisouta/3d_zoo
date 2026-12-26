import { avoidCounter } from './stops.js'
import { v, clamp, mix } from './space.js'
import {
  deckLevel,
  frames,
  posts,
  links,
  segments,
  paths,
  HUB,
  junctions,
  projection,
  atSegment,
  lane,
  isGallery,
  pointOn,
  code,
} from './delta.js'
const nodes = [],
  indices = new Map()
const pointKey = (p) =>
  p
    .slice(0, 2)
    .map((x) => Math.round(x * 100))
    .join('/')
function vertex(p) {
  const key = pointKey(p)
  if (indices.has(key)) return indices.get(key)
  const n = nodes.length
  nodes.push({ p, edges: [] })
  indices.set(key, n)
  return n
}
function connect(j, k) {
  const p = nodes[j].p,
    q = nodes[k].p
  const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
  nodes[j].edges.push([k, d])
  nodes[k].edges.push([j, d])
}
for (const link of links) {
  const ids = link.points.map(vertex)
  for (let j = 1; j < ids.length; j++) connect(ids[j - 1], ids[j])
  link.indices = ids
  if (!link.fork) continue
  for (let n of [0, 1]) {
    const id = ids[n ? ids.length - 1 : 0],
      p = nodes[id].p
    const main = paths[link.zone]
    let best = Infinity,
      key
    for (let j of main.indices) {
      const q = nodes[j].p,
        d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2
      if (d < best) {
        key = j
        best = d
      }
    }
    if (key !== id) connect(key, id)
  }
}
// A station on the path in world metres. Finish facing the habitat rather than
// following the path tangent through the last few steps.
export function station(i) {
  if (i === HUB) return [0, 0, 0]
  const x = paths[i].type === 'glass' ? -30 : paths[i].type === 'sea' ? -12 : -6
  return frames[i].world(...lane(i, x))
}
function indexAt(p) {
  const a = projection(p[0], p[1], true)
  const part = a.part
  return part.path.indices[part.index + (a.at - part.at > part.dist * 0.5 ? 1 : 0)]
}
const find = (s, t) => {
  const costs = new Float64Array(nodes.length).fill(Infinity),
    via = new Int32Array(nodes.length).fill(-1)
  let todo = new Set([s])
  costs[s] = 0
  while (todo.size) {
    let j = -1,
      low = Infinity
    for (let u of todo)
      if (costs[u] < low) {
        j = u
        low = costs[u]
      }
    if (j === t) break
    todo.delete(j)
    for (const [k, d] of nodes[j].edges) {
      const updated = d + costs[j]
      if (updated < costs[k]) {
        via[k] = j
        costs[k] = updated
        todo.add(k)
      }
    }
  }
  if (!Number.isFinite(costs[t])) throw Error('Disconnected footpath')
  let out = [nodes[t].p]
  while (t !== s) {
    t = via[t]
    out.push(nodes[t].p)
  }
  return out.reverse()
}
export function route(from, to) {
  const start = [from.x, from.z, from.y - 1.65]
  const journey = find(indexAt(start), indexAt(to))
  const points = [start, ...journey, to],
    distance = [0]
  for (let j = 1; j < points.length; j++) {
    const [x, z, h] = points[j - 1],
      q = points[j]
    distance.push(distance.at(-1) + Math.hypot(x - q[0], z - q[1], h - q[2]))
  }
  const length = distance.at(-1)
  function get(d) {
    if (d <= 0) return points[0]
    if (d >= length) return to
    let j = 1,
      r = points.length - 1
    while (j < r) {
      const k = (j + r) >> 1
      if (distance[k] < d) j = k + 1
      else r = k
    }
    const a = points[j - 1],
      b = points[j],
      t = (d - distance[j - 1]) / (distance[j] - distance[j - 1] || 1)
    return a.map((value, n) => mix(value, b[n], t))
  }
  return { points, get, length }
}
export function onPath(pos) {
  const x = pos.x,
    z = pos.z
  const q = projection(x, z) || projection(x, z, true),
    link = q.part.path
  const zone = link.zone
  const r = link.r
  const k = Math.min(1, r / (q.dist || 1))
  if (x * x + z * z < 16.78 ** 2) {
    const w = v(x, 1.65, z)
    // The planting beds in the rotunda stand in between the four exits.
    const norm = Math.hypot(x, z)
    if (norm > 8.1 && norm < 14.34) {
      const angle = Math.atan2(x, -z),
        a = ((Math.floor(angle / (Math.PI / 6)) + 0.5) * Math.PI) / 6
      const S = Math.sin(a),
        C = Math.cos(a)
      let u = x * C + z * S,
        t = x * S - z * C
      for (const [lo, hi, b] of [
        [8.7, 11.53, 1.64],
        [12.42, 13.87, 1.37],
      ]) {
        if (
          posts[(Math.floor(angle / (Math.PI / 6)) + 12) % 12] != null &&
          Math.abs(u) < b &&
          t > lo &&
          t < hi
        ) {
          if (b - Math.abs(u) < Math.min(t - lo, hi - t)) u = u < 0 ? -b : b
          else t = t - lo < hi - t ? lo : hi
        }
      }
      w.set(S * t + C * u, 1.65, -C * t + S * u)
    }
    return { position: avoidCounter(w), zone: HUB, arm: HUB, path: 'W' }
  }
  let X = mix(q.x, x, k),
    Z = mix(q.z, z, k),
    height = deckLevel(link, q.at, q.h)
  // Broad landings allow the visitor to turn around or change trails at forks.
  if (q.at < 8 || q.at > link.length - 8) {
    const node = q.at < 8 ? link.from : link.to
    const spot = junctions[node]
    if (spot) {
      const d = Math.hypot(x - spot[0], z - spot[1])
      if (d < 5.42) {
        X = x
        Z = z
      }
    }
  }
  if (isGallery(zone)) {
    const f = frames[zone],
      [u, w] = f.local(x, z)
    const center = u < 0 ? -16.75 : 16.75
    const d = Math.hypot(u - center, w)
    // Leave a continuous ring in front of the radial cases. The two
    // doorways are on the east-west axis of each greenhouse.
    if (d <= 10.16) {
      const radius = Math.max(5.43, d),
        phi = Math.atan2(w, u - center)
      ;[X, Z] = f.world(center + radius * Math.cos(phi), radius * Math.sin(phi))
    } else {
      const [a, b] = f.local(X, Z)
      const r = Math.hypot(a - center, b)
      if (r > 10.16 && Math.abs(b) > 3.26) {
        const k = 10.16 / r
        ;[X, Z] =
          Math.abs(b) - 3.26 < r - 10.16
            ? f.world(a, Math.sign(b) * 3.26)
            : f.world(center + (a - center) * k, b * k)
      }
    }
  }
  return { position: avoidCounter(v(X, 1.65 + height, Z)), zone, arm: zone, path: link.id }
}
export function distances(x, z) {
  const result = []
  for (const f of frames.slice(0, HUB)) {
    const [u, d] = f.local(x, z)
    const dx = Math.max(0, Math.abs(u) - Math.min(f.h - 4, 35)),
      dz = Math.max(0, Math.abs(d) - (isGallery(f.id) ? 14 : 3))
    result.push([f.id, Math.hypot(dx, dz), u, d])
  }
  result.sort((a, b) => a[1] - b[1])
  return result
}
