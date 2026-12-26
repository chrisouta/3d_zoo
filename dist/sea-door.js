import { smooth, v } from './space.js'
import { Box3, Frustum, Matrix4 } from './three.module.min.js'

// All five galleries share a pair of automatic doors and a straight passage.
// The screen sits just behind the cedar trim, clear of the near clipping plane.
export const threshold = 34.46,
  approach = 41.48
export const screenAt = (x) => Math.sign(x) * Math.min(34.43, Math.abs(x) - 0.17)
export const opening = (x) => 2.84 * smooth(approach, 34.81, Math.abs(x))
export const gapWidth = (x) => Math.min(5.078, Math.max(0, 2 * opening(x) - 0.018))

const exits = [-1, 1].map(
  (s) => new Box3(v(s * threshold - 0.23, -0.12, -2.94), v(s * threshold + 0.23, 3.56, 2.94)),
)
const frustum = new Frustum(),
  clip = new Matrix4()
export function seesExterior(camera, room, x) {
  if (Math.abs(x) > threshold - 0.2) return true
  clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(room.matrixWorld)
  frustum.setFromProjectionMatrix(clip)
  return exits.some((exit) => frustum.intersectsBox(exit))
}

// A narrow gap in the doors can frame a long view down the walkway. Four
// planes through the eye and the opening bound the set of possible swimmers.
const corners = [v(), v(), v(), v()],
  centre = v(),
  localEye = v(),
  inverse = new Matrix4()
const edges = new Frustum().planes.slice(0, 4)
export function doorPlanes(camera, room) {
  const eye = camera.position
  localEye.copy(eye).applyMatrix4(inverse.copy(room.matrixWorld).invert())
  if (Math.abs(localEye.x) <= threshold) return null
  const x = screenAt(localEye.x),
    half = gapWidth(localEye.x) / 2 + 0.04
  centre.set(x, 1.71, 0).applyMatrix4(room.matrixWorld)
  for (let k = 0; k < 4; k++)
    corners[k].set(x, k < 2 ? -0.035 : 3.46, k === 0 || k === 3 ? -half : half).applyMatrix4(room.matrixWorld)
  for (let k = 0; k < 4; k++) {
    const plane = edges[k].setFromCoplanarPoints(eye, corners[k], corners[(k + 1) % 4])
    if (plane.distanceToPoint(centre) < 0) plane.negate()
  }
  return edges
}
