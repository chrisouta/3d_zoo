// A small rest-pose skeleton for specimens supplied as a single scan. Joints
// are measured in the aligned front, side and dorsal projections. Rest weights
// are computed only when the mesh is loaded, never per frame.
import * as T from './three.module.min.js'
import { v, clamp, smooth } from './space.js'

const skins = new WeakMap()

function weightedSurface(mesh, transform, masks, width, depth, cache) {
  const src = mesh.geometry
  const cached = skins.get(src)
  if (cache && cached) return cached
  const { position, normal } = src.attributes
  const n = position.count
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(3 * n), 3)
  const norm = new T.BufferAttribute(new Float32Array(3 * n), 3)
  const index = new T.Uint16BufferAttribute(new Uint16Array(4 * n), 4)
  const weight = new T.BufferAttribute(new Float32Array(4 * n), 4)
  const p = v(),
    u = v(),
    delta = v()
  const normalMatrix = new T.Matrix3().getNormalMatrix(transform)
  const ids = new Uint16Array(4),
    values = new Float32Array(4)
  const skin = mesh.isSkinnedMesh
  const morph = mesh.morphTargetInfluences
  if (skin) mesh.skeleton.update()
  for (let j = 0; j < n; j++) {
    // The local frame is one body height. Translating and rotating it as
    // a whole in the enclosure does not change the joint weights.
    if (skin || morph) mesh.getVertexPosition(j, p)
    else p.fromBufferAttribute(position, j)
    if (normal) {
      u.fromBufferAttribute(normal, j)
      if (skin) {
        delta.fromBufferAttribute(position, j).add(u)
        mesh.applyBoneTransform(j, delta)
        u.subVectors(delta, p)
      }
      u.applyNormalMatrix(normalMatrix)
      norm.setXYZ(j, u.x, u.y, u.z)
    }
    p.applyMatrix4(transform)
    pos.setXYZ(j, p.x, p.y, p.z)
    const x = p.x / width,
      y = p.y,
      z = p.z / depth
    // Paint the small distal bones first. A feathered edge shares its
    // residual weight with its parent. Retain up to four influences.
    let remaining = 1,
      used = 0
    for (let i = masks.length - 1; i > 0 && used < 3 && remaining > 0.00001; i--) {
      const k = clamp(masks[i](x, y, z, mesh, j))
      if (k < 0.00001) continue
      ids[used] = i
      values[used++] = k * remaining
      remaining *= 1 - k
    }
    ids[used] = 0
    values[used++] = remaining
    for (; used < 4; used++) {
      ids[used] = 0
      values[used] = 0
    }
    index.setXYZW(j, ...ids)
    weight.setXYZW(j, ...values)
  }
  geo.setAttribute('position', pos)
  geo.setAttribute('skinIndex', index)
  geo.setAttribute('skinWeight', weight)
  for (const key of ['uv', 'uv1', 'uv2', 'color']) {
    if (src.attributes[key]) geo.setAttribute(key, src.attributes[key].clone())
  }
  if (src.index) geo.setIndex(src.index.clone())
  if (transform.determinant() < 0) {
    if (!geo.index) geo.setIndex(Array.from({ length: n }, (_, i) => i))
    const a = geo.index.array
    for (let i = 0; i < a.length; i += 3) {
      const k = a[i]
      a[i] = a[i + 1]
      a[i + 1] = k
    }
  }
  if (normal) geo.setAttribute('normal', norm)
  else geo.computeVertexNormals()
  if (cache) {
    skins.set(src, geo)
    geo.userData.shared = true
    const release = () => {
      geo.dispose()
      skins.delete(src)
      src.removeEventListener('dispose', release)
    }
    src.addEventListener('dispose', release)
  }
  return geo
}

export function sculpt({ name, body, raw, w, h, d, mixer }, design) {
  // The cache belongs to the source mesh. All members of a herd share
  // its reference pose, independent of their individual behaviour clocks.
  if (mixer) mixer.setTime(0)
  const root = new T.Group(),
    bones = [],
    masks = [],
    centres = []
  const width = w / h,
    depth = d / h
  const joints = {}
  const add = (id, xyz, mask, parent = 'base') => {
    const bone = new T.Bone()
    bone.name = id
    const [x, y, z] = xyz
    const center = v(x * width, y, z * depth)
    const pivot = joints[parent]
    bone.position.copy(center)
    if (pivot) {
      pivot.add(bone)
      bone.position.sub(centres[bones.indexOf(pivot)])
    } else root.add(bone)
    bone.rotation.order = 'YXZ'
    joints[id] = bone
    masks.push(mask)
    bones.push(bone)
    centres.push(center)
    return bone
  }
  add('base', [0, 0, 0], null)
  const animate = design(add, joints)
  root.updateMatrixWorld(true)
  const rig = new T.Skeleton(bones)
  const meshes = []
  raw.traverse((m) => {
    if (m.isMesh) meshes.push(m)
  })
  body.updateWorldMatrix(true, true)
  body.updateMatrixWorld(true)
  const local = new T.Matrix4().makeScale(1 / h, 1 / h, 1 / h).multiply(body.matrixWorld.clone().invert())
  for (const mesh of meshes) {
    const geometry = weightedSurface(
      mesh,
      local.clone().multiply(mesh.matrixWorld),
      masks,
      width,
      depth,
      mesh.geometry.userData.shared,
    )
    const result = new T.SkinnedMesh(geometry, mesh.material)
    result.name = name + ' / ' + mesh.name
    result.frustumCulled = false
    result.castShadow = mesh.castShadow
    result.receiveShadow = mesh.receiveShadow
    result.bind(rig, new T.Matrix4())
    root.add(result)
  }
  // For a captured pose, detach the original node tree so a previous clip
  // cannot write to the new joints. Imported geometry stays with its loader.
  if (mixer) mixer.stopAllAction()
  if (raw !== body) raw.removeFromParent()
  else
    for (const m of meshes) {
      m.removeFromParent()
      if (!m.geometry.userData.shared) m.geometry.dispose()
    }
  root.scale.setScalar(h)
  body.add(root)
  return animate
}

// C2 continuous changes of attention with a hold at each target. Values are
// radians or fractions of the action. The holds intentionally have unequal lengths.
export function curve(t, duration, keys) {
  t = t - duration * Math.floor(t / duration)
  for (let i = 2; i < keys.length; i += 2) {
    if (t > keys[i]) continue
    let u = (t - keys[i - 2]) / (keys[i] - keys[i - 2])
    u = u * u * u * (10 + u * (6 * u - 15))
    return keys[i - 1] + u * (keys[i + 1] - keys[i - 1])
  }
  return keys.at(-1)
}
export function event(t, period, on, attack, hold, release) {
  t -= on
  t -= period * Math.floor(t / period)
  return smooth(0, attack, t) * smooth(attack + hold + release, attack + hold, t)
}
export function clock(phase, period, pace = 1) {
  const rate = pace * (1 + 0.056 * Math.sin(phase * 17.82))
  return (t) => t * rate + phase * period
}
