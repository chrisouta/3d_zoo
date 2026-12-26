// Geometry kit for small-scale dioramas. Authoring coordinates are millimetres.
// Everything is attached to a parent scaled by 0.001 before it reaches the camera.
import * as T from './three.module.min.js'
export const V = T.Vector3,
  PI = Math.PI,
  TAU = Math.PI * 2
export const at = (p) => (p.isVector3 ? p : new V(...p))
export const sides = [-1, 1]
export function tools(seed) {
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const r = (min, max) => min + (max - min) * random(),
    pick = (a) => a[Math.floor(random() * a.length)]
  const M = new Map(),
    spheres = new Map(),
    cylinders = new Map()
  const group = (parent, xyz = [0, 0, 0], rot = [0, 0, 0]) => {
    let g = new T.Group()
    g.position.set(...xyz)
    g.rotation.set(...rot)
    parent.add(g)
    return g
  }
  function mat(c, opts = {}) {
    if (c?.isMaterial) return c
    let key = c + '|' + JSON.stringify(opts)
    if (!M.has(key)) M.set(key, new T.MeshStandardMaterial({ color: c, roughness: 0.65, ...opts }))
    return M.get(key)
  }
  function mesh(parent, geometry, c, xyz = [0, 0, 0], rot = [0, 0, 0]) {
    let m = new T.Mesh(geometry, mat(c))
    m.position.set(...xyz)
    if (rot?.isQuaternion) m.quaternion.copy(rot)
    else if (rot.length) m.rotation.set(...rot)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const ball = (parent, c, pos, scale, rot = [0, 0, 0], segments = 24) => {
    if (!spheres.has(segments))
      spheres.set(segments, new T.SphereGeometry(1, segments, Math.max(5, Math.round(segments * 0.68))))
    let m = mesh(parent, spheres.get(segments), c, pos, rot)
    m.scale.set(...(typeof scale === 'number' ? [scale, scale, scale] : scale))
    return m
  }
  const cube = new T.BoxGeometry()
  const box = (parent, c, pos, size, rot) => {
    let m = mesh(parent, cube, c, pos, rot)
    m.scale.set(...size)
    return m
  }
  function taper(parent, c, a, b, w, w2 = w, n = 10) {
    const p = at(a).clone(),
      dir = at(b).clone().sub(p),
      len = dir.length(),
      k = (w2 / w).toFixed(3) + '-' + n
    if (!cylinders.has(k)) cylinders.set(k, new T.CylinderGeometry(w2 / w, 1, 1, n))
    const m = mesh(
      parent,
      cylinders.get(k),
      c,
      p.addScaledVector(dir, 0.5).toArray(),
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), dir.normalize()),
    )
    m.scale.set(w, len, w)
    return m
  }
  // Parallel-transport frames avoid twisting textures around a bend.
  function tube(parent, c, points, width = 1, ns = 24, nr = 10, squish = 1) {
    const line = new T.CatmullRomCurve3(points.map(at))
    if (typeof width === 'number' && squish === 1)
      return mesh(parent, new T.TubeGeometry(line, ns, width, nr, false), c)
    const frames = line.computeFrenetFrames(ns, false)
    const geom = surface(
      ns,
      nr,
      (u, v) => {
        let idx = Math.round(ns * u),
          w = typeof width === 'function' ? width(u) : width
        const q = line.getPointAt(u)
        q.addScaledVector(frames.normals[idx], w * Math.cos(TAU * v))
        q.addScaledVector(frames.binormals[idx], w * Math.sin(TAU * v) * squish)
        return q
      },
      true,
    )
    return mesh(parent, geom, c)
  }
  function surface(n, m, point, invert = false) {
    const p = [],
      uv = [],
      ids = [],
      geometry = new T.BufferGeometry()
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= m; k++) {
        const u = j / n,
          v = k / m,
          q = point(u, v)
        p.push(...(q.isVector3 ? q.toArray() : q))
        uv.push(u, v)
        if (j < n && k < m) {
          let a = j * (m + 1) + k,
            b = a + m + 1
          if (invert) ids.push(a, a + 1, b, b, a + 1, b + 1)
          else ids.push(a, b, a + 1, b, b + 1, a + 1)
        }
      }
    geometry.setIndex(ids)
    geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geometry.computeVertexNormals()
    return geometry
  }
  // Rings are specified as [x, centre height, centre z, half-height, half-width].
  function loft(parent, c, rings, n = 44, segments = 36) {
    const axis = new T.CatmullRomCurve3(rings.map((p) => new V(p[0], p[1], p[2])))
    const radius = new T.CatmullRomCurve3(rings.map((p, i) => new V(p[3], p[4], i * 3)))
    const g = surface(
      n,
      segments,
      (u, v) => {
        let q = axis.getPoint(u),
          a = radius.getPoint(u),
          theta = TAU * v
        return [q.x, q.y + Math.cos(theta) * Math.max(0.01, a.x), q.z + Math.sin(theta) * Math.max(0.01, a.y)]
      },
      true,
    )
    return mesh(parent, g, c)
  }
  function texture(width, height, paint, repeat = true, srgb = true) {
    let surface = document.createElement('canvas')
    surface.width = width
    surface.height = height
    let ctx = surface.getContext('2d')
    paint(ctx, width, height)
    let map = new T.CanvasTexture(surface)
    map.userData.local = true
    if (srgb) map.colorSpace = T.SRGBColorSpace
    if (repeat) map.wrapT = map.wrapS = T.RepeatWrapping
    map.anisotropy = 4
    return map
  }
  function oval(ctx, x, y, w, h, col, angle = 0) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, angle, 0, TAU)
    ctx.fillStyle = col
    ctx.fill()
  }
  function grain(ctx, W, H, amount = 22) {
    let p = ctx.getImageData(0, 0, W, H)
    for (let i = 0; i < p.data.length; i += 4) {
      let d = (random() - 0.5) * amount
      for (let k = 0; k < 3; k++) p.data[i + k] += d
    }
    ctx.putImageData(p, 0, 0)
  }
  const noise = texture(
    256,
    256,
    (c, w, h) => {
      c.fillStyle = '#888'
      c.fillRect(0, 0, w, h)
      grain(c, w, h, 185)
    },
    true,
    false,
  )
  noise.repeat.set(3, 3)
  function skin(color, roughness = 0.53, bumpScale = 0.05) {
    let key = 'skin' + color + '-' + roughness + '-' + bumpScale
    if (!M.has(key)) M.set(key, new T.MeshStandardMaterial({ color, roughness, bumpMap: noise, bumpScale }))
    return M.get(key)
  }
  function eye(parent, pos, scale, iris = '#bb8824', pupil = 0.65, rot = [0, 0, 0]) {
    const eye = group(parent, pos, rot)
    ball(eye, mat(iris, { roughness: 0.22 }), [0, 0, 0], [1, 1, 0.88], [], 28)
    ball(eye, mat('#100c0b', { roughness: 0.12 }), [0.02, 0, 0.682], [pupil * 0.74, 0.76, 0.257])
    ball(eye, '#ffffff', [-0.22, 0.32, 0.885], [0.125, 0.124, 0.068], [], 10).castShadow = false
    ball(eye, '#fffadb', [0.3, 0.135, 0.892], 0.057, [], 8).castShadow = false
    eye.scale.set(...(typeof scale === 'number' ? [scale, scale, scale] : scale))
    return eye
  }
  function combine(root, exclude = () => false) {
    // Collapse static objects by material. Moving anatomy stays on its own rig.
    root.updateWorldMatrix(true, true)
    const inv = root.matrixWorld.clone().invert(),
      groups = new Map()
    function visit(o) {
      if (exclude(o)) return
      if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) {
        if (!groups.has(o.material)) groups.set(o.material, [])
        groups.get(o.material).push(o)
      } else for (let c of o.children) visit(c)
    }
    visit(root)
    for (let [mat, parts] of groups) {
      if (parts.length < 3) continue
      let n = parts.reduce((sum, m) => sum + m.geometry.attributes.position.count, 0)
      let positions = new Float32Array(n * 3),
        normals = new Float32Array(n * 3),
        uvs = new Float32Array(n * 2)
      let ids = [],
        offset = 0,
        v = new V(),
        tr = new T.Matrix4(),
        nm = new T.Matrix3()
      for (let m of parts) {
        let g = m.geometry,
          p = g.attributes.position
        tr.multiplyMatrices(inv, m.matrixWorld)
        nm.getNormalMatrix(tr)
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i)
            .applyMatrix4(tr)
            .toArray(positions, (offset + i) * 3)
          if (g.attributes.normal)
            v.fromBufferAttribute(g.attributes.normal, i)
              .applyNormalMatrix(nm)
              .toArray(normals, (offset + i) * 3)
        }
        if (g.attributes.uv) uvs.set(g.attributes.uv.array, offset * 2)
        if (g.index) for (let ix of g.index.array) ids.push(ix + offset)
        else for (let i = 0; i < p.count; i++) ids.push(i + offset)
        offset += p.count
        m.removeFromParent()
      }
      const geom = new T.BufferGeometry()
      geom.setAttribute('position', new T.BufferAttribute(positions, 3))
      geom.setAttribute('normal', new T.BufferAttribute(normals, 3))
      geom.setAttribute('uv', new T.BufferAttribute(uvs, 2))
      geom.setIndex(ids)
      mesh(root, geom, mat)
    }
  }
  return {
    random,
    r,
    pick,
    mat,
    group,
    mesh,
    ball,
    box,
    taper,
    tube,
    surface,
    loft,
    texture,
    oval,
    grain,
    skin,
    eye,
    combine,
    noise,
  }
}
