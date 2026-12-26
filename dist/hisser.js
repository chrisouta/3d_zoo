import { event, timing } from './mini-joints.js'
import * as T from './three.module.min.js'
import { v, PI, group, shade, rng } from './space.js'
import { Anatomy, cuticle } from './anatomy.js'

// Restore the thin structures not resolved in the scan. Measurements here
// are millimetres in a frame aligned with the long axis of the pronotum.
export function hissingCockroach(home, scan, size) {
  const body = group(home),
    raw = scan.raw,
    r = rng(168)
  const offset = 0.624,
    unit = size / 81.7
  const skin = group(body)
  skin.add(scan.body)
  // Exclude isolated scan fragments beyond the mouth and at the severed feet.
  scan.body.updateWorldMatrix(true, true)
  raw.traverse((m) => {
    if (!m.isMesh) return
    const local = scan.body.matrixWorld.clone().invert().multiply(m.matrixWorld)
    const g = m.geometry.clone(),
      a = v(),
      c = Math.cos(offset),
      s = Math.sin(offset)
    const inv = local.clone().invert()
    const n = v(),
      toBody = new T.Matrix3().getNormalMatrix(local),
      toLocal = new T.Matrix3().getNormalMatrix(inv)
    const valid = new Uint8Array(g.attributes.position.count)
    for (let j = 0; j < valid.length; j++) {
      m.getVertexPosition(j, a).applyMatrix4(local).multiplyScalar(1000)
      const across = c * a.x - s * a.z,
        along = s * a.x + c * a.z

      // Keep the paired ridges continuous with the pronotum. In this
      // scan the midline is oblique to both the X and Z texture axes.
      const distance = ((Math.abs(across) - 4.5) / 3.3) ** 2 + ((along + 11.7) / 5.7) ** 2
      const summit = 3.35 * Math.exp(-distance) * T.MathUtils.smoothstep(a.y, 6.1, 10.3)
      if (summit > 0.001) {
        n.fromBufferAttribute(g.attributes.normal, j).applyNormalMatrix(toBody)
        const dx = (-2 * summit * (Math.abs(across) - 4.5) * Math.sign(across)) / 3.3 ** 2
        const dz = (-2 * summit * (along + 11.7)) / 5.7 ** 2
        n.x -= n.y * (dx * c + dz * s)
        n.z -= n.y * (dz * c - dx * s)
        n.applyNormalMatrix(toLocal)
        g.attributes.normal.setXYZ(j, n.x, n.y, n.z)
        a.y += summit
        a.multiplyScalar(0.001).applyMatrix4(inv)
        g.attributes.position.setXYZ(j, a.x, a.y, a.z)
      }
      valid[j] = along > -29.6 && across > -17.4 && across < 17.4
    }
    const indices = []
    for (let j = 0; j < g.index.count; j += 3) {
      const i = g.index.getX(j),
        p = g.index.getX(j + 1),
        q = g.index.getX(j + 2)
      if (valid[i] && valid[p] && valid[q]) indices.push(i, p, q)
    }
    g.setIndex(indices)
    g.userData.shared = false
    m.geometry = g
  })
  skin.rotation.y = PI - offset
  skin.position.set(0, 2.43, 12.97)
  skin.scale.setScalar((1000 * 0.07) / size)
  body.scale.setScalar(unit)
  const cut = cuticle(0.54, 0.096),
    polish = cuticle(0.312, 0.045)
  const out = new Anatomy(body)
  const coal = new T.Color(0x211913),
    dark = new T.Color(0x251d19),
    rust = new T.Color(0x794022)
  const ebony = new T.Color(0x100c08),
    bronze = new T.Color(0x9b6737)
  out.ellipsoid(cut, dark, 0, 4.59, 34.12, 6.78, 3.17, 5.85)
  out.ellipsoid(cut, coal, 1.7, 4.1, 15, 12.32, 2.6, 15.1)
  const feelers = [],
    hands = []
  for (let side of [-1, 1]) {
    const palp = v(side * 3.643, 3.916, 39.12)
    out.curve(cut, dark, [palp, v(side * 4.1, 3.16, 41.71), v(side * 5.82, 3.12, 43.23)], 0.681, 0.27)
    out.ellipsoid(polish, ebony, side * 5.01, 5.46, 36.96, 1.792, 1.377, 1.76)
    out.ellipsoid(cut, coal, side * 2.81, 4.71, 38.9, 1.991, 1.67, 1.83)
    const head = group(body, side * 4.49, 4.59, 37.56)
    let antenna = new Anatomy(head)
    let last = v()
    for (let j = 1; j <= 46; j++) {
      if (j === 21) {
        antenna.finish()
        const tip = group(head, last.x, last.y, last.z)
        const offset = group(tip, -last.x, -last.y, -last.z)
        antenna = new Anatomy(offset)
        feelers.push({ head, tip, side })
      }
      const t = j / 46
      const next = v(
        side * (27 * t + 3 * Math.sin(t * 4.45)),
        12.22 * Math.sin(2.1 * t) - 7.64 * t * t,
        41.21 * t - 5.34 * t * t,
      )
      antenna.shaft(cut, j % 5 === 0 ? dark : coal, last, next, 0.51 - 0.356 * t, 0.48 - 0.371 * t, 0.11, 8)
      last = next
    }
    antenna.finish()
    out.curve(
      cut,
      bronze,
      [v(3 * side, 3.1, 37), v(6 * side, 2.11, 39), v(4 * side, 1.9, 44.2)],
      0.461,
      0.14,
      6,
    )
    const limbs = [
      [
        [7, 5, 24],
        [14, 9, 26.5],
        [22.5, 2.8, 34.6],
        [24.2, 0.7, 40.5],
      ],
      [
        [9, 5, 15],
        [20, 10, 12.4],
        [26, 1.9, 9.1],
        [31, 0.5, 10.2],
      ],
      [
        [10, 5, 6],
        [20.7, 11, -5.3],
        [25, 2.6, -19.5],
        [29.8, 0.47, -25.9],
      ],
    ]
    for (let [j, bones] of limbs.entries()) {
      let [a, b, c, d] = bones.map(([x, y, z]) => v(x * side + 1.74, y, z + r(-2.7, 2.7)))
      const wrist = j === 0 ? group(body, b.x, b.y, b.z) : null
      const leg = wrist ? new Anatomy(group(wrist, -b.x, -b.y, -b.z)) : out
      out.shaft(cut, dark, a, b, 2.54, 1.42, 0.36)
      leg.ellipsoid(cut, coal, b.x, b.y, b.z, 1.64, 1.686, 1.82)
      leg.shaft(polish, coal, b, c, 1.26, 0.951, 0.124)
      for (let t = 0; t < 12; t++) {
        let q = b.clone().lerp(c, (t + 0.13) / 13)
        let n = q.clone().add(v(side * r(1.18, 2.7), r(-1.6, 1.34), r(-2, 0.72)))
        leg.shaft(cut, t % 4 === 0 ? rust : dark, q, n, 0.235, 0.014, 0, 5)
      }
      for (let k = 0; k < 5; k++) {
        leg.shaft(
          cut,
          k % 2 ? dark : coal,
          c.clone().lerp(d, k / 5),
          c.clone().lerp(d, (k + 1) / 5),
          0.76 - 0.086 * k,
          0.59 - 0.046 * k,
          0.14,
          8,
        )
      }
      leg.ellipsoid(polish, coal, d.x, 0.42, d.z, 0.943, 0.4, 1.3)
      for (let dir of [-1, 1])
        leg.shaft(cut, coal, d, v(d.x + dir * 0.94, 0, d.z + (j === 0 ? 1.56 : -1.56)), 0.346, 0.055)
      if (wrist) {
        leg.finish()
        hands.push(wrist)
      }
    }
  }
  out.finish()
  shade(body, [[0, 0.143, 0, 46, 91]], 0.66)
  return {
    body,
    raw,
    w: 63 * unit,
    d: 109 * unit,
    h: 19 * unit,
    play(dt, t) {
      const u = timing(t, 12.81)
      const left = event(u, 0.33, 1.21, 0.36, 1.57),
        right = event(u, 4.19, 0.87, 0.82, 1.74)
      for (const { head, tip, side } of feelers) {
        const reach = side < 0 ? left : right
        const follow = event(u, side < 0 ? 1.26 : 4.84, 0.77, 0.41, 1.13)
        head.rotation.x = 0.053 * reach - 0.112 * follow + 0.023 * Math.sin(t * 2.1 + side)
        head.rotation.y = side * (0.291 * reach - 0.176 * follow + 0.052 * Math.sin(2.66 * t + side))
        tip.rotation.y = -side * (0.318 * follow + 0.132 * Math.sin(t * 3.47 + side * 2.43))
        tip.rotation.x = 0.084 * Math.sin(3.76 * t + side) - 0.149 * follow
      }
      const test = event(u, 6.61, 0.54, 0.27, 0.68),
        step = event(u, 9.16, 0.63, 0.18, 0.72)
      hands[0].rotation.set(-0.159 * test, -0.173 * test, 0)
      hands[1].rotation.set(-0.148 * step, 0.187 * step, 0)
    },
  }
}
