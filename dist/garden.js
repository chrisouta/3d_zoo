import * as T from './three.module.min.js'
import { kinds } from './plants/kinds.js'
import { inflate, ints, index } from './lib/codec.js'
import { GLTFLoader, MeshoptDecoder } from './lib/loaders.js'
import {
  v,
  mesh,
  matrix,
  lite,
  group,
  PI,
  TAU,
  time,
  wind,
  smooth,
  instances,
  texture,
  shade,
  geometry,
  rng,
  clamp,
  fb,
  mix,
} from './space.js'

const objects = {},
  load = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const scans = {
  stone: 'namaqualand_boulder_02',
  flint: 'namaqualand_boulder_06',
  rocks: 'namaqualand_rocks_01',
  bluff: 'namaqualand_cliff_02',
  coast: 'coast_land_rocks_04',
  moss: 'rock_moss_set_01',
  ridge: 'coastal_cliff_04',
  trunk: 'dead_tree_trunk_02',
  branches: 'dry_branches_medium_01',
  grass: 'grass_medium_02',
}
export function fetchObject(label) {
  if (objects[label]) return objects[label]
  const path = scans[label] ? 'scans/' + scans[label] : 'fauna/' + label
  return (objects[label] = load.loadAsync(path + '.glb').then(({ scene }) => {
    const pieces = []
    scene.updateMatrixWorld(true)
    scene.traverse((m) => {
      if (!m.isMesh) return
      const mat = m.material
      mat.metalness = 0
      mat.roughness = 0.85
      if (mat.normalMap) mat.normalScale.setScalar(0.7)
      if (mat.map) mat.map.anisotropy = 4
      mat.side = mat.alphaTest ? T.DoubleSide : T.FrontSide
      // Preserve quantisation and the embedded UV transform on each part.
      const b = new T.Box3().setFromObject(m, true),
        s = b.getSize(v()),
        c = b.getCenter(v())
      const toUnit = new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z).multiply(m.matrixWorld)
      toUnit.premultiply(new T.Matrix4().makeScale(1 / (s.x || 1), 1 / (s.y || 1), 1 / (s.z || 1)))
      pieces.push({ geo: m.geometry, mat, s, toUnit })
    })
    return pieces
  }))
}
const foliage = {}
let plantFile
function forestFile() {
  return (plantFile ??= fetch('plants/plants.bin')
    .then((r) => r.arrayBuffer())
    .then(inflate))
}
function treeKind(kind) {
  if (foliage[kind]) return foliage[kind]
  return (foliage[kind] = forestFile().then((b) => {
    const canopy = kind.startsWith('acacia')
    const source = canopy ? (kind === 'acacia' ? 'oak' : 'oak2') : kind
    return kinds[source].map((e) => {
      const P = ints(b, e.p, 4, Uint16Array),
        N = ints(b, e.n, 4, Int8Array),
        U = ints(b, e.u, 2, Uint16Array)
      let p = new Float32Array(e.nv * 3),
        n = new Float32Array(e.nv * 3),
        u = new Float32Array(e.nv * 2)
      for (let j = 0; j < e.nv; j++) {
        for (let a = 0; a < 3; a++) {
          p[j * 3 + a] = (P[4 * j + a] / 65535) * e.q[1][a] + e.q[0][a]
          n[j * 3 + a] = N[4 * j + a] / 127
        }
        for (let a = 0; a < 2; a++) u[j * 2 + a] = (U[2 * j + a] / 65535) * e.uq[1][a] + e.uq[0][a]
        if (canopy) {
          let h = p[3 * j + 1],
            wide = 0.82 + smooth(1.4, 7, h) * 0.85
          // Umbrella crown. The same continuous transform applies to branch tips and leaves.
          p[3 * j] = p[3 * j] * wide + 0.55 * Math.sin(h * 0.946) + h * 0.12
          p[3 * j + 2] = p[3 * j + 2] * wide + 0.16 * Math.sin(h * 1.42)
          p[3 * j + 1] = h < 1.4 ? h * 1.96 : 2.744 + (h - 1.4) * 0.342
        }
      }
      const geo = geometry({ p, n, u }),
        ib = index(b, e.i, e.nv)
      geo.setIndex(new T.BufferAttribute(ib, 1))
      const map = texture('plants/' + e.tex + '.webp', { flip: false })
      const color = new T.Color(...e.tint)
      if (canopy) color.multiply(e.leaf ? new T.Color(1.19, 1.08, 0.76) : new T.Color(0.68, 0.61, 0.49))
      const mat = new T.MeshLambertMaterial({
        map,
        color,
        side: e.leaf ? T.DoubleSide : T.FrontSide,
        alphaTest: e.leaf ? 0.43 : 0,
      })
      // Diffuse transmission on the back side of thin leaves.
      if (e.leaf)
        mat.onBeforeCompile = (s) => {
          s.uniforms.tField = time
          s.uniforms.breeze = wind
          s.vertexShader =
            'uniform float tField,breeze;\n' +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              `
     #include <begin_vertex>
     float phase=tField*.86+dot(transformed.xz,vec2(.8,1.4))+instanceMatrix[3].x;
     transformed.xz+=vec2(1.,.3)*sin(phase)*(.009+.004*transformed.y)*breeze;
    `,
            )
          s.fragmentShader = s.fragmentShader.replace(
            '#include <opaque_fragment>',
            'outgoingLight+=diffuseColor.rgb*.066;\n#include <opaque_fragment>',
          )
        }
      return { geo, mat }
    })
  }))
}
export class Nursery {
  constructor(root, ice = false) {
    this.root = root
    this.ice = ice
    this.list = new Map()
  }
  plant(kind, x, y, z, s = 1, angle = 0, tint = 0xffffff, h = s, d = s, cast = true) {
    const key = kind + (cast ? '' : '!')
    if (!this.list.has(key)) this.list.set(key, [])
    this.list
      .get(key)
      .push([matrix(x, y, z, s, h, d, angle, 0.06 * Math.sin(x + z), 0.097 * Math.cos(x * 2)), tint])
  }
  rock(kind, x, y, z, w, h, d, yaw, shade = 0xffffff, rx = 0, rz = 0, n = 0, cast = true) {
    const key = kind + '-' + n + (cast ? '' : '!')
    if (!this.list.has(key)) this.list.set(key, [])
    this.list.get(key).push([matrix(x, y, z, w, h, d, yaw, rx, rz), shade])
  }
  async finish() {
    const jobs = []
    for (let [key, list] of this.list) {
      let [k, i] = key.replace('!', '').split('-'),
        cast = !key.endsWith('!')
      const build = i === undefined ? treeKind(k) : fetchObject(k)
      jobs.push(
        build.then((arr) => {
          if (!this.root.parent && this.root.userData.disposed) return
          for (const { geo, mat, toUnit } of i === undefined ? arr : [arr[i % arr.length]]) {
            const items = toUnit ? list.map(([M, c]) => [M.clone().multiply(toUnit), c]) : list
            const im = instances(
              this.root,
              geo,
              this.ice && i !== undefined ? frost(mat) : mat,
              items,
              cast,
              true,
            )
            im.name = k
            im.userData.nursery = true
            im.geometry.userData.shared = true
            im.material.userData.shared = true
          }
        }),
      )
    }
    this.list.clear()
    await Promise.all(jobs)
  }
}
// Tapering sun-bent blades. Normals and colour vary from the dry tips down to the shaded roots.
let grassMat
function grassGeometry(seeds, random) {
  let p = [],
    c = [],
    ix = [],
    n = []
  for (const [x, y, z, h, col, amount] of seeds) {
    let dark = random(0.52, 0.96)
    for (let j = 0; j < amount; j++) {
      let a = random(0, TAU),
        w = random(0.003, 0.014),
        b = random(0.11, 0.72)
      let height = h * random(0.63, 1.25),
        u = Math.cos(a),
        t = Math.sin(a)
      let cx = x + random(-0.19, 0.19),
        cz = z + random(-0.19, 0.19),
        s = p.length / 3
      let dx = w * t,
        dz = -w * u,
        sx = u * b * height,
        sz = t * b * height
      p.push(
        cx - dx,
        y,
        cz - dz,
        cx + dx,
        y,
        cz + dz,
        cx + 0.32 * sx - dx * 0.48,
        y + height * 0.67,
        cz + 0.32 * sz - dz * 0.48,
        cx + 0.32 * sx + dx * 0.48,
        y + height * 0.67,
        cz + 0.32 * sz + dz * 0.48,
        cx + sx,
        y + height,
        cz + sz,
      )
      ix.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4)
      for (let m = 0; m < 5; m++) {
        let g = dark * (m < 2 ? 0.32 : m === 4 ? 1.23 : 0.89)
        c.push(col.r * g, col.g * g, col.b * g)
        n.push(0.4 * u, 0.93, 0.4 * t)
      }
    }
  }
  return geometry({ p, n, c, ix })
}
function bladeMaterial() {
  if (grassMat) return grassMat
  const m = (grassMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  m.userData.shared = true
  m.onBeforeCompile = (s) => {
    s.uniforms.tMove = time
    s.uniforms.wMove = wind
    s.vertexShader =
      'uniform float tMove,wMove;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float sc=mod(float(gl_VertexID),5.);
   float r=tMove*1.7+position.x*2.55+position.z*1.3;
   transformed.x+=wMove*step(2.,sc)*(.012*sin(r)+.019*cos(.6*r+position.z))*(.56+step(4.,sc));
  `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\nnormal*=faceDirection;',
    )
  }
  return m
}
export function meadow(root, ground, regional, seed, clear) {
  const r = rng(seed + 1049),
    dry = regional === 0 || regional === 11
  let near = [],
    far = []
  const straw = new T.Color(dry ? 0xc2a775 : 0xb5b957),
    green = new T.Color(dry ? 0x788442 : 0x628037)
  for (let j = 0; j < (lite ? 1600 : 7100); j++) {
    let x = r(-37, 37),
      z = -(3.18 + Math.pow(r(), 1.95) * 38)
    let h = ground(x, z)
    if (h < -0.63 || clear(x, z, 0.3)) continue
    const density = fb(x * 0.2 + 13, z * 0.26)
    if (z < -6 && density < 0.27) continue
    let wet = smooth(-0.27, -0.48, h)
    const bright = clamp(fb(x * 0.34 + 53, z * 0.43) * 1.45 - (dry ? -0.09 : 0.3) - wet * 0.45)
    let color = green.clone().lerp(straw, bright).multiplyScalar(r(0.69, 1.09))
    let margin = smooth(-6, -3.3, z)
    let length = r(0.09, dry ? 0.39 : 0.352) * (0.8 + margin * 0.5 + wet * 1.3 + (density - 0.5) * 1.7)
    ;(z > -19 ? near : far).push([x, h - 0.048, z, length, color, z > -19 ? 7 : 4])
  }
  for (let arr of [near, far])
    if (arr.length) mesh(root, grassGeometry(arr, r), bladeMaterial(), 0, 0, 0, false, true).name = 'Grasses'
}

// Crossed stands of hairgrass fill the middle distance. Each alpha mask is drawn
// stem by stem with a seeded variation in seed heads, lean and blade length.
let stands
function grassStand() {
  if (stands) return stands
  const r = rng(1927),
    canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const c = canvas.getContext('2d')
  for (let j = 0; j < 127; j++) {
    const x = r(55, 451),
      y = 385,
      l = r(0.36, 1) * (0.44 + 0.55 * Math.sin((PI * x) / 512))
    const b = r(-84, 74) + l * 32,
      h = 336 * l,
      q = r(0.04, 0.44)
    let w = r(0.5, 3.26),
      endx = x + b,
      endy = y - h
    const shade = r(0.64, 1)
    let grad = c.createLinearGradient(0, y, 0, endy)
    const rgb = (l, t = 1) =>
      'rgb(' +
      Math.floor(l * shade * 240) +
      ',' +
      Math.floor(l * shade * 234) +
      ',' +
      Math.floor(l * shade * 210 * t) +
      ')'
    grad.addColorStop(0, rgb(0.31))
    grad.addColorStop(0.29, rgb(0.66))
    grad.addColorStop(0.81, rgb(0.98))
    grad.addColorStop(1, rgb(1.18))
    c.fillStyle = grad
    c.strokeStyle = grad
    c.beginPath()
    c.moveTo(x - w, y)
    c.quadraticCurveTo(x + q * b - w, y - 0.75 * h, endx, endy)
    c.quadraticCurveTo(x + q * b + w * 0.8, y - 0.74 * h, x + w, y)
    c.fill()
    if (l > 0.68 && r() < 0.22) {
      c.lineWidth = 1.4
      c.beginPath()
      c.moveTo(endx, endy)
      c.lineTo(endx + 0.11 * b, endy - 19)
      c.stroke()
      c.fillStyle = rgb(1.17)
      c.beginPath()
      c.ellipse(endx + 0.166 * b, endy - 27, r(1.8, 3), r(9, 16), b / 240, 0, TAU)
      c.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.435, alphaToCoverage: true })
  mat.onBeforeCompile = (s) => {
    s.uniforms.tMove = time
    s.uniforms.wMove = wind
    s.vertexShader =
      'uniform float tMove,wMove;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float phase=instanceMatrix[3].x*1.44+instanceMatrix[3].z*.86;
   transformed.x+=uv.y*wMove*(.027*sin(tMove*1.5+phase)+.016*cos(tMove*2.1+phase*1.3));
  `,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\nnormal*=faceDirection;',
    )
  }
  let p = [],
    n = [],
    ix = [],
    u = []
  for (let j = 0; j < 2; j++) {
    let x = Math.cos(j * 1.57) * 0.5,
      z = Math.sin(j * 1.57) * 0.5,
      k = p.length / 3
    p.push(-x, 0, -z, x, 0, z, x, 1, z, -x, 1, -z)
    n.push(0.01, 0.98, 0.07, 0.01, 0.98, 0.07, 0.04, 1, 0.13, 0.04, 1, 0.13)
    u.push(0, 0, 1, 0, 1, 1, 0, 1)
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  mat.userData.shared = true
  const g = geometry({ p, n, ix, u })
  g.userData.shared = true
  return (stands = { mat, g })
}
export function thatch(root, ground, i, clear) {
  const dry = i === 0 || i === 11,
    r = rng(i * 1991 + 35627)
  const { mat, g } = grassStand()
  let arr = []
  const hay = new T.Color(dry ? 0xefd193 : 0x9caf45),
    green = new T.Color(dry ? 0x808343 : 0x4f7926)
  for (let j = 0; j < (lite ? 3600 : 9630); j++) {
    let x = r(-37, 37),
      z = -r(3.6, 34),
      a = fb(0.19 * x, z * 0.24)
    let bank = ground(x, z)
    if (bank < -0.71 || clear(x, z, 0.22)) continue
    let margin = smooth(-7, -3.6, z)
    const wet = smooth(-0.3, -0.49, bank)
    if (a < 0.391 && !wet && !margin && z > -21) continue
    let len = r(0.34, 0.89) * (0.57 + a * 0.72 + wet * 0.67 + margin * 0.65) * (dry ? 1.267 : 1)
    if (z > -16 && z < -6 && !wet) len *= 0.69
    if (a < 0.5 && z > -20 && !wet) len *= 0.66
    let color = green
      .clone()
      .lerp(hay, clamp(fb(x * 0.29, z * 0.29 + 1) * 1.31 + (dry ? 0.04 : -0.26) - 0.5 * wet))
    color.multiplyScalar(r(0.66, 1.18))
    arr.push([matrix(x, bank - len * 0.081, z, len * 1.55, len, len * 1.55, r(0, TAU)), color])
  }
  if (arr.length) instances(root, g, mat, arr, false, true).name = 'Grasses'
}
const iceCache = new Map()
function frost(mat) {
  if (iceCache.has(mat)) return iceCache.get(mat)
  const cold = mat.clone()
  cold.roughness = 0.7
  cold.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 crest;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   crest=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  `,
      )
    s.fragmentShader =
      'varying vec3 crest;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
   #include <normal_fragment_maps>
   vec3 normalW=inverseTransformDirection(normal,viewMatrix);
   float l=dot(diffuseColor.rgb,vec3(.24,.61,.15));
   float snow=smoothstep(.08,.69,normalW.y+.13*sin(crest.x*3.7+crest.y*2.)+.11*cos(crest.z*3.+crest.y*7.)+l*.67);
   vec3 strata=mix(vec3(.023,.043,.07),vec3(.34,.44,.51),sqrt(max(l,0.)));
   float w=smoothstep(-.72,.66,crest.y);
   diffuseColor.rgb=mix(strata*(.48+.52*w),vec3(.69,.79,.92)*(1.+l*.23),snow*w);
  `,
      )
  }
  iceCache.set(mat, cold)
  return cold
}
