import * as T from './three.module.min.js'
import { group, mesh, v, lite, noise, smooth as s, mix, rng } from './space.js'
import { bird } from './plumage.js'
import { Anatomy } from './anatomy.js'
import { loft, hue, paint, velvet } from './pelt.js'
const { abs, sin, cos, hypot, atan2, PI, min, max } = Math
const black = hue(0x19151a),
  umber = hue(0x4d3529),
  ash = hue(0x92725a),
  fawn = hue(0xd4aa70),
  snow = hue(0xfffcf4)
const dim = hue(0x535057),
  light = hue(0xe4e0d1),
  cream = hue(0xffefcf)
const across = v(1, 0, 0),
  vertical = v(0, 1, 0)

function plumes(body, white) {
  const material = paint(0.87)
  function brush(p, c, u, a) {
    // Brown and buff transverse bars break up at each feather shaft.
    const field = noise(p.x * 53, p.z * 51 + p.y * 11)
    const vane = sin(87 * a + sin(11 * a) + p.y * 4)
    const bar = s(0.264, 0.847, sin(148 * p.y + 13.4 * p.z + 1.42 * sin(a * 22) + field * 2.3))
    const breast = s(-0.06, 0.142, p.z)
    if (white) c.copy(snow).lerp(dim, (1 - 0.732 * breast) * bar * (field + 0.245))
    else {
      c.copy(umber)
        .lerp(ash, 0.289 + field * 0.651)
        .lerp(fawn, breast)
        .lerp(cream, breast * field)
      c.lerp(black, bar * (0.687 + 0.297 * field))
      c.lerp(snow, s(0.487, 0.613, p.y) * breast * 0.804)
    }
    c.multiplyScalar(0.743 + 0.281 * noise(p.z * 221 + p.x * 86, p.y * 124) + 0.147 * field + 0.072 * vane)
  }
  const trunk = loft(
    [
      [0, 0.156, -0.077, 0.001, 0.005],
      [0, 0.184, -0.055, 0.084, 0.093],
      [0, 0.263, -0.05, 0.162, 0.178],
      [0, 0.388, -0.031, 0.207, 0.211],
      [0, 0.506, -0.002, 0.224, 0.223],
      [0, 0.587, 0.016, 0.209, 0.198],
      [0, 0.663, 0.041, 0.194, 0.166],
      [0, 0.718, 0.067, 0.166, 0.146],
      [0, 0.812, 0.089, 0.073, 0.068],
      [0, 0.826, 0.09, 0.003, 0.001],
    ],
    brush,
    112,
    105,
    across,
    vertical,
  )
  velvet(
    body,
    trunk,
    {
      count: 20600,
      length: 0.025,
      width: 0.00184,
      halo: 0.433,
      comb(p, d) {
        d.set(p.x, -1, -0.314)
        return 0.77 + 0.39 * noise(p.y * 18, p.x * 19)
      },
    },
    material,
  )
  for (const dir of [-1, 1]) {
    const wing = loft(
      [
        [0.111, 0.102, -0.279, 0.001, 0.001],
        [0.135, 0.19, -0.2, 0.047, 0.097],
        [0.171, 0.341, -0.137, 0.079, 0.157],
        [0.179, 0.479, -0.068, 0.09, 0.196],
        [0.166, 0.578, -0.011, 0.089, 0.164],
        [0.153, 0.64, 0.027, 0.049, 0.107],
        [0.142, 0.662, 0.069, 0.004, 0.004],
      ].map(([x, ...k]) => [x * dir, ...k]),
      brush,
      75,
      64,
    )
    mesh(body, wing, material)
    for (let i = 0; i < 13; i++) {
      const row = i >= 7,
        j = row ? i - 7 : i,
        t = j / (row ? 5 : 6),
        Z = -0.173 + t * 0.244
      const start = 0.137 + 0.148 * t + (row ? 0.169 : 0),
        end = 0.489 + 0.051 * t + (row ? 0.076 : 0)
      const keys = [0, 0.124, 0.311, 0.581, 0.822, 1].map((u) => {
        const w = (0.012 + 0.027 * sin(u * PI)) * s(0, 0.121, u) * s(1, 0.861, u)
        const x =
          0.176 + 0.069 * u + 0.018 * sin(u * PI) - 0.043 * (1 - t) * abs(t - 0.37) + (row ? 0.012 : 0)
        return [dir * x, mix(start, end, u), Z - 0.074 * (1 - u), 0.281 * w, w * 1.371]
      })
      const blade = loft(
        keys,
        (p, c, u, a) => {
          const shadow = s(0.473, 0.931, cos(18.86 * u + 1.64 * abs(sin(a)) + j * 0.417))
          const fleck = noise(a * 9, u * 59)
          if (white)
            c.copy(light)
              .lerp(snow, 0.13 + 0.78 * fleck)
              .lerp(dim, shadow * 0.81)
          else
            c.copy(umber)
              .lerp(fawn, fleck * 0.769)
              .lerp(black, shadow * 0.899)
          c.lerp(white ? snow : ash, s(0.069, 0.009, abs(sin(a))) * 0.773)
        },
        42,
        14,
      )
      mesh(body, blade, material)
    }
  }
  for (let i = -3; i <= 3; i++) {
    const feather = loft(
      [
        [i * 0.021, 0.294, -0.124, 0.037, 0.023],
        [i * 0.032, 0.166, -0.235, 0.032, 0.021],
        [i * 0.04, 0.041 + 0.004 * i * i, -0.308 + 0.007 * i * i, 0.03, 0.016],
        [i * 0.042, 0.003 + 0.005 * i * i, -0.322 + 0.009 * i * i, 0.002, 0.001],
      ],
      brush,
      27,
      17,
    )
    mesh(body, feather, material)
  }
}
function talons(body, white) {
  const claws = new Anatomy(body),
    horn = paint(0.38),
    feather = paint()
  for (let dir of [-1, 1]) {
    const x = dir * 0.096
    const leg = loft(
      [
        [x, 0.164, 0.035, 0.038, 0.063],
        [x, 0.196, 0.035, 0.066, 0.081],
        [x, 0.232, 0.023, 0.072, 0.089],
        [x, 0.278, 0.011, 0.078, 0.075],
        [x, 0.334, -0.006, 0.052, 0.059],
      ],
      (p, c, u, a) => {
        c.copy(white ? snow : cream).lerp(white ? dim : umber, s(0.733, 0.896, sin(43 * p.y + 12 * a)) * 0.69)
      },
      21,
      41,
    )
    velvet(
      body,
      leg,
      {
        count: 2700,
        seed: 313 + dir,
        length: 0.029,
        width: 0.0021,
        comb(p, d) {
          d.set((p.x - x) * 7, -1, 0.16)
        },
      },
      feather,
    )
    for (let j of [-1, 0, 1, 2]) {
      const back = j === 2
      const z = back ? -1 : 1,
        dx = dir * (back ? 0.04 : j * 0.049)
      const end = v(x + dx, 0.171, 0.033 + 0.109 * z - 0.015 * abs(j))
      claws.curve(
        feather,
        white ? light : ash,
        [v(x, 0.205, 0.044), v(x + dx * 0.6, 0.189, 0.044 + 0.064 * z), end],
        0.023,
        0.014,
        7,
      )
      claws.curve(
        horn,
        black,
        [
          end,
          v(end.x + dx * 0.06, 0.168, end.z + 0.024 * z),
          v(end.x + dx * 0.103, 0.151, end.z + 0.037 * z),
          v(end.x + dx * 0.071, 0.124, end.z + 0.036 * z),
        ],
        0.012,
        0.0006,
        9,
      )
    }
  }
  claws.finish()
}
function discs(body, white) {
  const Y = white ? 0.784 : 0.746,
    F = 0.087
  const skull = loft(
    [
      [-0.193, 0, 0.03, 0.014],
      [-0.158, -0.014, 0.146, 0.119],
      [-0.096, -0.003, 0.202, 0.171],
      [-0.02, 0, 0.222, 0.192],
      [0.06, -0.003, 0.218, 0.193],
      [0.131, -0.011, 0.174, 0.149],
      [0.17, -0.014, 0.115, 0.098],
      [0.194, -0.011, 0.004, 0.003],
    ].map(([y, z, w, d]) => [0, Y + y, F + z, w, d]),
    (p, c, u, a) => {
      const x = abs(p.x),
        y = p.y - Y
      const radius = hypot((x - 0.083) / 0.112, (y - 0.002) / 0.127)
      const face = s(0.132, 0.223, p.z)
      const angle = atan2(y, x - 0.083)
      const ray = noise(52 * angle, 4 * radius)
      const ring = radius + 0.055 * ray
      if (white) {
        c.copy(snow).lerp(
          dim,
          (1 - face) * s(0.613, 1, noise(p.x * 61 + p.z * 39, p.y * 141) + sin(a * 39) * 0.1) * 0.774,
        )
        c.lerp(ash, s(0.731, 0.308, ring) * face * 0.393)
      } else {
        c.copy(umber)
          .lerp(fawn, noise(p.x * 77, p.z * 39 + 99 * p.y))
          .lerp(cream, s(0.841, 0.341, radius) * face)
          .lerp(black, s(0.814, 0.985, ring) * s(1.227, 1.083, ring) * face)
          .lerp(black, s(0.51, 0.32, radius) * face)
        c.lerp(light, face * s(0.024, 0.005, abs(y - 0.037 - 0.336 * x)) * s(0.007, 0.031, x))
      }
      c.multiplyScalar(0.702 + ray * 0.43 + noise(p.x * 174, p.y * 149) * 0.176)
    },
    94,
    134,
    across,
    vertical,
  )
  velvet(
    body,
    skull,
    {
      count: 21900,
      length: white ? 0.022 : 0.019,
      width: 0.00142,
      halo: 0.49,
      comb(p, d) {
        const t = s(0.142, 0.23, p.z)
        d.set((p.x - Math.sign(p.x) * 0.081) * t, -0.17 * (1 - t) + (p.y - Y) * t, -0.03)
        return 1 - 0.39 * t
      },
    },
    paint(),
  )
  const anatomy = new Anatomy(body),
    shine = paint(0.176),
    rim = paint(0.709),
    horn = paint(0.417),
    detail = new T.SphereGeometry(1, 12, 8),
    seed = rng(621)
  for (let dir of [-1, 1]) {
    const x = 0.074 * dir,
      y = Y + 0.011,
      base = 0.254,
      angle = 0.32 * dir
    const orb = (mat, c, z, w, h, d) =>
      anatomy.ellipsoid(mat, c, x + dir * z * 0.32, y, base + z, w, h, d, 0, angle, 0.115 * dir)
    orb(rim, black, 0.002, 0.051, 0.041, 0.018)
    orb(shine, hue(0xbc7317), 0.009, 0.041, 0.038, 0.018)
    orb(shine, hue(0xffd638), 0.013, 0.038, 0.035, 0.018)
    orb(shine, black, 0.02, 0.023, 0.024, 0.016)
    for (let k = 0; k < 34; k++) {
      const a = (PI * 2 * k) / 34,
        pt = (d) =>
          v(x + dir * 0.007 + d * cos(a), y + d * sin(a), base + 0.032 - 0.32 * dir * d * cos(a) - 0.246 * d)
      anatomy.shaft(rim, hue(0xba7b19), pt(0.023), pt(seed(0.027, 0.036)), 0.0007, 0.00022, 0, 4)
    }
    anatomy.ellipsoid(
      shine,
      snow,
      x + 0.012 * dir - 0.009,
      y + 0.011,
      base + 0.035,
      0.0052,
      0.0047,
      0.0025,
      0,
      0,
      0,
      detail,
    )
    anatomy.ellipsoid(
      shine,
      light,
      x + 0.01 * dir + 0.009,
      y + 0.006,
      base + 0.034,
      0.002,
      0.002,
      0.0015,
      0,
      0,
      0,
      detail,
    )
    const brow = loft(
      [
        [dir * 0.012, y + 0.008, 0.28, 0.009, 0.006],
        [dir * 0.041, y + 0.019, 0.28, 0.017, 0.013],
        [dir * 0.087, y + 0.04, 0.267, 0.018, 0.017],
        [dir * 0.145, y + 0.062, 0.221, 0.015, 0.021],
        [dir * 0.19, y + 0.072, 0.156, 0.001, 0.001],
      ],
      (p, c, u, a) => {
        c.copy(white ? snow : fawn).lerp(white ? light : black, s(0.05, -0.27, sin(a) * dir))
      },
      31,
      15,
      v(0, 1, 0),
    )
    velvet(
      body,
      brow,
      {
        count: 945,
        length: 0.017,
        width: 0.0013,
        comb(p, d) {
          d.set(dir, 0.19, -0.199)
        },
      },
      rim,
    )
    if (!white) {
      for (let j = -2; j <= 2; j++) {
        const tuft = loft(
          [
            [dir * 0.117, Y + 0.077, 0.128, 0.018, 0.024],
            [dir * 0.153, Y + 0.129, 0.107 + j * 0.012, 0.029, 0.035],
            [dir * (0.193 + 0.006 * j), Y + 0.179, 0.087 + j * 0.018, 0.021, 0.022],
            [dir * (0.228 + j * 0.007), Y + 0.247 - 0.014 * abs(j), 0.068 + j * 0.028, 0.0001, 0.001],
          ],
          (p, c, u, a) => {
            c.copy(black)
              .lerp(ash, 0.184 + 0.683 * s(0.22, 0.976, cos(a) * dir))
              .multiplyScalar(0.74 + 0.447 * noise(a * 19, u * 14))
          },
          27,
          18,
        )
        velvet(
          body,
          tuft,
          {
            count: 864,
            length: 0.028,
            width: 0.00124,
            seed: 13 + j,
            comb(p, d) {
              d.set(dir * 0.56, 0.927, -0.444)
            },
          },
          rim,
        )
      }
    }
  }
  const bill = loft(
    [
      [0, Y + 0.009, 0.283, 0.003, 0.001],
      [0, Y - 0.021, 0.282, 0.021, 0.023],
      [0, Y - 0.045, 0.294, 0.022, 0.021],
      [0, Y - 0.072, 0.302, 0.015, 0.012],
      [0, Y - 0.099, 0.286, 0.001, 0.001],
    ],
    (p, c, u, a) => c.copy(black).lerp(dim, 0.56 * (1 - u)),
    33,
    28,
  )
  mesh(body, bill, horn)
  anatomy.finish()
}
export function strigidae(home, name, size, opt = {}) {
  const white = name === 'owl'
  const body = group(home),
    raw = group(body)
  plumes(raw, white)
  talons(raw, white)
  discs(raw, white)
  const h = size * 0.929,
    w = h * 0.542,
    d = h * 0.641
  raw.scale.setScalar(h)
  const move = bird({ name, body, raw, w, h, d, phase: opt.phase ?? 0, opt })
  return { name, home, body, raw: body, w, h, d, play: opt.profile || opt.motion === false ? () => {} : move }
}
