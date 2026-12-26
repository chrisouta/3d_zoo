// Red panda. All coordinates in metres, with a 60 cm nose to rump length.
// Each region has its own cross-sections, pigment field and direction of fur.
import * as T from './three.module.min.js'
import { v, clamp, smooth as s, mix, group, mesh, rng, shade, lite, noise, TAU } from './space.js'
import { velvet, hue, loft, paint, skin } from './pelt.js'
import { Anatomy } from './anatomy.js'
import { event, curve } from './articulate.js'

const { sin, cos, min, max, sqrt, abs, hypot } = Math
const black = hue(0x1b1419),
  smoke = hue(0x312123),
  henna = hue(0x883410),
  red = hue(0xbf5319),
  copper = hue(0xe98b36),
  white = hue(0xfff6df),
  gold = hue(0xda9155),
  chestnut = hue(0x77331c),
  auburn = hue(0xa64116),
  ink = hue(0x110e11)
const oval = (x, y, w, h) => hypot(x / w, y / h)
function coat(p, c) {
  const u = abs(p.x)
  const belt = s(0.178, 0.247, p.y - 0.04 * sin(8 * p.z) - 0.013 * cos(32 * p.z + 8 * u))
  const warm = noise(p.z * 27 + u * 5, p.y * 19) * 0.39 + s(0.22, 0.37, p.y) * 0.45
  c.copy(black)
    .lerp(smoke, 0.26 + 0.36 * noise(u * 40, p.z * 13))
    .lerp(hue(0xaa4115).lerp(copper, warm), belt)
  c.multiplyScalar(0.82 + 0.21 * noise(u * 121, p.z * 66) + 0.13 * sin(147 * p.y + 5 * sin(p.z * 70)))
}
function mantle(root) {
  const body = loft(
    [
      [0, 0.205, -0.149, 0.004, 0.01],
      [0, 0.205, -0.14, 0.051, 0.056],
      [0, 0.206, -0.103, 0.089, 0.092],
      [0, 0.206, -0.043, 0.104, 0.11],
      [0, 0.201, 0.031, 0.106, 0.114],
      [0, 0.198, 0.111, 0.103, 0.111],
      [0, 0.202, 0.176, 0.102, 0.107],
      [0, 0.214, 0.231, 0.094, 0.1],
      [0, 0.235, 0.28, 0.084, 0.093],
      [0, 0.25, 0.316, 0.073, 0.082],
      [0, 0.261, 0.345, 0.056, 0.053],
      [0, 0.256, 0.359, 0.003, 0.004],
    ],
    coat,
    95,
    84,
  )
  velvet(root, body, {
    count: 41100,
    length: 0.026,
    width: 0.00092,
    halo: 0.58,
    comb(p, d) {
      d.set(p.x * 3.1, -0.82 + 2.6 * (p.y - 0.17), -1)
      return 0.8 + 0.24 * noise(p.z * 20, p.x * 11)
    },
  })
}
function paw(parent, side, front, offset, index) {
  const x = side * (front ? 0.061 : 0.063)
  const foot = (front ? 0.208 : -0.055) + offset
  const path = front
    ? [
        [x, 0.008, foot, 0.022, 0.03],
        [x, 0.025, foot, 0.032, 0.038],
        [x, 0.047, foot - 0.013, 0.031, 0.033],
        [x, 0.08, foot - 0.022, 0.033, 0.036],
        [x, 0.136, foot - 0.023, 0.037, 0.04],
        [x, 0.18, foot - 0.013, 0.047, 0.049],
        [x * 0.93, 0.218, 0.204, 0.044, 0.055],
        [x * 0.86, 0.255, 0.206, 0.032, 0.037],
        [x * 0.8, 0.275, 0.208, 0.001, 0.001],
      ]
    : [
        [x, 0.009, foot, 0.023, 0.032],
        [x, 0.027, foot, 0.033, 0.041],
        [x, 0.05, foot - 0.023, 0.031, 0.044],
        [x, 0.083, foot - 0.031, 0.031, 0.037],
        [x, 0.13, foot - 0.007, 0.043, 0.052],
        [x, 0.179, -0.049, 0.057, 0.073],
        [x * 0.92, 0.232, -0.056, 0.054, 0.072],
        [x * 0.88, 0.271, -0.061, 0.035, 0.057],
        [x * 0.82, 0.284, -0.055, 0.001, 0.001],
      ]
  const leg = loft(
    path,
    (p, c) => {
      coat(p, c)
      const saddle = front
        ? s(0.211, 0.27, p.y + 0.01 * cos(44 * p.z))
        : s(0.157, 0.243, p.y - 0.012 * cos(35 * p.z))
      c.lerp(smoke, 0.68)
        .lerp(black, 0.65 * (1 - saddle))
        .lerp(auburn, saddle * 0.92)
    },
    43,
    37,
  )
  velvet(parent, leg, {
    count: 4550,
    length: 0.014,
    seed: 884 + index,
    width: 0.00078,
    comb(p, d) {
      d.set(side * 0.13, -1, -0.38)
      return 0.4 + 0.7 * s(0.024, 0.158, p.y)
    },
  })
  const paws = new Anatomy(parent),
    leather = paint(0.89)
  for (let k = -2; k <= 2; k++) {
    const u = x + 0.0124 * k,
      z = foot + 0.028 - 0.0033 * k * k
    paws.ellipsoid(leather, black, u, 0.016, z, 0.0099, 0.0152, 0.0256, -0.12, k * 0.091)
    paws.curve(
      leather,
      hue(0x9b816c),
      [v(u, 0.016, z + 0.018), v(u, 0.013, z + 0.025), v(u, 0.006, z + 0.028)],
      0.0026,
      0.0001,
      4,
      5,
    )
  }
  paws.finish()
}
function brush(parent) {
  const holder = group(parent, 0, 0.209, -0.124)
  const keys = [
    [0, 0, 0.01, 0.028, 0.029],
    [0.001, -0.004, 0, 0.033, 0.037],
    [0.012, -0.041, -0.06, 0.04, 0.043],
    [0.031, -0.084, -0.116, 0.046, 0.048],
    [0.047, -0.128, -0.18, 0.05, 0.05],
    [0.053, -0.145, -0.245, 0.052, 0.054],
    [0.053, -0.149, -0.312, 0.05, 0.05],
    [0.064, -0.139, -0.381, 0.045, 0.045],
    [0.093, -0.126, -0.447, 0.03, 0.032],
    [0.114, -0.115, -0.465, 0.001, 0.001],
  ]
  const base = loft(
    keys,
    (p, c, u, a) => {
      const phase = TAU * (u * 5.96 - 0.01 * sin(a * 3 + u * 46) + 0.039 * sin(a + 1.6) + 0.012 * sin(a * 5))
      const band = s(-0.39, 0.94, sin(phase))
      c.copy(henna)
        .lerp(red, 0.56)
        .lerp(gold, band * 0.96)
        .lerp(chestnut, s(0.66, 0.946, u))
        .lerp(black, s(0.843, 0.953, u) * 0.86)
        .multiplyScalar(0.82 + 0.25 * noise(p.y * 83, p.z * 52))
    },
    137,
    42,
  )
  const fur = velvet(holder, base, {
    count: 17370,
    length: 0.022,
    width: 0.00082,
    seed: 771,
    halo: 0.73,
    comb(p, d) {
      d.set(0.257, -0.68 + 0.98 * s(-0.112, -0.248, p.z), -1)
      return 0.94
    },
  })
  const bones = []
  const groupRoot = new T.Group()
  for (let i = 0; i < 6; i++) {
    const b = new T.Bone()
    b.position.set(
      i === 0 ? 0 : 0.012,
      i === 1 ? -0.06 : i === 2 ? -0.062 : i === 3 ? -0.026 : 0,
      i === 0 ? 0 : -0.078,
    )
    if (i) bones[i - 1].add(b)
    else groupRoot.add(b)
    bones.push(b)
  }
  groupRoot.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bones)
  for (const m of [...holder.children]) {
    const g = m.geometry
    const index = [],
      weight = []
    for (let i = 0; i < g.attributes.position.count; i++) {
      const n = clamp(-g.attributes.position.getZ(i) / 0.078, 0, 4.999)
      const k = Math.floor(n)
      index.push(k, k + 1, 0, 0)
      weight.push(1 - n + k, n - k, 0, 0)
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4))
    const dst = new T.SkinnedMesh(g, m.material)
    dst.bind(skeleton, new T.Matrix4())
    dst.castShadow = m.castShadow
    dst.receiveShadow = m.receiveShadow
    dst.frustumCulled = false
    groupRoot.add(dst)
    m.removeFromParent()
  }
  holder.add(groupRoot)
  return (t) => {
    bones.forEach((b, j) => {
      const swing = event(t - j * 0.117, 9.627, 1.66, 1.196, 2.437, 1.317)
      b.rotation.y = (0.04 + 0.103 * swing) * sin(2.07 * t - j * 0.51)
      b.rotation.x = (0.012 + 0.073 * swing) * (0.5 + 0.5 * sin(2.44 * t - j * 0.36))
    })
  }
}
function ear(root, side) {
  const shell = group(root, side * 0.063, 0.038, -0.012)
  shell.rotation.order = 'YXZ'
  const auricle = loft(
    [
      [0, -0.013, 0, 0.028, 0.021],
      [0, 0.004, 0, 0.042, 0.022],
      [side * 0.004, 0.023, -0.003, 0.04, 0.022],
      [side * 0.008, 0.047, -0.007, 0.03, 0.018],
      [side * 0.017, 0.067, -0.01, 0.018, 0.01],
      [side * 0.019, 0.073, -0.011, 0.011, 0.007],
      [side * 0.018, 0.077, -0.012, 0.001, 0.001],
    ],
    (p, c, u, a) => {
      const arc = -sin(a),
        h = p.y
      const inside = s(0.41, 0.85, arc) * s(-0.002, 0.021, h) * s(0.07, 0.049, h)
      p.z -= inside * 0.025
      c.copy(white).lerp(red, s(0.02, -0.018, p.z) * s(0.082, 0.047, h))
      c.lerp(smoke, s(0.21, 0.82, inside))
    },
    48,
    44,
  )
  velvet(shell, auricle, {
    count: 2650,
    seed: 155 + side,
    length: 0.011,
    width: 0.00047,
    comb(p, d) {
      d.set(side * 0.29, 0.83, -0.35)
      return 0.91
    },
  })
  return shell
}
function facialMask(p, c) {
  const x = abs(p.x),
    y = p.y,
    z = p.z
  const forward = s(-0.036, 0.025, z)
  const cheek = oval(x - 0.067, y + 0.009 + 0.013 * s(0, 0.086, x), 0.03, 0.026)
  const brow = oval(x - 0.036, y - 0.028 + (x - 0.04) * 0.42, 0.0126, 0.014)
  const eye = oval(x - 0.037, y - 0.005 - (x - 0.037) * 0.21, 0.0239, 0.0188)
  const snout = oval(x, y + 0.028, 0.045, 0.047)
  const stripe = abs(x - 0.034 + 0.49 * y)
  const tear = s(0.012, 0.003, stripe) * s(0.006, -0.013, y) * s(-0.05, -0.027, y)
  const wobble = 0.113 * (noise(x * 267 + y * 32, z * 119) - 0.5)
  const light =
    forward *
    max(
      s(1.36, 0.71, cheek + wobble),
      0.79 * s(1.44, 0.52, brow + wobble),
      s(1.4, 0.84, snout + wobble) * s(0.034, 0.068, z),
    )
  c.copy(red).lerp(copper, 0.36 * noise(p.x * 54, p.y * 25))
  c.lerp(white, light)
    .lerp(chestnut, forward * max(tear, s(1.376, 0.725, eye)))
    .lerp(ink, s(1, 0.485, eye) * forward * 0.91)
    .multiplyScalar(0.84 + 0.3 * noise(x * 173, p.y * 133))
}
function portrait(root) {
  const face = group(root, 0, 0.269, 0.337)
  const head = loft(
    [
      [0, -0.006, -0.091, 0.001, 0.001],
      [0, -0.004, -0.074, 0.061, 0.05],
      [0, -0.002, -0.046, 0.089, 0.074],
      [0, 0, -0.013, 0.097, 0.083],
      [0, 0.002, 0.013, 0.098, 0.079],
      [0, 0.002, 0.035, 0.088, 0.071],
      [0, 0.001, 0.052, 0.072, 0.062],
      [0, -0.002, 0.065, 0.051, 0.047],
      [0, -0.018, 0.076, 0.036, 0.035],
      [0, -0.027, 0.088, 0.031, 0.021],
      [0, -0.027, 0.1, 0.015, 0.013],
      [0, -0.025, 0.104, 0.001, 0.001],
    ],
    (p, c, u, a) => {
      const x = abs(p.x),
        y = p.y,
        z = p.z
      const d = oval(x - 0.038, y - 0.003, 0.026, 0.023)
      p.z +=
        s(0.031, 0.058, z) *
        (0.005 * s(1.26, 0.4, oval(x - 0.057, y + 0.022, 0.031, 0.022)) - 0.006 * s(1.41, 0.551, d))
      p.x *= 1 + 0.067 * s(-0.008, -0.041, y)
      facialMask(p, c)
    },
    123,
    132,
    v(1, 0, 0),
    v(0, 0, 1),
  )
  velvet(face, head, {
    count: 27900,
    length: 0.015,
    width: 0.00053,
    halo: 0.46,
    seed: 807,
    comb(p, d) {
      const x = abs(p.x),
        y = p.y
      d.set(p.x * 24, -0.26 + y * 11, -0.74)
      if (p.z > 0.043 && oval(x - 0.038, y - 0.004, 0.022, 0.018) < 1) return 0.103
      return 0.25 + 0.78 * s(0.057, 0.014, p.z) + 0.471 * s(0.04, 0.081, x)
    },
  })
  const faceParts = new Anatomy(face)
  const gloss = paint(0.19),
    lip = paint(0.71),
    matte = paint(),
    pupil = paint(0.164)
  const shine = new T.MeshBasicMaterial({ vertexColors: true })
  const whisker = paint(0.76)
  const rnd = rng(6896),
    eyes = [],
    ears = []
  for (const side of [-1, 1]) {
    const cheek = loft(
      [
        [side * 0.016, -0.029, 0.064, 0.006, 0.003],
        [side * 0.016, -0.029, 0.073, 0.022, 0.023],
        [side * 0.014, -0.029, 0.09, 0.019, 0.018],
        [side * 0.013, -0.024, 0.101, 0.012, 0.014],
        [side * 0.014, -0.024, 0.104, 0.001, 0.001],
      ],
      (p, c) => c.copy(white).multiplyScalar(0.84 + 0.28 * noise(p.y * 131, p.x * 164)),
      26,
      26,
    )
    velvet(face, cheek, {
      count: 1180,
      length: 0.0032,
      width: 0.00029,
      comb(p, d) {
        d.set(0.6 * side, -0.28, -1)
      },
    })
    const a = side * 0.505
    const socket = group(face, side * 0.038, 0.004, 0.063, a)
    const eye = new Anatomy(socket)
    eye.ellipsoid(lip, ink, 0, -0.0002, 0, 0.0159, 0.0136, 0.007, 0, 0, side * 0.166)
    eye.ellipsoid(gloss, hue(0x502413), 0, 0, 0.0012, 0.0123, 0.0111, 0.009)
    eye.ellipsoid(pupil, ink, -side * 0.001, 0.0006, 0.0053, 0.0089, 0.009, 0.006)
    eye.ellipsoid(shine, hue(0xfff7dc), -0.003, 0.005, 0.0101, 0.002, 0.0017, 0.00076)
    eye.ellipsoid(shine, hue(0x99a9c5), 0.004, 0.003, 0.0107, 0.00069, 0.0008, 0.00054)
    eye.finish(false)
    eyes.push(socket)
    ears.push(ear(face, side))
    faceParts.curve(
      lip,
      ink,
      [v(0, -0.044, 0.098), v(side * 0.016, -0.047, 0.091), v(side * 0.031, -0.042, 0.073)],
      0.0017,
      0.0007,
    )
    for (let i = 0; i < 14; i++) {
      const x = side * rnd(0.017, 0.029),
        y = rnd(-0.039, -0.021),
        z = rnd(0.083, 0.095)
      const len = rnd(0.053, 0.102)
      faceParts.curve(
        whisker,
        i % 3 ? white : hue(0xbab5a4),
        [
          v(x, y, z),
          v(x + side * len * 0.27, y + 0.001, z + 0.012),
          v(x + side * len * 0.72, y - rnd(0.002, 0.016), z + 0.023),
          v(x + side * len, y - rnd(0.015, 0.043), z + rnd(0.02, 0.034)),
        ],
        0.000345,
        0.000055,
        8,
        4,
      )
    }
    for (let i = 0; i < 4; i++) {
      const x = side * rnd(0.04, 0.051)
      faceParts.curve(
        whisker,
        white,
        [v(x, 0.032, 0.05), v(x * 1.24, 0.054, 0.068), v(x * 1.62, 0.057, 0.081)],
        0.000247,
        0.000054,
        6,
        4,
      )
    }
  }
  faceParts.ellipsoid(lip, hue(0x21181a), 0, -0.017, 0.104, 0.0183, 0.011, 0.009)
  faceParts.ellipsoid(lip, ink, 0, -0.023, 0.104, 0.01, 0.009, 0.008)
  for (const side of [-1, 1]) {
    faceParts.ellipsoid(
      matte,
      hue(0x050405),
      side * 0.0094,
      -0.018,
      0.111,
      0.005,
      0.0027,
      0.0017,
      0,
      side * 0.37,
      side * -0.24,
    )
  }
  faceParts.ellipsoid(matte, white, 0, -0.051, 0.077, 0.023, 0.008, 0.015, -0.151)
  faceParts.finish()
  return (t) => {
    const dip = event(t, 12.77, 2.29, 1.307, 1.821, 1.424)
    const look = curve(
      t,
      12.77,
      [
        0, -0.35, 1.25, -0.856, 2.67, -0.856, 4.1, -0.251, 5.84, -0.31, 7.011, 0.178, 8.48, 0.178, 9.17,
        -0.49, 10.447, -0.49, 12.77, -0.35,
      ],
    )
    face.position.set(
      0.03 * look,
      0.269 - 0.026 * dip + 0.002 * cos(2.53 * t),
      0.337 + 0.02 * dip - 0.026 * look * look,
    )
    face.rotation.set(
      0.365 * dip - 0.107 + dip * 0.066 * sin(t * 9.367) + 0.018 * sin(t * 2.9),
      look,
      0.095 * sin(t * 1.238),
      'YXZ',
    )
    const blink = event(t, 7.11, 0.009, 0.076, 0.023, 0.117) + event(t, 7.11, 4.46, 0.096, 0.037, 0.137)
    for (let k = 0; k < 2; k++) {
      const side = k ? 1 : -1
      eyes[k].scale.set(0.937, 0.917 * (1 - 0.93 * blink), 0.989)
      ears[k].rotation.set(
        0.137 * event(t, 6.418, 1.58 + 0.32 * k, 0.24, 0.14, 0.27),
        side * (0.483 + 0.113 * sin(t * 3.1 + side)),
        side * -0.22,
        'YXZ',
      )
    }
  }
}
export function ailurus(home, size, opt = {}) {
  const body = group(home)
  const k = size / 0.6
  body.scale.setScalar(k)
  body.position.z = 0.081 * k
  const torso = group(body)
  mantle(torso)
  const sweep = brush(body)
  for (const side of [-1, 1]) {
    paw(body, side, true, side * 0.034, side === 1 ? 0 : 1)
    paw(body, side, false, -side * 0.032, side === 1 ? 2 : 3)
  }
  const face = portrait(body)
  if (!opt.noBase) shade(home, [[0, 0.003, 0, 0.42 * k, 1.13 * k]], 0.49)
  function animate(t) {
    t += 1.02
    face(t)
    sweep(t)
    torso.scale.set(1 + 0.016 * sin(t * 1.898), 1 + 0.007 * sin(t * 1.898 - 0.453), 1)
  }
  animate(0)
  return {
    name: 'redpanda',
    home,
    body,
    raw: body,
    w: 0.274 * k,
    h: 0.392 * k,
    d: 1.074 * k,
    play(dt, t) {
      if (!opt.profile && opt.motion !== false) animate(t)
    },
  }
}
