import * as T from './three.module.min.js'
import { group, v, rng } from './space.js'
import { Anatomy } from './anatomy.js'
import { amend } from './mini-surface.js'
import { fitDetail } from './minimotion.js'

const bead = new T.SphereGeometry(1, 12, 8)
const lens = new T.SphereGeometry(1, 36, 22)
const black = new T.Color(0x160f0c)
const iris = (mat) =>
  amend(mat, 'iris', (s) => {
    s.vertexShader =
      'varying vec2 irisPoint;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nirisPoint=uv;')
    s.fragmentShader =
      `
    varying vec2 irisPoint;
    uniform vec2 aperture;
  ` +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    float radial=length(irisPoint);
    float r=length(irisPoint/aperture);
    float edge=max(.006,.56*fwidth(r));
    float inner=smoothstep(1.-edge,1.+edge,r);
    float a=atan(irisPoint.y,irisPoint.x);
    float phase=61.*a+sin(11.*a+radial*9.)+5.*sin(7.*a);
    float fibers=sin(phase)+.61*sin(phase*2.+sin(13.*a))+sin(19.*a);
    float aa=1.-smoothstep(.004,.035,fwidth(radial));
    float band=1.-smoothstep(.766,.889,radial);
    vec3 fold=vec3(.0011,.0013,.0011);
    vec3 tint=diffuseColor.rgb*(.674+.159*fibers*aa-.274*irisPoint.y+.113*sin(a*79.));
    tint*=1.+.38*(1.-smoothstep(.0,.13,abs(r-1.11)));
    diffuseColor.rgb=mix(fold,tint,band*inner);
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    vec3 sight=normalize(vViewPosition);
    vec3 bounce=reflect(-sight,normal);
    float lightCut=smoothstep(.19,.57,bounce.y-.14*bounce.x);
    float led=1.-smoothstep(.065,.19,length((bounce.xy-vec2(-.37,.57))*vec2(1.,1.62)));
    float dotLight=1.-smoothstep(.017,.077,length(bounce.xy-vec2(.21,.46)));
    float rim=pow(clamp(1.-dot(sight,normal),0.,1.),4.);
    outgoingLight+=vec3(.76,.88,1.)*(.04*lightCut+.083*rim+(.79*led+.64*dotLight)*smoothstep(.29,.64,bounce.z));
    #include <opaque_fragment>
  `,
        )
  })

// The same pupil and cornea shader on a procedural head in millimetres.
export function lensEye(head, F, s, pos, size, tint, pupil, yaw) {
  const geo = lens.clone()
  const a = geo.attributes.position
  for (let i = 0; i < a.count; i++) geo.attributes.uv.setXY(i, a.getZ(i) < 0 ? 1 : a.getX(i), a.getY(i))
  const glass = new T.MeshStandardMaterial({ color: tint, roughness: 0.219 })
  iris(glass)
  amend(glass, 'lens', (shader) => {
    shader.uniforms.aperture = { value: new T.Vector2(...pupil) }
  })
  const eye = F.mesh(head, geo, glass, pos, [0, s > 0 ? yaw : Math.PI - yaw, 0])
  eye.scale.set(...size)
}

// The artwork is measured on the rest mesh, with the original normalized
// coordinates used by the animation masks. Radii, pincers and spines in mm.
export function forms({ body, w, h, d, name, raw }) {
  const part = group(body)
  part.scale.setScalar(0.001)
  const span = v(w, h, d).multiplyScalar(1000)
  const at = (x, y, z) => v(x, y, z).multiply(span)
  const out = new Anatomy(part)
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 })
  const polish = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.29 })
  const random = rng(114 + name.charCodeAt(1) * 773)
  const color = (c) => (c?.isColor ? c : new T.Color(c))
  let glass
  function bulb(c, p, rx, ry = rx, rz = rx, dir = null, mat = paint, shape = bead) {
    if (dir) dir = dir.clone().normalize()
    out.ellipsoid(
      mat,
      color(c),
      p.x,
      p.y,
      p.z,
      rx,
      ry,
      rz,
      dir ? -Math.asin(dir.y) : 0,
      dir ? Math.atan2(dir.x, dir.z) : 0,
      0,
      shape,
    )
  }
  function eye(pos, normal, r, c, mask = [0.57, 0.57], lid, stretch = 1) {
    const n = v(...normal).normalize(),
      p = at(...pos)
    if (!glass) {
      glass = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.253 })
      iris(glass)
      amend(glass, 'lens', (s) => {
        s.uniforms.aperture = { value: new T.Vector2(...mask) }
      })
    }
    const inner = p.clone().addScaledVector(n, -0.47 * r)
    if (lid) bulb(lid, inner, r * 1.071, r * 1.082 * stretch, r * 0.686, n, paint, lens)
    const b = out.buffers(glass),
      offset = b.u.length
    bulb(black, inner, r * 1.015, r * 1.027 * stretch, r * 0.753, n, polish, lens)
    bulb(c, p.clone().addScaledVector(n, -0.417 * r), r, r * stretch, r * 0.826, n, glass, lens)
    for (let i = 0; i < lens.attributes.position.count; i++) {
      const a = lens.attributes.position
      b.u[offset + i * 2] = a.getZ(i) < 0 ? 1 : a.getX(i)
      b.u[offset + i * 2 + 1] = a.getY(i)
    }
  }
  function line(c, a, b, r1, r2, bend = 0.04, sides = 8) {
    out.shaft(paint, color(c), a, b, r1, r2, bend, sides)
  }
  function curve(c, path, r1, r2, n = 10, sides = 9) {
    const spine = new T.CatmullRomCurve3(path)
    const plane = spine.computeFrenetFrames(n, false)
    const b = out.buffers(paint)
    const off = b.p.length / 3,
      q = v()
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        m = spine.getPointAt(t)
      const r = r1 + (r2 - r1) * t
      const tint = typeof c === 'function' ? color(c(t)) : color(c)
      for (let j = 0; j < sides; j++) {
        const a = (2 * Math.PI * j) / sides
        q.copy(plane.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(plane.binormals[i], Math.sin(a))
        b.p.push(m.x + r * q.x, m.y + r * q.y, m.z + r * q.z)
        b.n.push(q.x, q.y, q.z)
        b.c.push(tint.r, tint.g, tint.b)
        b.u.push(t, j / sides)
        if (i > 0) {
          const k = off + i * sides + j,
            l = off + i * sides + ((j + 1) % sides)
          b.ix.push(k - sides, l - sides, k, l - sides, l, k)
        }
      }
    }
  }
  function finish(bone) {
    out.finish()
    part.updateWorldMatrix(true, true)
    if (bone) {
      const node = raw.getObjectByName(bone)
      if (node) {
        node.updateWorldMatrix(true, false)
        part.matrix.copy(node.matrixWorld).invert().multiply(part.matrixWorld)
        part.matrixAutoUpdate = false
        node.add(part)
      }
    } else
      for (const m of part.children) {
        // A detached turret and its cornea have one rotational centre.
        if (name === 'chameleon') m.material.name = '05_-_Default'
        if (name === 'dragonfly') m.name = 'mesh_3'
        fitDetail(m, body)
      }
  }
  return { at, span, part, out, paint, polish, random, color, bulb, eye, line, curve, finish }
}
