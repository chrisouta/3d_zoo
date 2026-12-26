import { Matrix4 } from './three.module.min.js'
import { forms } from './mini-forms.js'
import { v } from './space.js'
import { finishSkin } from './mini-surface.js'

// Endpoints come from the rest mesh. Scans regularly lose the thin tarsi,
// lamellae and flagella. Reconstruct only the missing segments, tapering
// each shaft inside the original one, and reuse its movement mask.
const bearing = [1, -1]
const ebony = 0x261810,
  mahogany = 0x542711
const fixes = {
  beetle({ at, curve, fan, line, polish, bulb }) {
    const elbow = at(-0.146, 0.664, 0.238)
    const tip = at(-0.24, 0.693, 0.243)
    curve(0x261e17, [elbow, at(-0.197, 0.672, 0.238), tip], 0.49, 0.293)
    fan(tip, -1, 1.18, 4, 0x211911)
    fan(at(0.334, 0.603, 0.208), 1, 1.18, 4, 0x211911)
    for (const s of bearing) {
      const p = at(0.05 + s * 0.107, 0.68, 0.172)
      bulb(0x1c1513, p, 1.04, 0.982, 1.24, null, polish)
      const jaws = at(0.065 + s * 0.034, 0.516, 0.226)
      const a = jaws.clone().add(v(0.861 * s, -0.694, 2.074))
      line(mahogany, jaws, a, 0.471, 0.268)
      line(ebony, a, a.clone().add(v(-0.376 * s, 0.406, 1.25)), 0.286, 0.072)
    }
  },
  saw({ at, line, tarsus, fan, curve }) {
    tarsus(-1, at(-0.296, 0.219, -0.168), at(-0.351, 0.093, -0.219), -1, 0.492)
    tarsus(1, at(0.195, 0.145, -0.406), at(0.203, 0.023, -0.444), -1, 0.385)
    for (const s of bearing) {
      const p = s === 1 ? at(0.348, 0.669, 0.226) : at(-0.276, 0.618, 0.235)
      const tip = p.clone().add(v(1.47 * s, 0.231, 1.25))
      curve(ebony, [p, tip.clone().add(v(-s, 0.0, -0.214)), tip], 0.408, 0.314)
      fan(tip, s, 0.988, 3, 0x29170e)
      // Denticles are staggered along the inner slope of the mandibles.
      for (const [x, y, z] of [
        [0.217, 0.816, 0.318],
        [0.23, 0.7, 0.341],
        [0.219, 0.536, 0.372],
      ]) {
        const base = at(s === 1 ? x : 0.048 - x, y, z)
        line(0x552117, base, base.clone().add(v(-s * 1.97, -0.223, 0.92)), 0.55, 0.064, 0.16)
      }
    }
  },
  tryp({ at, curve, bulb, polish, fan }) {
    for (const s of bearing) {
      const p = s === 1 ? at(0.119, 0.344, 0.4) : at(-0.089, 0.383, 0.381)
      const tip = p.clone().add(v(s * 2.35, 0.934, 0.671))
      curve(0x311a11, [p, p.clone().add(v(s * 0.597, 0.51, 0.71)), tip], 0.42, 0.34)
      fan(tip, s, 1.15, 3, 0x613925)
      bulb(0x100b09, at(0.013 + s * 0.137, 0.428, 0.297), 1.036, 0.991, 1.191, null, polish)
    }
  },
  chafer({ at, fan, bulb, polish }) {
    for (const s of bearing) {
      fan(at(s === 1 ? 0.139 : -0.126, 0.414, 0.443), s, 0.608, 3, 0x402811)
      bulb(0x1c1b10, at(s * 0.098, 0.551, 0.349), 0.587, 0.629, 0.655, null, polish)
    }
  },
  ladybug({ at, bulb, polish, line }) {
    for (const s of bearing) {
      const p = at(0.084 * s, 0.211, 0.371)
      const end = p.clone().add(v(s * 0.075, -0.068, 0.217))
      line(0x372721, p, end, 0.023, 0.034)
      bulb(0x2a1812, end, 0.046, 0.048, 0.083, v(0.22 * s, -0.216, 1), polish)
      bulb(0x0d0a08, at(0.041 * s, 0.446, 0.306), 0.146, 0.154, 0.135, null, polish)
    }
  },
  rhyothemis({ at, bulb, polish, span }) {
    for (const s of bearing) {
      bulb(0x573421, at(s === 1 ? 0.021 : -0.015, 0.885, 0.378), 1.232, 1.338, 1.344, null, polish)
    }
    finishSkin(
      polish,
      { span: span.clone().multiplyScalar(0.001), bind: new Matrix4().makeScale(0.001, 0.001, 0.001) },
      [0.081, 0.27, 0.273, 0.447],
      0,
      `
        float front=smoothstep(.823,.97,place.y);
        pigment=mix(vec3(.012,.026,.034),pigment,front);
        pigment*=1.-.83*smoothstep(.907,.997,dot(normal,normalize(vViewPosition)));
      `,
      'rhyothemis-eye',
    )
  },
  locust({ at, tarsus, curve, bulb, polish, span }) {
    for (const s of bearing) {
      const start = s === -1 ? at(-0.486, 0.162, -0.055) : at(0.487, 0.219, -0.056)
      tarsus(s, start, at(s * 0.473, s === -1 ? 0.041 : 0.013, -0.089), 1, 0.381)
      const tip = s === 1 ? at(0.046, 0.596, 0.424) : at(-0.094, 0.592, 0.404)
      curve(
        0x896544,
        [at(-0.017 + 0.047 * s, 0.567, 0.364), at(-0.029 + 0.061 * s, 0.578, 0.389), tip],
        0.286,
        0.237,
      )
      const end = s === 1 ? at(0.195, 0.673, 0.488) : at(-0.319, 0.64, 0.466)
      curve(0x765034, [tip, s === 1 ? at(0.063, 0.666, 0.471) : at(-0.146, 0.64, 0.446), end], 0.185, 0.071)
      const eye = at(-0.015 + s * 0.11, 0.577, 0.331)
      bulb(0x63442b, eye, 1.197, 1.819, 1.643, null, polish)
    }
    finishSkin(
      polish,
      { span: span.clone().multiplyScalar(0.001), bind: new Matrix4().makeScale(0.001, 0.001, 0.001) },
      [0.074, 0.41, 0.391, 0.261],
      0,
      `
      float furrow=sin(printPoint.y*5114.+printPoint.z*2601.);
      pigment*=.756+.387*furrow;
      pigment*=1.-.81*smoothstep(.845,.981,dot(normal,normalize(vViewPosition)));
    `,
      'locust-eye',
    )
  },
  stick({ at, line, tarsus, random }) {
    tarsus(1, at(0.411, 0.18, 0.018), at(0.417, 0.012, 0.013), 1, 0.39)
    for (const [y, z] of [
      [0.696, -0.287],
      [0.695, -0.247],
      [0.701, -0.201],
      [0.724, -0.164],
      [0.776, -0.128],
      [0.75, -0.097],
      [0.757, -0.059],
      [0.793, -0.011],
      [0.739, 0.027],
      [0.736, 0.071],
    ]) {
      for (const s of bearing) {
        const a = at(0.048 + s * 0.016, y - 0.027, z)
        line(
          random() < 0.421 ? 0x805533 : 0x654226,
          a,
          a.clone().add(v(s * 0.52, random(1.4, 2.23), -0.782)),
          0.453,
          0.046,
          0.113,
        )
      }
    }
  },
  cicada({ at, line, curve, bulb, tarsus, out }) {
    for (const s of bearing) {
      for (const i of [0, 1]) {
        const root = at(0.016 + s * 0.043, 0.485, i ? 0.053 : 0.175)
        const knee = at(0.016 + s * (i ? 0.125 : 0.115), i ? 0.367 : 0.398, i ? -0.069 : 0.127)
        const tip = at(0.016 + s * (i ? 0.147 : 0.143), 0.024, i ? -0.195 : 0.124)
        line(0x522e13, root, knee, 1.027, 0.567, 0.17)
        bulb(0x342314, knee, 0.648)
        line(0x361d0f, knee, tip, 0.423, 0.271)
        tarsus(s, tip, tip.clone().add(v(s * 0.672, -0.155, 0.297)), i ? -1 : 1, 0.268)
      }
      const root = at(0.016 + s * 0.031, 0.672, 0.412)
      curve(
        0x342111,
        [root, root.clone().add(v(s * 0.872, 0.461, 0.764)), root.clone().add(v(s * 2.289, 0.971, 1.664))],
        0.176,
        0.041,
      )
    }
    // The leg projects into the wing's movement volume, but the coxa is
    // fixed to the thorax. Keep both pairs outside the wing skinning mask.
    out.finish()
    return true
  },
  mantis({ at, line, curve }) {
    for (const [x, y, z] of [
      [-0.279, 0.783, 0.249],
      [-0.278, 0.771, 0.287],
      [-0.277, 0.766, 0.322],
      [-0.276, 0.747, 0.36],
      [0.271, 0.457, 0.252],
      [0.309, 0.496, 0.284],
      [0.338, 0.542, 0.321],
      [0.365, 0.58, 0.358],
    ]) {
      const root = at(x, y, z),
        s = Math.sign(x)
      const tip = root.clone().add(v(-s * 1.56, s * 0.633, 0.534))
      line(0x98b35b, root, tip, 0.314, 0.11)
      line(0x594e14, tip, tip.clone().add(v(-s * 0.198, s * 0.136, 0.167)), 0.113, 0.011)
    }
    for (const s of bearing) {
      curve(
        0x64702d,
        [
          at(-0.046 + s * 0.029, 0.699, 0.038),
          at(-0.054 + s * 0.031, 0.688, 0.073),
          at(-0.055 + s * 0.018, 0.676, 0.101),
        ],
        0.181,
        0.039,
      )
    }
  },
  centipede({ at, curve, bulb, polish }) {
    for (const s of bearing) {
      const root = at(0.076 * s, 0.361, 0.462)
      const joint = root.clone().add(v(0.485 * s, -1.081, 1.961))
      curve(0x92371a, [root, root.clone().add(v(0.624 * s, -0.237, 0.891)), joint], 1.061, 0.879)
      curve(
        0x301e17,
        [
          joint,
          joint.clone().add(v(-0.163 * s, 0.048, 1.591)),
          joint.clone().add(v(-1.782 * s, 0.121, 2.125)),
        ],
        0.882,
        0.06,
      )
      for (const i of [0, 1, 2, 3]) {
        const a = at(s * (0.087 - i * 0.002), 0.571 + i * 0.013, 0.469 - i * 0.004)
        bulb(0x29140f, a, 0.263, 0.253, 0.254, null, polish)
      }
    }
  },
}
export function appendages(rig) {
  const fix = fixes[rig.name]
  if (!fix) return
  const f = forms(rig)
  const { line, bulb, curve } = f
  const fan = (base, s, scale, n, color) => {
    for (let i = 0; i < n; i++) {
      const delta = v(s * (0.241 + i * 0.39), i * 0.254, -0.044 * i).multiplyScalar(scale)
      const root = base.clone().add(delta)
      line(color, base, root, 0.263 * scale, 0.19 * scale)
      const axis = v(s * (0.11 + 0.133 * i), 0.191, 1).normalize()
      const length = scale * (0.541 + 0.089 * i)
      bulb(
        color,
        root.clone().addScaledVector(axis, length * 0.77),
        scale * 0.174,
        scale * 0.272,
        length,
        axis,
      )
    }
  }
  const tarsus = (s, p, q, dir, r) => {
    line(0x382417, p, q, r * 1.132, r * 0.78)
    const end = q.clone().add(v(s * r * 4.183, r * 0.17, dir * r * 8.6))
    for (let j = 0; j < 4; j++) {
      const a = q.clone().lerp(end, j * 0.25),
        b = q.clone().lerp(end, (j + 1) * 0.25)
      line(j % 2 ? ebony : mahogany, a, b, r * 0.481, r * 0.731, 0.215)
    }
    bulb(0x51341a, end, r * 0.691)
    for (const c of bearing) {
      const elbow = end.clone().add(v(c * r, r * 0.57, dir * r * 1.18))
      const tip = end.clone().add(v(c * r * 1.23, -r * 0.681, dir * r * 2.231))
      curve(ebony, [end, elbow, tip], r * 0.281, r * 0.037, 4, 6)
    }
  }
  if (!fix({ ...f, fan, tarsus })) f.finish()
}
