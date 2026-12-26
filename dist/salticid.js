import { mmRelief, cornea } from './mini-surface.js'
import { bindParts, event, ramp, timing } from './mini-joints.js'
// Habronattus pyrrithrix, adult male. Local coordinates in mm before the final scale.
// Colour pattern and limb positions follow the live anterior and dorsal views
// at the IDTools reference linked from the entry, and Jesse Rorabaugh's photograph.
import * as T from './three.module.min.js'
import { Anatomy, cuticle } from './anatomy.js'
import { v, group, rng, clamp, TAU, lite, mix } from './space.js'

const col = (h) => new T.Color(h)
const ink = col(0x181518),
  dark = col(0x292120),
  tawny = col(0x684225),
  oat = col(0xba9063),
  white = col(0xf7ecdc),
  ivory = col(0xc9b595),
  amber = col(0x8e4524),
  ruby = col(0x97320f),
  copper = col(0x891f0b),
  fern = col(0x546e3b)
const pearl = new T.SphereGeometry(1, 13, 9)
const norm = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.793)
export function jumpingSpider(pivot, size) {
  const home = group(pivot)
  home.scale.setScalar(size / 4.5)
  const torso = group(home)
  const abdomen = group(torso, 0, 0.93, -0.024)
  const frame = group(home),
    legs = new Anatomy(frame),
    back = new Anatomy(abdomen)
  const fur = new T.MeshStandardMaterial({ roughness: 0.65, vertexColors: true, side: T.DoubleSide })
  const skin = cuticle(0.545, 0.071),
    gloss = cuticle(0.297, 0.019)
  const glass = new T.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.11,
    clearcoat: 1,
    clearcoatRoughness: 0.095,
    reflectivity: 0.89,
    envMapIntensity: 1.96,
  })
  cornea(glass)
  mmRelief(skin, [0.064, 0.496, 0.563, 0.082])
  mmRelief(gloss, [0.067, 0.331, 0.312, 0.164])
  const reflection = new T.MeshBasicMaterial({ vertexColors: true })
  const r = rng(995634)
  // A narrow, tapered strand. Each strand uses a triangle with diffuse normals
  // aligned to the skin so that the soft white tufts remain coherent in silhouette.
  function hair(actor, p, normal, dir, baseColor, width) {
    const delta = v().crossVectors(dir, normal)
    if (delta.lengthSq() < 1e-10) delta.set(1, 0, 0)
    delta.setLength(width)
    const b = actor.buffers(fur),
      i = b.p.length / 3
    const root = p.clone().addScaledVector(normal, -width * 0.99)
    const c = baseColor.clone().multiplyScalar(r(0.59, 1.39))
    const a = root.clone().sub(delta),
      e = root.clone().add(delta),
      tip = p.clone().add(dir)
    b.p.push(...a.toArray(), ...e.toArray(), ...tip.toArray())
    for (let k = 0; k < 3; k++) {
      let shade = k === 2 ? 1.24 : 0.62
      b.c.push(c.r * shade, c.g * shade, c.b * shade)
      b.n.push(normal.x, normal.y, normal.z)
      b.u.push(k % 2, k === 2 ? 1 : 0)
    }
    b.ix.push(i, i + 1, i + 2)
  }
  const head = group(torso, 0, 1.23, 1.065),
    mask = new Anatomy(head)
  // Domed, flattened carapace and an ovoid abdomen tapering at the spinnerets.
  function coat(part, isHead) {
    let b = part.buffers(skin),
      off = b.p.length / 3
    function sample(u, t) {
      const f = Math.sqrt(1 - t * t)
      let x = Math.sin(u) * f,
        y = Math.cos(u) * f,
        z = t
      if (!isHead) return v(0.797 * x * (1 + t * 0.184), 0.694 * y + 0.117 - 0.167 * t, -1.07 + t * 1.13)
      let rear = clamp((0.28 - z) * 1.3)
      return v(
        0.911 * norm(x) * (1 - 0.076 * rear) * (1 - 0.108 * clamp(-y)),
        0.655 * norm(y) * (1 - 0.32 * rear) - rear * 0.292,
        1.087 * Math.sign(z) * Math.pow(Math.abs(z), 0.69),
      )
    }
    function normal(p) {
      return isHead
        ? v(p.x, p.y * 1.31, p.z * (p.z > 0.75 ? 2 : 0.75)).normalize()
        : v(p.x, p.y - 0.114, (p.z + 1.07) * 0.622).normalize()
    }
    function pigment(p) {
      let x = Math.abs(p.x),
        y = p.y,
        z = p.z
      if (isHead) {
        if (z > 0.881 && y < 0.149 + 0.074 * Math.sin(x * 11) && y > -0.263 + 0.068 * Math.sin(x * 7.5))
          return y < -0.21 || x > 0.55 ? copper : ruby
        if (z > 0.851 && y < -0.26 && y > -0.38 + 0.047 * Math.sin(16 * x)) return ivory
        if (z > 0.836 && y > 0.212 && y < 0.341) return tawny
        if (z > 0.12 && y > 0.286 && x < 0.753 - 0.212 * clamp(1 - z)) return ivory
        if (z > -0.04 && y > 0.29 && x < 0.51) return oat
        if (Math.hypot((x - 0.304) * 1.84, z + 0.42) < 0.139 && y > 0.12) return ivory
        if (y < -0.42 && y > -0.549 && x > 0.38) return oat
        return y < -0.55 ? dark : ink
      }
      if (y < -0.171) return dark
      if (x > 0.72 + Math.sin(z * 6) * 0.085 - 0.095 * z * z) return ivory
      if (
        y > 0.15 &&
        ((Math.abs(z + 1.42) < 0.16 - x * 0.47 && x < 0.17) ||
          (x < 0.254 && Math.abs(z + 0.72 + 0.44 * x) < 0.097))
      )
        return ivory
      if (x < 0.164 && y > 0.15 && z > -0.72) return tawny
      return ink
    }
    const A = 66,
      B = 72
    for (let j = 0; j <= B; j++)
      for (let k = 0; k <= A; k++) {
        const p = sample((k * TAU) / A, Math.sin((j / B - 0.5) * Math.PI))
        b.p.push(...p.toArray())
        b.n.push(...normal(p).toArray())
        b.u.push(k / A, j / B)
        const c = pigment(p)
        b.c.push(c.r, c.g, c.b)
        if (j && k) {
          const i = off + j * (A + 1) + k
          b.ix.push(i - A - 2, i - 1, i - A - 1, i - A - 1, i - 1, i)
        }
      }
    for (let j = 0; j < (lite ? 4123 : 10372); j++) {
      const p = sample(j * 2.399962, r(-0.995, 0.995)),
        n = normal(p)
      const c = pigment(p),
        darkFur = c === ink || c === dark
      const comb = isHead && p.z > 0.8 ? -1 : 1
      let drift = v(r(-0.36, 0.36), r(-0.29, 0.32), -comb)
      drift.addScaledVector(n, -drift.dot(n))
      const dir = n.clone().multiplyScalar(r(0.021, 0.063)).addScaledVector(drift, r(0.035, 0.091))
      if (r() < 0.027) dir.multiplyScalar(r(1.49, 2.51))
      hair(part, p, n, dir, r() < 0.048 ? (darkFur ? oat : tawny) : c, 0.0065)
    }
  }
  coat(mask, true)
  coat(back, false)
  legs.ellipsoid(skin, dark, 0, 0.86, 0.59, 0.627, 0.469, 0.936)
  back.ellipsoid(skin, ink, 0, 0.08, -2.12, 0.107, 0.106, 0.16, 0.18)
  function segment(actor, p, q, r0, r1, pigment, tuft = 1) {
    const delta = q.clone().sub(p),
      length = delta.length(),
      axis = delta.clone().normalize()
    const x = v()
        .crossVectors(axis, v(0, 0, 1))
        .normalize(),
      z = v().crossVectors(axis, x)
    actor.shaft(gloss, pigment, p, q, r0, r1, 0.086, 12)
    actor.ellipsoid(gloss, dark, p.x, p.y, p.z, r0 * 1.012, r0 * 1.012, r0 * 1.012, 0, 0, 0, pearl)
    for (let j = 0; j < length * (lite ? 122 : 384) * tuft; j++) {
      let t = r(),
        a = j * 2.39996
      let n = x.clone().multiplyScalar(Math.sin(a)).addScaledVector(z, Math.cos(a))
      let width = mix(r0, r1, t) * (1 + Math.sin(t * Math.PI) * 0.086)
      let point = p.clone().addScaledVector(delta, t).addScaledVector(n, width)
      let dir = axis
        .clone()
        .multiplyScalar(r(0.044, 0.186))
        .addScaledVector(n, tuft * r(0.033, 0.092))
      const base =
        tuft > 1.1 ? (r() < 0.48 ? white : ivory) : r() < 0.61 ? ivory : r() < 0.34 ? dark : pigment
      const band = (t < 0.162 || t > 0.874) && tuft <= 1.1
      hair(actor, point, n, dir, band ? (r() < 0.741 ? ink : tawny) : base, tuft > 0.59 ? 0.0062 : 0.0049)
    }
  }
  let palps = []
  for (let side of [-1, 1]) {
    // Principal and secondary eyes. Side eyes sit further back over the first leg.
    for (const [x, y, z, radius, yaw] of [
      [0.223, 0.107, 1.019, 0.198, 0.12],
      [0.592, 0.155, 0.918, 0.113, 0.47],
      [0.736, 0.319, 0.677, 0.043, 0.83],
      [0.826, 0.373, 0.19, 0.114, 1.09],
    ]) {
      const p = v(x * side, y, z)
      const d = v(Math.sin(yaw) * side, 0.091, Math.cos(yaw)).normalize()
      mask.ellipsoid(
        skin,
        tawny,
        p.x,
        p.y,
        p.z,
        radius * 1.081,
        radius * 1.076,
        radius * 0.805,
        0.04,
        yaw * side,
      )
      p.addScaledVector(d, radius * 0.27)
      mask.ellipsoid(
        glass,
        col(0x100a07),
        p.x,
        p.y,
        p.z,
        radius,
        radius * 0.994,
        radius * 0.838,
        -0.04,
        yaw * side,
      )
      if (radius > 0.146) {
        for (let j = 0; j < 68; j++) {
          const a = r(0.163, Math.PI - 0.263),
            q = v(Math.cos(a) * radius * 1.114, Math.sin(a) * radius * 1.025, 0.012)
          const axis = v(Math.cos(a), Math.sin(a), 0.3).normalize()
          hair(
            mask,
            p.clone().add(q),
            axis,
            v(q.x * 0.377, q.y * 0.396, r(0.012, 0.047)),
            r() < 0.7 ? tawny : ivory,
            0.006,
          )
        }
      }
      let q = p
        .clone()
        .addScaledVector(d, radius * 0.719)
        .add(v(-radius * 0.279, radius * 0.373, 0))
      mask.ellipsoid(
        reflection,
        col(0xffefcb),
        q.x,
        q.y,
        q.z,
        radius * 0.048,
        radius * 0.039,
        radius * 0.077,
        0,
        yaw * side,
        0,
        pearl,
      )
    }
    // Short, forward-facing scales along the clypeus are distinct from
    // the paler fans of long setae on the pedipalps.
    for (let k = 0; k < (lite ? 204 : 524); k++) {
      const x = r(0.043, 0.684) * side,
        y = r(-0.324, -0.128)
      const z = 1.073 - 0.281 * (x / 0.819) ** 2 - 0.31 * y * y
      const root = v(x, y, z),
        n = v(0.621 * x, 0.37 * y, 1).normalize()
      const tip = v(x * r(0.017, 0.121), r(-0.144, -0.041), r(0.043, 0.112))
      const colour = y < -0.287 || r() < 0.138 ? (r() < 0.353 ? ivory : tawny) : r() < 0.826 ? amber : copper
      hair(mask, root, n, tip, colour, 0.00617)
    }
    // Paired chelicerae, mobile white palps and claws.
    mask.ellipsoid(gloss, dark, 0.15 * side, -0.57, 0.839, 0.17, 0.312, 0.176, 0.066)
    mask.shaft(gloss, ink, v(0.137 * side, -0.84, 0.864), v(0.026 * side, -0.921, 0.989), 0.073, 0.004)
    const fore = group(head, 0.536 * side, -0.364, 0.831),
      brush = new Anatomy(fore)
    segment(brush, v(), v(-0.036 * side, -0.206, 0.311), 0.08, 0.087, ivory, 1.7)
    segment(brush, v(-0.036 * side, -0.206, 0.311), v(-0.325 * side, -0.303, 0.49), 0.109, 0.11, ivory, 2.13)
    brush.ellipsoid(skin, ivory, -0.309 * side, -0.307, 0.46, 0.134, 0.112, 0.127)
    brush.finish()
    palps.push(fore)
    const points = [
      [
        [0.45, 0.873, 1.29],
        [0.699, 0.829, 1.539],
        [1.16, 1.281, 2.04],
        [1.223, 1.179, 2.29],
        [1.167, 0.746, 2.834],
        [1.098, 0.207, 3.112],
        [1.08, 0.02, 3.276],
      ],
      [
        [0.55, 0.824, 0.925],
        [0.731, 0.797, 1.143],
        [1.61, 1.141, 1.34],
        [1.844, 1.064, 1.51],
        [2.029, 0.623, 1.786],
        [2.263, 0.239, 1.964],
        [2.417, 0.02, 1.991],
      ],
      [
        [0.46, 0.81, 0.62],
        [0.754, 0.792, 0.69],
        [1.692, 1.366, 0.069],
        [1.928, 1.254, -0.103],
        [2.369, 0.84, -0.31],
        [2.703, 0.304, -0.42],
        [2.816, 0.024, -0.509],
      ],
      [
        [0.472, 0.829, 0.42],
        [0.673, 0.838, 0.208],
        [1.368, 1.123, -0.63],
        [1.487, 1.064, -0.902],
        [1.757, 0.827, -1.607],
        [2.014, 0.233, -2.02],
        [2.138, 0.023, -2.181],
      ],
    ]
    for (let [k, path] of points.entries()) {
      const joints = path.map(([x, y, z], j) => v(x * side, y, z + (j > 2 ? 0.11 * side : 0)))
      let widths = [0.095, 0.136, k === 2 ? 0.182 : 0.124, 0.118, 0.087, 0.061, 0.034]
      for (let j = 0; j < 6; j++) {
        let p = joints[j],
          q = joints[j + 1]
        const tone =
          (k === 0 && j === 1) || (k === 2 && j === 3)
            ? fern
            : k === 2 && j === 1
              ? amber
              : j % 2
                ? oat
                : tawny
        segment(
          legs,
          p,
          q,
          widths[j],
          widths[j + 1],
          tone,
          j === 1 ? 0.52 : j === 2 ? 0.68 : j === 5 ? 0.51 : 1,
        )
      }
      const claw = joints.at(-1)
      legs.ellipsoid(gloss, dark, claw.x, claw.y + 0.008, claw.z, 0.044, 0.026, 0.057, 0, 0, 0, pearl)
      legs.shaft(
        gloss,
        dark,
        claw,
        claw.clone().add(v(0.085 * side, -0.016, k < 2 ? 0.081 : -0.063)),
        0.043,
        0.003,
      )
    }
  }
  legs.finish()
  mask.finish()
  back.finish()
  torso.matrixAutoUpdate = false
  const pose = bindParts(frame, frame, (j) => {
    // A jumping spider turns the entire cephalothorax, without a neck joint.
    // The leg roots move with it while the feet remain on the leaf.
    const front = j(
      [0, 0.89, 0.73],
      (x, y, z) =>
        ramp(2.04, 0.63, Math.abs(x)) * ramp(2.23, 1.32, z) * ramp(-0.74, 0.22, z) * ramp(0.14, 0.74, y),
    )
    const legs = [-1, 1].map((s) =>
      j(
        [s * 0.712, 0.91, 1.529],
        (x, y, z) => ramp(1.63, 2.27, z) * ramp(1.789, 1.29, s * x) * ramp(0.19, 0.62, s * x),
      ),
    )
    return (t) => {
      const u = timing(t, 9.42)
      const fix = event(u, 0.31, 0.162, 1.61, 0.274),
        turn = event(u, 3.47, 0.213, 1.33, 0.337)
      const reach = event(u, 5.81, 0.49, 0.38, 0.63)
      front(-0.103 * fix + 0.045 * turn, 0.176 * fix - 0.208 * turn, 0.034 * turn)
      torso.matrix.copy(front.matrix)
      torso.matrixWorldNeedsUpdate = true
      abdomen.rotation.x = 0.066 * reach - 0.031 * fix
      legs[0](-0.182 * reach, -0.119 * reach)
      legs[1](-0.152 * event(u, 6.17, 0.416, 0.28, 0.59), 0.078 * reach)
      for (const [i, palp] of palps.entries()) {
        const wave = event(u, 1.04 + 0.27 * i, 0.32, 0.49, 0.33) + event(u, 4.02 + 0.14 * i, 0.31, 0.34, 0.36)
        palp.rotation.x = wave * (0.291 * Math.sin(13.16 * t - i * 2.43) - 0.146)
        palp.rotation.z = 0.111 * wave * Math.sin(7.493 * t + i) - 0.034 * fix
      }
    }
  })
  const d = size / 4.5
  return {
    w: 5.86 * d,
    d: 5.8 * d,
    h: 2 * d,
    body: home,
    play(dt, t) {
      pose(t)
    },
  }
}
