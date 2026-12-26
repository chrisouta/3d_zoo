import * as T from './three.module.min.js'
import { lite } from './space.js'
import { Forms, at as v, color, dice, mix, clamp, TAU } from './landforms.js'

const { cos, sin, abs, pow, exp, max, min, PI } = Math
const pick = (r, items) => items[Math.floor(r(0, items.length))]
const tint = (c, amount) => c.clone().multiplyScalar(amount)
const band = (x, w) => exp((-x * x) / (w * w))
const euler = (x = 0, y = 0, z = 0) => new T.Euler(x, y, z, 'YXZ')
const dark = color(0x252127),
  white = color(0xfff0d4),
  brass = color(0xecaf58)
const leaf = color(0x145845),
  cream = color(0xf8e8bc),
  leather = color(0x885233)
const mm = (array) => v(...array)

function bead(f, p, s, c, rot, n = 10, m = 6) {
  f.ellipsoid(mm(p), mm(s), c, rot, n, m)
}
function thread(f, pts, width, c, sides = 5) {
  f.cord(pts.map(mm), Array.isArray(width) ? width : pts.map(() => width), c, sides)
}
// Soft corners on sewn pockets, books, shoes and the canvas pack.
function panel(f, x, y, z, w, h, d, c, round = 7, n = 12) {
  const a = min(round, h * 0.26, w * 0.27, d * 0.383),
    b = h / 2
  f.loft(
    'y',
    [
      [y - b, z, w / 2 - a, d / 2 - a, x],
      [y - b + a, z, w / 2, d / 2, x],
      [y + b - a, z, w / 2, d / 2, x],
      [y + b, z, w / 2 - a, d / 2 - a, x],
    ],
    c,
    n,
    1,
    (p, a) => {
      p.x = x + (p.x - x) * pow(max(0.00001, abs(cos(a))), -0.57)
      p.z = z + (p.z - z) * pow(max(0.00001, abs(sin(a))), -0.57)
    },
  )
}
function seal(f, x, y, z, r, front = 1, c = leaf) {
  bead(f, [x, y, z], [r, r, 2.2], c)
  const gold = tint(cream, 1.18)
  bead(f, [x, y - r * 0.219, z + front * 2.9], [r * 0.389, r * 0.322, 1.4], gold)
  for (let i = -1; i <= 1; i++)
    bead(
      f,
      [x + i * r * 0.432, y + (0.42 - 0.19 * abs(i)) * r, z + front * 2.65],
      [r * 0.158, r * 0.209, 1.6],
      gold,
      euler(0, 0, -0.394 * i),
      7,
      4,
    )
}

function palette(role, seed) {
  const ranger = role === 'ranger',
    walking = ranger || role === 'walker' || role === 'junior',
    child = role === 'child' || role === 'junior',
    guide = role === 'guide' || ranger,
    staff = role === 'staff',
    guest = !guide && !staff
  const r = dice(Math.imul(94427, seed + 341132) ^ Math.imul(seed + 3798, 231827) ^ (seed * seed * 19.76))
  r()
  r()
  const feminine = r() < 0.475
  const skin = color(
    pick(r, [0xf1ba8c, 0xcf835f, 0xe39c75, 0x985139, 0xeeb186, 0xffcf9e, 0xb9714f, 0x82422f, 0xeaaa84]),
  )
  const hair = color(
    pick(r, [0x34212a, 0x32262a, 0x412c2a, 0x684139, 0x222033, 0x6a3924, 0x302525, 0x492b18]),
  )
  const hat = guide
    ? 'wide'
    : staff
      ? 'cap'
      : pick(r, child ? ['cap', 'ears', 'bob', 'ears'] : ['cap', 'cap', 'bob', 'bob', 'sun'])
  const crown = ranger
    ? color(0xb2945d)
    : guide
      ? color(0xcaaa68)
      : staff
        ? leaf
        : color(pick(r, [0xffb842, 0xfc7054, 0x235c73, 0x348b7a, 0xd3653d, 0x7d444c, 0xe2c181]))
  const shirt = ranger
    ? color(0xe4c589)
    : guide
      ? color(0xc4b88e)
      : staff
        ? color(0xf5ebd6)
        : color(
            pick(
              r,
              [
                0xd77344, 0xdab46b, 0x518a87, 0x366a88, 0xb16870, 0xf2c66f, 0x519988, 0x8eabc8, 0xeddcc4,
                0xb24e3a,
              ],
            ),
          )
  const pants = ranger
    ? color(0x415944)
    : guide
      ? color(0x535f46)
      : staff
        ? color(0x493935)
        : color(pick(r, [0x3e4b54, 0x365466, 0x496980, 0x725349, 0x6d6a53]))
  const pack = color(
    pick(
      r,
      child
        ? [0xb84625, 0xe59a24, 0x55749f, 0x348967]
        : [0x965132, 0x94613c, 0xa87a3d, 0x37534d, 0x436182, 0x375664],
    ),
  )
  const style = r(),
    height = child ? r(0.683, 0.783) : r(0.943, 1.059) * (feminine ? 0.964 : 1)
  return {
    r,
    role,
    walking,
    ranger,
    sides: [],
    child,
    guide,
    staff,
    guest,
    feminine,
    skin,
    hair,
    hat,
    crown,
    shirt,
    pants,
    pack,
    height,
    frame: r(0.953, 1.104) * (feminine ? 0.953 : 1),
    belly: r(0.951, 1.144),
    bob: feminine && r() < 0.43,
    curly: r() < 0.272,
    specs: !child && r() < 0.274,
    stubble: !feminine && !child && r() < 0.43,
    stance: r(-0.025, 0.025),
    shorts: child || (guest && r() < 0.31),
    satchel: guest && !child && style < 0.346,
    grip: style < 0.659,
    gesture: r(),
    stride: r(-58, 57),
  }
}
function skull(f, eyes, p) {
  const { skin, hair, r, child, feminine } = p
  const warm = skin.clone().lerp(color(0xbf523b), 0.222)
  const lip = skin.clone().lerp(color(0x8b281e), 0.42)
  const brows = hair.clone().lerp(dark, 0.25)
  const jaw = child ? 66 : feminine ? 59 : 69
  const smirk = r(3.2, 6)
  const dy = child ? -5 : 0
  const rows = [
    [-3, 44, 15, 20],
    [1, 40, 33, 37],
    [11, 28, 47, 51],
    [26, 14, jaw, 69],
    [49, 3, 75, 83],
    [71, 2, 85, 87],
    [91, 0, 89, 89],
    [109, 0, 90, 90],
    [132, -1, 91, 92],
    [164, -4, 91, 95],
    [195, -7, 84, 86],
    [222, -7, 66, 68],
    [238, -6, 39, 41],
    [244, -4, 9, 10],
  ]
  // Rounded cheeks blend into the narrow bridge, leaving shallow sockets.
  f.loft(
    'y',
    rows,
    (pt, a) => {
      const cheek = band(abs(pt.x) - 51, 22) * band(pt.y - (77 + dy), 19) * clamp(pt.z / 48)
      const flush = skin.clone().lerp(warm, min(1, cheek * 1.52))
      if (p.stubble) {
        const chin = clamp((40 + 0.41 * abs(pt.x) - pt.y) / 21)
        const cheeks = clamp((abs(pt.x) - 57) / 24) * clamp((122 - pt.y) / 51)
        flush.lerp(hair, 0.63 * max(chin, cheeks))
      }
      const shade =
        (0.73 + 0.27 * clamp((pt.y + pt.z * 0.48) / 60)) *
        (1 - 0.18 * band(pt.y - 128, 42) * clamp((pt.z - 63) / 22))
      return flush.multiplyScalar(shade)
    },
    28,
    2,
    (pt, a) => {
      if (pt.z < 0) return
      const front = clamp(pt.z / 52),
        x = abs(pt.x)
      pt.z +=
        front *
        (band(x - 47, 25) * band(pt.y - 76, 20) * 4.5 -
          2.95 * band(x - 38, 19) * band(pt.y - 109 - dy, 14) +
          6 * band(x, 12) * band(pt.y - 100, 29))
    },
  )
  // Small rounded nose and alar wings.
  f.loft(
    'y',
    [
      [69 + dy, 87, 6, 6],
      [73 + dy, 91, 11, 10],
      [79 + dy, 95, 11, 12],
      [88 + dy, 91, 8, 11],
      [108 + dy, 90, 6, 6],
      [121 + dy, 87, 3, 4],
    ],
    (pt) => warm.clone().lerp(skin, clamp((pt.y - 79) / 18)),
    12,
    1,
  )
  for (const s of [-1, 1]) {
    bead(f, [s * 9, 76 + dy, 93], [6, 5.7, 7.4], warm, null, 9, 5)
    bead(f, [s * 7, 72 + dy, 98], [2.65, 1.42, 2.04], tint(warm, 0.365))
    bead(f, [s * 89, 87, 1], [14.5, 23, 11], warm, euler(-0.31, -0.23 * s, -0.22 * s))
    bead(f, [s * 95, 89, 9], [7.2, 13, 3.8], tint(warm, 0.63), euler(-0.31, 0.45 * s, -0.22 * s))
    bead(f, [s * 93, 84, 12], [4.4, 8.9, 3.1], skin)
    if (feminine && !child) bead(f, [s * 93, 69, 11], [3.3, 4.2, 3], brass)
    // Eyes rotate with the face. Keep the brows independent of the blink.
    const angle = s * 0.376,
      off = child ? 1.09 : 1
    const E = (x, y, z) => [s * (35 + x), y, 80.8 - 0.409 * x + z]
    bead(
      eyes,
      E(0, 0, -1),
      [15.3 * off, 8.32 * off, 3.95],
      color(0xffecd4),
      euler(0, angle, 0.035 * s),
      14,
      7,
    )
    bead(
      eyes,
      E(0, 0.35, 1.37),
      [8.3 * off, 9.12 * off, 3.9],
      color(0x422523),
      euler(0, angle, 0.035 * s),
      14,
      7,
    )
    bead(eyes, E(0.19, 1, 3.3), [5.6 * off, 7.02 * off, 3.26], color(0x1e1a20), euler(0, angle))
    bead(eyes, E(-s * 2.61, 4.08, 6.42), [2.05, 2.29, 1.27], color(0xfff8d7, 1.42), euler(0, angle), 7, 4)
    thread(
      eyes,
      [
        E(-14, -0.91, -0.9),
        E(-9, 6.32, 2.19),
        E(0, 8.84, 3.33),
        E(10, 6.3, 2.24),
        E(17, 1.54, -1),
        E(20, 3.37, -2.36),
      ],
      [0.33, 1.42, 1.78, 1.63, 1.26, 0.32],
      brows,
    )
    thread(
      f,
      [
        [s * 18, 127 + dy, 89],
        [s * 28, 132 + dy, 86.2],
        [s * 39, 134 + dy, 81.7],
        [s * 51, 131 + dy, 75.2],
        [s * 56, 128 + dy, 71.5],
      ],
      [1.04, 3.55, 3.05, 1.93, 0.36],
      brows,
      6,
    )
    if (p.specs) {
      const pts = []
      for (let k = 0; k <= 22; k++) {
        const t = (k * TAU) / 22
        pts.push([s * (37 + 25 * cos(t)), 107 + 20 * sin(t), 95 - 8 * cos(t)])
      }
      thread(f, pts, 1.85, dark)
      thread(
        f,
        [
          [s * 62, 111, 87],
          [s * 78, 110, 66],
          [s * 89, 109, 15],
          [s * 91, 109, 0],
        ],
        1.85,
        dark,
      )
      bead(f, [s * 65, 111, 84], [2.9, 2.34, 2.64], brass)
    }
  }
  if (p.specs)
    thread(
      f,
      [
        [-12, 109, 103],
        [0, 113, 104],
        [12, 109, 103],
      ],
      1.64,
      dark,
    )
  const smile = [
    [-25, 48 + smirk, 81.65],
    [-18, 48 + smirk * 0.32, 85.04],
    [-9, 47.5, 86.15],
    [0, 47, 86.7],
    [9, 47.5, 86.14],
    [18, 48 + 0.33 * smirk, 85],
    [25, 49 + smirk, 81.57],
  ]
  thread(
    f,
    smile.map(([x, y, z]) => [x, y - 2.06, z - 0.6]),
    [0.42, 1.62, 2.66, 2.81, 2.53, 1.58, 0.44],
    lip,
    6,
  )
  thread(f, smile, [0.67, 1.36, 1.44, 1.42, 1.4, 1.38, 0.66], tint(lip, 0.352), 6)
}
function hairstyle(f, p) {
  const { hair, r, hat, crown, child, feminine, curly, bob } = p
  // Curved hairline with the temple falling in front of each ear.
  const bare = hat === 'bob'
  const n = 28,
    steps = 9
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n
      const back = clamp((0.55 - cos(a)) * 0.693)
      const edge = 158 - 100 * back - 31 * band(abs(sin(a)) - 0.968, 0.047) + 6 * sin(3 * a) - 6 * cos(5 * a)
      const phi = mix(Math.asin((edge - 139) / 122), PI * 0.5, j / steps)
      const g = 1 + 0.016 * sin(18 * a + (2 * j) / steps)
      const index = f.vertex(
        v(99 * g * sin(a) * cos(phi), 139 + 122 * sin(phi), -7 + 105 * g * cos(a) * cos(phi)),
        tint(hair, 0.764 + (0.283 * j) / steps + 0.107 * cos(18 * a)),
      )
      if (j) {
        const next = i + 1 === n ? index - n + 1 : index + 1
        f.quad(index - n, next - n, next, index)
      }
    }
  for (const s of [-1, 1]) {
    bead(f, [s * 81, 133, 33], [14, 38, 19], hair, euler(0.22, 0.31 * s, 0.13 * s))
    if (feminine && bob) {
      bead(f, [s * 64, 79, -47], [39, 84, 54], hair, euler(-0.14, 0.28 * s, 0.09 * s))
      bead(f, [s * 83, 94, 5], [19, 82, 30], hair, euler(0.13, 0.21 * s, -0.04 * s))
    }
  }
  if (feminine && !bob) {
    for (const side of child ? [-1, 1] : [0]) {
      const x = side * 81
      bead(f, [x, 87, -87], [39, 35, 31], p.pack)
      bead(f, [x * 1.06, 54, -109], [48, 56, 41], tint(hair, 1.12), euler(-0.316, 0.11 * side))
      if (!child) bead(f, [0, 3, -117], [41, 76, 41], hair, euler(-0.116, -0.002, 0.066))
    }
  }
  if (curly && bare) {
    for (let i = 0; i < 34; i++) {
      const t = i / 34,
        a = i * 2.399,
        y = t * 0.932
      const radius = 89 * Math.sqrt(1 - y * y)
      bead(
        f,
        [sin(a) * radius, 148 + 99 * y, cos(a) * radius - 3],
        [r(21, 34), r(26, 38), r(22, 31)],
        tint(hair, r(0.914, 1.24)),
        null,
        8,
        5,
      )
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const x = (bare ? 1 : 0.74) * (-68 + 19 * i)
      const z = 71 - 24 * pow(abs(x) / 72, 1.53)
      const rot = euler(-0.54, (0.34 * x) / 74, 0.82)
      const y = bare ? 190 : 158
      bead(
        f,
        [x, y + abs(i - 2) * 3, bare ? z : z * 0.791],
        [bare ? 26 : 21, bare ? 61 : 27, bare ? 29 : 19],
        tint(hair, 1.092 + 0.048 * sin(i * 3)),
        rot,
        10,
        7,
      )
    }
  }
  if (bare) return
  if (p.walking && hat !== 'ears') {
    // Tuck the crown of the hair inside the hat.
    for (let k = 1; k < f.pos.length; k += 3) if (f.pos[k] > 216) f.pos[k] = 216 + (f.pos[k] - 216) * 0.366
  }
  const wide = hat === 'wide' || hat === 'sun'
  const edge = hat === 'wide' ? leaf : hat === 'sun' ? color(0x72332d) : tint(crown, 0.702)
  if (wide) {
    const brim = hat === 'wide' ? 153 : 166
    f.loft(
      'y',
      [
        [166, -3, brim - 5, brim + 5],
        [171, -3, brim, brim + 8],
        [177, -3, brim - 4, brim + 4],
      ],
      crown,
      32,
      1,
      (pt, a) => {
        pt.y += 11 * cos(2 * a) + 5 * sin(a) + 4 * cos(3 * a)
      },
    )
    f.loft(
      'y',
      [
        [166, -4, 116, 122],
        [194, -5, 114, 121],
        [244, -6, 104, 111],
        [258, -6, 95, 103],
        [261, -6, 87, 93],
        [255, -6, 72, 79],
        [244, -6, 44, 48],
      ],
      crown,
      24,
      2,
    )
    f.loft(
      'y',
      [
        [177, -5, 117, 124],
        [181, -5, 118, 124],
        [206, -5, 114, 121],
      ],
      edge,
      24,
      1,
    )
    seal(f, 0, 193, 118, 13, 1, edge)
  } else {
    f.loft(
      'y',
      [
        [158, -6, 106, 112],
        [170, -6, 107, 112],
        [207, -6, 104, 106],
        [247, -7, 79, 79],
        [263, -8, 46, 47],
        [268, -8, 10, 11],
      ],
      crown,
      22,
      2,
    )
    f.loft(
      'y',
      [
        [155, -5, 106, 111],
        [162, -5, 108, 113],
        [165, -5, 108, 113],
      ],
      edge,
      22,
      1,
    )
    for (let j = 0; j < 2; j++)
      for (let i = 0; i <= 16; i++) {
        const a = (PI * i) / 16,
          x = 101 * cos(a),
          z = 18 + sin(a) * (j ? 172 : 81)
        const y = 149 + 15 * sin(a) - 11 * j
        const idx = f.vertex(v(x, y, z), j ? crown : edge)
        if (i && j) f.quad(idx - 18, idx - 1, idx, idx - 17)
      }
    const lip = Array.from({ length: 17 }, (_, i) => [
      101 * cos((PI * i) / 16),
      138 + 15 * sin((PI * i) / 16),
      18 + 172 * sin((PI * i) / 16),
    ])
    thread(f, lip, 3.5, edge)
    bead(f, [0, 270, -8], [11, 7, 11], edge)
    seal(f, 0, 195, 103, 23, 1, p.staff ? leaf : color(0x285441))
    if (hat === 'ears')
      for (const s of [-1, 1]) {
        bead(f, [s * 79, 243, -13], [38, 41, 20], crown, euler(0, 0.34 * s, -0.377 * s))
        bead(f, [s * 81, 246, 1], [24, 27, 9], cream, euler(0, 0.34 * s, -0.377 * s))
      }
  }
}
function legs(f, p) {
  const { r, pants, child, skin, guide, staff, stride, frame, shorts } = p
  const foot = guide
    ? leather
    : staff
      ? dark
      : r() < 0.415
        ? white
        : color(pick(r, [0x302926, 0x465755, 0x7d4835, 0x7f4731]))
  const sole = guide || staff ? color(0x282226) : color(0xffeed1)
  const ankleWidth = p.walking ? r(62, 81) : r(95, 134)
  for (const s of [-1, 1]) {
    const vertex = f.pos.length / 3
    const X = s * ankleWidth,
      Z = p.walking ? 0 : stride * s
    const toe = s * (p.walking ? r(0.047, 0.115) : r(0.087, 0.266))
    const hip = s * 82 * frame + 14
    const knee = mix(X, hip, 0.27) + s * 2
    const kz = p.walking ? 0 : Z * 0.611 + (Z > 0 ? 36 : 12)
    const shirtRise = (pt, a, t) =>
      tint(pants, 0.94 + 0.061 * cos(a * 5 + t * 4) + 0.053 * sin(t * 16 - 0.87 * a))
    if (shorts) {
      f.loft(
        'y',
        [
          [115, Z - 4, 28, 29, X],
          [157, Z - 6, 32, 29, X],
          [193, Z - 7, 35, 34, X],
          [260, Z * 0.796 - 8, 43, 48, X],
          [308, Z * 0.719 - 6, 50, 53, X],
          [394, kz - 16, 46, 48, knee],
          [466, kz - 3, 51, 53, knee],
          [514, kz + 1, 54, 54, knee],
          [605, kz * 0.752, 51, 54, knee],
        ],
        skin,
        10,
        2,
      )
      f.loft(
        'y',
        [
          [94, Z - 5, 39, 40, X],
          [167, Z - 5, 43, 43, X],
          [174, Z - 5, 44, 45, X],
          [188, Z - 5, 43, 43, X],
        ],
        white,
        12,
        1,
      )
      f.loft(
        'y',
        [
          [173, Z - 5, 45, 46, X],
          [180, Z - 5, 45, 46, X],
        ],
        p.pack,
        12,
        1,
      )
    }
    const cuff = shorts ? 543 : 99
    const cx = shorts ? knee : X,
      cz = shorts ? kz : Z
    const lower = shorts
      ? [
          [543, kz, 85, 88, knee],
          [573, kz, 88, 89, knee],
        ]
      : [
          [101, Z, 56, 60, X],
          [124, Z - 2, 58, 63, X],
          [142, Z - 7, 54, 58, X],
          [154, Z, 55, 61, X],
          [196, Z * 0.893, 51, 57, X],
          [288, Z * 0.82, 57, 65, mix(X, knee, 0.43)],
          [394, kz - 14, 57, 62, knee],
          [428, kz - 1, 59, 68, knee],
          [456, kz - 5, 58, 61, knee],
          [486, kz + 1, 62, 69, knee],
        ]
    f.loft(
      'y',
      [
        ...lower,
        [617, kz * 0.7, 80, 89, knee],
        [745, 3, 88 * frame, 96, hip],
        [833, -4, 88 * frame, 96, hip],
        [907, 0, 73, 76, hip],
      ],
      shirtRise,
      12,
      2,
      (pt, a, t) => {
        pt.x += 3 * cos(5 * a + 3 * t) * (0.92 - t)
        pt.y += 4 * sin(a * 3 + t * 4)
      },
    )
    const cw = shorts ? 90 : 60,
      ch = shorts ? 91 : 65
    f.loft(
      'y',
      [
        [cuff, cz, cw - 2, ch - 2, cx],
        [cuff + 6, cz, cw, ch, cx],
        [cuff + 25, cz, cw, ch, cx],
        [cuff + 29, cz, cw - 3, ch - 3, cx],
      ],
      tint(pants, 1.255),
      12,
      1,
    )
    if (guide || shorts) {
      const x = p.walking ? mix(hip, knee, 0.426) + s * 79 : hip + s * 86
      panel(f, x, 693, 11, p.walking ? 33 : 19, 119, 96, tint(pants, 1.09))
      panel(f, x + s * (p.walking ? 15 : 7), 738, 11, 15, 37, 97, tint(pants, 1.176))
      bead(f, [x + s * (p.walking ? 22 : 14), 729, 11], [4, 7, 7], brass)
    }
    // Sneakers with turned-out toes, rubber sole, tongue and laces.
    const start = f.pos.length / 3
    const boot = guide ? 29 : 0
    f.loft(
      'y',
      [
        [1, 48, 54, 122],
        [7, 48, 59, 124],
        [22, 48, 60, 125],
        [28, 48, 58, 123],
      ],
      sole,
      15,
      1,
      (pt, a) => {
        pt.y += 10 * clamp((pt.z - 128) / 40) ** 2
        pt.x *= 0.961 + 0.062 * sin(a + PI)
      },
    )
    f.loft(
      'y',
      [
        [23, 48, 59, 123],
        [39, 48, 58, 121],
        [54, 41, 57, 113],
        [67, 29, 55, 98],
        [86, 13, 51, 79],
        [107 + boot, -5, 48, 52],
        [118 + boot, -5, 46, 48],
      ],
      foot,
      15,
      2,
    )
    f.loft(
      'y',
      [
        [95 + boot, -4, 49, 56],
        [113 + boot, -4, 51, 53],
        [119 + boot, -6, 48, 50],
      ],
      tint(foot, 0.737),
      13,
      1,
    )
    for (let i = 0; i < 3; i++) {
      const z = 62 + i * 18,
        y = 98 + boot * 0.506 - i * (10 + boot * 0.172)
      thread(
        f,
        [
          [-31, y - 13, z],
          [0, y, z + 1],
          [31, y - 13, z],
        ],
        3.12,
        sole,
        4,
      )
    }
    thread(
      f,
      [
        [s * 49, 63, -29],
        [s * 55, 47, 24],
        [s * 53, 51, 87],
      ],
      [4, 9, 2.4],
      tint(p.shirt, 1.025),
    )
    if (p.walking) p.sides.push({ start: vertex, shoe: start, end: f.pos.length / 3, x: hip })
    for (let k = start * 3; k < f.pos.length; k += 3) {
      for (const a of [f.pos, f.norm]) {
        const x = a[k],
          z = a[k + 2]
        a[k] = x * cos(toe) + z * sin(toe) + (a === f.pos ? X : 0)
        a[k + 2] = z * cos(toe) - x * sin(toe) + (a === f.pos ? Z : 0)
      }
    }
  }
  f.loft(
    'y',
    [
      [773, 3, 89, 87, 9],
      [807, 1, 147 * frame, 105, 14],
      [855, 0, 175 * frame, 117, 15],
      [896, 0, 159 * frame, 109, 13],
      [946, 0, 141 * frame, 93, 10],
    ],
    pants,
    18,
    2,
  )
  if (guide || staff) {
    f.loft(
      'y',
      [
        [911, 0, 174 * frame, 122, 12],
        [934, 0, 177 * frame, 124, 12],
        [962, 0, 172 * frame, 124, 12],
      ],
      leather,
      18,
      1,
    )
    panel(f, 8, 939, 121, 52, 32, 14, brass)
    panel(f, 8, 939, 129, 30, 17, 7, leather)
  }
}

function torso(f, p) {
  const { skin, shirt, staff, guide, child, feminine, belly, frame, pack, guest } = p
  const shoulder = frame * 179
  f.loft(
    'y',
    [
      [1361, -6, 69, 67],
      [1410, 2, 58, 55],
      [1506, 14, 52, 52],
      [1540, 19, 55, 54],
    ],
    (pt) => tint(skin, 0.8 - 0.17 * clamp((pt.y - 1456) / 33)),
    15,
    1,
  )
  const start = guide || staff ? 949 : 884
  const waist = feminine ? 142 : 161
  // Offset the relaxed waist and both scapulae independently.
  f.loft(
    'y',
    [
      [start, 0, (guest ? 179 : 157) * frame, guest ? 118 : 107, 12],
      [start + 17, 0, (guest ? 179 : 174) * frame, guest ? 119 : 117, 11],
      [985, 1, 167 * frame, 116, 8],
      [1027, 5, waist * frame, 106 * belly, 6],
      [1105, 5, (waist - 1) * frame, 108 * belly, 1],
      [1173, 3, 164 * frame, 108 * belly, -2],
      [1246, 3, 176 * frame, 121, -3],
      [1304, 1, 183 * frame, 114, -4],
      [1355, 0, shoulder + 3, 99, -4],
      [1381, 1, shoulder, 85, -3],
      [1405, 1, 133, 78, 0],
      [1411, 5, 87, 73, 0],
      [1414, 6, 56, 56, 0],
    ],
    (pt, a, t) => {
      const folds = sin(9 * a + 2.52 * t) * 0.018 + cos(5 * a - 2.59 * t) * 0.036
      const base = 1 + folds - 0.13 * band(pt.y - 1001, 29) - 0.09 * band(pt.y - 958, 16)
      return tint(shirt, base)
    },
    20,
    2,
    (pt, a, t) => {
      const wrinkle = 3.45 * cos(a * 4 + t * PI * 2) * (1 - t)
      pt.x += wrinkle * cos(a)
      pt.z -= wrinkle * sin(a)
      pt.y += 4 * cos(2 * a + t * 7)
    },
  )
  const neck = guide ? leaf : staff ? cream : tint(shirt, 0.768)
  f.loft(
    'y',
    [
      [1398, 2, 95, 85],
      [1415, 5, 85, 75],
      [1428, 6, 77, 68],
      [1431, 7, 67, 61],
    ],
    neck,
    18,
    1,
  )
  if (guide || staff) {
    for (const s of [-1, 1]) {
      const a = f.vertex(v(0, 1375, 97), neck)
      f.vertex(v(s * 59, 1428, p.ranger ? 72 : 44), neck)
      f.vertex(v(s * 108, 1382, p.ranger ? 93 : 69), neck)
      f.vertex(v(s * 47, 1331, 116), tint(neck, 1.145))
      f.quad(a, a + 1, a + 2, a + 3)
      if (guide) {
        panel(f, s * 91, 1230, 107, 85, 99, 21, tint(shirt, 0.945))
        panel(f, s * 91, 1270, 115, 91, 36, 17, tint(shirt, 1.105))
        bead(f, [s * 91, 1264, 125], [7, 7, 3], leather)
      }
    }
    if (guide) {
      thread(
        f,
        [
          [0, 1365, 99],
          [0, 1302, 115],
          [0, 1243, 124],
          [0, 1166, 114],
        ],
        [3.1, 3.8, 3.9, 3.3],
        tint(shirt, 0.742),
      )
      for (const [y, z] of [
        [1348, 108],
        [1284, 122],
        [1221, 124],
      ])
        bead(f, [0, y, z], [6, 6, 3.4], leather)
      panel(f, -84, 1311, 103, 86, 26, 10, leaf)
      panel(f, -83, 1311, 108, 62, 8, 6, brass)
      seal(f, 89, 1315, 103, 21)
    }
  } else {
    const hem = start - 2
    f.loft(
      'y',
      [
        [hem, 1, 174 * frame, 117, 12],
        [hem + 6, 0, 178 * frame, 121, 12],
        [hem + 22, 0, 180 * frame, 122, 11],
      ],
      tint(shirt, 0.885),
      20,
      1,
    )
    seal(f, 72, 1295, 110, child ? 31 : 21, 1, p.crown)
  }
}

function apron(f, p) {
  const cloth = leaf
  const clothLight = color(0x307059)
  for (const s of [-1, 1]) {
    thread(
      f,
      [
        [s * 85, 1264, 115],
        [s * 91, 1343, 102],
        [s * 89, 1397, 66],
        [s * 73, 1421, -29],
        [s * 52, 1423, -59],
      ],
      12,
      leather,
      7,
    )
    thread(
      f,
      [
        [s * 155, 1065, -55],
        [s * 148, 1154, -76],
        [s * 118, 1232, -101],
        [s * 61, 1304, -116],
        [0, 1363, -110],
        [-s * 51, 1423, -59],
      ],
      10,
      leather,
    )
  }
  // Bib follows the chest and opens into a broad curved half apron.
  const rows = [
    [669, 190, 154],
    [708, 198, 150],
    [887, 202, 135],
    [983, 176, 132],
    [1078, 170, 148],
    [1164, 152, 143],
    [1235, 123, 142],
    [1291, 113, 133],
  ]
  for (let i = 0; i < rows.length; i++) {
    const [y, a, b] = rows[i]
    for (let j = 0; j <= 12; j++) {
      const u = j / 6 - 1
      const k = f.vertex(
        v(u * a + 4, y + cos(u * 5) * 3, b * (1 - 0.393 * u * u) + cos(7 * u) * 2.1),
        tint(cloth, 0.956 + 0.073 * cos(u * 16)),
      )
      if (i && j) f.quad(k - 14, k - 13, k, k - 1)
    }
  }
  f.loft(
    'y',
    [
      [1037, 5, 178, 132],
      [1077, 5, 178, 132],
    ],
    clothLight,
    20,
    1,
  )
  panel(f, 8, 909, 143, 185, 142, 24, clothLight)
  panel(f, 8, 974, 157, 191, 21, 11, tint(clothLight, 1.21))
  seal(f, 4, 1202, 147, 42)
  for (let s of [-1, 1]) bead(f, [s * 85, 1274, 120], [9, 9, 6], brass)
}

function equipment(f, p) {
  const { pack, child, frame, satchel } = p
  const edge = tint(pack, 0.525)
  if (satchel) {
    thread(
      f,
      [
        [152, 956, -99],
        [-10, 1167, -119],
        [-108, 1312, -99],
        [-124, 1393, -57],
        [-109, 1412, -3],
        [-97, 1387, 61],
        [-73, 1329, 108],
        [6, 1203, 133],
        [87, 1094, 111],
        [158, 969, 61],
      ],
      17,
      leather,
      8,
    )
    panel(f, 178, 889, -18, 99, 179, 211, pack, 22, 16)
    panel(f, 219, 916, -17, 24, 94, 204, tint(pack, 1.233), 13, 14)
    panel(f, 227, 887, -17, 15, 93, 39, leather)
    bead(f, [238, 869, -17], [5, 11, 11], brass)
    return
  }
  const w = child ? 308 : 290
  const h = child ? 359 : 424
  const m = 1364 - h / 2
  panel(f, 0, m, -164, w, h, 157, pack, 51, 18)
  panel(f, 0, m + 54, -223, w * 0.925, h * 0.683, 58, tint(pack, 1.143), 48, 16)
  panel(f, 0, m - 89, -241, w * 0.848, 144, 72, tint(pack, 1.186), 36, 18)
  panel(f, 0, m - 55, -271, w * 0.78, 15, 14, edge)
  panel(f, -73, m - 69, -282, 14, 41, 8, leather)
  seal(f, 0, m + 93, -255, child ? 44 : 36, -1, edge)
  thread(
    f,
    [
      [-45, 1366, -148],
      [-41, 1391, -138],
      [0, 1401, -134],
      [41, 1391, -138],
      [45, 1366, -148],
    ],
    11,
    edge,
    7,
  )
  for (let s of [-1, 1]) {
    const x = s * 119 * frame
    thread(
      f,
      [
        [s * 132, 1018, -155],
        [s * 172, 1074, -44],
        [s * 143, 1156, 69],
        [s * 118, 1232, 104],
        [s * 112, 1309, 102],
        [x, 1374, 73],
        [x, 1401, 26],
        [x, 1403, -44],
        [x, 1372, -112],
        [x, 1295, -193],
      ],
      [14, 14, 13, 20, 23, 24, 23, 23, 21, 19],
      pack,
      8,
    )
    panel(f, s * 118, 1221, 121, 49, 41, 16, edge)
    panel(f, s * 118, 1229, 131, 34, 8, 6, brass)
    thread(
      f,
      [
        [s * w * 0.458, m + 73, -228],
        [s * w * 0.446, m + 153, -208],
        [s * w * 0.376, 1355, -176],
      ],
      [6, 6, 3],
      edge,
      5,
    )
  }
  if (!child) {
    const flask = color(0x81b3ac)
    f.loft(
      'y',
      [
        [995, -139, 30, 33, 155],
        [1134, -139, 34, 35, 155],
        [1154, -139, 21, 22, 155],
      ],
      flask,
      12,
      1,
    )
    f.loft(
      'y',
      [
        [1154, -139, 26, 26, 155],
        [1175, -139, 26, 26, 155],
      ],
      dark,
      12,
      1,
    )
    panel(f, 143, 1011, -141, 88, 101, 96, tint(pack, 0.792), 22)
  }
}
function hand(f, p, wrist, direction, normal, mode) {
  const { skin } = p
  const side = wrist.x > 0 ? 1 : -1
  const reach = direction.clone().normalize(),
    across = reach.clone().cross(normal).normalize()
  const out = across.clone().cross(reach).normalize()
  const site = (a, b, c) =>
    wrist.clone().addScaledVector(reach, a).addScaledVector(across, b).addScaledVector(out, c)
  // A flattened palm joins the four fingers to the wrist without seams.
  const basis = new T.Matrix4().makeBasis(across, out, reach)
  const rot = new T.Euler().setFromRotationMatrix(basis)
  f.ellipsoid(site(36, 0, -1), v(36, 25, 51), skin, rot, 12, 7)
  for (let j = 0; j < 4; j++) {
    const k = j - 1.5
    const spread = mode === 'offer' ? 1.32 : 1
    const curl = mode === 'hold' ? 1 : mode === 'grip' ? 0.75 : mode === 'drop' ? 0.32 : 0.106
    const len = [56, 63, 59, 48][j],
      a = 15.83 * k
    const tip = site(68 + len * (1 - curl * 0.54), a * spread, (35 + len * 0.432) * curl)
    const points = [site(54, a, 0), site(74, a * 1.03, 1), site(73 + 0.551 * len, a * spread, 18 * curl), tip]
    f.cord(points, [11, 10.27, 8.9, 7.17], skin, 7)
    f.ellipsoid(tip, v(7.31, 7.31, 7.31), skin, null, 6, 4)
  }
  const s = mode === 'offer' ? -1 : mode === 'hold' ? -side : mode === 'grip' ? side : -1
  const end = site(66, 41 * s, 27)
  f.cord([site(22, 18 * s, 3), site(44, 34 * s, 11), end], [18, 14, 10], skin, 8)
  f.ellipsoid(end, v(10, 10, 10), skin, null, 8, 4)
}

function coffee(f) {
  const x = -126,
    z = 275
  f.loft(
    'y',
    [
      [1099, z, 31, 31, x],
      [1106, z, 34, 34, x],
      [1232, z, 46, 46, x],
    ],
    cream,
    16,
    1,
  )
  f.loft(
    'y',
    [
      [1130, z, 38, 38, x],
      [1197, z, 44, 44, x],
    ],
    color(0xbc692e),
    16,
    1,
  )
  f.loft(
    'y',
    [
      [1224, z, 48, 48, x],
      [1234, z, 49, 49, x],
      [1239, z, 43, 43, x],
      [1248, z, 42, 42, x],
    ],
    leaf,
    16,
    1,
  )
  seal(f, x, 1164, z + 43, 19)
}

function sleeves(body, arm, p, upper, mat, arms) {
  let pivot = null
  const { r, guide, staff, guest, child, skin, shirt, frame } = p
  for (const s of [-1, 1]) {
    const f = p.walking ? new Forms() : body
    const offer = guide && !p.walking && s === 1,
      book = guide && !p.walking && s < 0,
      brew = staff && s < 0
    const grasp = !p.walking && guest && !p.satchel && (child || (p.grip && s === 1))
    const shoulder = v(s * 172 * frame, 1344, 0)
    const elbow = offer
      ? v(282, 1107, 31)
      : book
        ? v(-235, 1082, 59)
        : brew
          ? v(-248, 1091, 33)
          : grasp
            ? v(s * 243, 1088, 33)
            : v(s * (218 * frame + 14), 1071, -28 + r(-5, 17))
    const wrist = offer
      ? v(458, 1219, 186)
      : book
        ? v(-163, 1054, 256)
        : brew
          ? v(-171, 1157, 212)
          : grasp
            ? v(s * 156, 1215, 149)
            : v(s * 224 * frame, 844 + r(-12, 23), 72 + r(-22, 24))
    if (offer) pivot = elbow
    const lower = p.walking ? new Forms() : offer ? arm : f
    const sleeve = (t) => shoulder.clone().lerp(elbow, t)
    f.ellipsoid(shoulder, v(62, 60, 67), shirt, null, 11, 7)
    const end = guide || staff ? 0.734 : 0.646
    f.cord(
      [sleeve(-0.049), sleeve(0.09), sleeve(0.274), sleeve(0.54), sleeve(end)],
      [59, 67, 65, 58, 59],
      shirt,
      13,
    )
    f.cord(
      [sleeve(end - 0.087), sleeve(end - 0.077), sleeve(end + 0.016), sleeve(end + 0.041)],
      [59, 62, 62, 57],
      p.ranger ? leaf : guide ? color(0x9b946f) : tint(shirt, 0.817),
      13,
    )
    f.cord(
      [sleeve(end - 0.006), sleeve(end + 0.034), sleeve(end + 0.036)],
      [56.6, 54, 10],
      tint(shirt, 0.63),
      13,
    )
    if (p.ranger) f.cord([sleeve(end - 0.053), sleeve(end - 0.036)], [62.5, 62.5], brass, 13)
    f.cord([sleeve(0.511), sleeve(0.786), sleeve(0.927), elbow], [48, 46, 43, 42], skin, 11)
    f.ellipsoid(elbow, v(42.4, 42, 42.4), skin, null, 10, 6)
    const lowerLine = (t) => elbow.clone().lerp(wrist, t)
    lower.cord(
      [elbow, lowerLine(0.17), lowerLine(0.31), lowerLine(0.635), wrist, lowerLine(1.117)],
      [41, 45, 43, 36, 28, 26],
      skin,
      11,
    )
    if (s === 1 && !child) {
      lower.cord(
        [lowerLine(0.786), lowerLine(0.809), lowerLine(0.896), lowerLine(0.916)],
        [33.5, 35, 34, 31],
        leather,
        11,
      )
      const center = lowerLine(0.849).add(offer ? v(12, -29, 6) : v(28, 0, 9))
      lower.ellipsoid(center, v(18, 18, 18), brass, null, 9, 6)
      lower.ellipsoid(center.clone().add(offer ? v(6, -6, 3) : v(7, 0, 4)), v(14, 14, 14), dark, null, 9, 6)
    }
    if (offer) hand(lower, p, wrist, v(0.63, 0.39, 0.61), v(-0.22, 0.96, 0.29), 'offer')
    else if (book) {
      panel(f, -127, 1086, 227, 135, 199, 32, leaf, 9, 14)
      panel(f, -124, 1085, 241, 129, 187, 6, tint(leaf, 1.52))
      seal(f, -115, 1116, 247, 32)
      panel(f, -118, 1164, 246, 74, 7, 5, brass)
      hand(f, p, wrist, v(0.61, -0.81, 0), v(0, 0, -1), 'grip')
    } else if (brew) {
      coffee(f)
      hand(f, p, wrist, v(0.098, 0.02, 0.99), v(1, -0.04, 0.07), 'hold')
    } else if (grasp) {
      hand(f, p, wrist, v(-s * 0.353, 0.961, -0.145), v(0, 0.15, -1), 'grip')
    } else hand(lower, p, wrist, v(-s * 0.106, -1, 0.144), v(-s, 0, -0.03), 'drop')
    if (p.walking) {
      const arm = mesh(upper, mat, f, shoulder)
      arm.position.y -= 916
      const fore = mesh(arm, mat, lower, elbow)
      fore.position.sub(shoulder)
      arms.push({ arm, fore })
    }
  }
  return pivot
}
function mesh(root, material, f, pivot) {
  const g = f.geometry().deleteAttribute('uv')
  if (pivot) g.translate(...pivot.clone().negate().toArray())
  const m = new T.Mesh(g, material)
  if (pivot) m.position.copy(pivot)
  m.castShadow = m.receiveShadow = true
  root.add(m)
  return m
}
// Fixed points are in the model's millimetres. Bind only the lower half of a
// walking figure, so a trouser cuff and its boot can roll without opening a seam.
function bindLegs(root, mat, feet, sides, legLength) {
  const geo = feet.geometry().deleteAttribute('uv'),
    pos = geo.attributes.position
  const indices = new Uint16Array(pos.count * 4)
  const weights = new Float32Array(pos.count * 4)
  const waist = new T.Bone()
  const bones = [waist]
  const legs = []
  for (const { start, shoe, end, x } of sides) {
    const hip = new T.Bone(),
      knee = new T.Bone(),
      ankle = new T.Bone()
    hip.position.set(x, 852, 0)
    knee.position.y = -372
    ankle.position.y = -372
    waist.add(hip)
    hip.add(knee)
    knee.add(ankle)
    const b = bones.length
    bones.push(hip, knee, ankle)
    legs.push({ hip, knee, ankle })
    for (let j = start; j < end; j++) {
      const y = pos.getY(j)
      const foot = j >= shoe
      // The cuff follows the top of the boot through toe-off.
      const cuff = y < 190
      const upper = y > 750
      const w = foot
        ? 1
        : cuff
          ? clamp((190 - y) / 67)
          : upper
            ? clamp((y - 750) / 147)
            : clamp((542 - y) / 130)
      const offset = j * 4
      indices[offset] = foot || cuff ? b + 2 : upper ? 0 : b + 1
      indices[offset + 1] = cuff ? b + 1 : b
      weights[offset] = w
      weights[offset + 1] = 1 - w
    }
  }
  for (let j = sides[1].end; j < pos.count; j++) weights[j * 4] = 1
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const mesh = new T.SkinnedMesh(geo, mat)
  mesh.add(waist)
  mesh.bind(new T.Skeleton(bones))
  mesh.scale.y = legLength
  mesh.castShadow = mesh.receiveShadow = true
  mesh.boundingSphere = new T.Sphere(v(0, 480, 0), 750)
  root.add(mesh)
  return { waist, legs }
}

function fieldKit(f) {
  // Chest radio, rubber aerial, tuning dial, display and speaker grille.
  const rubber = color(0x293736)
  panel(f, -90, 1211, 140, 68, 124, 39, rubber)
  panel(f, -90, 1245, 161, 46, 19, 6, color(0xc3cf85))
  for (let i = 0; i < 5; i++) panel(f, -90, 1216 - 8 * i, 161, 45, 4, 5, dark)
  for (let i = 0; i < 3; i++) panel(f, -102 + 12 * i, 1169, 161, 9, 7, 5, i ? leather : brass)
  thread(
    f,
    [
      [-115, 1268, 142],
      [-117, 1300, 140],
      [-123, 1369, 124],
    ],
    [7, 5, 4],
    rubber,
    8,
  )
  bead(f, [-76, 1276, 141], [10, 12, 10], dark)
  panel(f, -90, 1219, 118, 55, 102, 36, rubber)
  bead(f, [-69, 1263, 160], [4, 4, 2], color(0xff8234))
  for (let n = 0; n < 3; n++) panel(f, -106 + 7 * n, 1241 + n * 2, 165, 4, 5 + 4 * n, 2, leaf)
  // Two belt pouches sit behind the elbow swing.
  for (const s of [-1, 1]) {
    const x = s * 84
    panel(f, x, 920, -111, 114, 114, 73, leather, 15)
    panel(f, x, 949, -148, 115, 53, 19, tint(leather, 1.22))
    bead(f, [x, 936, -158], [8, 8, 4], brass)
    bead(f, [s * 123, 1404, 7], [49, 13, 39], leaf, euler(0, 0, -0.224 * s))
    bead(f, [s * 99, 1421, 7], [9, 4, 9], brass)
  }
  bead(f, [0, 1255, -113], [73, 73, 14], tint(leaf, 0.91))
  seal(f, 0, 1255, -126, 69, -1)
}

// The planted foot travels backwards exactly one metre per metre travelled.
// A cubic return joins the stride at matching velocity. Roll around the heel
// and the ball of the foot before solving both segments of each leg.
function gait(p, group, mat, feet, upper, arms, legLength) {
  const { waist, legs } = bindLegs(group, mat, feet, p.sides, legLength)
  const cycle = p.r(1094, 1158)
  const phase = p.r()
  const stance = 0.56
  const smooth = (x) => x * x * (3 - 2 * x)
  return (t, { distance = 0, speed = 0, look = 0, wave = 0 } = {}) => {
    const pace = smooth(clamp(abs(speed) / 0.67))
    const step = (phase + (distance * 1000) / (cycle * legLength * p.height)) % 1
    const sway = sin(TAU * step)
    const shift = -18 * pace * sway
    const reach = cos(TAU * (step - 0.032))
    let pelvis = 852 - pace * (5 + 39 * reach * reach)
    for (let j = 0; j < 2; j++) {
      const a = legs[j],
        u = (step + j * 0.5) % 1
      const swing = clamp((u - stance) / (1 - stance))
      const returning = smooth(swing)
      const push = smooth(clamp((u - 0.398) / (stance - 0.398)))
      const roll = pace * (0.446 * push - 0.141 * (1 - smooth(clamp(u / 0.115))) - 0.587 * returning)
      const toe = roll < 0 ? -74 : 147
      a.roll = roll
      a.y = 108 * cos(roll) + toe * sin(roll) + pace * 75 * sin(PI * swing) ** 2
      a.z = pace * cycle * (stance * 0.5 - u + returning) + 108 * sin(roll) + toe * (1 - cos(roll))
      // Ease into full extension instead of snapping the knee straight at heel strike.
      const ceiling = a.y + Math.sqrt(744 ** 2 - a.z * a.z - shift * shift) - 3.9 * pace
      const soften = max(0, 16 * pace - abs(ceiling - pelvis))
      pelvis = min(pelvis, ceiling) - soften ** 2 / max(0.001, 64 * pace)
    }
    const bob = pelvis - 852
    waist.position.set(shift, bob, 0)
    upper.position.set(shift, (916 + bob) * legLength, 0)
    upper.rotation.y -= 0.067 * reach * pace
    upper.rotation.z += 0.029 * sway * pace
    upper.rotation.x += 0.037 * pace
    for (let j = 0; j < 2; j++) {
      const a = legs[j]
      const dy = pelvis - a.y
      const depth = Math.hypot(dy, shift)
      const bend = Math.acos(clamp(Math.hypot(depth, a.z) / 744))
      const lateral = -Math.atan2(shift, dy)
      a.hip.rotation.set(-Math.atan2(a.z, depth) - bend, 0, lateral, 'ZXY')
      a.knee.rotation.x = 2 * bend
      a.ankle.rotation.set(a.roll - a.hip.rotation.x - 2 * bend, 0, -lateral)
      const { arm, fore } = arms[j]
      const s = j ? 1 : -1
      const swing = -s * pace * reach
      const hello = j && p.ranger ? clamp(wave) : 0
      arm.rotation.set(
        mix(0.338 * swing + 0.142 * pace + 0.025 * sin(t * 1.41), -0.18, hello),
        0,
        s * (0.039 + (p.satchel && j ? 0.109 : 0)) + hello * 0.984,
      )
      fore.rotation.set(
        mix(-0.141 * pace * (1 - swing), -0.05, hello),
        hello * 1.29,
        hello * (1.986 + 0.231 * sin(8.44 * t)),
        'ZXY',
      )
    }
    return max(-1.22, min(1.22, look))
  }
}

export function visitor(root, role, seed = 1) {
  const p = palette(role, seed)
  const { child, height, r } = p
  const group = new T.Group()
  root.add(group)
  group.scale.setScalar(height * 0.001)
  const mat = new T.MeshStandardMaterial({ roughness: 0.823, side: T.DoubleSide, vertexColors: true })
  const upper = new T.Group(),
    head = new T.Group()
  const legLength = child ? 0.817 : 1
  upper.position.y = 916 * legLength
  group.add(upper)
  head.position.set(0, 1457 - 916, 18)
  upper.add(head)
  const h = child ? 1.305 : 1.05
  head.scale.set(h * r(0.948, 1.094), h, h)
  const body = new Forms(),
    feet = new Forms(),
    face = new Forms(),
    eyes = new Forms(),
    hand = new Forms()
  skull(face, eyes, p)
  hairstyle(face, p)
  mesh(head, mat, face)
  const gaze = mesh(head, mat, eyes)
  gaze.position.y = child ? 102 : 107
  legs(feet, p)
  torso(body, p)
  if (p.guest) equipment(body, p)
  if (p.staff) apron(body, p)
  if (p.ranger) fieldKit(body)
  const arms = []
  const elbow = sleeves(body, hand, p, upper, mat, arms)
  const walk = p.walking ? gait(p, group, mat, feet, upper, arms, legLength) : null
  if (!walk) mesh(group, mat, feet).scale.y = legLength
  const chest = mesh(upper, mat, body)
  chest.position.y = -916
  let forearm
  if (elbow) {
    forearm = mesh(upper, mat, hand, elbow)
    forearm.position.y -= 916
  }
  const phase = r(0, 12.76)
  function update(dt, t, movement) {
    const u = t + phase
    const lean = sin(u * 0.694) + 0.28 * sin(u * 1.42)
    upper.rotation.x = (child ? 0.068 : p.guest ? 0.037 : 0.012) + 0.007 * lean
    upper.rotation.z = 0.011 * sin(0.641 * u + 0.842) + p.stance
    upper.rotation.y = 0.021 * sin(0.493 * u)
    const interest = band((u % 11.7) - 4.1, 1.14) - 0.697 * band((u % 11.7) - 9.16, 1.28)
    head.rotation.y = (p.guide ? 0.457 : p.staff ? 0.226 : 0.385) * interest + 0.051 * cos(u * 1.348)
    const acknowledgment = 0.137 * band((u % 9.31) - 3.68, 0.301) + 0.073 * band((u % 9.31) - 4.19, 0.196)
    head.rotation.x =
      (p.child ? -0.178 : p.guide ? 0.037 : 0.031) +
      0.036 * sin(u * 1.39) +
      (p.guest ? 0.088 * interest : acknowledgment)
    head.rotation.z = 0.03 * cos(u * 0.753)
    if (walk) {
      const look = walk(u, movement)
      head.rotation.y = look + head.rotation.y * 0.33
      head.rotation.x -= upper.rotation.x * 0.72
    }
    if (forearm) {
      forearm.rotation.z = -0.307 + 0.372 * interest + 0.056 * sin(u * 2.176)
      forearm.rotation.x = 0.095 * cos(0.715 * u)
      forearm.rotation.y = 0.114 * sin(0.87 * u - 0.31)
    }
    const blink = (u % 4.77) - 1.77
    gaze.scale.y = 1 - 0.939 * band(blink, 0.054)
  }
  update(0, 0)
  return { group, update }
}

// At a distance keep the same seed, proportions, clothing and walking cadence,
// but omit facial detail, fingers, accessories and the skinned leg rig.
function distantVisitor(root, role, seed) {
  const p = palette(role, seed)
  const group = new T.Group()
  group.scale.setScalar(p.height * 0.001)
  root.add(group)
  const mat = new T.MeshStandardMaterial({ roughness: 0.823, vertexColors: true, side: T.DoubleSide })
  const body = new Forms(),
    legs = []
  const hip = 916 * (p.child ? 0.817 : 1)
  const w = p.frame
  body.loft(
    'y',
    [
      [hip - 56, 0, 156 * w, 108],
      [hip + 18, 0, 146 * w, 114],
      [hip + 410, 0, 196 * w, 123 * p.belly],
      [hip + 498, 0, 89, 80],
    ],
    p.shirt,
    8,
    1,
  )
  if (p.staff) panel(body, 0, hip + 86, 110, 307, 635, 65, leaf)
  if (p.guest)
    bead(body, [p.satchel ? 146 : 0, hip + (p.satchel ? 92 : 208), -121], [132, 178, 98], p.pack, null, 7, 5)
  const h = p.child ? 1.28 : 1.05
  const faceY = hip + 541 + 107 * h
  bead(body, [0, faceY, 25], [99 * h, 158 * h, 108 * h], p.skin, null, 8, 6)
  bead(
    body,
    [0, faceY + 65 * h, -18],
    [109 * h, 110 * h, 113 * h],
    p.hat === 'bob' ? p.hair : p.crown,
    null,
    8,
    5,
  )
  if (p.hat !== 'bob') {
    const wide = p.guide || p.hat === 'sun'
    bead(
      body,
      [0, faceY + 40 * h, wide ? 0 : 96],
      [wide ? 202 : 112, 16, wide ? 211 : 99],
      p.crown,
      null,
      10,
      4,
    )
  }
  for (const s of [-1, 1]) {
    const x = 89 * s
    const armX = s * 212 * w
    thread(
      body,
      [
        [armX * 0.79, hip + 423, 0],
        [armX, hip + 274, 0],
        [armX, hip + 176, 5],
      ],
      [69, 70, 53],
      p.shirt,
      7,
    )
    thread(
      body,
      [
        [armX, hip + 183, 5],
        [armX, hip + 110, 18],
        [armX, hip - 69, 70],
      ],
      [47, 51, 39],
      p.skin,
      6,
    )
    const f = p.walking ? new Forms() : body
    if (p.shorts)
      thread(
        f,
        [
          [x, hip * 0.6, 0],
          [x, 99, 0],
        ],
        [57, 39],
        p.skin,
        7,
      )
    f.loft(
      'y',
      [
        [p.shorts ? hip * 0.55 : 85, 0, 66, 68, x],
        [hip * 0.62, 0, 76, 80, x],
        [hip + 19, 0, 92, 114, x],
      ],
      p.pants,
      7,
      1,
    )
    bead(f, [x, 62, 41], [70, 62, 124], p.guide || p.staff ? dark : white, null, 7, 4)
    if (p.walking) legs.push(mesh(group, mat, f, v(x, hip, 0)))
  }
  mesh(group, mat, body)
  return {
    group,
    update(dt, t, { distance = 0, speed = 0 } = {}) {
      if (!p.walking) return
      const phase = (TAU * distance) / ((1.13 * p.height * hip) / 916)
      const angle = 0.35 * clamp(speed / 0.67) * cos(phase)
      legs[0].rotation.x = angle
      legs[1].rotation.x = -angle
      group.position.y = hip * group.scale.y * (cos(angle) - 1)
    },
  }
}

// Generate at most one new detailed figure per browser frame on arrival.
// Nothing queues up when the player leaves or the habitat is unloaded.
let building = false
export function pedestrian(root, role, seed) {
  const group = new T.Group()
  root.add(group)
  let near, far
  return {
    group,
    update(dt, t, range, movement) {
      const detail = range < (lite ? 13 : 20) + (near?.group.visible ? 3 : 0)
      if (detail && !near && !building) {
        near = visitor(group, role, seed)
        if (typeof requestAnimationFrame === 'function') {
          building = true
          requestAnimationFrame(() => {
            building = false
          })
        }
      }
      const model = detail && near ? near : (far ??= distantVisitor(group, role, seed))
      if (near) near.group.visible = model === near
      if (far) far.group.visible = model === far
      model.update(dt, t, movement)
    },
  }
}
