import { poseMini } from './minimotion.js'
import { landMotion } from './landmotion.js'

// Each anatomical rig owns its own movement, including its shadow pass.
// Animals with a clip or an exhibit controller must not be stretched a
// second time just because their mesh is currently holding a pose.
export function poseMesh(mesh, body, name, phase, w, h, d, mode, amount = 1) {
  if (!mode) return
  if (landMotion(mesh, body, name, phase, w, h, d, mode, amount)) return
  poseMini(mesh, body, name, phase, w, h, d, mode, amount)
}
