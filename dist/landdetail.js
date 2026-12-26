import * as T from './three.module.min.js'
import { struthio } from './struthio.js'
import { landMotion } from './landmotion.js'
import { finishSurface } from './landfinish.js'
import { sculpt, graySquirrel } from './landsculpt.js'
import { ocular } from './landeyes.js'
import { plates } from './landplates.js'
import { details } from './landfeatures.js'
import { plumage } from './landplumage.js'
import { plumeAtlas } from './landforms.js'
import { coats } from './landtraits.js'
import { refine, polish } from './landpatch.js'
import { surface, coat, grainCoordinates, barbules } from './landcover.js'

const prepared = new WeakMap()
function build(rig, m, recipe, main) {
  let source = m.geometry
  const known = prepared.get(source)
  if (known) return known
  const s = surface(rig, m)
  if (main) source = sculpt(s, source, rig, m)
  if (rig.name === 'squirrel') graySquirrel(s, source)
  const fixed = polish(source)
  source.setAttribute('coatLocal', grainCoordinates(s, recipe))
  const bend = source.index.count < 32000 ? 0.91 : 0
  const shape = refine(source, bend, fixed)
  const tufts = recipe.count ? coat(s, recipe) : null
  const eyes = (rig.name === 'cassowary' ? !main : main) ? ocular(s, rig.name) : null
  const relief = main ? plates(s, rig.name) || details(s, rig.name) : null
  const plumes = main ? plumage(s, rig.name) : null
  const parts = { shape, tufts, eyes, relief, plumes }
  prepared.set(m.geometry, parts)
  return parts
}
function animate(rig, m) {
  const { body, name, phase, w, h, d, opt } = rig
  if (!m.isSkinnedMesh && !opt.profile && opt.motion !== false) {
    m.updateWorldMatrix(true, false)
    landMotion(m, body, name, phase, w, h, d, 'idle', opt.strength)
  }
}
function add(rig, m, geometry, material) {
  const part = m.isSkinnedMesh ? new T.SkinnedMesh(geometry, material) : new T.Mesh(geometry, material)
  rig.body.add(part)
  if (m.isSkinnedMesh) {
    part.bind(m.skeleton, new T.Matrix4())
    part.frustumCulled = false
  } else part.scale.setScalar(rig.d)
  part.receiveShadow = true
  animate(rig, part)
  return part
}
function dress(rig, m, recipe, main) {
  const { shape, tufts, eyes, relief, plumes } = build(rig, m, recipe, main)
  m.geometry = shape
  if (!shape.hasAttribute('landWeights')) animate(rig, m)
  const mat = m.material
  if (rig.name === 'squirrel') {
    mat.vertexColors = true
    mat.map = null
  }
  mat.flatShading = false
  mat.roughness = recipe.roughness
  finishSurface(m, recipe.grain, rig.d, recipe.channels)
  if (plumes)
    add(
      rig,
      m,
      plumes,
      new T.MeshStandardMaterial({
        name: mat.name,
        vertexColors: true,
        roughness: 0.82,
        map: plumeAtlas(),
        alphaTest: 0.31,
        side: T.DoubleSide,
      }),
    )
  if (relief)
    add(
      rig,
      m,
      relief,
      new T.MeshStandardMaterial({ name: mat.name, vertexColors: true, roughness: recipe.roughness }),
    )
  if (eyes)
    add(rig, m, eyes, new T.MeshStandardMaterial({ name: mat.name, vertexColors: true, roughness: 0.27 }))
  if (tufts) {
    const skin = new T.MeshStandardMaterial({
      name: mat.name,
      vertexColors: true,
      map: mat.map,
      color: mat.color,
      roughness: recipe.roughness,
      alphaTest: mat.alphaTest,
    })
    skin.color.multiplyScalar(1.6)
    add(rig, m, tufts, skin)
    if (recipe.bird) barbules(skin)
  }
}
export function dressLand(rig) {
  if (rig.name === 'ostrich') return struthio(rig)
  const recipe = coats[rig.name]
  if (!recipe) return
  const { raw, body, mixer } = rig
  const saved = mixer?.time
  if (mixer) mixer.setTime(0)
  body.updateMatrixWorld(true)
  const meshes = []
  raw.traverse((m) => {
    if (m.isMesh) meshes.push(m)
  })
  const main = recipe.part || 0
  for (let i = 0; i < meshes.length; i++) {
    const m = meshes[i]
    if (i === main) dress(rig, m, recipe, true)
    else if (i === recipe.secondary)
      dress(rig, m, recipe.wing || { ...recipe, count: 0, channels: [0, 0.11, 0.44, 0.45] }, false)
    else if (
      /eye/i.test(m.material.name) ||
      ['rabbit', 'deer', 'sheep', 'donkey', 'armadillo', 'panda', 'tasmanian', 'wombat'].includes(rig.name)
    ) {
      m.material.roughness = 0.24
      if (['armadillo', 'deer', 'sheep', 'rabbit', 'donkey', 'panda'].includes(rig.name))
        m.material.color.setHex(0x291e16)
      else m.material.color.multiplyScalar(0.72)
      if (rig.name === 'panda' || rig.name === 'kookaburra') m.visible = false
    }
  }
  if (mixer) {
    mixer.setTime(saved)
    body.updateMatrixWorld(true)
  }
}
