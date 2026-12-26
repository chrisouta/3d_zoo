import * as T from './three.module.min.js'
import { lite, rng, v } from './space.js'

// One tile for both the skin and the spines added to it. Its channels store
// cell height, pit/scale border, pigmentation and fine grain. The cells are
// wrapped before computing distance so the relief has no edge at the repeat.
let tile
function pores() {
  if (tile) return tile
  const n = 384,
    cells = 24,
    pixels = new Uint8Array(n * n * 4)
  const r = rng(768959)
  const sites = Array.from({ length: cells * cells }, () => [r(-0.31, 0.31), r(-0.32, 0.32), r()])
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x * cells) / n,
        t = (y * cells) / n
      let best = 9,
        next = 9,
        tint
      for (let j = Math.floor(t) - 1; j <= Math.floor(t) + 1; j++) {
        for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
          const a = sites[((j + cells) % cells) * cells + ((i + cells) % cells)]
          const d = (u - i - 0.5 - a[0]) ** 2 + (t - j - 0.5 - a[1]) ** 2
          if (d < best) {
            next = best
            best = d
            tint = a[2]
          } else if (d < next) next = d
        }
      }
      const p = 4 * (y * n + x)
      const w = Math.min(1, (Math.sqrt(next) - Math.sqrt(best)) * 5)
      pixels[p] = 241 * Math.exp(-1.6 * best) * (0.44 + 0.56 * w * w * (3 - 2 * w))
      pixels[p + 1] = Math.min(255, w * 468)
      pixels[p + 2] = 255 * tint
      pixels[p + 3] = 255 * r()
    }
  tile = new T.DataTexture(pixels, n, n)
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.magFilter = T.LinearFilter
  tile.minFilter = T.LinearMipmapLinearFilter
  tile.generateMipmaps = true
  tile.needsUpdate = true
  return tile
}

// Only the three very coarse reptile/invertebrate assets and the low-poly
// yellow frog need extra edge rings. Keep UV seams separate, and combine
// weights of repeated bones before taking the four largest influences.
export function bisect(g) {
  const edges = new Map(),
    index = [],
    parents = []
  const count = g.attributes.position.count
  function midpoint(i, j) {
    const key = Math.min(i, j) * count + Math.max(i, j)
    if (!edges.has(key)) {
      edges.set(key, count + parents.length / 2)
      parents.push(i, j)
    }
    return edges.get(key)
  }
  for (let k = 0; k < g.index.count; k += 3) {
    const i = g.index.getX(k),
      j = g.index.getX(k + 1),
      l = g.index.getX(k + 2)
    const a = midpoint(i, j),
      b = midpoint(j, l),
      c = midpoint(l, i)
    index.push(i, a, c, a, j, b, c, b, l, a, b, c)
  }
  const geo = new T.BufferGeometry()
  geo.setIndex(index)
  const weights = g.attributes.skinWeight,
    bones = g.attributes.skinIndex
  for (const [name, attr] of Object.entries(g.attributes)) {
    const size = attr.itemSize
    const values =
      name === 'skinIndex'
        ? new Uint16Array((count + edges.size) * size)
        : new Float32Array((count + edges.size) * size)
    for (let i = 0; i < count; i++)
      for (let k = 0; k < size; k++) values[i * size + k] = attr.getComponent(i, k)
    if (name !== 'skinIndex' && name !== 'skinWeight') {
      for (let j = 0; j < parents.length; j += 2)
        for (let k = 0; k < size; k++)
          values[(count + j / 2) * size + k] =
            0.5 * (values[parents[j] * size + k] + values[parents[j + 1] * size + k])
    }
    geo.setAttribute(name, new T.BufferAttribute(values, size))
  }
  if (weights)
    for (let j = 0; j < parents.length; j += 2) {
      const influence = new Map()
      for (let i = j; i <= j + 1; i++)
        for (let k = 0; k < 4; k++) {
          const bone = bones.getComponent(parents[i], k)
          const w = weights.getComponent(parents[i], k)
          if (w > 0) influence.set(bone, (influence.get(bone) || 0) + w)
        }
      const sorted = [...influence].sort((a, b) => b[1] - a[1]).slice(0, 4)
      const total = sorted.reduce((t, p) => t + p[1], 0)
      sorted.forEach(([bone, w], k) => {
        geo.attributes.skinIndex.setComponent(count + j / 2, k, bone)
        geo.attributes.skinWeight.setComponent(count + j / 2, k, w / total)
      })
    }
  return geo
}

const extra = new Set(['cobra', 'tokay', 'golden', 'scorpion', 'spider'])
const repaired = new WeakSet()
export function fair(mesh, id) {
  if (repaired.has(mesh)) return
  const orig = mesh.geometry
  const split = extra.has(id) && orig.index && (!lite || orig.attributes.position.count < 6000)
  const rough = mesh.material.flatShading || id === 'beetle'
  if (!rough && !split) return
  repaired.add(mesh)
  const g = (mesh.geometry = split ? bisect(orig) : orig.clone())
  g.userData.shared = false
  const attr = g.attributes.position
  const p = new Float32Array(attr.count * 3)
  const unique = new Map(),
    slots = new Uint32Array(attr.count)
  for (let i = 0; i < attr.count; i++) {
    const j = i * 3
    p[j] = attr.getX(i)
    p[j + 1] = attr.getY(i)
    p[j + 2] = attr.getZ(i)
    const key = p[j] + ',' + p[j + 1] + ',' + p[j + 2]
    if (!unique.has(key)) unique.set(key, i)
    slots[i] = unique.get(key) * 3
  }
  // Seam vertices share a single neighbourhood. Use a short positive and
  // negative Laplacian pass to remove stair steps without shrinking toes.
  const accum = new Float32Array(p.length),
    n = new Uint16Array(p.length)
  const tri = g.index.array
  for (const amount of split ? [0.49, 0.34, -0.26] : id === 'beetle' ? [0.46, 0.34, -0.16] : [0.4, -0.23]) {
    n.fill(0)
    accum.fill(0)
    for (let t = 0; t < tri.length; t += 3) {
      for (let k = 0; k < 3; k++) {
        const a = slots[tri[t + k]],
          b = slots[tri[t + ((k + 1) % 3)]],
          c = slots[tri[t + ((k + 2) % 3)]]
        n[a] += 2
        for (let l = 0; l < 3; l++) accum[a + l] += p[b + l] + p[c + l]
      }
    }
    for (let i = 0; i < attr.count; i++) {
      const a = slots[i]
      if (n[a]) for (let l = 0; l < 3; l++) p[i * 3 + l] += amount * (accum[a + l] / n[a] - p[i * 3 + l])
    }
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3))
  const normal = new Float32Array(p.length)
  accum.fill(0)
  const a = v(),
    b = v(),
    c = v()
  for (let t = 0; t < tri.length; t += 3) {
    a.fromArray(p, 3 * tri[t])
    b.fromArray(p, 3 * tri[t + 1])
    c.fromArray(p, 3 * tri[t + 2])
    b.sub(a).cross(c.sub(a))
    for (let k = t; k < t + 3; k++) {
      const j = slots[tri[k]]
      accum[j] += b.x
      accum[j + 1] += b.y
      accum[j + 2] += b.z
    }
  }
  for (let i = 0; i < attr.count; i++)
    a.fromArray(accum, slots[i])
      .normalize()
      .toArray(normal, i * 3)
  g.setAttribute('normal', new T.BufferAttribute(normal, 3))
  mesh.material.flatShading = false
  g.computeBoundingSphere()
}

export function amend(mat, tag, apply) {
  const before = mat.onBeforeCompile,
    key = mat.customProgramCacheKey() + '-terrarium-' + tag
  mat.customProgramCacheKey = () => key
  mat.onBeforeCompile = function (shader, ...args) {
    before.call(this, shader, ...args)
    apply(shader)
  }
}

// Specular response and the tiny relief are derived from resting coordinates.
// The smooth normal and the grain rotate together on a moving head or tarsus.
// Cell pitch is measured in millimetres, independent of source model units.
export function finishSkin(mat, frame, profile, look, code = '', name = '') {
  const [cell, relief, roughness, polish] = profile
  mat.roughness = roughness
  amend(mat, 'pores' + name + (frame.weighted ? '-bones' : ''), (s) => {
    Object.assign(s.uniforms, {
      reliefMap: { value: pores() },
      skinFrame: { value: frame.bind },
      skinDims: { value: frame.span },
      skinStyle: { value: new T.Vector4(cell, relief, polish, look) },
    })
    s.vertexShader =
      (frame.weighted ? 'attribute vec3 skinSpot;' : 'uniform mat4 skinFrame;') +
      ' varying vec3 printPoint;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nprintPoint=' +
          (frame.weighted ? 'skinSpot;' : '(skinFrame*vec4(position,1.)).xyz;'),
      )
    s.fragmentShader =
      `
      varying vec3 printPoint;
      uniform sampler2D reliefMap;
      uniform vec3 skinDims;
      uniform vec4 skinStyle;
      vec4 printCells(vec3 p,vec3 w){
        return texture2D(reliefMap,p.yz)*w.x+texture2D(reliefMap,p.xz)*w.y+texture2D(reliefMap,p.xy)*w.z;
      }
    ` +
      s.fragmentShader
        .replace(
          '#include <normal_fragment_maps>',
          `
      #include <normal_fragment_maps>
      vec3 place=printPoint/skinDims;
      vec3 fine=printPoint*(1000./(24.*skinStyle.x));
      vec3 face=abs(cross(dFdx(fine),dFdy(fine)));
      face/=max(max(face.x,face.y),max(face.z,1.e-19));
      face=face*face*face*face;face/=max(dot(face,vec3(1.)),1.e-8);
      vec4 cell=printCells(fine,face);
      float visible=1.-smoothstep(.007,.026,length(fwidth(fine)));
      float fleck=(cell.b-.5)*visible;
      float pore=(cell.a-.5)*visible;
      float raised=cell.r+.095*cell.a;
      float relief=skinStyle.y;
      float coat=skinStyle.z;
      float kind=skinStyle.w;
      vec3 pigment=diffuseColor.rgb;
      float lightness=dot(pigment,vec3(.3,.57,.13));
      ${code}
      diffuseColor.rgb=max(vec3(.0001),pigment*(clamp(1.+relief*(fleck*.615+pore*.284-(1.-cell.g)*visible*.482),.657,1.419)));
      // Inverse transpose of the local screen metric, with a clamp at grazing angles.
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 r1=cross(dy,normal),r2=cross(normal,dx);
      float det=dot(dx,r1);
      vec3 slope=dFdx(raised)*r1+dFdy(raised)*r2;
      normal=normalize(normal-slope*sign(det)*(visible*.00024*skinStyle.x*relief/max(abs(det),1.e-17)));
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      vec3 facing=normalize(vViewPosition);
      vec3 sky=reflect(-facing,normal);
      float rim=pow(clamp(1.-dot(facing,normal),0.,1.),3.);
      float canopy=smoothstep(.15,.83,sky.y-.23*sky.x);
      float panel=1.-smoothstep(.018,.19,abs(sky.x+.18*sky.y+.16));
      outgoingLight+=vec3(.88,.947,1.)*coat*(rim*.34+canopy*(.102+.56*panel));
      #include <opaque_fragment>
    `,
        )
  })
}

export function shape(m, frame, fn, normals = false) {
  const geo = (m.geometry = m.geometry.clone())
  geo.userData.shared = false
  const a = geo.attributes.position,
    p = new Float32Array(a.count * 3)
  const inv = frame.bind.clone().invert()
  const q = v()
  for (let i = 0; i < a.count; i++) {
    q.fromBufferAttribute(a, i).applyMatrix4(frame.bind).divide(frame.span)
    fn(q)
    q.multiply(frame.span)
      .applyMatrix4(inv)
      .toArray(p, i * 3)
  }
  geo.setAttribute('position', new T.BufferAttribute(p, 3))
  if (normals) geo.computeVertexNormals()
  geo.computeBoundingSphere()
}

// A skinned mesh can be authored with its own local axis and arbitrary
// bind pose. Its printed pattern must be measured after the skin is posed.
// For the scorpion, also widen each palm transverse to the pincer hinge.
export function skinSpots(mesh, frame, id) {
  mesh.skeleton.update()
  const geo = (mesh.geometry = mesh.geometry.clone())
  geo.userData.shared = false
  const p = geo.attributes.position
  const spots = new Float32Array(p.count * 3)
  const q = v(),
    original = v(),
    inv = frame.bind.clone().invert()
  const mat = new T.Matrix4(),
    mix = new T.Matrix4()
  const bones = mesh.skeleton.boneMatrices
  const weights = geo.attributes.skinWeight,
    indices = geo.attributes.skinIndex
  for (let i = 0; i < p.count; i++) {
    mesh.getVertexPosition(i, q).applyMatrix4(frame.bind)
    if (id === 'scorpion') {
      q.divide(frame.span)
      const w =
        T.MathUtils.smoothstep(q.z, 0.212, 0.29) *
        (1 - T.MathUtils.smoothstep(q.z, 0.354, 0.416)) *
        T.MathUtils.smoothstep(Math.abs(q.x), 0.285, 0.356)
      if (w > 0) {
        q.x += (q.x - Math.sign(q.x) * 0.427) * w * 0.492
        q.y += (q.y - 0.41) * w * 0.258
        // Map the new surface back through the weighted bone transform
        // so the original thumb, hand and elbow clips can still run.
        mix.elements.fill(0)
        for (let j = 0; j < 4; j++) {
          const weight = weights.getComponent(i, j)
          if (weight === 0) continue
          mat.fromArray(bones, indices.getComponent(i, j) * 16)
          for (let k = 0; k < 16; k++) mix.elements[k] += weight * mat.elements[k]
        }
        mix.premultiply(mesh.bindMatrixInverse).multiply(mesh.bindMatrix).invert()
        original.copy(q).multiply(frame.span).applyMatrix4(inv).applyMatrix4(mix)
        p.setXYZ(i, original.x, original.y, original.z)
      }
      q.multiply(frame.span)
    }
    q.toArray(spots, i * 3)
  }
  geo.setAttribute('skinSpot', new T.BufferAttribute(spots, 3))
  frame.weighted = true
}

export function mmRelief(mat, profile, code = '', name = '') {
  const bind = new T.Matrix4().makeScale(0.001, 0.001, 0.001)
  finishSkin(mat, { span: v(0.001, 0.001, 0.001), bind }, profile, 0, code, name)
  return mat
}

// Use the same reflection on a lens and its recessed pupil. The bright
// points follow the viewing angle and disappear under the blinking lid.
export function cornea(material) {
  material.roughness = 0.237
  amend(material, 'cornea', (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 reflected=reflect(-normalize(vViewPosition),normal);
      float windowLight=smoothstep(.15,.83,reflected.y-.22*reflected.x);
      float bright=1.-smoothstep(.092,.231,length((reflected.xy-vec2(-.37,.526))*vec2(.73,1.3)));
      float dotLight=1.-smoothstep(.021,.086,length(reflected.xy-vec2(.081,.474)));
      float pointLight=(dotLight*.77+bright*.871)*smoothstep(.31,.63,reflected.z);
      outgoingLight+=vec3(.817,.9,.972)*(.073*windowLight+pointLight);
      #include <opaque_fragment>
    `,
    )
  })
  return material
}
