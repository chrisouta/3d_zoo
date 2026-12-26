import { loft } from './pelt.js'
import { walrusMotion } from './forest-motion.js'
import * as T from './three.module.min.js'
import {
  v,
  group,
  mesh,
  rng,
  lite,
  PI,
  TAU,
  clamp,
  mix,
  noise,
  fb,
  smooth,
  geometry,
  shade,
  time,
} from './space.js'
import { Anatomy } from './anatomy.js'
// Longitudinal sections along the spine. Each entry gives Z, Y, lateral and
// dorsoventral radii, then the angle of the cross-section in the sagittal plane.
const trunk = [
  [-1.34, 0.224, 0.021, 0.031, -0.04],
  [-1.28, 0.229, 0.18, 0.161, 0.048],
  [-1.16, 0.292, 0.306, 0.286, 0.095],
  [-0.96, 0.342, 0.42, 0.362, 0.108],
  [-0.69, 0.421, 0.521, 0.443, 0.095],
  [-0.35, 0.46, 0.59, 0.495, 0.04],
  [-0.05, 0.477, 0.622, 0.538, 0],
  [0.189, 0.501, 0.616, 0.551, 0.13],
  [0.384, 0.564, 0.581, 0.569, 0.36],
  [0.552, 0.673, 0.527, 0.532, 0.594],
  [0.677, 0.827, 0.487, 0.474, 0.75],
  [0.765, 0.986, 0.423, 0.411, 0.813],
  [0.845, 1.108, 0.32, 0.322, 0.73],
  [0.929, 1.195, 0.261, 0.254, 0.542],
  [1.016, 1.219, 0.207, 0.205, 0.22],
  [1.108, 1.183, 0.192, 0.166, -0.11],
  [1.151, 1.143, 0.194, 0.133, -0.28],
  [1.185, 1.137, 0.164, 0.119, -0.21],
  [1.229, 1.13, 0.001, 0.002, 0],
]
const wrinkled = new T.Color(0x755141),
  scar = new T.Color(0xa9846c),
  dark = new T.Color(0x3b211d),
  flipper = new T.Color(0x583e35)
function cubic(i, k) {
  let j = Math.floor(i),
    t = i - j
  const get = (a) => trunk[clamp(a, 0, trunk.length - 1)][k]
  let a = get(j - 1),
    b = get(j),
    c = get(j + 1),
    d = get(j + 2)
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - 3 * c + d - a)))
}
function hideMaterial() {
  const hide = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })
  hide.customProgramCacheKey = () => 'odobenus'
  hide.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 wPos;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   wPos=position;
  `,
      )
    s.fragmentShader =
      `
  varying vec3 wPos;
  float sr(vec3 p){
    p=fract(p*.1031);
    p+=dot(p,p.yzx+31.32);
    return fract((p.x+p.y)*p.z);
  }
  float speckle(vec3 p){
    vec3 c=floor(p),b=fract(p);
    b=b*b*(3.-2.*b);
    return mix(mix(mix(sr(c),sr(c+vec3(1,0,0)),b.x),mix(sr(c+vec3(0,1,0)),sr(c+vec3(1,1,0)),b.x),b.y),
               mix(mix(sr(c+vec3(0,0,1)),sr(c+vec3(1,0,1)),b.x),mix(sr(c+vec3(0,1,1)),sr(c+vec3(1,1,1)),b.x),b.y),b.z);
  }
  ` +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
   #include <normal_fragment_maps>
   float pore=speckle(wPos*362.);
   float fold=speckle(wPos*65.+pore*.27);
   float fr=speckle(wPos*11.57+fold*.44);
   float freckle=smoothstep(.61,.71,pore*.23+fold*.4+fr*.37);
   diffuseColor.rgb*=(.54+fr*.476+fold*.432+pore*.202);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.313,.212),freckle*.142);
   float a=(.23*pore+.53*fold+fr*.21);
   vec3 g=vec3(dFdx(a),dFdy(a),0.);
   normal=normalize(normal-g*.72);
  `,
      )
  }
  return hide
}
function spine(pivot, mat) {
  const p = [],
    ix = [],
    c = [],
    u = [],
    n = lite ? 135 : 233,
    m = lite ? 67 : 101
  for (let j = 0; j <= n; j++) {
    const t = (j / n) * 18
    let z = cubic(t, 0),
      y = cubic(t, 1),
      w = cubic(t, 2),
      h = cubic(t, 3),
      angle = cubic(t, 4)
    for (let k = 0; k < m; k++) {
      let q = (TAU * k) / m,
        nx = Math.sin(q),
        ny = Math.cos(q)
      let bump = fb(nx * 21 + ny * 6.311, t * 6.45) - 0.45,
        coarse = fb(nx * 5.5 + ny * 3, t * 0.95)
      let neck = smooth(5, 10, t) * (1 - smooth(11.7, 14, t)),
        cover = smooth(1, 4, t) * (1 - smooth(13.3, 16.1, t))
      let phase = t * 6.19 + ny * 2.26 + bump * 1.18 + coarse * 3
      let crease = Math.pow(0.5 + 0.5 * Math.sin(phase), 8)
      let puff = cover * ((0.69 - crease) * 0.024 + neck * 0.036 * bump + 0.016 * bump)
      let r = w + puff,
        s = h + puff
      let X = nx * r,
        Y = y + ny * s * Math.cos(angle),
        Z = z - ny * s * Math.sin(angle)
      let tint = wrinkled.clone().lerp(scar, smooth(0.29, 0.73, coarse) * 0.79)
      tint.multiplyScalar((0.91 + ny * 0.19) * (1 + bump * 0.28 - crease * 0.414 * cover))
      p.push(X, Math.max(-0.012, Y), Z)
      u.push(k / m, t)
      c.push(tint.r, tint.g, tint.b)
      let l = j * m + k,
        r0 = j * m + ((k + 1) % m)
      if (j) ix.push(l - m, l, r0 - m, r0 - m, l, r0)
    }
  }
  mat.side = T.DoubleSide
  mesh(pivot, geometry({ p, u, c, ix }), mat)
}
export function odobenus(pivot, size, opt = {}) {
  const holder = group(pivot)
  const home = group(holder, 0, 0, (0.155 * size) / 3)
  home.scale.setScalar(size / 3)
  const r = rng(19901),
    body = hideMaterial()
  const tusks = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.39 })
  const whiskers = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.66 })
  const eyes = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.12 })
  const tusk = new T.Color(0xe6cc9f)
  spine(home, body)
  const b = new Anatomy(home)
  const black = new T.Color(0x170e0a)
  for (let s of [-1, 1]) {
    // Folded fore-flippers. Five tapered digits meet the webbing.
    b.ellipsoid(body, wrinkled, s * 0.449, 0.371, 0.316, 0.229, 0.336, 0.27, 0.24, 0.31 * s, 0.287 * s)
    b.ellipsoid(body, wrinkled, s * 0.537, 0.216, 0.456, 0.221, 0.217, 0.279, 0.24, 0.19 * s, 0.37 * s)
    b.ellipsoid(body, flipper, s * 0.593, 0.079, 0.69, 0.173, 0.089, 0.388, 0.087, 0.067 * s, 0)
    b.ellipsoid(body, flipper, s * 0.339, 0.165, -1.109, 0.168, 0.143, 0.408, 0.24, -0.375 * s, 0.22 * s)
    b.ellipsoid(body, flipper, s * 0.302, 0.092, -1.509, 0.212, 0.076, 0.258, -0.15, 0.27 * s)
    for (let k = -2; k <= 2; k++) {
      let x = s * (0.593 + k * 0.059)
      let a = v(x, 0.102, 0.675),
        end = v(x + s * k * 0.027, 0.065, 0.917 + 0.077 * (2.4 - Math.abs(k)))
      b.shaft(body, flipper, a, end, 0.075, 0.047, 0.12, 12)
      b.ellipsoid(body, flipper, end.x, end.y, end.z, 0.046, 0.042, 0.083)
      let z = -1.668 - 0.04 * Math.abs(k)
      const x1 = s * (0.311 + k * 0.065)
      b.shaft(body, flipper, v(x1, 0.086, -1.34), v(x1 + 0.034 * s * k, 0.061, z), 0.095, 0.052)
      b.ellipsoid(body, flipper, x1 + 0.034 * s * k, 0.061, z, 0.056, 0.055, 0.067)
    }
    // Bosses on the neck. Their scattering follows the same profile as the skin.
    for (let j = 0; j < (lite ? 17 : 35); j++) {
      let q = r(0.46, 2.74),
        t = r(8.81, 11.96),
        a = cubic(t, 4)
      let w = cubic(t, 2),
        h = cubic(t, 3),
        z = cubic(t, 0),
        y = cubic(t, 1),
        rad = r(0.015, 0.038)
      let dy = Math.cos(q) * (h - 0.011)
      b.ellipsoid(
        body,
        wrinkled.clone().lerp(scar, r(0.21, 0.44)),
        s * (w - 0.012) * Math.sin(q),
        y + dy * Math.cos(a),
        z - dy * Math.sin(a),
        rad,
        rad * 0.91,
        rad * 1.11,
        0,
        0,
        0,
        knob(),
      )
    }
    let cheek = new T.Color(0x754a39)
    b.ellipsoid(body, cheek, s * 0.088, 1.143, 1.154, 0.155, 0.168, 0.146, 0.161)
    b.ellipsoid(body, new T.Color(0x533128), s * 0.034, 1.226, 1.242, 0.072, 0.054, 0.076)
    b.ellipsoid(eyes, black, s * 0.034, 1.237, 1.307, 0.012, 0.027, 0.014, 0.31, -0.1, s * -0.47)
    b.ellipsoid(body, new T.Color(0x5a3f32), s * 0.165, 1.296, 1.116, 0.048, 0.054, 0.062)
    b.ellipsoid(eyes, new T.Color(0x573523), s * 0.179, 1.299, 1.144, 0.029, 0.026, 0.03)
    b.ellipsoid(eyes, black, s * 0.182, 1.298, 1.154, 0.019, 0.02, 0.023)
    b.ellipsoid(eyes, new T.Color(0.94, 0.89, 0.78), s * 0.18, 1.308, 1.173, 0.004, 0.004, 0.004)
    b.ellipsoid(body, wrinkled, s * 0.173, 1.326, 1.125, 0.052, 0.018, 0.059, 0.164, 0.19 * s)
    let teeth = [
      v(0.113 * s, 1.085, 1.22),
      v(0.124 * s, 0.892, 1.277),
      v(0.153 * s, 0.684, 1.314),
      v(0.184 * s, 0.465, 1.308),
    ]
    const ivory = loft(
      teeth.map((p, i) => [
        p.x,
        p.y + (s > 0 ? 0 : 0.013) * i,
        p.z,
        [0.041, 0.033, 0.026, 0.0125][i],
        [0.039, 0.035, 0.025, 0.0125][i],
      ]),
      (p, c, u, a) => {
        const band = 0.024 * Math.sin(52 * u + Math.sin(4 * a)) + 0.046 * noise(a * 22, u * 99)
        c.copy(tusk)
          .lerp(wrinkled, 0.42 * smooth(0.35, 0, u))
          .multiplyScalar(0.879 + band + 0.129 * u)
      },
      52,
      26,
    )
    mesh(home, ivory, tusks)
    b.ellipsoid(tusks, tusk, 0.184 * s, 0.465 + (s > 0 ? 0 : 0.039), 1.308, 0.0125, 0.018, 0.0125)
    // Vibrissae grow in staggered rows above the tusks.
    for (let k = 0; k < 10; k++)
      for (let j = 0; j < 17; j++) {
        let dx = (j + r(-0.23, 0.23)) / 17,
          dy = k / 10
        let q = v(
          (0.011 + 0.207 * dx) * s,
          1.179 - dy * 0.102 + 0.012 * Math.sin(PI * dx * 1.77),
          1.281 - 0.056 * dx * dx,
        )
        let e = q
          .clone()
          .add(v(s * (dx * 0.033 + r(-0.012, 0.011)), -r(0.042, 0.113) - 0.026 * dx, 0.016 + 0.031 * dy))
        b.curve(
          whiskers,
          new T.Color(0xf2d4ac).multiplyScalar(r(0.246, 1.016)),
          [
            q,
            q
              .clone()
              .lerp(e, 0.44)
              .add(v(0, 0.007, 0.011)),
            e,
          ],
          0.00159,
          0.00051,
          3,
          5,
        )
      }
  }
  b.finish()
  tusks.userData.ivory = true
  whiskers.userData.ivory = true
  eyes.userData.ivory = true
  const play =
    opt.profile || opt.motion === false
      ? () => {}
      : walrusMotion({
          name: 'walrus',
          body: holder,
          raw: holder,
          w: size * 0.48,
          d: size,
          h: size * 0.48,
          phase: opt.phase ?? 0,
        })
  if (!opt.noBase) shade(pivot, [[0, 0.013, 0, 2.56, 4.18]], 0.62)
  return {
    name: 'walrus',
    home: pivot,
    body: holder,
    raw: holder,
    w: size * 0.48,
    d: size,
    h: size * 0.48,
    play,
  }
}
let coarse
function knob() {
  return (coarse ??= new T.SphereGeometry(1, 9, 6))
}
