import * as T from './three.module.min.js'
import { at, dice, Forms, plumeAtlas } from './landforms.js'

// New structures live in a measuring space where one unit = body depth.
// Scan coordinates are sampled at the beginning of each clip. If the skin
// moves, invert the weighted joint transform at the root of each fibre.
// Its vertices can then use the same indices and weights as the animal.
export function surface(rig, m) {
  const { d, h, w, body } = rig
  const g = m.geometry
  const { position, uv, color, skinWeight, skinIndex } = g.attributes
  const local = body.matrixWorld.clone().invert(),
    bind = local.clone().multiply(m.matrixWorld)
  const size = at(w / d, h / d, 1),
    p = at(),
    P = new Float32Array(position.count * 3)
  const joints = m.isSkinnedMesh
    ? m.skeleton.bones.map((bone, i) =>
        local.clone().multiply(bone.matrixWorld).multiply(m.skeleton.boneInverses[i]),
      )
    : null
  for (let i = 0; i < position.count; i++)
    m.getVertexPosition(i, p)
      .applyMatrix4(bind)
      .divideScalar(d)
      .toArray(P, 3 * i)
  function project(f, ids, authored = false) {
    const geom = f.geometry(authored)
    if (joints) {
      const { position: pts, normal: norm } = geom.attributes
      const weights = new Uint8Array(4 * pts.count),
        indices = new Uint16Array(4 * pts.count)
      const matrix = new T.Matrix4()
      let prev = -1
      for (let i = 0; i < pts.count; i++) {
        const anchor = ids[i]
        if (anchor !== prev) {
          matrix.elements.fill(0)
          for (let k = 0; k < 4; k++) {
            const joint = skinIndex.getComponent(anchor, k),
              weight = skinWeight.getComponent(anchor, k)
            const e = joints[joint].elements
            if (weight > 0) for (let j = 0; j < 16; j++) matrix.elements[j] += weight * e[j]
          }
          matrix.invert()
          prev = anchor
        }
        for (let k = 0; k < 4; k++) {
          weights[i * 4 + k] = Math.round(255 * skinWeight.getComponent(anchor, k))
          indices[i * 4 + k] = skinIndex.getComponent(anchor, k)
        }
        p.fromBufferAttribute(pts, i)
          .multiplyScalar(d)
          .applyMatrix4(matrix)
          .toArray(pts.array, 3 * i)
        p.fromBufferAttribute(norm, i)
          .transformDirection(matrix)
          .toArray(norm.array, 3 * i)
      }
      geom.setAttribute('skinIndex', new T.BufferAttribute(indices, 4))
      geom.setAttribute('skinWeight', new T.BufferAttribute(weights, 4, true))
      geom.boundingSphere = null
      geom.boundingBox = null
    }
    // Keep the high-density fibre buffers compact. Original UV coordinates
    // are normalized unsigned 16-bit. Preserve that precision for the tufts.
    compress(geom, 'normal', 32767, Int16Array)
    if (authored) {
      compress(geom, 'color', 255 / 1.6, Uint8Array)
      if (uv) compress(geom, 'uv', 65535, Uint16Array)
      else geom.deleteAttribute('uv')
    }
    geom.userData.shared = true
    g.addEventListener('dispose', () => geom.dispose())
    return geom
  }
  const samples = g.index.array
  function nearest(pt) {
    let j = 0,
      dist = Infinity
    for (let i = 0; i < position.count; i++) {
      const h = p.fromArray(P, 3 * i).distanceToSquared(pt)
      if (h < dist) {
        dist = h
        j = i
      }
    }
    return j
  }
  return { project, nearest, P, size, uv, color, samples, rev: bind.determinant() < 0 ? -1 : 1 }
}

function compress(geometry, name, scale, ArrayType) {
  const attr = geometry.getAttribute(name),
    src = attr.array
  const data = new ArrayType(src.length)
  for (let i = 0; i < src.length; i++) data[i] = Math.round(src[i] * scale)
  geometry.setAttribute(name, new T.BufferAttribute(data, attr.itemSize, true))
}

export function grainCoordinates(s, recipe) {
  const { P, size } = s
  const local = new Float32Array((P.length * 4) / 3)
  for (let i = 0, j = 0; i < P.length; i += 3, j += 4) {
    const x = P[i],
      y = P[i + 1],
      z = P[i + 2]
    local[j] = x
    local[j + 1] = y
    local[j + 2] = z
    local[j + 3] = recipe.mask ? recipe.mask(x / size.x, y / size.y, z) : 1
  }
  return new T.BufferAttribute(local, 4)
}

function roots(s) {
  const { samples: i, P, rev } = s
  const n = new Float32Array(P.length)
  const cum = new Float32Array(i.length / 3)
  let area = 0
  const a = at(),
    u = at(),
    v = at(),
    face = at()
  for (let j = 0; j < i.length; j += 3) {
    a.fromArray(P, i[j] * 3)
    u.fromArray(P, i[j + 1] * 3).sub(a)
    v.fromArray(P, i[j + 2] * 3).sub(a)
    face.crossVectors(u, v).multiplyScalar(rev)
    area += face.length()
    cum[j / 3] = area
    for (let k = j; k < j + 3; k++) {
      const t = i[k] * 3
      n[t] += face.x
      n[t + 1] += face.y
      n[t + 2] += face.z
    }
  }
  for (let j = 0; j < n.length; j += 3) a.fromArray(n, j).normalize().toArray(n, j)
  return { n, cum, area }
}

export function coat(s, recipe) {
  const { samples, P, uv, color, project, size } = s
  const { count, groom, bird } = recipe
  const { n, cum, area } = roots(s)
  const r = dice(132942 + P.length)
  const frame = new Forms(),
    joint = [],
    quill = []
  const a = at(),
    root = at(),
    normal = at(),
    dir = at(),
    side = at(),
    tip = at(),
    point = at(),
    tilt = at()
  const rgb = new T.Color(),
    c = new T.Color(),
    tint = new T.Color()
  let offset = 0,
    i,
    j,
    k,
    f0,
    f1,
    f2,
    tx = 0,
    ty = 0,
    anchor
  function mix3(v, arr) {
    v.fromArray(arr, 3 * i)
      .multiplyScalar(f0)
      .addScaledVector(a.fromArray(arr, 3 * j), f1)
      .addScaledVector(a.fromArray(arr, 3 * k), f2)
  }
  function vertex(dx, l, lift, shade, lean = 0) {
    point.copy(root).addScaledVector(side, dx).addScaledVector(dir, l).addScaledVector(normal, lift)
    tilt.copy(normal).addScaledVector(side, lean).normalize()
    joint.push(anchor)
    return frame.vertex(point, c.copy(rgb).multiplyScalar(shade), tx, ty, tilt)
  }
  // Stratifying by triangle area keeps a uniform coat on widely different
  // triangle densities. Small heads, toes and eye rims have separate masks.
  for (let index = 0; index < count; index++) {
    const h = ((index + r()) * area) / count
    while (offset + 1 < cum.length && h > cum[offset]) offset++
    i = samples[offset * 3]
    j = samples[offset * 3 + 1]
    k = samples[offset * 3 + 2]
    f1 = r()
    f2 = r()
    if (f1 + f2 > 1) {
      f1 = 1 - f1
      f2 = 1 - f2
    }
    f0 = 1 - f1 - f2
    anchor = f0 > f1 ? (f0 > f2 ? i : k) : f1 > f2 ? j : k
    mix3(root, P)
    const { x, y, z } = point.copy(root).divide(size)
    const style = groom(Math.abs(x), y, z, x)
    if (!style) continue
    const [length, fall, back, rise = 0.36, width = 0.068, across = 0, variation = 0.2] = style
    if (length <= 0) continue
    mix3(normal, n)
    normal.normalize()
    if (normal.lengthSq() < 0.8) continue
    if (uv) {
      tx = uv.getX(i) * f0 + uv.getX(j) * f1 + uv.getX(k) * f2
      ty = uv.getY(i) * f0 + uv.getY(j) * f1 + uv.getY(k) * f2
    }
    rgb.setRGB(1, 1, 1)
    if (color) {
      rgb.setRGB(0, 0, 0)
      for (const id of [i, j, k]) {
        tint.fromBufferAttribute(color, id).multiplyScalar(id === i ? f0 : id === j ? f1 : f2)
        rgb.add(tint)
      }
    }
    const shade = bird ? r(0.92, 1.126) : r(0.84, 1.18)
    rgb.multiplyScalar(shade)
    dir.set(
      across * Math.sign(x) + r(-variation, variation),
      -fall + r(-variation, variation),
      -back + r(-variation, variation),
    )
    dir.addScaledVector(normal, -normal.dot(dir)).normalize()
    side.crossVectors(dir, normal).normalize()
    const l = length * (bird ? r(0.45, 0.876) : r(0.486, 1.07))
    const w = l * width * r(0.7, 1.27),
      f = l * rise * (bird ? r(0.47, 0.776) : r(0.61, 1.12))
    tip.copy(dir).multiplyScalar(l).addScaledVector(normal, f)
    if (root.y + tip.y < 0.001 || side.lengthSq() < 0.5) continue
    if (bird) {
      // Folded, rounded contour feathers. A raised central shaft and two
      // sloping vanes break up both the outline and the reflected highlight.
      const tile = i % 4,
        row = width > 0.195 ? 2 : 1
      for (const [x, y] of [
        [0.31, 0.02],
        [0.69, 0.02],
        [0.045, 0.65],
        [0.5, 0.67],
        [0.955, 0.65],
        [0.29, 0.892],
        [0.71, 0.892],
        [0.5, 0.985],
      ]) {
        quill.push((tile + x) * 0.25, (row + y) * 0.25)
      }
      const u = vertex(-0.38 * w, 0, -0.043 * l, 0.93, -0.13)
      vertex(0.38 * w, 0, -0.045 * l, 0.81, 0.19)
      vertex(-w, 0.62 * l, f * 0.58, 0.97, -0.21)
      vertex(0, 0.66 * l, f * 0.84, 1.13)
      vertex(w, 0.62 * l, f * 0.58, 0.94, 0.18)
      vertex(-0.48 * w, 0.94 * l, f * 0.87, 1.11, -0.09)
      vertex(0.48 * w, 0.94 * l, f * 0.87, 1.08, 0.09)
      vertex(0, l, f, 1.15)
      frame.face.push(
        u,
        u + 1,
        u + 3,
        u,
        u + 3,
        u + 2,
        u + 1,
        u + 4,
        u + 3,
        u + 2,
        u + 3,
        u + 5,
        u + 5,
        u + 3,
        u + 6,
        u + 3,
        u + 4,
        u + 6,
        u + 5,
        u + 6,
        u + 7,
      )
    } else {
      const u = vertex(-w, 0, -0.028 * l, 0.74, -0.08)
      vertex(w, 0, -0.028 * l, 0.81, 0.077)
      vertex(0, l, f, 1.26)
      frame.face.push(u, u + 1, u + 2)
    }
  }
  if (!frame.pos.length) return null
  const geom = project(frame, joint, true)
  if (bird) {
    geom.setAttribute('quill', new T.Float32BufferAttribute(quill, 2))
    compress(geom, 'quill', 65535, Uint16Array)
  } else geom.setIndex(null)
  return geom
}

// Use separate UVs for the local pigment and the arrangement of barbs.
// Clipping the irregular tips keeps adjacent wings in the depth buffer.
export function barbules(material) {
  const key = material.customProgramCacheKey(),
    before = material.onBeforeCompile
  const map = plumeAtlas()
  material.customProgramCacheKey = () => key + '-barbules'
  material.onBeforeCompile = (shader, ...args) => {
    before.call(material, shader, ...args)
    shader.uniforms.quillAtlas = { value: map }
    shader.vertexShader =
      'attribute vec2 quill;varying vec2 vQuill;\n' +
      shader.vertexShader.replace('void main() {', 'void main() {\n vQuill=quill;')
    shader.fragmentShader =
      'varying vec2 vQuill;uniform sampler2D quillAtlas;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec4 barb=texture2D(quillAtlas,vQuill);
      if(barb.a<.43) discard;
      diffuseColor.rgb*=mix(.67,1.1,barb.r);
    `,
      )
  }
}
