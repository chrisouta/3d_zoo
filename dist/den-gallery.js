import * as T from './three.module.min.js'
import { colorMap, rng } from './space.js'
import { plates } from './den-hall-plates.js'

const { sin, cos, abs, min, max, exp, PI } = Math
const fall = (d, w) => exp(-((d / w) ** 2))
const V = (...a) => new T.Vector3(...a)
const tint = (v, power = 1) => (v.isColor ? v.clone() : new T.Color(v)).multiplyScalar(power)
const brass = 0xb5844d,
  dark = 0x291e18,
  recess = 0x151815,
  strip = 0xffd18a
const ribs = [1.54, 3.72, 5.9, 8.08, 10.26]

// Bake directional falloff and contact shading into the architectural surfaces.
// Each finish is one draw call. Nothing here adds direct light to the burrow.
function builder(group) {
  const batches = new Map()
  function point(key, p, c, u, v) {
    if (!batches.has(key)) batches.set(key, { pos: [], col: [], uv: [], ix: [] })
    const a = batches.get(key),
      color = c.isColor ? c : tint(c)
    a.pos.push(...p)
    a.col.push(color.r, color.g, color.b)
    a.uv.push(u, v)
    return a
  }
  function quad(key, p, q, r, s, c, uv = [0, 0, 1, 1]) {
    let [x, y, z, t] = uv
    const a = point(key, p, c[0] ?? c, x, y),
      i = a.pos.length / 3 - 1
    point(key, q, c[1] ?? c, z, y)
    point(key, r, c[2] ?? c, z, t)
    point(key, s, c[3] ?? c, x, t)
    a.ix.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function box(key, x, y, z, w, h, d, c, cap = 1, dir = 'x') {
    const a = x - w / 2,
      b = x + w / 2,
      i = y - h / 2,
      j = y + h / 2,
      k = z - d / 2,
      l = z + d / 2
    const p = [a, i, k],
      q = [b, i, k],
      r = [b, j, k],
      s = [a, j, k],
      u = [a, i, l],
      v = [b, i, l],
      m = [b, j, l],
      n = [a, j, l]
    const uv = [a * 0.66, i * 0.82, b * 0.66, j * 0.82],
      v2 = [k * 0.64, i * 0.9, l * 0.64, j * 0.9]
    const side = dir === 'y' ? tint(c, 0.73) : c
    const face = dir === 'z' ? tint(c, 0.76) : c
    quad(key, p, q, r, s, side, uv)
    quad(key, u, v, m, n, side, uv)
    quad(key, p, u, n, s, face, v2)
    quad(key, q, v, m, r, face, v2)
    quad(key, p, q, v, u, tint(c, 0.42), [a, k, b, l])
    quad(key, s, r, m, n, tint(c, cap), [a, k, b, l])
  }
  function tube(start, end, radius, c, steps = 12, last = c) {
    const a = V(...start),
      b = V(...end),
      f = b.clone().sub(a).normalize()
    const n = V()
      .crossVectors(f, abs(f.x) > 0.95 ? V(0, 0, 1) : V(1, 0, 0))
      .normalize()
      .multiplyScalar(radius)
    const v = V().crossVectors(n, f)
    let prev, prior
    for (let i = 0; i <= steps; i++) {
      const t = (i * 2 * PI) / steps,
        g = n.clone().multiplyScalar(cos(t)).addScaledVector(v, sin(t))
      const p = a.clone().add(g).toArray(),
        q = b.clone().add(g).toArray()
      const shine = max(0, (g.y / radius) * 0.7 + (g.x / radius) * 0.26 + (g.z / radius) * 0.36)
      const glint = 0.153 + 0.86 * shine + 3.6 * shine ** 10 + 1.25 * fall(g.y / radius + 0.463, 0.128)
      const col = [tint(c, glint), tint(last, glint)]
      if (i) quad('', prev[0], prev[1], q, p, [prior[0], prior[1], col[1], col[0]])
      prev = [p, q]
      prior = col
    }
  }
  function print(mat, w, h, x, y, z, yaw = 0) {
    const f = new T.Mesh(new T.PlaneGeometry(w, h), mat)
    if (mat.map) f.userData.localMap = true
    f.position.set(x, y, z)
    f.rotation.y = yaw
    group.add(f)
    return f
  }
  function finish() {
    for (const [key, a] of batches) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(a.pos, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(a.uv, 2))
      g.setAttribute('color', new T.Float32BufferAttribute(a.col, 3))
      g.setIndex(a.ix)
      const m = new T.MeshBasicMaterial({
        map: key ? colorMap(key) : null,
        vertexColors: true,
        side: T.DoubleSide,
        toneMapped: false,
      })
      const f = new T.Mesh(g, m)
      f.name = 'gallery-' + (key || 'metal')
      group.add(f)
    }
  }
  return { box, tube, quad, print, finish }
}
function illumination(z) {
  return min(...ribs.map((v) => abs(v - z)))
}

function barrel({ quad, box, tube }) {
  const radial = (a, z, d = 0) => [(2.186 - d) * sin(a), 0.318 + (1.859 - d) * cos(a), z]
  const alpha = (i) => (i / 80 - 0.5) * PI
  const crown = (a, z) => {
    const l = illumination(z)
    const deep = 0.047 + 1.125 * fall(l - 0.158, 0.208) - 0.35 * fall(l, 0.135)
    const edge = 0.34 * fall(abs(a) - 1.51, 0.3)
    const lamp = 1.73 * fall(1.09 - l, 0.361) * fall(abs(a) - 1.5, 0.245)
    const c = tint(0xffaf68, deep + edge + lamp)
    c.add(tint(0xbde5ed, 0.089 + 0.47 * fall(z - 10.54, 0.87)))
    return c
  }
  for (let j = 0; j < 80; j++) {
    const a = alpha(j),
      b = alpha(j + 1),
      u = (j % 4) * 0.376
    const ambient = 0.79 + 0.118 * sin(13.655 * j) + 0.128 * cos(j * 0.623)
    for (let n = 0; n < 73; n++) {
      const z = 1.1 + n * 0.13,
        s = z + 0.13
      const t = tint(crown(a, z), ambient),
        v = tint(crown(a, s), ambient)
      quad(
        'walnut',
        radial(a, z),
        radial(a, s),
        radial(b, s),
        radial(b, z),
        [t, v, v, t],
        [z / 2.5, u, s / 2.5, u + 0.09],
      )
      if (n % 4 === 0) {
        const q = s + 0.39
        const stripe = [25, 54].includes(j)
        quad(
          '',
          radial(a, z, 0.004),
          radial(a, q, 0.004),
          radial(a + (stripe ? 0.019 : 0.0028), q, 0.004),
          radial(a + (stripe ? 0.019 : 0.0028), z, 0.004),
          stripe ? recess : 0x231914,
        )
        if (stripe)
          quad(
            '',
            radial(a + 0.006, z, 0.006),
            radial(a + 0.006, q, 0.006),
            radial(a + 0.012, q, 0.006),
            radial(a + 0.012, z, 0.006),
            0xffcf8d,
          )
      }
    }
  }
  function rib(z, w, d, key, color, edge) {
    for (let j = 0; j < 80; j++) {
      const a = alpha(j),
        b = alpha(j + 1)
      const l = z - w * 0.5,
        r = z + w * 0.5
      const mat = tint(color, 0.73 + 0.18 * cos(a * 3) + 0.09 * sin(a * 7))
      quad(key, radial(a, l, d), radial(b, l, d), radial(b, r, d), radial(a, r, d), mat, [a, 0.4, b, 0.4 + w])
      for (let s of [l, r])
        quad(
          key,
          radial(a, s, -0.015),
          radial(a, s, d),
          radial(b, s, d),
          radial(b, s, -0.015),
          tint(mat, edge),
          [0.2, a, 0.2 + d, b],
        )
    }
    for (let side of [-1, 1]) {
      const x = side * (2.186 - d / 2)
      box(key, x, -0.397, z, d, 1.43, w, color, 1.2, 'z')
    }
  }
  for (let z of ribs) {
    rib(z, 0.175, 0.151, 'walnut', 0xe8a670, 0.43)
    rib(z, 0.116, 0.166, '', 0x342c24, 0.7)
    rib(z, 0.077, 0.171, 'walnut', 0xcd8042, 0.7)
    for (let side of [-1, 1]) {
      rib(z + side * 0.063, 0.011, 0.17, '', brass, 0.58)
      rib(z + side * 0.101, 0.023, 0.085, '', strip, 0.537)
      box('', side * 2.013, -0.889, z, 0.1, 0.414, 0.214, 0x42372a, 1.43)
      for (let y of [-0.686, 0.33]) {
        box('', side * 2.025, y, z, 0.132, 0.029, 0.22, brass, 1.38)
      }
    }
  }
  for (const s of [-1, 1]) {
    box('', s * 2.229, -0.396, 5.95, 0.09, 1.46, 9.7, recess)
    box('walnut', s * 2.103, 0.31, 5.95, 0.16, 0.096, 9.71, 0xffc68c, 1.6)
    box('', s * 2.064, 0.252, 5.95, 0.045, 0.02, 9.7, strip)
    box('', s * 2.082, -0.987, 5.95, 0.18, 0.224, 9.7, 0x221f1a)
    box('', s * 1.989, -0.968, 5.95, 0.013, 0.024, 9.7, 0xffd589)
    for (let z of ribs) tube([s * 2.063, -0.438, z], [s * 1.878, -0.438, z], 0.021, brass)

    for (let i = 0; i < 42; i++) {
      const z = 1.132 + i * 0.225
      const strength = 0.346 + fall(illumination(z), 0.384) * 0.697
      tube(
        [s * 1.878, -0.438, z],
        [s * 1.878, -0.438, z + 0.225],
        0.037,
        tint(0xd38c52, strength),
        20,
        tint(0xd38c52, 0.346 + fall(illumination(z + 0.225), 0.384) * 0.697),
      )
    }
    for (let z of ribs) {
      tube([s * 1.878, -0.438, z - 0.046], [s * 1.878, -0.438, z + 0.046], 0.04, 0x966742, 20)
      for (let side of [-1, 1])
        tube(
          [s * 1.878, -0.438, z + 0.038 * side - 0.007],
          [s * 1.878, -0.438, z + 0.038 * side + 0.007],
          0.044,
          0xfada88,
          20,
        )
    }
  }
}
function masonry({ quad }, r) {
  for (let side of [-1, 1]) {
    const panel = (z, y) => fall(illumination(z) - 1.085, 0.84) * fall(y - 0.38, 0.604)
    const stone = (z, y, amt) => {
      const foot = fall(y + 0.823, 0.241),
        lantern = fall(y - 0.27, 0.35)
      const pillar = fall(illumination(z), 0.34)
      const glow =
        0.247 +
        0.79 * lantern +
        0.903 * foot +
        pillar * 1.39 -
        0.47 * panel(z, y) +
        2.7 * fall(1.08 - illumination(z), 0.414) * fall(y - 0.231, 0.416)
      return tint(0xffc488, glow * amt).add(tint(0xadc4d2, 0.27 * amt))
    }
    const start = -1.108
    for (let row = 0; row < 8; row++) {
      let z = 0.82 - r(0.04, 0.31)
      const h = 0.183,
        y = start + row * h
      while (z < 10.51) {
        const len = r(0.24, 0.763),
          end = z + len
        const x = r(2.091, 2.156),
          amount = r(0.69, 1.18),
          bevel = r(0.008, 0.025)
        const m = [
          [z, y],
          [end, y],
          [end, y + h],
          [z, y + h],
        ]
        const p = m.map(([u, v], k) => [
          side * (x + r(-0.008, 0.008)),
          v + (k < 2 ? bevel : -bevel) + r(-0.01, 0.01),
          u + ([0, 3].includes(k) ? bevel : -bevel) + r(-0.009, 0.009),
        ])
        const colors = p.map(([, v, u]) => stone(u, v, amount))
        const uv = r(0, 0.63),
          ux = r(0, 0.57)
        quad('sandstone', ...p, colors, [uv, ux, uv + len * 0.22, ux + 0.05])
        for (let k = 0; k < 4; k++) {
          const j = (k + 1) % 4
          const shade = k === 2 ? 1.54 : k === 0 ? 0.37 : 0.64
          const ext = (i) => [side * 2.179, m[i][1], m[i][0]]
          quad(
            'sandstone',
            p[k],
            p[j],
            ext(j),
            ext(k),
            [tint(colors[k], shade), tint(colors[j], shade), tint(colors[j], 0.26), tint(colors[k], 0.26)],
            [uv, ux, uv + 0.089, ux + 0.006],
          )
        }
        z = end + 0.002
      }
    }
  }
}
function floor({ quad, box }, color) {
  const grain = tint(color, 0.85)
  const cast = (x, z, c) => {
    const d = illumination(z),
      edge = abs(x)
    const spot = 0.165 + 0.448 * fall(d, 0.451) + 0.94 * fall(z - 10.47, 0.913) + 0.198 * fall(z - 1.6, 0.81)
    const gloom = 1 - 0.86 * fall(z - 1.12, 0.34) - 0.39 * fall(edge - 2.025, 0.21)
    const side = 1.13 * fall(edge - 1.893, 0.278)
    const base = tint(c, (spot + side * 0.4) * gloom)
    return base.add(tint(0xffab5d, side * 0.34 * gloom)).add(tint(0xeed7b9, 0.085 * fall(edge - 1.35, 0.067)))
  }
  box('', 0, -1.151, 5.9, 4.5, 0.098, 9.75, recess)
  for (let m = -5; m < 5; m++)
    for (let n = 0; n < 15; n++) {
      const x = m * 0.45 + 0.0017,
        z = 1.1 + n * 0.65 + 0.0017
      const c = abs(x + 0.215) > 1.35 ? grain : tint(0xb3a99b, 0.84 + 0.09 * cos(m * 18 + n * 4))
      const sample = (u, v) => [x + u * 0.4466, -1.1, z + 0.6466 * v]
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 3; k++) {
          const p = [
            sample(j / 4, k / 3),
            sample((j + 1) / 4, k / 3),
            sample((j + 1) / 4, (k + 1) / 3),
            sample(j / 4, (k + 1) / 3),
          ]
          quad(
            'travertine',
            ...p,
            p.map(([a, , b]) => cast(a, b, c)),
            [p[0][0] / 2, p[0][2] / 2, p[2][0] / 2, p[2][2] / 2],
          )
        }
    }
  for (let s of [-1, 1]) {
    for (let x of [1.32, 1.35])
      box('', s * x, -1.099, 5.894, x === 1.35 ? 0.016 : 0.006, 0.005, 9.566, 0xba8e54)
    for (let z = 1.7; z < 10.21; z += 0.55) {
      box('', s * 1.296, -1.096, z, 0.052, 0.004, 0.009, brass)
      box('', s * 1.296, -1.096, z + 0.276, 0.029, 0.004, 0.006, 0xa48d63)
    }
  }
}

function windowWall({ box, quad, tube, print }, art) {
  const high = 1.21,
    low = -0.135,
    wide = 1.35
  const stain = tint(art.data.ink, 0.88)
  // Splayed openings behind the reveals leave every point on the glass clear.
  for (let s of [-1, 1]) box('sandstone', s * 1.865, 0.48, 1.109, 1.03, 3.54, 0.014, 0xc0ad85)
  box('sandstone', 0, 1.846, 1.109, 2.7, 1.272, 0.014, 0xecc88e)
  box('sandstone', 0, -0.644, 1.109, 2.7, 1.018, 0.014, 0xecc88e)
  const surround = (t, w, z, depth, c, key) => {
    for (let s of [-1, 1]) {
      box(key, s * (wide + t + w / 2), (high + low) / 2, z, w, high - low + 2 * t, depth, c, 1.22)
      box(key, 0, (s === 1 ? high : low) + s * (t + w / 2), z, 2 * (wide + t + w), w, depth, c, 1.18)
    }
  }
  surround(0, 0.026, 1.122, 0.044, 0x211c16, '')
  surround(0.026, 0.012, 1.14, 0.074, 0xc18a4d, '')
  surround(0.038, 0.059, 1.162, 0.097, 0xe5ac75, 'blackoak')
  surround(0.097, 0.009, 1.163, 0.098, 0xeecc8c, '')
  surround(0.106, 0.02, 1.156, 0.067, 0x34271d, '')
  for (let side of [-1, 1]) {
    const x = side * 1.721
    box('', x, 0.456, 1.142, 0.49, 3.18, 0.06, recess)
    for (let n = 0; n < 9; n++) {
      let a = side * (1.503 + n * 0.0546)
      for (let i = 0; i < 17; i++) {
        const y = -1.108 + i * 0.18
        const light = (v) =>
          tint(
            0xffbb75,
            (0.53 + 0.68 * fall(v - 0.55, 0.74) + 0.86 * fall(v - 0.034, 0.3)) * (0.84 + 0.16 * sin(n * 134)),
          )
        const edge = light(y)
        box('walnut', a, y + 0.09, 1.17, 0.041, 0.18, 0.087, edge, 1)
        quad(
          'walnut',
          [a - 0.02, y, 1.214],
          [a - 0.02, y + 0.18, 1.214],
          [a + 0.02, y + 0.18, 1.214],
          [a + 0.02, y, 1.214],
          [light(y), light(y + 0.18), light(y + 0.18), light(y)],
          [y, n * 0.1, y + 0.18, n * 0.1 + 0.031],
        )
      }
    }
    // Diffused vertical lamps sit outside the exhibit aperture.
    box('', x, 0.515, 1.239, 0.116, 1.13, 0.052, dark)
    box('', x, 0.514, 1.273, 0.069, 1.038, 0.036, brass)
    box('', x, 0.515, 1.301, 0.036, 0.968, 0.022, 0xffedc4)
    for (let y of [0.028, 1]) box('', x, y, 1.31, 0.087, 0.033, 0.059, 0x9a6c38, 1.9)
  }
  box('', 0, -0.683, 1.176, 2.947, 0.849, 0.076, stain)
  for (let i = -23; i <= 23; i++) {
    const x = i * 0.061,
      y0 = -1.083,
      y1 = -0.301
    const c = tint(art.data.ink, 1.18 + 0.1 * cos(i * 4))
    const h = tint(0xfbb06d, 0.57)
    quad(
      '',
      [x - 0.021, y0, 1.222],
      [x + 0.021, y0, 1.222],
      [x + 0.021, y1, 1.222],
      [x - 0.021, y1, 1.222],
      [c, c, h, h],
    )
  }
  box('blackoak', 0, -0.249, 1.26, 3.017, 0.082, 0.296, 0xffc591, 1.67)
  box('', 0, -0.26, 1.412, 3.041, 0.012, 0.014, 0xd1a263)
  box('', 0, -0.302, 1.323, 2.893, 0.017, 0.041, strip)
  box('', 0, -1.042, 1.235, 3.061, 0.12, 0.099, 0x201e17)
  // Brass ruler on the sill has centimetre subdivisions.
  for (let i = -125; i <= 125; i++) {
    const length = i % 10 === 0 ? 0.054 : i % 5 === 0 ? 0.032 : 0.015
    box('', i * 0.01, -0.207, 1.383 - length * 0.5, 0.0015, 0.002, length, 0xe5b879)
  }
  const y = 1.595
  box('', 0, y, 1.137, 2.272, 0.461, 0.037, dark)
  box('', 0, y, 1.157, 2.241, 0.427, 0.026, brass)
  box('', 0, y, 1.19, 2.225, 0.408, 0.058, stain)
  print(art.main(), 2.162, 0.399, 0, y, 1.221)
  // Faint grazing reflections. The central line of sight has virtually no tint.
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
     varying vec3 ray;
     varying vec2 coord;
     void main(){
       vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
       ray=wp-cameraPosition;coord=uv;
       gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
     }`,
    fragmentShader: `
     varying vec3 ray;
     varying vec2 coord;
     void main(){
       vec3 p=normalize(ray);
       float f=pow(1.-abs(p.z),3.);
       float band=1.-smoothstep(.0,.064,abs(.44+p.x+.176*p.y));
       float distanceEdge=min(min(coord.x,1.-coord.x)*2.,min(coord.y,1.-coord.y));
       float edge=1.-smoothstep(.0,.014,distanceEdge);
       gl_FragColor=vec4(.76,.92,1.,.008+f*.115+edge*.075+band*.012);
     }`,
  })
  const pane = print(glass, 2.7, 1.345, 0, 0.5375, 1.1)
  pane.name = 'low-iron-glass'
}

function exhibits({ box, print }, art) {
  for (const s of [-1, 1]) {
    function mount(mat, w, h, z, y) {
      const x = 1.936
      box('blackoak', s * (x + 0.088), y, z, 0.146, h + 0.128, w + 0.144, 0xc78e5c, 1.14, 'z')
      box('', s * (x + 0.014), y, z, 0.051, h + 0.087, w + 0.094, dark)
      box('', s * (x - 0.013), y, z, 0.019, h + 0.037, w + 0.042, 0xb68750, 1.4)
      box('', s * (x - 0.027), y, z, 0.016, h + 0.021, w + 0.025, recess)
      print(mat, w, h, s * (x - 0.037), y, z, (-s * PI) / 2)
      box('', s * (x - 0.015), y + h / 2 + 0.065, z, 0.128, 0.021, w + 0.046, brass)
      box('', s * (x - 0.055), y + h / 2 + 0.049, z, 0.022, 0.011, w - 0.043, strip)
    }
    mount(s === -1 ? art.diagram() : art.story(), 1.714, 1.006, 4.809, 0.464)
    mount(art.way(false, -s), 1.457, 0.432, 9.169, 0.46)
    // Lightbox housing, alternating with unlit geological samples.
    for (let z of [2.632, 6.99]) {
      const x = s * 2.016
      box('', x, 0.27, z, 0.178, 0.478, 0.128, 0x3e3022)
      box('', s * 1.91, 0.27, z, 0.066, 0.379, 0.104, 0xeaab60)
      box('', s * 1.871, 0.27, z, 0.052, 0.319, 0.089, 0xffe6b7)
      for (let q of [-1, 1]) box('', s * 1.877, 0.27, z + q * 0.029, 0.078, 0.332, 0.008, brass)
      for (let q of [-1, 1]) box('', s * 1.877, 0.27 + q * 0.17, z, 0.128, 0.032, 0.124, brass, 1.39)
    }
  }
}
// The stair shell ends exactly in the plane of the gate on the outdoor trail.
// Work in the same coordinates for every tread, jamb, light strip and rib.
const footZ = 10.4,
  gateZ = 13.7,
  tread = 0.3,
  rise = 0.168,
  topY = 0.58
const ramp = (z) => max(0, min(1, (z - footZ) / (10 * tread)))
const width = (z) => 1.05 + 0.121 * (1 - ramp(z))
const spring = (z) => 2.05 - 1.874 * (1 - ramp(z))
const arc = (angle, z, depth = 0) => {
  const r = width(z) - depth
  return [r * sin(angle), spring(z) + r * cos(angle), z]
}
const beams = [10.513, 11.455, 12.396, 13.343]
function stairVault({ quad }) {
  const count = 80
  const angle = (j) => PI * (j / count - 0.5)
  function wall(s, z, y, d = 0) {
    return [s * (width(z) - d), y, z]
  }
  function finish(z, angle) {
    const near = min(...beams.map((b) => abs(z - b)))
    const glow = 1.11 * fall(near - 0.09, 0.133)
    const grazing = 0.65 * fall(abs(angle) - 0.58, 0.217)
    const sun = fall(gateZ - z, 0.82)
    return tint(0xffb060, 0.233 + glow + grazing).add(tint(0xccf1ff, 0.092 + 1.6 * sun))
  }

  for (let j = 0; j < count; j++) {
    const a = angle(j),
      b = angle(j + 1)
    const tone = 0.895 + 0.126 * sin(j * 298.7)
    // The triangular spandrels close the gap under the old rectangular lintel.
    const left = arc(a, footZ),
      right = arc(b, footZ)
    quad('walnut', left, right, [right[0], 1.484, footZ], [left[0], 1.484, footZ], tint(0xd8ae79, tone), [
      left[0],
      left[1],
      right[0],
      1.484,
    ])
    for (let n = 0; n < 33; n++) {
      const z = footZ + n * 0.1,
        q = n === 32 ? gateZ : z + 0.1
      const t = tint(finish(z, a), tone),
        u = tint(finish(q, a), tone)
      quad(
        'walnut',
        arc(a, z),
        arc(b, z),
        arc(b, q),
        arc(a, q),
        [t, t, u, u],
        [a, b + z * 0.63, b, b + q * 0.63],
      )
      if (n % 3 === 0) {
        const edge = n === 30 ? gateZ - 0.1 : z + 0.3
        quad(
          '',
          arc(a, z, 0.002),
          arc(a + 0.0023, z, 0.002),
          arc(a + 0.0023, edge, 0.002),
          arc(a, edge, 0.002),
          0x241811,
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    // The stone lies against an unbroken dark return. Its last vertical
    // edge is a single segment matching the adjoining gate jamb exactly.
    quad(
      '',
      wall(s, footZ, -1.12, -0.01),
      wall(s, gateZ, topY),
      wall(s, gateZ, spring(gateZ)),
      wall(s, footZ, spring(footZ) + 0.01, -0.01),
      recess,
    )
    for (let n = 0; n < 33; n++) {
      const z = footZ + n * 0.1,
        q = n === 32 ? gateZ : z + 0.1
      // Full-height spandrel behind the stonework. The bottom is under the
      // visible treads so a grazing view never sees outside between risers.
      function side(lo, hi, d, mat, col, col2 = col) {
        quad(
          mat,
          wall(s, z, spring(z) + lo, d),
          wall(s, q, spring(q) + lo, d),
          wall(s, q, spring(q) + hi, d),
          wall(s, z, spring(z) + hi, d),
          [col, col2, col2, col],
          [z * 0.57, lo * 0.57, q * 0.57, hi * 0.57],
        )
      }
      // A single, unsplit reveal meets each jamb at the shader plane.
      if (n === 32) {
        side(-1.47, 0, 0, 'travertine', tint(0xffe6c6, 1.3), tint(0xffebcc, 1.6))
        continue
      }
      const light = (n) => 0.36 + (n * 0.068) / 3 + 0.42 * fall(n / 3 - 10, 1.56)
      for (let j = 0; j < 4; j++) {
        const color = j === 0 ? 0x77523e : j === 3 ? 0xffd999 : 0xc2b8a7
        side(
          n >= 30 && j === 0 ? -1.47 : -1.6 + 0.4 * j,
          -1.2 + 0.4 * j,
          0,
          'travertine',
          tint(color, light(n)),
          tint(color, light(n + 1)),
        )
      }
      side(-0.104, -0.001, 0.008, 'walnut', 0xc18a54)
      side(-0.046, -0.029, 0.012, '', 0xffe6aa)
      side(-1.306, -1.242, 0.007, '', dark)
      side(-1.294, -1.279, 0.009, '', 0xffde9d)
      for (const [w, d, c] of [
        [0.033, 0.005, dark],
        [0.013, 0.007, strip],
      ]) {
        const p = (u, a) => arc(s * a, u, d)
        quad('', p(z, 0.574 - w), p(z, 0.574 + w), p(q, 0.574 + w), p(q, 0.574 - w), c)
      }
    }
  }

  // Transverse bent oak beams. The light on each brass reveal also has
  // a baked wash on the adjacent ceiling planks.
  function beam(z, w, d, mat, c) {
    const lo = z - w / 2,
      hi = z + w / 2
    for (let j = 0; j < count; j++) {
      const a = angle(j),
        b = angle(j + 1)
      quad(mat, arc(a, lo, d), arc(b, lo, d), arc(b, hi, d), arc(a, hi, d), c, [a, lo, b, hi])
      for (const p of [lo, hi])
        quad(mat, arc(a, p), arc(b, p), arc(b, p, d), arc(a, p, d), tint(c, 0.71), [a, 0, b, d])
    }
    for (const s of [-1, 1]) {
      const line = (z, offset) => [wall(s, z, -1.13, offset), wall(s, z, spring(z), offset)]
      const [a, b] = line(lo, d),
        [p, q] = line(hi, d)
      quad(mat, a, b, q, p, c, [0, lo, spring(z), hi])
      for (const pos of [lo, hi]) {
        const [l, h] = line(pos, 0),
          [j, k] = line(pos, d)
        quad(mat, l, h, k, j, tint(c, 0.65), [0, 0, spring(z), d])
      }
    }
  }
  for (const z of beams) {
    beam(z, 0.104, 0.046, 'walnut', 0xeeae7a)
    beam(z, 0.022, 0.05, '', brass)
    for (const s of [-1, 1]) beam(z + s * 0.066, 0.014, 0.035, '', strip)
  }
}

function stairs({ box, print, tube, quad }, art) {
  for (const s of [-1, 1]) {
    box('sandstone', s * 1.82, 0.515, 10.455, 1.3, 3.41, 0.11, 0xffe1b4)
    for (let n = 0; n < 9; n++) {
      const x = s * (1.26 + n * 0.086)
      box('walnut', x, 0.349, 10.414, 0.073, 3, 0.14, tint(0xffc792, 0.7 + 0.19 * cos(n * 34)))
    }
    box('', s * 1.196, 0.396, 10.384, 0.066, 3.131, 0.12, 0xe4c592)
    box('', s * 1.218, 0.396, 10.321, 0.016, 3.131, 0.02, 0xffdc92)
  }
  box('sandstone', 0, 2.002, 10.553, 2.412, 1.202, 0.137, 0xe6bc89)
  box('', 0, 1.666, 10.39, 1.648, 0.499, 0.114, brass)
  print(art.way(true, 0), 1.615, 0.479, 0, 1.666, 10.331, PI)
  box('walnut', 0, 1.396, 10.441, 2.466, 0.056, 0.168, 0xe9b177)
  box('', 0, 1.359, 10.387, 2.423, 0.022, 0.046, strip)
  stairVault({ quad })
  // Riser n starts at 10.40 + 0.30*n. The last two slabs share one level,
  // so there is a 60 cm landing between the uppermost riser and the gate.
  for (let n = 0; n <= 10; n++) {
    const z = footZ + tread * n,
      end = n === 10 ? gateZ : z + tread
    const y = n >= 9 ? topY : -1.1 + rise * (n + 1)
    const span = width(z),
      edge = width(end)
    const glow = 0.268 + 0.064 * n + 0.741 * fall(n - 10, 1.81)
    const leading = tint(0xf4dcc0, glow),
      back = tint(0xd5c5b2, glow * 0.76)
    quad(
      'travertine',
      [-span, y, z],
      [span, y, z],
      [edge, y, end],
      [-edge, y, end],
      [leading, leading, back, back],
      [-span / 2, z / 2, span / 2, end / 2],
    )
    if (n === 10) break
    quad(
      'travertine',
      [-span, y - rise, z],
      [span, y - rise, z],
      [span, y, z],
      [-span, y, z],
      tint(0xb39c81, glow),
      [-span / 2, y - rise, span / 2, y],
    )
    box('', 0, y - 0.014, z + 0.011, span * 2 - 0.012, 0.032, 0.048, tint(brass, 0.71 + n * 0.063), 1.33)
    box('', 0, y - 0.039, z - 0.004, 2 * span - 0.173, 0.011, 0.012, tint(0xffdfa0, 0.63 + n * 0.041))
    for (const s of [-1, 1]) {
      box('', s * (span - 0.091), y + 0.005, z + 0.164, 0.049, 0.012, 0.259, tint(brass, 0.845))
      if (n % 3 === 0) {
        const pos = z + tread / 2
        const x = s * (width(pos) - 0.126)
        tube([x, y, pos], [x, y + 0.89, pos], 0.023, brass)
        box('', x, y + 0.024, pos, 0.117, 0.048, 0.117, 0x6a4836, 1.49)
        tube([x, y + 0.058, pos], [x, y + 0.097, pos], 0.029, brass)
      }
    }
  }
  for (const s of [-1, 1]) {
    const rail = (z) => [s * (width(z) - 0.126), 0.89 - 1.1 + rise * ((z - footZ) / tread + 0.5), z]
    const lo = rail(10.24),
      hi = rail(13.25)
    tube(lo, hi, 0.039, 0xe3b277, 18)
    tube(hi, [hi[0], hi[1], 13.496], 0.039, 0xe3b277, 18)
    tube([hi[0], hi[1], 13.496], [s * 1.051, hi[1], 13.496], 0.039, 0xe3b277, 18)
    tube(lo, [lo[0], -1.1, lo[2]], 0.024, brass)
    for (const point of [lo, hi, [hi[0], hi[1], 13.496]]) {
      const [x, y, z] = point
      box('', x, y, z, 0.082, 0.082, 0.082, 0xaa753f)
    }
  }
}
export function gallery(scene, id, lang = 0) {
  const glass = new T.Group()
  glass.name = 'Burrow gallery / ' + id
  scene.add(glass)
  const b = builder(glass),
    art = plates(id, lang)
  barrel(b)
  masonry(b, rng(173678 + Number(art.data.num)))
  floor(b, art.data.ink)
  windowWall(b, art)
  exhibits(b, art)
  stairs(b, art)
  const badge = art.marker()
  for (let z of [3.68, 6.52, 9.3]) {
    b.print(badge, 0.598, 0.598, 0, -1.092, z).rotation.x = -PI / 2
  }
  b.finish()
  radiance(glass)
  return { glass }
}

// Light bleeding off the edges of brass housings. These are narrow additive
// surfaces confined to the luminaires, so the den camera sees no extra light.
function radiance(root) {
  const pos = [],
    uv = [],
    ix = [],
    power = []
  const ribbon = (p, q, r, s, factor) => {
    const i = pos.length / 3
    pos.push(...p, ...q, ...r, ...s)
    uv.push(0, 0, 1, 0, 1, 1, 0, 1)
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3)
    power.push(factor, factor, factor, factor)
  }
  for (const s of [-1, 1]) {
    for (const z of [2.632, 6.99]) {
      const x = s * 1.832
      ribbon(
        [x, 0.27 - 0.574, z - 0.46],
        [x, 0.27 - 0.574, z + 0.46],
        [x, 0.27 + 0.574, z + 0.46],
        [x, 0.27 + 0.574, z - 0.46],
        0.37,
      )
    }
    const a = 1.722 * s
    ribbon(
      [a - 0.347, -0.522, 1.323],
      [a + 0.347, -0.522, 1.323],
      [a + 0.347, 1.556, 1.323],
      [a - 0.347, 1.556, 1.323],
      0.26,
    )
    for (let n = 0; n < 4; n++) {
      const x = s * 1.965,
        z = 2.63 + n * 2.18
      ribbon([x, -1.152, z - 2.14], [x, -1.152, z + 2.14], [x, -0.781, z + 2.14], [x, -0.781, z - 2.14], 0.21)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('power', new T.Float32BufferAttribute(power, 1))
  g.setIndex(ix)
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 p;
      attribute float power;
      varying float glow;
      void main(){
       p=uv*2.-1.; glow=power;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 p;
      varying float glow;
      void main(){
        float d=dot(p,p);
        float beam=.45*exp(-5.*d)+exp(-24.*d);
        gl_FragColor=vec4(1.,.624,.296,beam*glow);
      }
    `,
  })
  material.forceSinglePass = true
  root.add(new T.Mesh(g, material))
}
