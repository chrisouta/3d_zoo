import * as T from './three.module.min.js'
import { dice, clamp, mix } from './landforms.js'

const { sin, cos, max, min, abs } = Math
function merge(a, b, r) {
  const v = max(0, r - abs(a - b))
  return max(a, b) + (v * v) / (4 * r)
}

// A volume of earth is cut by a low vaulted chamber, two passages to the
// rear and a sloping gallery that reaches the observation plane separately.
export function burrow(p) {
  const { width, height, depth, side, seed, passage } = p
  const k = seed * 0.113
  const floor = (x, z) => {
    const edge = clamp((abs(x) + abs(z) * 0.69 - 0.39) * 2.8)
    return (
      edge * (0.021 + 0.014 * cos(11 * x + 2 * z) + 0.011 * sin(8 * z + 3 * x)) +
      0.0021 * sin(17 * x + 12 * z) * sin(21 * z - 7 * x)
    )
  }
  function wall(x, y, z) {
    if (z > 1.106) return z - 1.09
    if (y < -0.048) return max(y, z - 1.089)
    if (y > 1.16) return z - 1.089
    if (z < -0.84 && y > 0.654) return max(z - 1.089, -y)
    const fx = x + 0.033 * sin(4 * z + k) + 0.02 * sin(7 * y + k)
    const r = width + 0.081 * z + 0.036 * cos(6 * z + 3 * y)
    const vault = height + 0.12 * max(z, 0) + 0.061 * sin(4 * x + k + z)
    const h = (y - 0.285 * vault) / (0.725 * vault)
    const back = min(0, z + 0.02) / depth
    let hollow = (1 - (fx * fx) / (r * r) - h * h - back * back) * 0.294
    const level = floor(x, z)
    const u = side * x
    const j = clamp((-z - 0.15) * 0.929)
    if (z < -0.08) {
      const l = (u - 0.51 - 0.212 * j - 0.122 * sin(5 * j + k)) / passage
      const m = (y - 0.156 - 0.033 * j - 0.084 * j * j) / (0.8 * passage)
      const a = min((1 - l * l - m * m) * 0.115, -z - 0.098, z + 1.691)
      const n = (u + 0.42 - 0.215 * sin(5.3 * j + k)) / (passage * 0.82)
      const t = (y - 0.119 - 0.161 * j * j) / (0.69 * passage)
      const b = min((1 - n * n - t * t) * 0.102, -z - 0.153, z + 1.56)
      hollow = merge(merge(hollow, a, 0.104), b, 0.076)
    }
    hollow = min(hollow, y - level)
    if (z > -0.45 && u < -0.376) {
      const f = clamp((z + 0.34) * 0.73)
      const u1 = (u + mix(0.664, 1.033, f) + 0.091 * sin(5.12 * f)) / 0.172
      const v1 = (y - mix(0.23, 0.963, f) + 0.13 * sin(3.43 * f)) / 0.124
      hollow = merge(hollow, min(0.109 * (1 - u1 * u1 - v1 * v1), z + 0.398), 0.049)
    }
    if (abs(hollow) < 0.096) {
      const rough = clamp(y * 12)
      hollow +=
        rough *
        (0.019 * sin(11 * x + 13 * y + z) * cos(8 * z + 6 * y) +
          0.011 * sin(26 * x - 23 * z) * sin(23 * y + 5 * x) +
          0.005 * cos(61 * x + 7 * y + 41 * z) * sin(57 * y - 16 * x))
      hollow += 0.00095 * sin(93 * x - 7 * y) * cos(67 * z + 57 * y)
    }
    return merge(hollow, z - 1.089, 0.024)
  }
  return { wall, floor }
}

function relief() {
  const n = 512,
    data = new Uint8Array(4 * n * n)
  const r = dice(422741),
    base = new Float32Array(65536)
  for (let i = 0; i < base.length; i++) base[i] = r()
  const noise = (x, y, n) => {
    const u = x * n,
      v = y * n,
      i = Math.floor(u),
      j = Math.floor(v)
    const l = u - i,
      h = v - j
    const a = i & (n - 1),
      b = (i + 1) & (n - 1),
      c = (j & (n - 1)) * 256,
      d = ((j + 1) & (n - 1)) * 256
    return mix(mix(base[c + a], base[c + b], l), mix(base[d + a], base[d + b], l), h)
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const k = 4 * (x + y * n),
        u = x / n,
        v = y / n
      const coarse = noise(u, v, 8),
        p = u + 0.038 * coarse,
        q = v + 0.032 * noise(v, u, 16)
      const mid = 0.36 * noise(p, q, 32) + 0.34 * noise(p, q, 64) + 0.3 * noise(p, q, 128)
      const grit = noise(u, v, 256)
      const spots = Math.pow(abs(noise(p, q, 64) * 2 - 1), 5)
      data[k] = 255 * clamp(0.24 * coarse + 0.52 * mid + 0.15 * grit + 0.18 * spots)
      data[k + 1] = 255 * clamp(0.59 * grit + 0.41 * r())
      data[k + 2] = 255 * clamp(0.66 * noise(p, q, 16) + 0.34 * mid)
      data[k + 3] = 255
    }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.anisotropy = 4
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
function soil() {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.985 })
  const grain = relief()
  mat.addEventListener('dispose', () => grain.dispose())
  mat.customProgramCacheKey = () => 'den-loam'
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.strata = { value: grain }
    shader.vertexShader =
      'varying vec3 bankPos,bankNormal;\n' +
      shader.vertexShader.replace('void main() {', 'void main() {\n bankPos=position;bankNormal=normal;')
    shader.fragmentShader =
      'varying vec3 bankPos,bankNormal;uniform sampler2D strata;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
     #include <map_fragment>
     vec3 weights=pow(abs(normalize(bankNormal)),vec3(3.));
     weights/=max(dot(weights,vec3(1.)),.001);
     vec3 q=bankPos*1.52;
     vec3 dirt=texture2D(strata,q.zy).xyz*weights.x+texture2D(strata,q.xz).xyz*weights.y+texture2D(strata,q.xy).xyz*weights.z;
     vec3 fine=texture2D(strata,q.zy*3.1).xyz*weights.x+texture2D(strata,q.xz*3.1).xyz*weights.y+texture2D(strata,q.xy*3.1).xyz*weights.z;
     float heightDirt=1.02*dirt.r+.51*dirt.g+.37*fine.r+.24*fine.g;
     diffuseColor.rgb*=clamp(.75+(heightDirt-.979)*1.692+.4*(dirt.b-.51),.196,1.936);
     diffuseColor.rgb+=vec3(.098,.081,.068)*smoothstep(.665,.812,dirt.g);
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      vec3 u=dFdx(-vViewPosition),v=dFdy(-vViewPosition);
      vec3 du=cross(v,normal),dv=cross(normal,u);
      float detB=dot(u,du);
      vec3 slope=sign(detB)*.0041*(dFdx(heightDirt)*du+dFdy(heightDirt)*dv)/max(abs(detB),1e-14);
      normal=normalize(normal-slope/max(1.,1.4*length(slope)));
    `,
        )
  }
  return mat
}

// Surface nets join the passages to the chamber without a seam, a visible
// cap at the entrance, or a stack of intersecting cylinders.
export function excavate(scene, profile, field) {
  const s = 0.03,
    x0 = -1.515,
    y0 = -0.225,
    z0 = -1.805
  const nx = 102,
    ny = 53,
    nz = 99,
    N = nx * ny * nz
  const row = nx,
    slab = nx * ny,
    F = new Float32Array(N),
    index = new Int32Array(N)
  const pos = [],
    rgb = [],
    tri = []
  const earth = new T.Color(profile.soil),
    dust = new T.Color(profile.dust)
  const r = dice(profile.seed)
  for (let i = 0, k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let l = 0; l < nx; l++) F[i++] = field.wall(x0 + l * s, y0 + j * s, z0 + k * s)
  const corner = [0, 1, row, row + 1, slab, slab + 1, slab + row, slab + row + 1]
  const edges = []
  for (let a = 0; a < 8; a++) for (let axis of [1, 2, 4]) if (!(a & axis)) edges.push([a, a | axis])
  const quad = (i, u, v, forward) => {
    const a = index[i],
      b = index[i - u],
      c = index[i - u - v],
      d = index[i - v]
    if (forward) tri.push(a, b, c, c, d, a)
    else tri.push(a, d, c, c, b, a)
  }
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let l = 0; l < nx - 1; l++) {
        const i = l + j * row + k * slab,
          neg = F[i] < 0
        let mask = 0
        for (let c = 0; c < 8; c++) if (F[i + corner[c]] < 0) mask |= 1 << c
        if (mask === 0 || mask === 255) continue
        let x = 0,
          y = 0,
          z = 0,
          n = 0
        for (const [a, b] of edges) {
          const u = F[i + corner[a]],
            v = F[i + corner[b]]
          if (u < 0 === v < 0) continue
          const t = u / (u - v)
          x += mix(a & 1, b & 1, t)
          y += mix((a >> 1) & 1, (b >> 1) & 1, t)
          z += mix(a >> 2, b >> 2, t)
          n++
        }
        x = x0 + (l + x / n) * s
        y = y0 + (j + y / n) * s
        z = z0 + (k + z / n) * s
        index[i] = pos.length / 3
        pos.push(x, y, z)
        const band = y + 0.029 * sin(x * 3 + z) + 0.015 * sin(6 * x - z * 4) + 0.007 * cos(19 * x + 9 * z)
        const vein = 0.5 + 0.5 * cos(31 * band + sin(62 * band))
        const shade = r(0.796, 1.145) * (0.157 + 0.843 * clamp((z + 1.229) * 1.721)) * (z > 1.081 ? 1.344 : 1)
        const clay = earth
          .clone()
          .lerp(dust, 0.119 + 0.21 * vein + 0.135 * sin(22 * band) + 0.22 * clamp((0.143 - y) * 6))
        clay.multiplyScalar(shade)
        rgb.push(clay.r, clay.g, clay.b)
        if (j && k && neg !== F[i + 1] < 0) quad(i, row, slab, neg)
        if (k && l && neg !== F[i + row] < 0) quad(i, slab, 1, neg)
        if (j && l && neg !== F[i + slab] < 0) quad(i, 1, row, neg)
      }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.setIndex(tri)
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, soil())
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
}
