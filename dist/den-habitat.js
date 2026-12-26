import * as T from './three.module.min.js'
import { catalog } from './catalog.js'
import { animal } from './specimen.js'
import { burrow, excavate } from './den-earth.js'
import { furnish } from './den-lining.js'

const settings = {
  meerkat: {
    seed: 374,
    side: 1,
    width: 1.027,
    height: 0.724,
    depth: 0.638,
    passage: 0.191,
    soil: 0x9b5031,
    dust: 0xefbd7e,
    occupants: [
      [0.031, 0.162, -0.234, 1, 0.053],
      [-0.191, 0.047, 0.657, 0.841, 0.04, 'low'],
      [0.245, -0.003, -1.019, 0.74, 0.62, 'low'],
    ],
    cameras: [
      [[0.076, 0.201, 0.798], [0.025, 0.137, 0.13], 33.65],
      [[-0.295, 0.142, 0.63], [-0.087, 0.14, 0.09], 36.2],
    ],
    key: [-0.319, 0.608, 0.547, 1.93],
    rim: [0.56, 0.356, -0.196, 0.543],
    light: 0xffeddb,
  },
  wombat: {
    seed: 437,
    side: -1,
    width: 1.164,
    height: 0.868,
    depth: 0.873,
    passage: 0.341,
    soil: 0x794737,
    dust: 0xc39c7b,
    occupants: [[0.024, 0.029, -0.82, 1, 0.799]],
    cameras: [
      [[0.31, 0.316, 0.976], [-0.027, 0.239, 0.102], 46],
      [[-0.769, 0.321, 0.713], [-0.194, 0.285, 0.221], 47],
    ],
    key: [-0.412, 0.691, 0.703, 4.335],
    rim: [0.362, 0.491, -0.32, 1.41],
    light: 0xffedd7,
  },
  rabbit: {
    seed: 631,
    side: -1,
    width: 0.988,
    height: 0.706,
    depth: 0.581,
    passage: 0.201,
    soil: 0x644032,
    dust: 0xcdaa83,
    occupants: [
      [0.119, 0.061, -0.789, 1, 0.169],
      [-0.193, 0.083, 0.392, 0.627, 0.53],
      [-0.382, -0.056, 0.415, 0.533, 0.765],
    ],
    cameras: [
      [[0.29, 0.257, 0.836], [-0.047, 0.143, 0.07], 39],
      [[-0.388, 0.196, 0.677], [-0.118, 0.153, 0.113], 39],
    ],
    key: [-0.315, 0.525, 0.541, 2.184],
    rim: [0.328, 0.379, -0.295, 0.614],
    light: 0xfff6e5,
  },
  badger: {
    seed: 147,
    side: 1,
    width: 1.113,
    height: 0.637,
    depth: 0.776,
    passage: 0.275,
    soil: 0x4e3b32,
    dust: 0xb3956a,
    occupants: [[0.058, 0.061, -0.903, 1, 0.354]],
    cameras: [
      [[0.211, 0.219, 0.889], [0, 0.097, 0.065], 37],
      [[-0.341, 0.199, 0.774], [-0.132, 0.103, 0.155], 29],
    ],
    key: [-0.421, 0.546, 0.547, 1.957],
    rim: [0.309, 0.413, -0.306, 0.698],
    light: 0xffeed9,
  },
}
function lights(scene, p) {
  const [x, y, z, power] = p.key
  const key = new T.SpotLight(p.light, power, 2.52, 1.096, 0.782, 1.637)
  key.position.set(x, y, z)
  key.target.position.set(0.03, 0.065, -0.191)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.near = 0.042
  key.shadow.camera.far = 2.53
  key.shadow.bias = -0.00032
  key.shadow.normalBias = 0.0028
  scene.add(key, key.target)
  const [u, v, w, intensity] = p.rim
  const rim = new T.PointLight(0xb9dbff, intensity, 1.46, 1.53)
  rim.position.set(u, v, w)
  scene.add(rim)
}
async function resident(scene, id, [x, z, yaw, scale, phase, pose]) {
  const home = new T.Group()
  home.position.set(x, id === 'meerkat' ? -0.001 : id === 'wombat' ? -0.006 : -0.003, z)
  home.rotation.y = yaw
  scene.add(home)
  const low = pose === 'low'
  const a = await animal(home, id, catalog[id].size * scale, {
    noBase: id !== 'meerkat',
    low,
    tailSide: x > 0 ? -1 : 1,
    phase,
    brightness: id === 'wombat' || id === 'rabbit' ? 1.61 : 1,
    motion: 'idle',
    shadow: true,
  })
  // The close lens resolves whiskers and strands. Tame the additional
  // distance-oriented coat relief, preserving the original skin's grain.
  a.raw.traverse((m) => {
    if (!m.isMesh) return
    const mat = m.material
    if (mat.normalMap) mat.normalScale.multiplyScalar(0.47)
    const source = mat.onBeforeCompile
    mat.onBeforeCompile = (shader, ...args) => {
      source.call(mat, shader, ...args)
      const grain = shader.uniforms.coatScale?.value
      if (grain) grain.z = Math.min(grain.z, 0.00055)
    }
  })
  return (dt, t) => a.play(dt, t)
}
export async function habitat(scene, id) {
  const p = settings[id]
  const field = burrow(p)
  lights(scene, p)
  if (id === 'wombat' || id === 'badger' || id === 'meerkat') {
    const bounce = new T.PointLight(
      0xffe9cf,
      id === 'wombat' ? 0.835 : id === 'meerkat' ? 0.47 : 0.364,
      1.56,
      1.42,
    )
    bounce.position.set(id === 'meerkat' ? 0.24 : -0.31, 0.27, 0.831)
    scene.add(bounce)
  }
  const actors = Promise.all(p.occupants.map((row) => resident(scene, id, row)))
  excavate(scene, p, field)
  const life = furnish(scene, id, p, field)
  const play = await actors
  const cameras = p.cameras.map(([eye, target, fov]) => ({ eye, target, fov }))
  return {
    cameras,
    update(dt, t) {
      for (const fn of play) fn(dt, t)
      life?.(dt, t)
    },
  }
}
