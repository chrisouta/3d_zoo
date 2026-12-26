import * as T from './three.module.min.js'
import { Build, shade, surface, matrix, v, geometry, unlit, rng, group, lite } from './space.js'
import { panel, finishes } from './promenade.js'
import { items } from './stops.js'

const { PI, cos, sin, abs, atan2 } = Math
const TAU = PI * 2
const gold = 0xc28b46,
  cream = 0xf5e2bd,
  black = 0x202827,
  dark = 0x4c3021
const lemon = 0xffd340,
  orange = 0xf99528,
  rust = 0xaa3020,
  sea = 0x125751
const face = 'Marcellus,"Noto Serif SC","Noto Serif JP",serif'
const sans = 'Arial,"Noto Sans SC","Noto Sans JP",sans-serif'

// Small, repeated fittings and produce share immutable geometry. The coloured
// instances cost one draw call per shape and finish, including the corn kernels.
const shapes = new Map()
function reuse(key, make) {
  if (!shapes.has(key)) {
    const g = make()
    g.userData.shared = true
    shapes.set(key, g)
  }
  return shapes.get(key)
}
function blade() {
  const p = [],
    ix = []
  for (let i = 0; i <= 7; i++) {
    const t = i / 7,
      y = t * 0.86 - 0.53 * t * t + sin(t * PI) * 0.18
    const width = Math.pow(sin(PI * t), 0.77)
    for (let s of [-1, 0, 1]) p.push(s * width * 0.5, y - 0.08 * width * abs(s), t)
    const n = i * 3
    if (i > 0) for (let k = n; k < n + 2; k++) ix.push(k - 3, k, k - 2, k - 2, k, k + 1)
  }
  return geometry({ p, ix })
}
function workshop(root) {
  const b = new Build(root),
    r = rng(48416)
  const m = finishes()
  const paint = counterlight(false),
    metal = counterlight(true)
  const light = unlit(0xffffff)
  const foliage = new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: 0.72 })
  const glass = new T.MeshStandardMaterial({
    color: 0xc2e8e4,
    roughness: 0.16,
    metalness: 0.27,
    transparent: true,
    opacity: 0.145,
    side: T.DoubleSide,
    depthWrite: false,
  })
  m.cream = surface('travertine', 0xffeed9, 1.63, 0.43, 0, 0.2)
  m.wood = surface('walnut', 0xffbd76, 1.17, 0.54, 0, 0.22)
  m.russet = surface('wood_dark', 0xf3bd93, 0.787, 0.52, 0, 0.22)
  const cube = reuse('box', () => new T.BoxGeometry())
  const sphere = reuse('ball', () => new T.SphereGeometry(1, 11, 7))
  const pea = reuse('seed', () => new T.IcosahedronGeometry(1, 0))
  const torus = reuse('ring', () => new T.TorusGeometry(1, 0.073, 7, 32))
  const leaf = reuse('leaf', blade)
  const shadows = []
  function put(g, c, x, y, z, w, h, d, yaw = 0, rx = 0, rz = 0, mat = paint) {
    b.add(g, mat, matrix(x, y, z, w, h, d, yaw, rx, rz), c)
  }
  function box(c, x, y, z, w, h, d, yaw = 0, rx = 0, rz = 0, mat) {
    put(cube, c, x, y, z, w, h, d, yaw, rx, rz, mat)
  }
  function ball(c, x, y, z, w, h = w, d = w, yaw = 0, rx = 0, rz = 0, mat) {
    put(sphere, c, x, y, z, w, h, d, yaw, rx, rz, mat)
  }
  function dot(c, x, y, z, w, h = w, d = w, yaw = 0, rx = 0, rz = 0) {
    put(pea, c, x, y, z, w, h, d, yaw, rx, rz)
  }
  function disk(c, x, y, z, r, h, ratio = 1, rx = 0, rz = 0, mat, rad = 18) {
    const g = reuse('disk' + ratio + '-' + rad, () => new T.CylinderGeometry(1, ratio, 1, rad))
    put(g, c, x, y, z, r, h, r, 0, rx, rz, mat)
  }
  function ring(c, x, y, z, r, rx = PI / 2, mat = metal, ry = r) {
    put(torus, c, x, y, z, r, ry, r, 0, rx, 0, mat)
  }
  function rod(c, x1, y1, z1, x2, y2, z2, w, mat = paint) {
    b.pole(mat, v(x1, y1, z1), v(x2, y2, z2), w, c)
  }
  function herb(x, y, z, scale = 1, count = 19) {
    for (let i = 0; i < count; i++) {
      const length = r(0.119, 0.249) * scale
      const color = [0x639431, 0x44692d, 0x95b63f, 0x2d6837, 0x93aa42][i % 5]
      put(
        leaf,
        color,
        x,
        y,
        z,
        length * r(0.19, 0.57),
        length,
        length,
        (6.21 * i) / count,
        r(-0.94, 0.36),
        r(-0.46, 0.46),
        foliage,
      )
    }
  }
  function shadow(x, y, z, w, d = w) {
    shadows.push([x, y + 0.001, z, w, d])
  }
  function done() {
    b.finish()
    shade(root, shadows, 0.62)
  }
  return {
    root,
    b,
    r,
    m,
    paint,
    metal,
    light,
    glass,
    foliage,
    put,
    ball,
    box,
    dot,
    ring,
    disk,
    rod,
    herb,
    shadow,
    done,
  }
}

function lettering(k, drinks, names) {
  const { root, box, metal } = k
  const ink = drinks ? '#083f3b' : '#672621'
  const pale = '#fff1cd',
    gold = '#e6b062'
  function word(c, s, x, y, n, color, width, font = face, align = 'center') {
    c.fillStyle = color
    c.font = `${n}px ${font}`
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(s, x, y, width)
  }
  function mark(c, index) {
    const line = (d, col, w = 6) => {
      c.strokeStyle = col
      c.lineWidth = w
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke(new Path2D(d))
    }
    const fill = (d, col) => {
      c.fillStyle = col
      c.fill(new Path2D(d))
    }
    const disk = (x, y, n, col) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(x, y, n, 0, TAU)
      c.fill()
    }
    if (drinks) {
      if (index === 1) {
        fill('M-34 -8 L34 -8 Q30 28 11 31 L-11 31 Q-31 28 -34 -8', '#ffe7a7')
        line('M32 -5 Q64 -8 29 18', '#ffe7a7', 7)
        line('M-34 38 H36', gold, 5)
        fill('M-3 -18 Q-3 -51 30 -47 Q24 -24 -3 -18', '#c5cc72')
        fill('M-6 -19 Q-32 -19 -32 -37 Q-8 -37 -6 -19', '#83a95d')
      } else {
        disk(0, 0, 38, index === 2 ? '#f7d654' : '#ef8c20')
        disk(0, 0, 31, pale)
        for (let n = 0; n < 8; n++) {
          let a = (n * PI) / 4
          c.beginPath()
          c.moveTo(6 * cos(a), 6 * sin(a))
          c.arc(0, 0, 27, a - 0.32, a + 0.32)
          c.fillStyle = index === 2 ? '#eabd32' : '#ed8c29'
          c.fill()
        }
        if (index === 2) {
          disk(40, -39, 8, pale)
          disk(50, -17, 4, pale)
          disk(16, -51, 5, pale)
        } else fill('M8 -35 Q21 -61 52 -48 Q37 -24 8 -35', '#aecb63')
      }
    } else if (index === 0) {
      for (let j = 0; j < 23; j++)
        disk((j % 6) * 12 - 31, -13 - 8 * Math.floor(j / 6) - 7 * sin(j), 10, j % 2 ? '#ffd880' : pale)
      fill('M-37 -14 H37 L29 45 H-29 Z', pale)
      fill('M-29 -14 H-17 L-12 45 H-22 Z M-6 -14 H6 L5 45 H-5 Z M29 -14 H17 L12 45 H22 Z', '#db442c')
    } else if (index === 1) {
      c.rotate(0.49)
      fill('M0 39 Q-26 29 -21 -16 Q-22 -48 0 -49 Q22 -48 21 -16 Q26 29 0 39', '#f9b831')
      for (let n = 0; n < 5; n++) line(`M-20 ${n * 12 - 31} h40`, '#cb6f18', 3)
      fill('M0 45 Q-3 23 -35 -10 Q-36 37 0 45 M0 45 Q5 19 34 -13 Q36 37 0 45', '#8cac43')
    } else {
      const d = 'M-24 34 Q7 9 23 -26 C40 -65 91 5 31 26 Q0 37 -31 26 C-91 5 -40 -65 -23 -26 Q-7 9 24 34'
      c.scale(0.81, 1)
      line(d, '#d58437', 20)
      line(d, '#ffb84a', 12)
      for (let i of [-32, 0, 32]) disk(i, 26, 3, pale)
    }
  }
  const headerZ = 1.157
  const h = drinks ? 0.448 : 0.454,
    cy = drinks ? 2.667 : 2.687
  const w = drinks ? 2.595 : 2.041
  box(0xc89351, 0, cy, headerZ - 0.056, w + 0.081, h + 0.082, 0.078, 0, 0, 0, metal)
  box(drinks ? sea : 0x63211d, 0, cy, headerZ - 0.023, w + 0.047, h + 0.041, 0.042)
  panel(
    root,
    w,
    h,
    0,
    cy,
    headerZ,
    0,
    0,
    (c, l, W, H) => {
      c.fillStyle = ink
      c.fillRect(0, 0, W, H)
      c.save()
      c.translate(106, H * 0.5)
      c.scale(1.09, 1.09)
      mark(c, 0)
      c.restore()
      word(c, names[l], 541, H * 0.41, drinks ? 84 : 92, pale, 679)
      word(
        c,
        drinks ? 'W I L D   I S L E     /     D R I N K S' : 'W I L D   I S L E     /     S N A C K S',
        541,
        H * 0.781,
        drinks ? 26 : 29,
        gold,
        710,
        sans,
      )
      // The paw on the attendant's apron is repeated on the fascia.
      c.fillStyle = gold
      c.save()
      c.translate(937, H * 0.493)
      c.beginPath()
      c.arc(0, 0, 49, 0, TAU)
      c.strokeStyle = gold
      c.lineWidth = 2
      c.stroke()
      for (let i = 0; i < 4; i++) {
        const a = (i / 3) * 1.98 - 0.99
        c.beginPath()
        c.ellipse(32 * sin(a), 6 - 31 * cos(a), 6.1, 9.1, a * 0.64, 0, TAU)
        c.fill()
      }
      c.fill(new Path2D('M-25 19 Q0 -29 25 19 Q28 31 12 27 Q0 25 -11 27 Q-26 31 -25 19'))
      c.restore()
    },
    null,
    true,
    1280,
  )
  // From the opposite bank, the slatted rear wall carries a landscape panel.
  panel(
    root,
    2.973,
    1.119,
    0,
    1.572,
    -1.15,
    PI,
    0,
    (c, l, W, H) => {
      const random = rng(drinks ? 60 : 34)
      const sky = c.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, drinks ? '#133c40' : '#482421')
      sky.addColorStop(1, drinks ? '#508682' : '#ba6536')
      c.fillStyle = sky
      c.fillRect(0, 0, W, H)
      c.fillStyle = '#ffda8b'
      c.beginPath()
      c.arc(815, 151, 64, 0, TAU)
      c.fill()
      const trees = (x, y, n) => {
        const h = random(n * 0.53, n)
        c.beginPath()
        c.moveTo(x, y - h)
        for (let d of [1, -1]) {
          for (let i = 1; i <= 5; i++) {
            let j = d === 1 ? i : 6 - i
            c.lineTo(x + d * h * (0.051 + 0.047 * j), y - h * (1 - 0.18 * j))
            c.lineTo(x + d * h * (0.035 + 0.023 * j), y - h * (1 - 0.166 * j))
          }
        }
        c.fill()
        c.fillRect(x - h * 0.024, y - h * 0.41, h * 0.048, h * 0.43)
      }
      for (let j = 0; j < 3; j++) {
        c.fillStyle = drinks ? ['#327674', '#235959', '#123636'][j] : ['#aa6039', '#723b28', '#35211b'][j]
        const base = drinks ? 191 : 221
        function ridge(x) {
          return base + j * 39 + sin(x * 0.01 + j * 1.8) * 33 + 13 * cos(x * 0.018 - j * 0.41) + random(-2, 3)
        }
        c.beginPath()
        c.moveTo(0, H)
        for (let i = 0; i <= W; i += 4) c.lineTo(i, ridge(i))
        c.lineTo(W, H)
        c.fill()
        for (let i = 0; i < 69; i++) {
          const x = random(0, W)
          if (x < 205 || x > 734 || !drinks) trees(x, ridge(x) + 23, i % 4 ? 39 : 73)
        }
      }
      if (drinks) {
        c.fillStyle = '#47817b'
        c.fillRect(0, H - 87, W, 87)
        for (let i = 0; i < 68; i++) {
          c.fillStyle = i % 2 ? '#a1bb94' : '#2e6561'
          c.fillRect(random(0, W), random(H - 81, H), random(9, 113), random(0.5, 2))
        }
      }
      for (let side of [-1, 1]) {
        c.fillStyle = drinks ? '#103c38' : '#30191b'
        for (let i = 0; i < 17; i++) trees((side === -1 ? 0 : W) - side * random(0, 161), H + 13, 282 - i * 6)
      }
      c.strokeStyle = gold
      c.lineWidth = 3
      c.strokeRect(16, 16, W - 32, H - 32)
      word(c, names[l], W * 0.454, 118, 78, pale, 564)
      word(c, 'W I L D   I S L E', W * 0.454, 213, 34, gold, 502, sans)
    },
    null,
    true,
    1024,
  )
  const x = 1.214,
    y = 1.628,
    z = 0.846,
    mw = 0.807,
    mh = 0.898
  const oak = drinks ? 0xf0c78a : 0xdf9a5c
  box(dark, x, y, z - 0.063, mw + 0.08, mh + 0.083, 0.101)
  for (let s of [-1, 1]) {
    box(oak, x + s * (mw / 2 + 0.011), y, z - 0.009, 0.024, mh + 0.041, 0.061)
    box(oak, x, y + s * (mh / 2 + 0.011), z - 0.009, mw, 0.024, 0.061)
    box(0xc28b46, x + s * 0.313, 2.211, z - 0.045, 0.011, 0.351, 0.012, 0, 0, 0, metal)
  }
  panel(
    root,
    mw,
    mh,
    x,
    y,
    z,
    0,
    0,
    (c, l, W, H) => {
      c.fillStyle = drinks ? '#123b36' : '#34231b'
      c.fillRect(0, 0, W, H)
      c.lineWidth = 4
      c.strokeStyle = '#c19a62'
      c.strokeRect(29, 29, W - 58, H - 58)
      word(c, ['今日供应', 'On the menu', '本日のメニュー'][l], W / 2, 176, 112, gold, 794)
      for (let i = 0; i < 3; i++) {
        const p = 373 + i * 258
        c.fillStyle = '#987347'
        c.fillRect(97, p - 120, 830, 2)
        c.save()
        c.translate(194, p + 14)
        c.scale(1.79, 1.79)
        mark(c, i)
        c.restore()
        word(
          c,
          items[drinks ? 'drinks' : 'snacks'][i][l],
          331,
          p + 8,
          l === 1 ? 73 : 95,
          pale,
          597,
          face,
          'left',
        )
      }
    },
    null,
    true,
    768,
  )
}

function counters(k, drinks) {
  const { root, b, m, box, ball, rod, disk, metal, light, shadow } = k
  const body = drinks ? 0x0d4540 : 0x62331f
  const front = drinks ? 0x347769 : 0xb9692f
  // Central aisle reserved for the vendor between the sink and service bar.
  shadow(0, 0, 0, 4.031, 2.279)
  box(black, 0, 0.052, -0.015, 3.612, 0.104, 2.079)
  b.box(m.russet, 0, 0.088, -0.005, 3.568, 0.083, 2.063)
  box(body, 0, 0.474, 0.713, 3.46, 0.82, 0.502)
  box(body, 0, 0.463, -0.809, 3.526, 0.808, 0.505)
  b.box(m.cream, 0, 0.871, -0.792, 3.608, 0.066, 0.519)
  const w = 1.797
  for (let s of [-1, 1]) {
    box(body, s * 1.596, 0.475, -0.03, 0.319, 0.829, 1.564)
    b.box(m.wood, s * 1.606, 0.922, -0.034, 0.374, 0.076, 1.529)
    for (let i = 0; i < 18; i++) {
      const z = -0.952 + i * 0.111
      b.box(drinks ? m.oak : m.russet, s * 1.773, 0.478, z, 0.048, 0.714, 0.097)
    }
    for (let y of [0.123, 0.826]) {
      box(body, s * 1.785, y, -0.035, 0.069, 0.083, 1.992)
      box(gold, s * 1.824, y + 0.014, -0.035, 0.015, 0.023, 1.96, 0, 0, 0, metal)
    }
    for (let z of [-0.983, 0.79]) {
      b.box(drinks ? m.wood : m.russet, s * 1.724, 1.26, z, 0.132, 2.43, 0.152)
      if (drinks) disk(sea, s * 1.724, 1.664, z, 0.091, 1.472)
      for (let y of [0.158, 0.973, 2.258]) {
        const a = s * 1.724
        if (drinks) disk(gold, a, y, z, 0.112, 0.083, 1, 0, 0, metal)
        else box(gold, a, y, z, 0.16, 0.069, 0.174, 0, 0, 0, metal)
      }
    }
  }
  // Strong silhouette, recessed toe kick, timber tambour and stone sill.
  box(0x291e16, 0, 0.078, 0.843, 3.506, 0.121, 0.359)
  b.box(m.wood, 0, 0.171, 0.97, 3.597, 0.101, 0.074)
  b.box(m.wood, 0, 0.867, 0.973, 3.611, 0.069, 0.075)
  for (let i = 0; i < 43; i++) {
    const x = (i - 21) * 0.082
    if (drinks) {
      box(i % 2 ? front : 0x2d6d64, x, 0.52, 0.985, 0.074, 0.625, 0.041)
      box(0x245345, x - 0.027, 0.518, 1.009, 0.013, 0.62, 0.011)
    } else {
      b.box(i % 3 === 0 ? m.russet : m.wood, x, 0.52, 0.986, 0.077, 0.625, 0.045)
    }
  }
  if (!drinks) {
    for (let s of [-1, 1]) {
      const x = s * 1.106
      for (let q of [-1, 1]) {
        b.box(m.russet, x, 0.511, 1.024, 1.293, 0.062, 0.047, 0, 0, q * 0.437)
        b.box(m.russet, x + q * 0.568, 0.507, 1.022, 0.069, 0.655, 0.053)
      }
      ball(gold, x, 0.508, 1.063, 0.041, 0.041, 0.018)
    }
  }
  for (let y of [0.199, 0.847]) box(gold, 0, y, 1.017, 3.541, 0.017, 0.024, 0, 0, 0, metal)
  b.box(drinks ? m.cream : m.russet, 0, 0.924, 0.776, 3.768, 0.072, 0.685)
  box(gold, 0, 0.917, 1.122, 3.734, 0.029, 0.012, 0, 0, 0, metal)
  box(0xffc674, 0, 0.873, 1.061, 3.55, 0.019, 0.016, 0, 0, 0, light)
  // Brass counter medallion. The knot and citrus wheel are made of solids.
  disk(gold, 0, 0.526, 1.033, 0.283, 0.039, 1, PI / 2, 0, metal, 40)
  disk(drinks ? 0x194743 : 0x763225, 0, 0.526, 1.061, 0.254, 0.026, 1, PI / 2, 0, undefined, 40)
  if (drinks) {
    citrus(k, 0, 0.525, 1.084, 0.18, orange)
    for (let s of [-1, 1]) {
      box(gold, s * 0.579, 0.534, 1.015, 0.484, 0.015, 0.011, 0, 0, 0, metal)
      box(gold, s * 0.916, 0.534, 1.016, 0.057, 0.058, 0.013, 0, 0, PI / 4, metal)
    }
  } else pretzel(k, 0, 0.526, 1.095, 0.185)
  // Tile backsplash and the rear of the hut, visible from the path.
  b.box(m.russet, 0, 1.224, -1.07, 3.543, 2.358, 0.127)
  if (drinks) {
    box(0xb7af97, 0, 1.61, -0.987, 3.421, 1.523, 0.039)
    for (let row = 0; row < 11; row++)
      for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * 0.277
        box(
          [0xfbeac8, 0xeddfc4, 0xffefcf, 0xfff0d7][(i + row * 3) % 4],
          x,
          0.943 + row * 0.138,
          -0.963,
          0.271,
          0.131,
          0.037,
        )
      }
  } else {
    for (let i = -12; i <= 12; i++) b.box(m.wood, 0.133 * i, 1.581, -0.98, 0.125, 1.629, 0.061)
    for (let x of [-1.57, -0.39, 0.39, 1.57]) b.box(m.russet, x, 1.603, -0.929, 0.06, 1.472, 0.082)
  }
  for (let j = 0; j < 25; j++)
    box(
      drinks ? (j % 2 ? body : front) : j % 2 ? 0x713619 : 0x8c4c28,
      (j - 12) * 0.139,
      1.28,
      -1.129,
      0.131,
      2.29,
      0.025,
    )
  for (let y of [0.198, 0.935, 2.253]) box(body, 0, y, -1.141, 3.546, 0.074, 0.031)
  for (let s of [-1, 1]) {
    box(body, s * 1.757, 1.716, -0.692, 0.082, 1.546, 0.492)
    for (let j = 0; j < 13; j++) {
      const y = 1.017 + j * 0.101
      b.box(drinks ? m.oak : m.wood, s * 1.793, y, -0.697, 0.047, 0.081, 0.485, 0, 0, s * 0.27)
    }
    for (let y of [1.341, 1.82]) {
      b.box(m.russet, s * 0.916, y, -0.805, 1.308, 0.061, 0.276)
      box(gold, s * 0.916, y - 0.019, -0.66, 1.295, 0.025, 0.02, 0, 0, 0, metal)
      box(0xffd485, s * 0.916, y - 0.035, -0.711, 1.252, 0.012, 0.013, 0, 0, 0, light)
      for (let d of [-1, 1])
        rod(
          gold,
          s * 0.916 + d * 0.409,
          y - 0.165,
          -0.942,
          s * 0.916 + d * 0.409,
          y - 0.027,
          -0.731,
          0.013,
          metal,
        )
    }
  }
  // Payment terminal and a stack of kraft napkins.
  const x = drinks ? 0.406 : 1.29
  box(black, x, 0.974, 0.906, 0.199, 0.027, 0.161)
  box(0x594638, x, 1.045, 0.91, 0.061, 0.139, 0.081)
  box(black, x, 1.139, 0.906, 0.257, 0.16, 0.035, 0, -0.339)
  box(0x194841, x, 1.145, 0.926, 0.225, 0.124, 0.006, 0, -0.339, 0, light)
  for (let i = 0; i < 3; i++)
    box(
      0xbecbad,
      x - 0.041,
      1.169 - i * 0.025,
      0.922 + i * 0.009,
      0.091 + i * 0.014,
      0.007,
      0.004,
      0,
      -0.339,
      0,
      light,
    )
  box(0xfde5ad, x + 0.076, 1.146, 0.932, 0.036, 0.034, 0.004, 0, -0.339, 0, light)
  const nap = drinks ? 0.731 : 0.864
  box(gold, nap, 0.993, 0.716, 0.181, 0.067, 0.145, 0, 0, 0, metal)
  for (let i = 0; i < 5; i++) box(cream, nap, 1.027 + i * 0.004, 0.717, 0.162, 0.003, 0.126, i * 0.017)
  shadow(x, 0.961, 0.906, 0.372, 0.283)
  shadow(nap, 0.961, 0.717, 0.259, 0.231)
}
function awning(k, drinks) {
  const { m, b, put, light, rod, metal, box } = k
  const borders = drinks ? 0x126562 : 0xaa3824
  const n = 17,
    width = 3.884 / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * width,
      c = i % 2 ? cream : borders
    const c1 = drinks ? 2.459 : 2.472,
      t = drinks ? 0.474 : 0.653
    const lower = drinks ? 2.261 : 2.303
    const z = 1.064 + t
    box(
      c,
      x,
      (c1 + lower) * 0.5,
      1.064 + t / 2,
      width + 0.002,
      0.022,
      Math.hypot(t, c1 - lower),
      0,
      atan2(c1 - lower, t),
    )
    const g = reuse('frill', () => {
      const shape = new T.Shape()
      shape.moveTo(-0.5, 0)
      shape.lineTo(0.5, 0)
      shape.lineTo(0.5, -0.4)
      shape.bezierCurveTo(0.443, -0.704, -0.449, -0.704, -0.5, -0.4)
      shape.closePath()
      return new T.ExtrudeGeometry(shape, { curveSegments: 9, depth: 0.04, bevelEnabled: false })
    })
    put(g, c, x, lower + 0.009, z, width, width, width)
    box(drinks ? 0xe9bc77 : 0xf8c268, x, lower - 0.051, z + 0.011, width, 0.009, 0.005)
  }
  for (let s of [-1, 1]) {
    const x = 1.838 * s
    rod(gold, x, 2.419, 0.915, x, 2.235, drinks ? 1.507 : 1.689, 0.015, metal)
    rod(gold, x, 2.192, 0.863, x, 2.248, drinks ? 1.49 : 1.603, 0.013, metal)
    b.box(m.wood, x, 2.294, 0.037, 0.091, 0.115, 2.104)
  }
  box(0xffdda3, 0, 2.292, 1.203, 3.47, 0.026, 0.057, 0, 0, 0, light)
}
function pavilion(k, drinks) {
  const { b, m, put, box, disk, ball, ring, rod, metal, light, root } = k
  if (drinks) {
    // A shallow barrel roof with curved ribs and a brass sunburst at the crest.
    const top = (x) => 2.631 + 0.478 * (1 - (x / 2.01) ** 2)
    for (let i = -20; i < 20; i++) {
      const x = i * 0.1,
        a = top(x),
        c = top(x + 0.1)
      box(0x134846, x + 0.05, (a + c) * 0.5, -0.003, 0.108, 0.107, 2.274, 0, 0, atan2(c - a, 0.1))
      if (i % 2 === 0) box(0x306d63, x, a + 0.058, -0.003, 0.014, 0.017, 2.243, 0, 0, atan2(c - a, 0.1))
      for (let s of [-1, 1]) {
        box(0x124943, x + 0.05, (a + c) * 0.25 + 1.184, 1.04 * s, 0.101, (a + c) * 0.5 - 2.327, 0.095)
        rod(gold, x, a - 0.034, s * 1.11, x + 0.1, c - 0.034, s * 1.11, 0.019, metal)
        rod(gold, x, a + 0.039, s * 1.125, x + 0.1, c + 0.039, s * 1.125, 0.012, metal)
      }
    }
    b.box(m.wood, 0, 2.383, -0.012, 3.977, 0.123, 2.241)
    box(0x0e4038, 0, 2.395, 1.07, 3.945, 0.118, 0.092)
    for (let s of [-1, 1]) {
      const x = s * 1.943
      box(0x114943, x, 2.546, 0, 0.113, 0.349, 2.198)
      box(gold, x, 2.428, 0, 0.138, 0.027, 2.201, 0, 0, 0, metal)
      for (let i = 0; i < 6; i++)
        box(gold, s * (1.459 + 0.071 * i), 2.528, 1.113, 0.016, 0.208, 0.027, 0, 0, 0, metal)
    }
    for (let i = -8; i <= 8; i++) {
      const a = (PI * i) / 17
      rod(
        gold,
        sin(a) * 0.147,
        2.927 + 0.147 * cos(a),
        1.142,
        sin(a) * 0.276,
        2.927 + 0.276 * cos(a),
        1.142,
        0.011,
        metal,
      )
    }
    disk(0x0d3d37, 0, 2.952, 1.119, 0.177, 0.054, 1, PI / 2)
    ring(gold, 0, 2.952, 1.146, 0.158, 0)
    citrus(k, 0, 2.952, 1.16, 0.128, orange)
  } else {
    // Open timber truss, pitched tiled roof and a pretzel under the ridge.
    const slope = 0.426,
      angle = Math.atan(slope)
    for (let s of [-1, 1]) {
      const x = s * 0.998,
        y = 3.397 - 0.998 * slope
      b.box(m.russet, s * 1.944, 2.487, 0, 0.109, 0.163, 2.232)
      box(gold, s * 2.002, 2.465, 0, 0.014, 0.026, 2.191, 0, 0, 0, metal)
      b.box(m.russet, x, y, -0.005, 2.165, 0.117, 2.248, 0, 0, -s * angle)
      box(0x833522, x, y + 0.047, -0.005, 2.166, 0.061, 2.253, 0, 0, -s * angle)
      for (let i = 0; i < 14; i++) {
        let z = -1.074 + 0.161 * i
        rod(0xa34b2c, 0, 3.49, z, s * 1.991, 3.49 - 1.991 * slope, z, 0.026)
      }
      for (let d of [-1, 1]) {
        b.box(m.wood, x, y - 0.057, d * 1.069, 2.151, 0.176, 0.14, 0, 0, -s * angle)
        box(0x5c2619, x, y - 0.118, d * 1.142, 2.143, 0.035, 0.024, 0, 0, -s * angle)
        b.box(m.wood, s * 1.484, 2.24, d * 0.791, 0.13, 0.756, 0.097, 0, 0, -s * 0.828)
        for (let i = 0; i < 10; i++) {
          const a = (i + 0.5) * 0.18
          const h = 0.934 - slope * (a + 0.12)
          b.box(i % 2 ? m.wood : m.russet, s * a, 2.349 + h * 0.5, d * 0.978, 0.184, h, 0.104)
        }
      }
    }
    rod(dark, 0, 3.461, -1.119, 0, 3.461, 1.123, 0.059)
    b.box(m.russet, 0, 2.403, 0, 3.954, 0.155, 2.171)
    box(gold, 0, 2.477, 1.106, 3.971, 0.024, 0.038, 0, 0, 0, metal)
    for (let i = -9; i <= 9; i++) ball(0xffce81, 0.199 * i, 2.483, 1.136, 0.032, 0.029, 0.031, 0, 0, 0, light)
    pretzel(k, 0, 3.083, 1.107, 0.193)
  }
  awning(k, drinks)
}

function citrus(k, x, y, z, r, c) {
  const { disk, rod } = k
  disk(c, x, y, z, r, r * 0.18, 1, PI / 2)
  disk(0xffe6a1, x, y, z + r * 0.083, r * 0.885, r * 0.054, 1, PI / 2)
  disk(c, x, y, z + r * 0.12, r * 0.794, r * 0.036, 1, PI / 2)
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4
    rod(
      0xffe9aa,
      x,
      y,
      z + r * 0.137,
      x + r * 0.804 * cos(a),
      y + r * 0.804 * sin(a),
      z + r * 0.137,
      r * 0.028,
    )
  }
  disk(0xffeac3, x, y, z + r * 0.144, r * 0.126, r * 0.021, 1, PI / 2)
}
function basket(k, x, y, z, size, count, shade) {
  const { b, m, box, r, ball, put, foliage } = k
  const per = size / count
  b.box(m.russet, x, y + 0.015, z, size, 0.026, per * 2.176)
  for (let s of [-1, 1]) {
    for (let n = 0; n < 3; n++)
      b.box(m.wood, x, y + 0.039 + n * 0.039, z + s * per * 1.099, size, 0.032, 0.015)
    b.box(m.wood, x + s * size * 0.505, y + 0.076, z, 0.013, 0.141, per * 2.246)
    for (let t of [-1, 1])
      box(
        gold,
        x + s * (size * 0.51 - 0.026),
        y + 0.075,
        z + t * (per * 1.104 + 0.009),
        0.023,
        0.139,
        0.009,
        0,
        0,
        0,
        k.metal,
      )
  }
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 2; j++) {
      const u = x + per * (i - (count - 1) / 2) + r(-0.003, 0.003),
        w = z + (j - 0.5) * per
      const radius = per * r(0.431, 0.51)
      ball(shade, u, y + 0.105, w, radius, radius * 0.987, radius)
      if (i === count - 1) continue
      ball(i % 3 === 0 ? lemon : shade, u + 0.5 * per, y + 0.174, w, per * 0.462)
      put(
        reuse('leaf', blade),
        0x6a892b,
        u + 0.51 * per,
        y + 0.211,
        w,
        0.034,
        0.064,
        0.076,
        r(0, 6.1),
        -0.297,
        0.4,
        foliage,
      )
    }
  k.shadow(x, y, z, size * 1.64, 0.426)
}
function lemonade(k, x, y, z, c, straw) {
  const { disk, ball, box, rod, ring, r, glass, metal } = k
  const lemonZ = z + 0.041
  disk(c, x, y + 0.075, z, 0.054, 0.15, 0.707)
  disk(0xe4f0e2, x, y + 0.083, z, 0.058, 0.164, 0.696, 0, 0, glass)
  disk(cream, x, y + 0.161, z, 0.059, 0.011)
  ring(0xfffcdd, x, y + 0.157, z, 0.059, PI / 2, k.paint)
  for (let j = 0; j < 4; j++)
    box(
      0xedfcf8,
      x + r(-0.026, 0.028),
      y + 0.175,
      z + r(-0.018, 0.021),
      0.021,
      0.021,
      0.021,
      r(0, 6),
      0.432,
      0.477,
      glass,
    )
  rod(straw, x, y + 0.163, z, x + 0.018, y + 0.257, z - 0.018, 0.0041)
  rod(straw, x + 0.018, y + 0.257, z - 0.018, x + 0.046, y + 0.276, z - 0.021, 0.0041)
  citrus(k, x - 0.034, y + 0.186, lemonZ, 0.037, c === orange ? orange : lemon)
  disk(0x134940, x, y + 0.072, z + 0.052, 0.033, 0.005, 1, PI / 2)
  disk(cream, x, y + 0.073, z + 0.055, 0.02, 0.004, 1, PI / 2)
  k.shadow(x, y, z, 0.224, 0.19)
}
function fountain(k, x, y, z, shade) {
  const { disk, ball, ring, rod, box, glass, metal, r } = k
  disk(black, x, y + 0.028, z, 0.117, 0.048)
  disk(gold, x, y + 0.058, z, 0.108, 0.018, 1, 0, 0, metal)
  disk(sea, x, y + 0.117, z, 0.098, 0.103, 0.773)
  disk(gold, x, y + 0.171, z, 0.12, 0.02, 1, 0, 0, metal)
  disk(0xe0f3f5, x, y + 0.316, z, 0.107, 0.276, 1, 0, 0, glass)
  const h = r(0.183, 0.253)
  disk(shade, x, y + 0.182 + h * 0.5, z, 0.101, h)
  disk(cream, x, y + 0.179 + h, z, 0.105, 0.006)
  disk(gold, x, y + 0.461, z, 0.112, 0.027, 1, 0, 0, metal)
  ball(black, x, y + 0.479, z, 0.036, 0.023, 0.036)
  rod(black, x, y + 0.173, z + 0.092, x, y + 0.173, z + 0.164, 0.014)
  rod(gold, x, y + 0.184, z + 0.164, x, y + 0.122, z + 0.164, 0.016, metal)
  rod(black, x, y + 0.186, z + 0.164, x, y + 0.224, z + 0.155, 0.009)
  ball(gold, x, y + 0.227, z + 0.155, 0.017)
  for (let i = 0; i < 3; i++)
    citrus(k, x + r(-0.032, 0.032), y + 0.218 + i * 0.069, z + 0.103, 0.032, i === 1 ? orange : lemon)
  k.shadow(x, y, z, 0.394)
}
function bottle(k, x, y, z, c, h) {
  const { disk, ball } = k
  const r = h * 0.125
  disk(c, x, y + h * 0.306, z, r, h * 0.61)
  ball(c, x, y + 0.608 * h, z, r, r * 0.88, r)
  disk(c, x, y + h * 0.788, z, r * 0.49, h * 0.286)
  disk(gold, x, y + h * 0.962, z, r * 0.602, h * 0.09)
  disk(cream, x, y + h * 0.305, z, r * 1.046, h * 0.265)
  disk(c, x, y + h * 0.309, z + r, 0.014, 0.005, 1, PI / 2)
}
function drinksMenu(k) {
  const { b, m, disk, box, rod, metal, herb, shadow, ring } = k
  for (let j = 0; j < 3; j++) {
    fountain(k, -1.426 + 0.293 * j, 0.96, 0.763, [orange, 0x98501e, lemon][j])
    lemonade(k, -0.317 + 0.146 * j, 0.96, 0.924, [orange, 0x9c4a24, lemon][j], j === 2 ? sea : 0xc53f26)
  }
  basket(k, 1.284, 0.96, 0.932, 0.551, 5, orange)
  // Short pyramids of take-away cups and bunches of fresh mint.
  for (let i = 0; i < 2; i++) {
    const x = -0.584 + i * 0.123
    disk(cream, x, 1.049, 0.704, 0.053, 0.172, 0.72)
    for (let j = 0; j < 7; j++) disk(j === 0 ? sea : cream, x, 1.126 + j * 0.013, 0.704, 0.056, 0.009)
    shadow(x, 0.961, 0.704, 0.184)
  }
  for (let i = 0; i < 9; i++) {
    for (let n = 0; n < 2; n++) {
      const c = [0xaf4926, 0xc27d31, 0x2a725a, 0xe39322, 0x647633][Math.floor(i / 2 + n) % 5]
      bottle(k, -1.45 + i * 0.133, 1.373 + n * 0.479, -0.777, c, 0.237 + (i % 2) * 0.029)
    }
    for (let n = 0; n < 2; n++) {
      const x = 0.433 + i * 0.127
      disk([cream, 0xe8a454, sea][(i + n) % 3], x, 1.446 + n * 0.479, -0.798, 0.046, 0.15)
      disk(gold, x, 1.524 + n * 0.479, -0.798, 0.049, 0.015, 1, 0, 0, metal)
      disk(0x764721, x, 1.449 + n * 0.479, -0.744, 0.019, 0.005, 1, PI / 2)
    }
  }
  // Rear prep counter, sink, tap and jars.
  box(0x384744, -0.096, 0.905, -0.774, 0.6, 0.011, 0.34)
  box(black, -0.096, 0.912, -0.774, 0.519, 0.012, 0.277)
  rod(gold, -0.113, 0.913, -0.916, -0.113, 1.204, -0.916, 0.013, metal)
  rod(gold, -0.113, 1.197, -0.917, -0.113, 1.197, -0.799, 0.013, metal)
  rod(gold, -0.113, 1.198, -0.799, -0.113, 1.127, -0.799, 0.014, metal)
  for (let s of [-1, 1]) {
    basket(k, s * 0.837, 0.906, -0.749, 0.541, 5, s === -1 ? lemon : 0x9aaf36)
    const x = s * 1.364
    disk(sea, x, 0.994, -0.762, 0.133, 0.178, 0.65)
    herb(x, 1.076, -0.762, 1.019)
  }
}
function pretzel(k, x, y, z, size, rz = 0) {
  const g = reuse('pretzel', () => {
    const knots = [
      [-0.531, -0.459, 0.099],
      [0.249, 0.108, 0.179],
      [0.53, 0.506, 0.039],
      [0.803, 0.445, 0.012],
      [0.882, 0.109, 0.046],
      [0.638, -0.284, 0],
      [0.007, -0.514, -0.051],
      [-0.596, -0.316, -0.072],
      [-0.851, 0.073, -0.064],
      [-0.765, 0.448, -0.084],
      [-0.489, 0.482, -0.1],
      [0.106, -0.179, -0.171],
      [0.537, -0.465, 0.074],
    ].map((a) => v(...a))
    return new T.TubeGeometry(new T.CatmullRomCurve3(knots), 65, 0.129, 8, false)
  })
  k.put(g, 0xd78a3b, x, y, z, size, size, size, 0, 0, rz)
  for (const [a, b, d] of [
    [-0.817, 0.209, 0.062],
    [-0.672, 0.416, 0.095],
    [-0.34, 0.268, 0.051],
    [-0.109, -0.489, 0.076],
    [0.319, -0.429, 0.088],
    [0.729, 0.415, 0.143],
    [0.864, 0.158, 0.138],
    [0.673, -0.272, 0.107],
    [-0.523, -0.456, 0.227],
    [0.21, 0.006, 0.298],
    [0.471, 0.44, 0.199],
  ]) {
    k.dot(
      0xffefcb,
      x + size * (a * cos(rz) - b * sin(rz)),
      y + size * (a * sin(rz) + b * cos(rz)),
      z + size * d,
      0.036 * size,
      0.029 * size,
      0.033 * size,
    )
  }
}
function popcorn(k, x, y, z, radius, count, red) {
  const { disk, dot, r, put } = k
  const w = radius,
    h = w * 1.93
  disk(cream, x, y + h * 0.5, z, w, h, 0.682)
  const trim = reuse('stripes', () => {
    const p = [],
      ix = []
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU,
        b = a + 0.197
      const start = p.length / 3
      for (const s of [0.01, 0.97]) {
        const d = 0.692 + s * 0.322
        for (let angle of [a, b]) p.push(sin(angle) * d, s, cos(angle) * d)
      }
      ix.push(start, start + 1, start + 2, start + 2, start + 1, start + 3)
    }
    return geometry({ p, ix })
  })
  put(trim, red, x, y, z, w, h, w)
  disk(cream, x, y + h, z, w * 1.061, 0.012)
  disk(rust, x, y + 0.86 * w, z + w * 0.862, w * 0.465, 0.008, 1, 1.407)
  disk(cream, x, y + 0.86 * w, z + w * 0.912, w * 0.353, 0.008, 1, 1.407)
  for (let i = 0; i < count; i++) {
    const t = r(0, TAU),
      wgt = r(0.055, 1) ** 0.5
    const X = x + cos(t) * w * 0.917 * wgt,
      Z = z + sin(t) * w * 0.917 * wgt
    const g = w * 0.197,
      H = y + h + 0.028 * (1.55 - wgt * wgt) + r(-0.014, 0.009)
    dot(i % 4 ? 0xffdf8a : 0xfff0cf, X, H, Z, g, g * 0.85, g)
    dot(0xffebbe, X - g * 0.47, H + g * 0.39, Z + g * 0.18, 0.741 * g, 0.65 * g, 0.7 * g)
  }
  k.shadow(x, y, z, w * 2.8)
}
function corn(k, x, y, z, yaw, length) {
  const { dot, rod, put, r } = k
  const local = (u, v, w) => [x + cos(yaw) * u + sin(yaw) * w, y + v, z + cos(yaw) * w - sin(yaw) * u]
  const len = length * 0.5
  rod(0xf5bd39, ...local(-len, 0, 0), ...local(len, 0, 0), 0.026)
  rod(0xc38f44, ...local(-len - 0.066, 0, 0), ...local(-len, 0, 0), 0.009)
  for (let j = 0; j < 13; j++) {
    const u = ((j + 0.5) / 13 - 0.5) * length
    for (let n = 0; n < 8; n++) {
      const t = n * PI * 0.25 + r(-0.027, 0.031)
      const R = 0.026 + 0.002 * cos(j * 0.37)
      const c = r() < 0.04 ? 0xa95920 : r() < 0.49 ? 0xffc72d : 0xf9af17
      dot(c, ...local(u, R * cos(t), R * sin(t)), 0.0097, 0.0107, 0.0117, yaw, t)
    }
  }
  const leaf = reuse('leaf', blade)
  for (let n = 0; n < 2; n++)
    put(
      leaf,
      n ? 0xb5b93b : 0x7d992e,
      ...local(-len - 0.016, -0.016, 0),
      0.049,
      0.029,
      0.107,
      yaw + PI / 2 + (n ? -0.455 : 0.455),
      0.013,
      -0.407,
      k.foliage,
    )
}
function popper(k) {
  const { box, ball, disk, dot, rod, light, metal, glass, r } = k
  const x = -1.273,
    z = 0.764
  box(rust, x, 1.049, z, 0.577, 0.18, 0.459)
  box(gold, x, 1.128, z, 0.602, 0.025, 0.469, 0, 0, 0, metal)
  box(0xe5f2ee, x, 1.384, z, 0.556, 0.505, 0.415, 0, 0, 0, glass)
  box(0xb52619, x, 1.686, z, 0.614, 0.156, 0.465)
  for (let s of [-1, 1])
    for (let q of [-1, 1]) box(rust, x + s * 0.272, 1.374, z + 0.207 * q, 0.028, 0.486, 0.028)
  for (let y of [1.617, 1.758]) box(gold, x, y, z, 0.636, 0.021, 0.483, 0, 0, 0, metal)
  for (let n = -4; n <= 4; n++)
    ball(0xffdd9b, x + n * 0.062, 1.693, z + 0.235, 0.017, 0.017, 0.013, 0, 0, 0, light)
  for (let n = -7; n <= 7; n++) box(0x621e15, x + n * 0.031, 1.047, z + 0.231, 0.013, 0.064, 0.007)
  for (let s of [-1, 1]) rod(black, x + 0.107 * s, 1.628, z, x + 0.107 * s, 1.475, z, 0.009)
  disk(0xb4a782, x, 1.454, z, 0.146, 0.114, 0.86, 0, 0, metal)
  disk(gold, x, 1.518, z, 0.16, 0.022, 1, 0, 0, metal)
  disk(0xffe294, x, 1.608, z, 0.167, 0.02, 1, 0, 0, light)
  box(0x862a1e, x, 1.169, z, 0.532, 0.097, 0.393)
  for (let i = 0; i < 75; i++)
    dot(i % 2 ? 0xf9dda2 : 0xe6b244, x + r(-0.243, 0.244), r(1.221, 1.258), z + 0.168, 0.021, 0.023, 0.022)
  for (let j = 0; j < 194; j++) {
    const a = r(-0.239, 0.239),
      b = r(-0.176, 0.176)
    const h = 1.233 + r(0.0, 0.051) + 0.054 * cos(a * 7 + b * 4)
    dot([0xffdb94, 0xebb34a, 0xffedc4, 0xffdd85][j % 4], x + a, h, z + b, 0.019, 0.026, 0.023, a, j)
  }
  k.shadow(x, 0.961, z, 0.975, 0.662)
}
function snackMenu(k) {
  const { r, b, m, shadow, rod, disk, box, metal } = k
  popper(k)
  for (let j = 0; j < 3; j++)
    popcorn(k, -0.865 + 0.197 * j, 0.96, 0.904 - (j % 2) * 0.191, 0.082, 28, j === 1 ? sea : rust)
  // Pretzels hang on pegs above a drip tray.
  const X = 0.532
  b.box(m.wood, X, 0.977, 0.986, 0.377, 0.035, 0.212)
  for (let n of [-1, 1]) rod(gold, X + 0.163 * n, 0.99, 1.039, X + 0.163 * n, 1.553, 1.039, 0.012, metal)
  rod(gold, X - 0.186, 1.514, 1.039, X + 0.186, 1.514, 1.039, 0.012, metal)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 3; j++) {
      const x = X - 0.083 + 0.166 * i,
        y = 1.433 - j * 0.136
      rod(gold, x, y, 1.01, x, y, 1.089, 0.007, metal)
      pretzel(k, x - 0.024, y - 0.026, 1.069, 0.074, 0.205)
    }
  shadow(X, 0.963, 0.986, 0.52, 0.279)
  // Iron griddle with a slotted grate and real rows of kernels.
  box(black, -0.055, 1.009, 0.862, 0.594, 0.095, 0.397)
  for (let i = -11; i <= 11; i++)
    rod(0x707474, -0.055 + 0.024 * i, 1.063, 0.697, -0.055 + 0.024 * i, 1.063, 1.042, 0.006, metal)
  for (let side of [-1, 1]) {
    rod(black, -0.338, 1.076, 0.862 + 0.191 * side, 0.224, 1.076, 0.862 + 0.191 * side, 0.009)
    disk(rust, -0.055 + side * 0.195, 1.011, 1.065, 0.024, 0.016, 1, PI / 2)
  }
  for (let col of [0, 1])
    for (let i = 0; i < 3; i++) corn(k, -0.155 + 0.251 * col, 1.106, 0.738 + 0.114 * i, 0.081, 0.183)
  shadow(-0.055, 0.961, 0.871, 0.871, 0.569)
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (0.425 + i * 0.242)
      if (side === -1) popcorn(k, x, 1.372, -0.791, 0.076, 14, rust)
      else {
        disk(i % 2 ? rust : sea, x, 1.456, -0.793, 0.081, 0.163)
        disk(cream, x, 1.544, -0.793, 0.082, 0.022)
        disk(cream, x, 1.459, -0.713, 0.036, 0.009, 1, PI / 2)
      }
      pretzel(k, x, 2.067, -0.731, 0.112, r(-0.25, 0.25))
    }
    rod(gold, side * 0.294, 2.118, -0.762, side * 1.534, 2.118, -0.762, 0.013, metal)
    for (let x of [0.311, 1.531]) rod(gold, x * side, 1.841, -0.762, x * side, 2.124, -0.762, 0.012, metal)
    basket(k, side * 0.83, 0.905, -0.773, 0.556, 5, side === 1 ? 0xaf3723 : 0x6e983f)
  }
}

function lanterns(k, drinks) {
  const { r, box, disk, rod, ring, ball, light, metal, put, herb, foliage } = k
  // Side planters are within the footprint, with leaves trailing over the rim.
  for (let s of [-1, 1]) {
    const x = s * 1.636,
      z = 0.203
    disk(drinks ? sea : 0xa94a2a, x, 1.116, z, 0.175, 0.306, 0.631)
    disk(dark, x, 1.265, z, 0.172, 0.024)
    ring(gold, x, 1.246, z, 0.177)
    ring(gold, x, 1.006, z, 0.131)
    herb(x, 1.264, z, 1.449, 44)
    const p = s * 1.693
    for (let i = 0; i < 5; i++) {
      const depth = -0.421 + i * 0.153
      let tx = p,
        ty = 2.348,
        tz = depth
      for (let j = 0; j < 5 + (i % 4); j++) {
        const a = r(-0.035, 0.035),
          b = r(0.041, 0.077),
          c = r(-0.076, 0.076)
        rod(0x536720, tx, ty, tz, tx + a, ty - b, tz + c, 0.004)
        tx += a
        ty -= b
        tz += c
        for (let q of [-1, 1]) {
          put(
            reuse('leaf', blade),
            [0x76a13e, 0x4f8336, 0xabc153, 0x637e24][(i + j) % 4],
            tx,
            ty,
            tz,
            r(0.054, 0.083),
            0.091,
            0.119,
            r(-0.46, 0.46) + (PI * q) / 3,
            0.69,
            r(-0.33, 0.33),
            foliage,
          )
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * (drinks ? 0.926 : 0.991),
      y = drinks ? 2.027 : 2.069,
      z = 0.364
    rod(black, x, 2.369, z, x, y + 0.139, z, 0.008)
    disk(gold, x, y + 0.127, z, 0.051, 0.056, 1, 0, 0, metal)
    if (drinks) {
      ball(0xffedb2, x, y, z, 0.114, 0.124, 0.114, 0, 0, 0, light)
      for (let j = -1; j < 2; j++) ring(gold, x, y + j * 0.037, z, j === 0 ? 0.119 : 0.116)
      disk(0xaa8146, x, y - 0.115, z, 0.043, 0.023)
    } else {
      disk(0xffd57f, x, y, z, 0.102, 0.214, 0.857, 0, 0, light)
      for (let q = 0; q < 8; q++) {
        let a = (PI * q) / 4
        rod(
          dark,
          x + 0.091 * cos(a),
          y - 0.113,
          z + 0.091 * sin(a),
          x + 0.107 * cos(a),
          y + 0.113,
          z + 0.107 * sin(a),
          0.006,
        )
      }
      disk(black, x, y + 0.128, z, 0.048, 0.057, 2.64, 0, 0, metal)
      ring(gold, x, y - 0.105, z, 0.09)
    }
  }
}
// Match the stall's profile on the opposite bank without constructing
// the detailed roof fittings, food, lettering and lighting until approach.
export function kiosk(root, type, names) {
  const drinks = type === 'drinks'
  const shell = group(root)
  const b = new Build(shell)
  const roof = drinks ? 0x134846 : 0x833522
  const body = drinks ? 0x347769 : 0xb9692f
  b.box(body, 0, 0.455, 0, 3.55, 0.91, 2.06)
  b.box(cream, 0, 0.932, 0, 3.61, 0.064, 2.14)
  b.box(roof, 0, 1.67, -0.943, 3.52, 1.46, 0.146)
  b.box(roof, 0, 2.46, 0, 3.96, 0.27, 2.24)
  b.box(cream, 0, 2.281, 1.038, 3.62, 0.221, 0.12)
  if (drinks) {
    b.box(roof, 0, 2.73, 0, 3.93, 0.327, 2.26)
    b.box(roof, 0, 2.99, 0, 2.86, 0.23, 2.26)
  }
  for (const s of [-1, 1]) {
    b.box(body, s * 1.694, 1.66, 0.9, 0.128, 1.46, 0.128)
    if (!drinks) {
      b.box(roof, s * 0.998, 2.998, 0, 2.17, 0.16, 2.25, 0, 0, -s * Math.atan(0.426))
      b.box(body, s * 0.575, 2.786, 0, 1.15, 0.47, 2.06)
    }
  }
  b.finish()
  let detailed
  return (range) => {
    shell.visible = range > (lite ? 37 : 48) + (detailed?.visible ? 5 : 0)
    if (!shell.visible && !detailed) {
      detailed = group(root)
      fitOut(detailed, type, names)
    }
    if (detailed) detailed.visible = !shell.visible
  }
}
function fitOut(root, type, names) {
  const drinks = type === 'drinks'
  const k = workshop(root)
  counters(k, drinks)
  pavilion(k, drinks)
  lanterns(k, drinks)
  lettering(
    k,
    drinks,
    names ??
      (drinks
        ? ['湖心饮品屋', 'Lakeside Drinks', '湖畔のドリンク屋']
        : ['林间小吃铺', 'Canopy Kitchen', '森の軽食店']),
  )
  if (drinks) drinksMenu(k)
  else snackMenu(k)
  k.done()
}

// Warm bounced light under the awning. The stall has no scene-wide lights.
// Evaluate the two pendant pools in booth space so they remain in place on
// differently oriented quays. Keep the exposed surfaces under the park sun.
function counterlight(shininess) {
  const mat = new T.MeshStandardMaterial({
    roughness: shininess ? 0.36 : 0.52,
    metalness: shininess ? 0.46 : 0.02,
  })
  mat.customProgramCacheKey = () => (shininess ? 'concession-brass' : 'concession-paint')
  mat.onBeforeCompile = (shader) => {
    const intro = 'varying vec3 counterPosition,counterNormal;\n'
    shader.vertexShader =
      intro +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
     #include <project_vertex>
     #ifdef USE_INSTANCING
       mat3 basis=mat3(instanceMatrix);
       vec3 n=normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
       counterNormal=normalize(basis*n);
       counterPosition=(instanceMatrix*vec4(transformed,1.)).xyz;
     #else
       counterPosition=transformed;
       counterNormal=normal;
     #endif
   `,
      )
    shader.fragmentShader =
      intro +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 p=counterPosition;
      vec3 n=normalize(counterNormal);
      vec3 lamp=vec3(sign(p.x)*.97,2.1,.325)-p;
      float local=1.-smoothstep(.2,2.18,length(lamp));
      float wash=max(0.,dot(n,normalize(lamp)))*local;
      float side=max(0.,dot(n,normalize(vec3(-.69,.55,.44))));
      vec3 highlight=normalize(vec3(-.68,.46,.91));
      float spark=pow(max(0.,dot(n,highlight)),24.);
      float stripe=pow(max(0.,dot(n,normalize(vec3(.8,.21,1.)))),27.);
      float low=1.-smoothstep(.803,.977,p.y);
      float led=exp(-19.*abs(p.y-.806))*smoothstep(.8,1.,p.z);
      outgoingLight*=.689+.41*side+.116*n.y;
      outgoingLight+=diffuseColor.rgb*vec3(1.,.693,.369)*(.049+.608*wash+.82*led+.06*local);
      outgoingLight+=vec3(1.,.814,.612)*(spark+.24*stripe)*${shininess ? '.46' : '.106'};
      outgoingLight+=vec3(1.,.818,.61)*${shininess ? '.086' : '.019'}*max(0.,.5+.5*n.z)*(1.-low);
      #include <opaque_fragment>
   `,
      )
  }
  return mat
}
