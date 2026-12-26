import { counters } from './stops.js'
import { portalGap } from './den-portal.js'
import { districtGate } from './gateways.js'
import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  DEG,
  rng,
  v,
  group,
  geometry,
  mesh,
  Build,
  instances,
  matrix,
  lite,
  shade,
  surface,
  unlit,
  clamp,
  mix,
  smooth,
} from './space.js'
import {
  deckLevel,
  frames,
  links,
  paths,
  HUB,
  spurs,
  junctions,
  lane,
  code,
  isGallery,
  isSea,
  hamlets,
  districtOf,
  pointOn,
} from './delta.js'
import { areas } from './plan.js'
import { finishes, panel, plaque, bench } from './promenade.js'
import { Nursery } from './garden.js'
const disc = new T.CylinderGeometry(1, 1, 1, 56)
disc.userData.shared = true
const turns = new Map()
for (const [name, point] of Object.entries(junctions)) {
  const exits = []
  for (let link of links) {
    if (link.from !== name && link.to !== name) continue
    const far = link.from === name ? link.to : link.from
    const pos = pointOn(link, link.from === name ? 7 : link.length - 7)
    exits.push({ id: link.zone, far, dir: Math.atan2(pos[1] - point[1], pos[0] - point[0]), path: link })
  }
  exits.sort((a, b) => a.dir - b.dir)
  turns.set(name, exits)
}
function surfaceBand(root, rows, material, r, t, y, repeat = 1) {
  const p = [],
    u = [],
    ix = []
  for (let [i, row] of rows.entries()) {
    const [x, z, h, dx, dz, at] = row
    for (let s of [r, t]) {
      p.push(x - dz * s, h + y, z + dx * s)
      u.push(at * repeat, s * repeat)
    }
    const k = 2 * i
    if (i) ix.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const out = mesh(root, geometry({ p, ix, u }), material, 0, 0, 0, false, true)
  return out
}
function boardMat(stone) {
  const planks = surface(
    stone ? 'travertine' : 'walnut',
    stone ? 0xddcfb6 : 0xc9a67c,
    1,
    0.74,
    0,
    0.53,
  ).clone()
  planks.customProgramCacheKey = () => (stone ? 'quay' : 'deck')
  planks.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
   #include <map_fragment>
   vec2 gait=vMapUv*vec2(${stone ? '1.23,1.63' : '4.21,.199'});
   float d=fract(gait.x);
   vec2 screen=fwidth(gait);
   float joint=1.-smoothstep(.003,.019+screen.x*.22,min(d,1.-d));
   joint*=1.-smoothstep(.1,.43,screen.x);
   float lengthwise=smoothstep(.49-screen.y*.11,.5,abs(fract(gait.y+.5)-.5))*(1.-smoothstep(.03,.23,screen.y));
   float variation=fract(sin(floor(gait.x)*13.724)*5433.);
   diffuseColor.rgb*=.936+.13*variation-.59*joint-${stone ? '.36' : '.09'}*lengthwise;
  `,
    )
  }
  return planks
}
let tiling
function section(root, path, detail) {
  const { zone: i, r, type } = path
  const b = new Build(root),
    { cap, oak, iron, black, gold, white, trim } = finishes()
  const stone = (type === 'ridge' && [2, 8, 10, 13].includes(i)) || type === 'glass' || type === 'sea'
  const deck = (tiling ??= [boardMat(false), boardMat(true)])[stone ? 1 : 0]
  const rows = [],
    W = r + 0.47
  const length = path.length
  const inside = (p) =>
    i !== HUB && (isGallery(i) || isSea(i)) && Math.abs(frames[i].local(p[0], p[1])[0]) < 33.45
  const covered = type === 'sea' || type === 'glass' || type === 'court'
  const head = path.from === 'W' ? 16.25 : path.from ? 5.07 : 0,
    tail = path.to === 'W' ? 16.25 : path.to ? 5.07 : 0
  const source = path.points
  for (let k = 0; k < source.length; k++) {
    const p = source[k],
      a = source[Math.max(0, k - 1)],
      e = source[Math.min(source.length - 1, k + 1)]
    const d = Math.hypot(e[0] - a[0], e[1] - a[1])
    let u = (e[0] - a[0]) / d,
      w = (e[1] - a[1]) / d
    let height = p[2],
      distance = path.parts[k]?.at ?? length
    height = deckLevel(path, distance, height)
    rows.push([p[0], p[1], height - (path.fork ? 0.024 : 0), u, w, distance])
  }
  const groups = covered
    ? [
        rows.filter((p) => frames[i].local(p[0], p[1])[0] < -32.4),
        rows.filter((p) => frames[i].local(p[0], p[1])[0] > 32.4),
      ]
    : [rows]
  if (!detail) {
    for (let g of groups) {
      if (g.length < 2) continue
      surfaceBand(root, g, deck, -W, W, 0)
      for (let s of [-1, 1]) {
        surfaceBand(root, g, trim, s * (W - 0.25) - 0.081, s * (W - 0.25) + 0.081, 0.009)
        surfaceBand(root, g, gold, s * (W - 0.25) - 0.009, s * (W - 0.25) + 0.009, 0.015)
        const p = [],
          ix = [],
          u = []
        for (let [j, [x, z, h, dx, dz, at]] of g.entries()) {
          for (let k of [0, 1]) {
            p.push(x - dz * s * W, h - 0.32 * k, z + dx * s * W)
            u.push(at, k * 0.32)
          }
          const n = j * 2
          if (j) ix.push(n - 2, n, n - 1, n, n + 1, n - 1, n - 2, n - 1, n, n, n - 1, n + 1)
        }
        mesh(root, geometry({ p, ix, u }), trim, 0, 0, 0, false, true)
      }
    }
    return
  }
  const tall = type === 'canopy' || type === 'trestle'
  const main = type === 'ridge'
  const forks = main
    ? spurs
        .filter((s) => s.zone === i)
        .map((s) => s.fork)
        .flat()
    : []
  const panels = [],
    triangles = []
  const post = type === 'hide' ? oak : iron
  for (const s of [-1, 1]) {
    let last = null,
      prev = -100,
      count = 0
    for (let k = 0; k < rows.length; k++) {
      const [x, z, h, dx, dz, at] = rows[k]
      if (at < head + 1.24 || at > length - tail - 1.24 || inside(rows[k])) {
        last = null
        continue
      }
      let a = v(x - dz * (W - 0.14) * s, h, z + dx * (W - 0.14) * s)
      let xx = i === HUB ? 0 : frames[i].local(x, z)[0]
      if (
        (main && s === 1 && forks.some((val) => Math.abs(xx - val) < 4.1)) ||
        portalGap(path, s, k) ||
        (path.fork && (at < 5.4 || at > length - 5.4))
      ) {
        last = null
        continue
      }
      const high = main && s < 0 && [1, 2, 3, 8, 10, 13, 14, 15, 16].includes(i)
      const parapet = main && s < 0 ? (high ? 0.675 : 0.782) : 1.008
      const angle = -Math.atan2(dz, dx)
      if (at - prev > 2.14 || !last || portalGap(path, s, k + 1)) {
        prev = at
        count++
        b.box(black, a.x, h + 0.095, a.z, 0.172, 0.19, 0.171, angle)
        b.box(post, a.x, h + parapet * 0.49, a.z, 0.09, parapet, 0.081, angle)
        b.box(gold, a.x, h + parapet - 0.12, a.z, 0.097, 0.027, 0.099, angle)
        if (count % 2 === 0) {
          const base = i === HUB ? -4.5 : frames[i].y - 3.22
          b.pole(trim, v(a.x, base, a.z), v(a.x, h, a.z), 0.167)
          b.box(black, a.x, h - 0.253, a.z, 0.365, 0.156, 0.369, angle)
        }
        if (
          count % 5 === 1 &&
          (!main || s === 1) &&
          !portalGap(path, s, k + 1) &&
          !portalGap(path, s, k - 1)
        ) {
          const top = h + (tall ? 2.43 : 1.424)
          b.box(black, a.x, (top + h) / 2, a.z, 0.106, top - h, 0.106, angle)
          b.box(white, a.x, top, a.z, 0.124, 0.337, 0.126, angle)
          b.box(gold, a.x, top + 0.191, a.z, 0.203, 0.057, 0.207, angle)
          b.box(black, a.x, top + 0.232, a.z, 0.254, 0.027, 0.25, angle)
        }
      }
      if (last) {
        const p = last
        const line = (height, mat, r) => b.pole(mat, v(p.x, p.y + height, p.z), v(a.x, a.y + height, a.z), r)
        if (main && s < 0) {
          const j = panels.length / 3
          for (const u of [p, a]) panels.push(u.x, u.y + 0.048, u.z, u.x, u.y + parapet, u.z)
          triangles.push(j, j + 1, j + 2, j + 1, j + 2, j + 3)
          line(parapet, iron, 0.034)
          line(0.056, iron, 0.041)
        } else {
          line(parapet, cap, 0.052)
          line(parapet - 0.061, iron, 0.028)
        }
        if ((!main || s > 0) && (!lite || s > 0))
          for (let j = 1; j < 4; j++) line(parapet * 0.221 * j, iron, 0.007)
      }
      last = a
    }
  }
  if (panels.length) {
    const glass = new T.MeshStandardMaterial({
      color: 0xc6efef,
      envMapIntensity: 0.68,
      roughness: 0.136,
      metalness: 0.331,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      opacity: 0.037,
    })
    mesh(root, geometry({ p: panels, ix: triangles }), glass, 0, 0, 0, false, false)
  }
  b.finish(true, true)
}
function node(root, key, place) {
  const b = new Build(root),
    [x, z, h] = place,
    dirs = turns.get(key)
  const { gold, black, iron, oak, cap, white } = finishes()
  const paving = surface('travertine', 0xd4c6ae, 0.23, 0.69, 0, 0.29)
  const dark = surface('terrazzo', 0x536659, 0.29, 0.45, 0, 0.24)
  const inset = surface('travertine', 0xc9b598, 0.27, 0.69)
  const top = (mat, r, y, d) => b.add(disc, mat, matrix(x, h + y, z, r, d, r))
  top(dark, 6.64, -0.287, 0.61)
  top(paving, 6.49, 0.013, 0.044)
  top(gold, 3.34, 0.035, 0.012)
  top(inset, 3.286, 0.041, 0.009)
  top(gold, 0.819, 0.048, 0.023)
  top(dark, 0.052 + 0.681, 0.061, 0.011)
  for (let k = 0; k < 64; k++) {
    let a = (TAU * k) / 64
    b.box(
      k % 4 === 0 ? gold : iron,
      x + 3.154 * Math.cos(a),
      h + 0.048,
      z + 3.154 * Math.sin(a),
      k % 4 === 0 ? 0.256 : 0.119,
      0.007,
      k % 4 === 0 ? 0.082 : 0.021,
      -a,
    )
  }
  for (let dir of dirs) {
    const a = dir.dir,
      n = Math.floor(12.4 * dirs.length)
    b.box(gold, x + 2.17 * Math.cos(a), h + 0.05, z + 2.17 * Math.sin(a), 1.931, 0.01, 0.063, -a)
    for (let s of [-1, 1]) {
      b.box(
        iron,
        x + 2.671 * Math.cos(a) - s * 0.143 * Math.sin(a),
        h + 0.052,
        z + 2.671 * Math.sin(a) + s * 0.143 * Math.cos(a),
        0.707,
        0.015,
        0.071,
        -a + s * 0.438,
      )
    }
  }
  const gaps = dirs
    .map((d, k) => [dirs[(k + 1) % dirs.length].dir + (k === dirs.length - 1 ? TAU : 0) - d.dir, d.dir])
    .sort((a, b) => b[0] - a[0])
  let chosen = gaps[0][0] / 2 + gaps[0][1]
  if (counters[key]) chosen = gaps[1][0] / 2 + gaps[1][1]
  for (const [width, origin] of gaps) {
    if (width < 1.22) continue
    const samples = Math.ceil((width - 1) * 4),
      r = 6.46
    let prev
    for (let j = 0; j <= samples; j++) {
      const a = origin + 0.514 + ((width - 1.028) * j) / samples
      const p = v(x + Math.cos(a) * r, h, z + Math.sin(a) * r)
      b.box(black, p.x, h + 0.476, p.z, 0.09, 0.952, 0.103, -a)
      if (prev) {
        b.pole(cap, prev.clone().add(v(0, 0.98, 0)), p.clone().add(v(0, 0.98, 0)), 0.069)
        b.pole(iron, prev.clone().add(v(0, 0.432, 0)), p.clone().add(v(0, 0.432, 0)), 0.014)
      }
      prev = p
    }
  }
  b.finish()
  const island = group(root, x + Math.cos(chosen) * 5.95, h, z + Math.sin(chosen) * 5.95, -PI * 0.5 - chosen)
  const plinth = new Build(island)
  plinth.box(cap, 0, 1.73, 0, 0.19, 3.46, 0.19)
  plinth.box(iron, 0, 0.305, 0, 0.419, 0.61, 0.417)
  plinth.box(gold, 0, 0.641, 0, 0.433, 0.039, 0.428)
  plinth.box(white, 0, 3.53, 0, 0.21, 0.227, 0.21)
  plinth.box(black, 0, 3.67, 0, 0.312, 0.074, 0.311)
  for (let [n, d] of dirs.entries()) {
    const i = d.path.zone,
      front = d.path.from === key,
      tip = front ? 1 : -1
    let id = i === HUB ? (d.far === 'W' ? HUB : (turns.get(d.far).find((g) => g.id !== HUB)?.id ?? HUB)) : i
    const left = Math.sin(d.dir - chosen) > 0
    const y = 3.067 - 0.516 * n
    plinth.box(iron, 0, y, 0.09, 2.832, 0.47, 0.184)
    plinth.box(gold, 0, y - 0.222, 0.188, 2.834, 0.014, 0.017)
    panel(
      island,
      2.788,
      0.421,
      0,
      y,
      0.187,
      0,
      0,
      (ctx, l, w, h) => {
        ctx.fillStyle = '#1e3931'
        ctx.fillRect(0, 0, w, h)
        ctx.font = '66px Marcellus, "Noto Serif SC", "Noto Serif JP", serif'
        ctx.fillStyle = '#deb673'
        ctx.fillText(code(id), 38, 99, 112)
        ctx.fillStyle = '#fffbe9'
        ctx.fillText(areas[id]?.title[l] || ['湖心导览亭', 'Lake Pavilion', '湖の案内所'][l], 193, 99, 659)
        ctx.save()
        ctx.translate(936, h * 0.5)
        ctx.rotate(Math.PI * 0.5 - d.dir + chosen)
        ctx.strokeStyle = '#eed8b0'
        ctx.lineWidth = 8
        ctx.beginPath()
        ctx.moveTo(0, 36)
        ctx.lineTo(0, -36)
        ctx.moveTo(-27, -8)
        ctx.lineTo(0, -36)
        ctx.lineTo(27, -8)
        ctx.stroke()
        ctx.restore()
      },
      'zone-' + id,
      true,
      448,
    )
  }
  plinth.finish()
}
// A series of pylons carry paired cables over the upper ravine.
function cables(root, path) {
  const b = new Build(root),
    { gold, black, trim, iron, white } = finishes()
  const anchors = []
  for (let f of [0.1, 0.341, 0.664, 0.896]) {
    let t = path.length * f
    const [x, z, h] = pointOn(path, t),
      [u, w] = pointOn(path, t + 1)
    let a = Math.atan2(w - z, u - x)
    const r = path.r + 0.579,
      H = f === 0.341 || f === 0.664 ? 7.37 : 4.316
    for (let s of [-1, 1]) {
      const X = x - Math.sin(a) * s * r,
        Z = z + Math.cos(a) * s * r
      b.box(trim, X, h + H / 2 - 1.44, Z, 0.381, H + 2.92, 0.47, -a)
      b.box(iron, X, h + 0.31, Z, 0.56, 0.662, 0.611, -a)
      b.box(gold, X, h + H - 0.299, Z, 0.441, 0.16, 0.487, -a)
      b.box(white, X, h + H + 0.27, Z, 0.169, 0.533, 0.17, -a)
      b.box(iron, X, h + H + 0.53, Z, 0.36, 0.077, 0.36, -a)
    }
    b.box(iron, x, h + H - 0.48, z, 0.36, 0.247, 2 * r + 0.71, -a)
    anchors.push([t, H])
  }
  for (let j = 1; j < anchors.length; j++) {
    const [t0, h0] = anchors[j - 1],
      [t1, h1] = anchors[j]
    for (let s of [-1, 1]) {
      let from
      for (let k = 0; k <= 28; k++) {
        const f = k / 28,
          t = mix(t0, t1, f),
          [x, z, h] = pointOn(path, t),
          [u, w] = pointOn(path, t + 0.12)
        const a = Math.atan2(w - z, u - x)
        const reach = (path.r + 0.53) * s
        const y = mix(h0, h1, f) - 2.82 * (1 - (2 * f - 1) ** 2)
        const pt = v(x - Math.sin(a) * reach, h + y - 0.3, z + Math.cos(a) * reach)
        if (from) b.pole(iron, from, pt, 0.051)
        if (!(k % 2)) b.pole(iron, pt, v(pt.x, h + 1, pt.z), 0.017)
        from = pt
      }
    }
  }
  b.finish()
}
export function footways(root) {
  const trails = [],
    places = [],
    decks = new Map()
  for (const path of links) {
    if (path.type === 'court') continue
    const surface = group(root)
    const middle = pointOn(path, path.length / 2)
    section(surface, path, false)
    districtGate(surface, path)
    const cable = (path.type === 'canopy' && !path.fork) || path.id === 'FG'
    if (cable) cables(surface, path)
    const item = { surface, path, middle }
    trails.push(item)
    if (path.zone !== HUB) {
      let a = decks.get(path.zone) || []
      a.push(item)
      decks.set(path.zone, a)
    }
  }
  for (const [key, place] of Object.entries(junctions))
    if (key !== 'W') {
      const deck = group(root)
      node(deck, key, place)
      places.push({ deck, place })
    }
  return function show(pos, view, over = false) {
    for (let item of trails) {
      const [x, z] = item.middle,
        d = Math.hypot(pos.x - x, pos.z - z)
      item.surface.visible = !view && (over || d < 213)
      if (!over && !view && d < 78 && !item.rails) {
        const rails = (item.rails = group(root))
        section(rails, item.path, true)
      }
      if (item.rails) item.rails.visible = !over && !view && d < 106
    }
    for (const {
      deck,
      place: [x, z],
    } of places)
      deck.visible = !view && (over || Math.hypot(pos.x - x, pos.z - z) < 142)
  }
}
