import { migration } from './interpretation.js'
import * as T from './three.module.min.js'
import {
  PI,
  TAU,
  DEG,
  half,
  group,
  deferHidden,
  v,
  mesh,
  geometry,
  rng,
  time,
  Build,
  surface,
  unlit,
  shade,
  night,
  lite,
  matrix,
  instances,
} from './space.js'
import { finishes, gate, decking, panel, plaque, bench } from './promenade.js'
import { waters } from './waters.js'
import { pool, wash, exhibitPane } from './vitrines.js'
import { bottom } from './reef.js'
import { caustics, waterBox } from './caustic.js'
import { bait, shoal } from './pelagics.js'
const pane = exhibitPane(0x83cddb)
function slab(fresh) {
  const m = surface('terrazzo', 0x666973, 2.15, 0.312, 0.21, 0.23).clone()
  m.onBeforeCompile = (s) => {
    s.uniforms.clock = time
    s.vertexShader =
      'varying vec3 worldFloor;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nworldFloor=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    s.fragmentShader =
      'varying vec3 worldFloor;uniform float clock;\n' +
      caustics +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float pattern=caustic(worldFloor.xz*.62,clock*.91);
   outgoingLight*=.56;
   outgoingLight+=(.31+pattern)*${fresh ? 'vec3(.017,.117,.088)' : 'vec3(.009,.081,.149)'};
   #include <opaque_fragment>
  `,
      )
  }
  m.customProgramCacheKey = () => 'slab-' + fresh
  return m
}
// The interior pass resets exterior depth. Continue the jambs and soffit
// through the overlap so a visitor standing under the lintel sees solid stone.
function vestibule(b, material) {
  for (const s of [-1, 1]) {
    b.box(material, s * 33.72, 3.84, 0, 1.4, 0.784, 6.24)
    for (const q of [-1, 1]) b.box(material, s * 33.72, 1.75, q * 2.995, 1.4, 3.62, 0.46)
  }
}
function architecture(block, i) {
  if (i === 19) return passage(block, i)
  const root = (block.arch = group(block.root))
  const deep = i === 7,
    fresh = i === 9
  const { gold, iron, cap, white, black, oak, trim } = finishes()
  const height = deep ? 8.5 : i === 20 ? 6.78 : fresh ? 4.47 : 5.56
  const b = new Build(root),
    floor = slab(fresh),
    poolLight = unlit(0xabe2f4),
    wall = surface('concrete_wall', 0x2c4246, 2.46, 0.73, 0, 0.39)
  const marble = surface('travertine', 0x39525a, 1.8, 0.41, 0.12, 0.24)
  const ribs = surface('blackoak', 0x73818b, 2.44, 0.44, 0, 0.33)
  const blue = wash(fresh ? 0x59c390 : 0x29ceff, 0.21),
    halo = wash(0xffc96f, 0.36)
  for (let j = 0; j < 54; j++)
    for (let k = -2; k <= 2; k++)
      b.box(floor, ((j - 26.5) * 71) / 54, -0.071, k * 1.28, 71 / 54 - 0.006, 0.142, 1.275)
  b.box(wall, 0, height + 0.146, 0, 66.4, 0.318, 6.76)
  for (let side of [-1, 1]) {
    const big = side < 0 || deep
    let e = side > 0 ? PI : 0
    const sil = deep ? 0.22 : 0.39
    const Z = 3.08 * side
    const slots = waters[i]
      .filter((s) => s.side === side && s.opt.little && !s.opt.companion)
      .sort((a, b) => a.x - b.x)
    let start = -33
    function fill(next) {
      if (next <= start) return
      const w = next - start,
        x = (next + start) * 0.5
      b.box(wall, x, height * 0.5, Z + side * 0.22, w, height, 0.521)
      b.box(marble, x, 0.29, Z - side * 0.077, w, 0.58, 0.088)
      b.box(gold, x, 0.586, Z - side * 0.11, w, 0.018, 0.032)
      for (let dx = start + 0.29; dx < next - 0.16; dx += 0.22)
        b.box(ribs, dx, height * 0.5 + 0.36, Z - side * 0.088, 0.049, height - 0.72, 0.072)
    }
    b.box(iron, 0, 0.008, side * 2.31, 67, 0.016, 0.097)
    b.box(gold, 0, 0.017, side * 2.31, 67, 0.003, 0.012)
    b.box(ribs, 0, height - 0.124, side * 2.56, 66, 0.234, 1.4)
    b.box(poolLight, 0, height - 0.24, side * 2.04, 65.9, 0.027, 0.036)
    if (big) {
      fill(-31.74)
      start = 31.74
      fill(33)
      b.box(wall, 0, sil * 0.5 - 0.08, Z, 63.5, sil + 0.16, 0.44)
      b.box(marble, 0, sil - 0.021, Z - side * 0.035, 63.5, 0.171, 0.526)
      b.box(iron, 0, height - 0.39, Z, 63.5, 0.78, 0.446)
      b.box(gold, 0, sil - 0.045, Z - side * 0.31, 63.5, 0.018, 0.028)
      b.box(pane, 0, height * 0.5 - 0.19, Z, 63.5, height - 0.92, 0.012)
      for (let j = -4; j <= 4; j++) {
        let x = j * 7.93
        if (deep && Math.abs(j) < 4) continue
        b.box(iron, x, height * 0.5, Z, 0.082, height, 0.147)
        b.box(black, x, height * 0.5, Z - side * 0.087, 0.024, height, 0.024)
        b.box(white, x, 0.119, Z - side * 0.231, 0.603, 0.03, 0.025)
        pool(root, blue, x, 0.019, side * 2.39, 8.6, 4.24)
      }
    } else {
      for (let s of slots) {
        const x = s.x,
          y = s.opt.bottom ? 1.016 : 0.666,
          H = y + 2.3,
          W = 4.19
        fill(x - W / 2)
        start = x + W / 2
        b.box(wall, x, y / 2, Z, W, y, 0.42)
        b.box(wall, x, (height + H) / 2, Z, W, height - H, 0.446)
        b.box(pane, x, y + 1.15, Z, W, 2.3, 0.006)
        for (let a of [-1, 1]) {
          b.box(iron, x + a * (W / 2 - 0.073), y + 1.15, Z, 0.151, 2.49, 0.472)
          b.box(gold, x + a * (W / 2 - 0.148), y + 1.15, Z - side * 0.24, 0.016, 2.49, 0.023)
          b.box(iron, x, y + 1.15 + a * 1.183, Z, W, 0.136, 0.482)
          b.box(gold, x, y + 1.15 + a * 1.125, Z - side * 0.238, W - 0.28, 0.014, 0.025)
        }
        b.box(poolLight, x, H - 0.075, Z + side * 0.083, W - 0.31, 0.023, 0.054)
        b.box(marble, x, y - 0.103, Z - side * 0.08, W + 0.02, 0.086, 0.576)
        pool(root, blue, x, 0.018, side * 2.26, 6.19, 3.19)
      }
      fill(33)
      for (let x of [-28.8, -19.2, -9.6, 0, 9.6, 19.2, 28.8]) {
        if (fresh && x >= -9.6 && x <= 19.2) continue
        b.box(iron, x, 1.554, 2.88, 0.145, 1.87, 0.161)
        b.box(gold, x, 2.58, 2.88, 0.144, 0.317, 0.143)
        b.box(white, x, 1.923, 2.762, 0.103, 0.814, 0.102)
        pool(root, halo, x, 1.885, 2.644, 1.15, 2.62, 0, PI)
        bench(b, x + 1.02, 2.56)
      }
    }
    for (let x of [-32.21, 32.21]) {
      b.box(marble, x, height * 0.5, side * 2.859, 0.69, height, 0.68)
      b.box(gold, x, 0.32, side * 2.845, 0.74, 0.027, 0.721)
      b.box(iron, x, 0.166, side * 2.845, 0.73, 0.328, 0.721)
    }
  }
  for (let j = -10; j <= 10; j++) {
    let x = j * 3.138
    b.box(iron, x, height - 0.22, 0, 0.134, 0.49, 6.018)
    b.box(gold, x, height - 0.468, 0, 0.036, 0.007, 5.461)
    for (let k of [-1, 1]) {
      b.pole(black, v(x, height - 0.42, k * 1.723), v(x, height - 0.603, k * 1.723), 0.107)
      b.pole(white, v(x, height - 0.615, k * 1.723), v(x, height - 0.601, k * 1.723), 0.083)
      pool(root, blue, x, 0.008, k * 0.941, 3.38, 2.49)
    }
  }
  if (i === 20) {
    // The canyon floor recedes beneath a staggered fan of ceiling fins.
    for (let a = -31; a <= 31; a++) {
      let theta = a * 0.109,
        drop = 1.39 + Math.sin(theta) * 0.83
      const m = surface('bronze', 0x3b6f79, 1.12, 0.48, 0.36)
      b.box(m, a, height - 0.62 - drop * 0.5, -0.24, 0.118, drop, 6.41, 0, Math.sin(a * 0.342) * 0.116)
      b.box(poolLight, a, height - 0.633 - drop, -0.24, 0.051, 0.028, 6.21, 0, Math.sin(a * 0.342) * 0.116)
    }
  }
  if (fresh) {
    migration(root, b)
    for (let k = -18; k <= 18; k++) {
      const x = 1.73 * k,
        H = height - 0.59
      for (let d of [-1, 1]) {
        b.pole(cap, v(x, H - 0.287, d * 0.46), v(x, H - 0.652, d * 2.957), 0.122)
        b.pole(oak, v(x, H - 0.603, d * 2.172), v(x - 0.817, H - 0.93, d * 2.955), 0.062)
      }
    }
  }

  const marks = []
  for (let s of waters[i]) {
    const x = s.x + (s.opt.label ?? (s.opt.little ? -1.37 : 0.725)),
      side = s.side
    for (let d of [-1, 1]) {
      b.box(iron, x + d * 0.257, 0.446, side * 2.45, 0.041, 0.891, 0.066)
      b.box(gold, x + d * 0.257, 0.052, side * 2.45, 0.054, 0.074, 0.081)
    }
    b.box(black, x, 0.029, side * 2.45, 0.744, 0.058, 0.27)
    marks.push([x, 0.025, side * 2.45, 1.57, 0.933])
    plaque(root, s.id, x, 0.903, side * 2.354, side === 1 ? PI : 0, -0.951, 0.83, true, i)
  }
  shade(root, marks, 0.61)
  for (let a of [-1, 1]) {
    b.box(wall, a * 33.096, (height + 3.75) * 0.5, 0, 0.62, height - 3.75, 6.37)
    for (let side of [-1, 1]) b.box(wall, a * 33.34, 1.92, side * 2.998, 1.2, 3.84, 0.449)
  }

  vestibule(b, wall)
  b.finish(false, true)
}
// A walk-through sleeve sits below the tide line. The upper water surface is a
// continuation of both side basins. Open views above the curved acrylic let
// the rays and a school of silver fish cross from one side to the other.
function passage(block, i) {
  const root = (block.arch = group(block.root)),
    b = new Build(root)
  const { black, white, gold, iron, trim } = finishes()
  const coral = surface('travertine', 0x6a827d, 1.55, 0.62, 0.09, 0.193)
  const basalt = surface('terrazzo', 0x253f4b, 1.73, 0.348, 0.225, 0.164)
  const steel = surface('bronze', 0x416470, 1.1, 0.18, 0.74, 0.21)
  const light = unlit(0xa7f7ff),
    blue = wash(0x5dd2ee, 0.327)
  const floor = slab(false)
  b.box(basalt, 0, -0.21, 0, 67.4, 0.383, 6.6)
  for (let n = -33; n <= 33; n++)
    for (let k = -2; k <= 2; k++) {
      const x = n * 1.024,
        w = k * 1.18
      b.box(floor, x, -0.064, w, 1.018, 0.128, 1.175)
    }
  for (const side of [-1, 1]) {
    const q = side * 2.82
    b.box(basalt, 0, 0.127, q, 66.2, 0.327, 0.46)
    b.box(coral, 0, 0.281, q, 65.9, 0.079, 0.464)
    b.box(light, 0, 0.168, q - side * 0.236, 65.9, 0.047, 0.016)
    b.box(steel, 0, 0.004, q - side * 0.611, 65.9, 0.018, 0.11)
    b.box(gold, 0, 0.014, q - side * 0.611, 65.9, 0.011, 0.018)
    for (let j = -12; j <= 12; j++) {
      b.box(steel, j * 2.67, 0.484, q, 0.044, 0.909, 0.053)
    }
    b.box(steel, 0, 0.95, q, 65, 0.059, 0.082)
    b.box(iron, 0, 0.546, q, 65, 0.012, 0.012)
    b.box(pane, 0, 0.694, q + 0.196 * side, 65.74, 0.774, 0.012)
  }
  const acrylic = new T.MeshStandardMaterial({
    color: 0xacebee,
    metalness: 0.46,
    opacity: 0.049,
    transparent: true,
    roughness: 0.083,
    side: T.DoubleSide,
    depthWrite: false,
    envMapIntensity: 0.34,
  })
  acrylic.forceSinglePass = true
  const at = (x, n, r = 3.052) => v(x, 1.044 + Math.sin(n * PI) * r, Math.cos(n * PI) * r)
  const p = [],
    ix = [],
    N = 40
  for (let k = 0; k <= N; k++) {
    p.push(...at(-32.58, k / N).toArray(), ...at(32.58, k / N).toArray())
    if (k) ix.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2 - 1, k * 2 + 1, k * 2)
  }
  mesh(root, geometry({ p, ix }), acrylic, 0, 0, 0, false, false)
  for (let n = -6; n <= 6; n++) {
    let x = n * 5.322
    for (let k = 0; k < N; k++) {
      let a = k / N,
        c = (k + 1) / N
      b.pole(steel, at(x, a), at(x, c), n % 3 === 0 ? 0.103 : 0.059)
      if (n % 3 === 0) {
        for (let s of [-1, 1]) b.pole(steel, at(x + s * 0.24, a), at(x + s * 0.24, c), 0.037)
        b.pole(light, at(x, a, 2.939), at(x, c, 2.939), 0.012)
      }
    }
    for (const side of [-1, 1]) {
      b.box(steel, x, 0.633, side * 3.039, 0.227, 0.828, 0.224)
      b.box(light, x, 0.932, side * 2.92, 0.129, 0.161, 0.031)
      pool(root, blue, x, 0.017, side * 2.263, 5.54, 3.244)
    }
  }
  // Dark frames around each end close off the cavity around the tube.
  for (let sign of [-1, 1]) {
    let x = 32.92 * sign
    for (let side of [-1, 1]) {
      b.box(basalt, x, 1.746, side * 2.728, 1.44, 3.664, 0.967)
      b.box(steel, x - sign * 0.71, 1.743, side * 2.351, 0.24, 3.617, 0.221)
      b.box(light, x - sign * 0.851, 1.81, side * 2.346, 0.016, 3.133, 0.039)
    }
    b.box(basalt, x, 4.295, 0, 1.46, 1.627, 6.473)
  }
  for (const s of waters[i]) {
    const x = s.x,
      side = s.side
    if (s.opt.little) {
      const high = s.opt.bottom ? 1.016 : 0.666
      b.box(basalt, x, high * 0.5, 3.17, 4.52, high + 0.012, 1.159)
      b.box(steel, x, high + 2.257, 3.28, 4.52, 0.169, 1.167)
      b.box(gold, x, high + 2.225, 2.679, 4.491, 0.055, 0.048)
      b.box(light, x, high + 2.109, 2.892, 4.1, 0.04, 0.036)
      b.box(steel, x, high - 0.063, 2.562, 4.611, 0.11, 0.086)
      b.box(gold, x, high - 0.007, 2.57, 4.596, 0.023, 0.053)
      b.box(pane, x, high + 1.15, 2.89, 4.25, 2.3, 0.011)
      for (let side of [-1, 1]) {
        b.box(steel, x + side * 2.166, high + 1.113, 3.35, 0.245, 2.26, 1.312)
        b.box(gold, x + side * 2.11, high + 1.113, 2.689, 0.028, 2.25, 0.035)
      }
    }
    for (let a of [-1, 1]) b.box(steel, x + a * 0.244, 0.391, side * 2.382, 0.045, 0.861, 0.046)
    plaque(root, s.id, x, 0.863, side * 2.33, side === 1 ? PI : 0, -0.895, 0.994, true, i)
  }
  vestibule(b, basalt)
  b.finish(false, true)
  block.vault = group(block.root)
  block.vault.userData.pool = true
  const school = group(block.vault, 0, 5.551, 7.278)
  block.onFrame(bait(school, { w: 41, d: 11, h: 4, vault: true }, 380))
}

export async function oceans(block, i) {
  const fresh = i === 9,
    deep = i === 7
  architecture(block, i)
  const list = waters[i]
  const jobs = []
  let seq = 0
  function windowAt(spec, arr) {
    let { side, x = 0 } = spec
    const tank = deferHidden(group(block.root, x, 0, side * 3.08, side === 1 ? PI : 0))
    const index = seq++ + i * 71
    tank.userData.pool = true
    // Conservative glass bounds in gallery coordinates. In the acrylic
    // tunnel a visitor can also look up into either basin through the vault.
    const tube = i === 19 && !spec.small
    const span = spec.w / 2 + 0.28
    tank.userData.window = new T.Box3().setFromPoints([
      v(x - span, spec.small ? 0.45 : -0.25, side * 2.54),
      v(x + span, spec.small ? 3.63 : tube ? 12 : 9, side * (tube ? 24 : 3.53)),
    ])
    if (spec.id === 'kingcrab') {
      spec.deep = false
      const pillar = new Build(block.arch)
      pillar.box(surface('concrete_wall', 0x455d69, 2), x, 1.769, 6.47, 4.55, 3.59, 2.27)
      pillar.finish(false, true)
      // Recess the display in the end of the ocean window.

      let b = new Build(block.arch),
        metal = finishes().iron
      b.box(metal, x, 0.496, 4.08, 4.34, 1, 2.139)
      b.box(metal, x, 3.477, 4.08, 4.34, 0.313, 2.139)
      for (let s of [-1, 1]) b.box(metal, x + s * 2.109, 2.12, 4.08, 0.17, 2.51, 2.139)
      b.finish(false, true)
    }
    const sky = waterBox(tank, spec)
    if (i === 19 && !spec.small && side === -1) {
      const node = mesh(
        block.vault,
        new T.PlaneGeometry(spec.w, 6.35),
        sky,
        0,
        spec.floor + spec.h,
        0,
        false,
        false,
      )
      node.rotation.x = PI / 2
    }
    jobs.push(bottom(tank, spec, index))
    if (!spec.small) block.onFrame(bait(tank, spec, index))
    for (let s of arr) jobs.push(shoal(block, tank, spec, s, list.indexOf(s)))
  }
  for (let side of [-1, 1]) {
    const main = list.filter((s) => s.side === side && !s.opt.little)
    if (main.length || i === 19)
      windowAt(
        {
          side,
          fresh,
          deep: deep || i === 20,
          w: 63.8,
          h: deep ? 73 : i === 20 ? 38 : fresh ? 7.15 : 13.5,
          d: deep ? (side < 0 ? 65 : 51) : i === 20 ? 34 : fresh ? 10.5 : 19.75,
          floor: deep ? -29 : i === 20 ? -15 : fresh ? -0.23 : -1.78,
        },
        main,
      )
    for (let s of list.filter((s) => s.side === side && s.opt.little && !s.opt.companion)) {
      windowAt(
        {
          side,
          fresh,
          deep,
          small: true,
          id: s.id,
          x: s.x,
          w: 4.23,
          h: 2.358,
          d: 1.94,
          floor: s.opt.bottom ? 1.016 : 0.666,
        },
        [s, ...list.filter((a) => a.opt.companion === s.id)],
      )
    }
  }
  await Promise.all(jobs)
}
