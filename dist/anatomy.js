import * as T from './three.module.min.js'
import { v, group, mesh, rng, PI, TAU, smooth, clamp, mix, lite, geometry } from './space.js'
const up = v(0, 1),
  front = v(0, 0, 1)
const sphere = new T.SphereGeometry(1, 28, 18)
const bar = new T.CylinderGeometry(1, 1, 1, 10, 3)
const basis = new T.Quaternion(),
  scale = v(),
  M = new T.Matrix4(),
  euler = new T.Euler(),
  a = v(),
  normal = v()
// Batched organic surfaces. Small forms share a material and a single vertex buffer.
export class Anatomy {
  constructor(parent) {
    this.meshes = new Map()
    this.parent = parent
  }
  buffers(mat) {
    if (!this.meshes.has(mat)) this.meshes.set(mat, { p: [], n: [], ix: [], u: [], c: [] })
    return this.meshes.get(mat)
  }
  ellipsoid(mat, color, x, y, z, rx, ry, rz, ax = 0, ay = 0, az = 0, level = sphere) {
    M.compose(v(x, y, z), basis.setFromEuler(euler.set(ax, ay, az, 'YXZ')), scale.set(rx, ry, rz))
    const N = new T.Matrix3().getNormalMatrix(M),
      b = this.buffers(mat),
      vert = level.attributes,
      off = b.p.length / 3
    for (let j = 0; j < vert.position.count; j++) {
      a.fromBufferAttribute(vert.position, j).applyMatrix4(M)
      normal.fromBufferAttribute(vert.normal, j).applyNormalMatrix(N)
      b.p.push(a.x, a.y, a.z)
      b.n.push(normal.x, normal.y, normal.z)
      b.c.push(color.r, color.g, color.b)
      b.u.push(vert.uv.getX(j), vert.uv.getY(j))
    }
    for (let index of level.index.array) b.ix.push(index + off)
  }
  shaft(mat, color, p, q, r0, r1 = r0, bend = 0.06, N = 10) {
    const b = this.buffers(mat),
      off = b.p.length / 3
    const delta = v().subVectors(q, p),
      length = delta.length()
    const rot = new T.Quaternion().setFromUnitVectors(up, delta.normalize())
    const slope = (r0 - r1) / (length || 1)
    const sections = bend ? 4 : 1
    for (let j = 0; j <= sections; j++) {
      const t = j / sections,
        r = mix(r0, r1, t) * (1 + bend * Math.sin(t * PI))
      for (let k = 0; k < N; k++) {
        let c = Math.cos((k * TAU) / N),
          s = Math.sin((k * TAU) / N)
        a.set(c * r, t * length, s * r)
          .applyQuaternion(rot)
          .add(p)
        normal
          .set(c, slope - Math.cos(t * PI) * bend, s)
          .normalize()
          .applyQuaternion(rot)
        b.p.push(a.x, a.y, a.z)
        b.n.push(normal.x, normal.y, normal.z)
        b.c.push(color.r, color.g, color.b)
        b.u.push(k / N, t)
        if (j) {
          let m = off + j * N + k,
            n = off + j * N + ((k + 1) % N)
          b.ix.push(m - N, m, n - N, m, n, n - N)
        }
      }
    }
  }
  curve(mat, color, spine, r1, r2, n = 12, width = 7) {
    let path = new T.CatmullRomCurve3(spine),
      p = spine[0]
    for (let j = 1; j <= n; j++) {
      let q = path.getPoint(j / n)
      this.shaft(mat, color, p, q, mix(r1, r2, (j - 1) / n), mix(r1, r2, j / n), 0, width)
      p = q
    }
  }
  finish(shadow = true) {
    for (const [m, b] of this.meshes) {
      const g = geometry(b)
      mesh(this.parent, g, m, 0, 0, 0, shadow, true)
    }
  }
}
export function cuticle(gloss = 0.42, amount = 0.09) {
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: gloss })
  mat.onBeforeCompile = (s) => {
    s.uniforms.husk = { value: amount }
    s.vertexShader =
      'varying vec3 surfacePos;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurfacePos=position;')
    s.fragmentShader =
      'varying vec3 surfacePos;uniform float husk;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
    #include <normal_fragment_maps>
    vec3 p=surfacePos*vec3(110.,97.,86.);
    vec3 etch=sin(p+3.*sin(p.yzx*.46)+2.*cos(p.zxy*2.3));
    normal=normalize(normal+husk*etch);
    diffuseColor.rgb*=.93+.103*etch.z+.065*etch.x;
   `,
      )
  }
  return mat
}
