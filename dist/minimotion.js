import { fair } from './mini-surface.js'
import { skeleton, bindScan } from './mini-joints.js'
import { scales } from './mini-scales.js'
import { frogs } from './mini-frogs.js'
import { arthropods } from './mini-arthropods.js'
import { bonePose } from './mini-bones.js'

const profiles = { ...scales, ...frogs, ...arthropods }
const rigs = new WeakMap()

// All primitives in a GLB share the same rig and clock, including detached
// eye, claw and antenna meshes. Skinned models retain the artist's weights.
export function poseMini(mesh, body, id, phase, w, h, d, mode) {
  const profile = profiles[id]
  if (!mode || !profile || mesh.isSkinnedMesh) return false
  fair(mesh, id)
  let rig = rigs.get(body)
  if (!rig) {
    rig = skeleton(body, w, h, d, profile)
    rigs.set(body, rig)
  }
  if (frogs[id] || id === 'firebelly') mesh.material.roughness = 0.51
  if (arthropods[id]) mesh.material.roughness = id === 'chafer' ? 0.343 : 0.55
  bindScan(mesh, body, rig, id)
  return true
}

export function caseMotion(actor, id) {
  const pose = rigs.get(actor.body)?.pose || bonePose(actor, id)
  if (pose) return (dt, t) => pose(t)
  return (dt, t) => actor.play(dt, t)
}

// Added toes, lenses and spines use the original skeleton and timeline.
export function fitDetail(mesh, body) {
  const rig = rigs.get(body)
  if (rig) bindScan(mesh, body, rig)
}
