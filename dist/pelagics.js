import * as T from './three.module.min.js'
import { time, PI, TAU, rng, group, deferHidden, v, lite, geometry, instances, matrix } from './space.js'
import { catalog } from './catalog.js'
import { animal, asset, fit } from './specimen.js'
import { medusa } from './medusa.js'
import { underwater } from './caustic.js'
import { swimming } from './waterlife.js'
import { current } from './currents.js'
import { aquaticRig, unwindCarp } from './flippers.js'
import { aquaticPose } from './aquaticmotion.js'
import { aquaticSurface } from './reefmesh.js'
import { aquaticFeatures } from './marinefeatures.js'
import { aquaticFinish } from './marinefinish.js'

export async function shoal(block, tank, spec, s, k) {
  const { id, num, opt, side } = s
  const deep = spec.deep,
    compact = !!opt.little,
    bottom = !!opt.bottom
  const life = swimming[id],
    size = catalog[id].size
  const n = lite && num > 5 ? Math.ceil(num * 0.68) : num
  const drifts = id === 'jelly' || id === 'seahorse'
  const leader = rng(3173 + k * 2671)(0, TAU)
  const action = fit[id]?.[3] ?? -1
  const source = action >= 0 ? (await asset(id)).animations[action] : null
  const swimmers = await Promise.all(
    Array.from({ length: n }, async (_, j) => {
      const home = deferHidden(group(tank))
      const primary = j === 0
      const r = rng(487 + k * 152717 + j * 172365)
      const phase = r(),
        length = size * (primary ? 1 : r(0.693, 0.986))
      let a, rig, pose
      if (id === 'jelly') a = medusa(home, length, phase)
      else {
        a = await animal(home, id, length, {
          noBase: true,
          shadow: false,
          water: true,
          motion: false,
          phase,
          brightness: opt.brightness || (deep ? 1.4 : 1.16),
          tint:
            id === 'kingcrab'
              ? new T.Color(1.53, 0.56, 0.34)
              : id === 'koi' && !primary
                ? [0xfbeacf, 0xffd2a2, 0xebf0ff, 0xf4e9cf][j % 4]
                : 0xffffff,
        })
        if (id === 'koi') unwindCarp(a)
        const surfaces = aquaticSurface(a)
        aquaticFeatures(a, surfaces)
        rig = aquaticRig(a, life, source)
        pose = aquaticPose(a, life)
        aquaticFinish(a)
        a.raw.traverse((m) => {
          if (m.material)
            underwater(
              m.material,
              spec.fresh,
              deep ? 0.82 : compact ? 0.71 : 1,
              deep ? 0.33 : compact ? 2.59 : 1.25,
              true,
            )
        })
      }
      const steer = current(home, spec, a, s, life, k, j, n, phase, leader, length / size)
      // Route position feeds the camera and labels every frame. Bone poses
      // use the absolute stroke phase and are only needed after visibility.
      let state = steer(time.value)
      function sample() {
        if (id === 'jelly') a.play(0, time.value, state)
        else {
          rig?.(state)
          pose(state)
        }
      }
      sample()
      home.userData.link = id
      const record = block.locate(
        id,
        home,
        primary,
        v(0, a.h * 0.5, id === 'manta' ? a.d * 0.154 : id === 'eagleray' ? a.d * 0.235 : 0),
        v(a.w, a.h, a.d),
        { tank, sea: true, compact, side, pitch: bottom ? 0.61 : drifts ? 0.14 : 0.068, drifts, bottom },
      )
      record.sample = sample
      return (dt, t) => {
        state = steer(t)
      }
    }),
  )
  block.onFrame((dt, t) => {
    for (const swim of swimmers) swim(dt, t)
  })
}
// Small forage fish. The school swims in one instanced draw and shears as it turns.
export function bait(tank, spec, n) {
  const r = rng(17932 + n),
    deep = spec.deep,
    fresh = spec.fresh
  let p = [],
    ix = [],
    c = []
  const cols = [new T.Color(0x395464), new T.Color(0x7ca3aa), new T.Color(0xb6c9c7), new T.Color(0x769698)]
  for (let [j, [z, b]] of [
    [-0.47, 0.015],
    [-0.34, 0.064],
    [0.022, 0.128],
    [0.3, 0.101],
    [0.47, 0.003],
  ].entries()) {
    for (let s = 0; s < 8; s++) {
      let a = (s * PI) / 4
      p.push(Math.sin(a) * b * 0.53, Math.cos(a) * b, z)
      let col = cols[Math.floor(Math.min(s, 8 - s) * 0.745)]
      c.push(col.r, col.g, col.b)
      if (j) {
        let i = j * 8 + s,
          l = j * 8 + ((s + 1) % 8)
        ix.push(i - 8, l - 8, i, l - 8, l, i)
      }
    }
  }
  p.push(0, -0.123, -0.664, 0, 0.123, -0.664, 0, 0, -0.528, 0, 0.032, -0.403, 0, -0.032, -0.403)
  c.push(...Array(15).fill(0.32))
  ix.push(40, 44, 42, 42, 44, 43, 42, 43, 41)
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.31,
    metalness: 0.29,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.t = time
    s.vertexShader =
      'uniform float t;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   float phase=instanceMatrix[3].x*1.52+instanceMatrix[3].z;
   float wave=phase+t*(8.4+1.37*sin(phase))+position.z*5.7;
   float turn=smoothstep(.027,.669,-position.z);
   transformed.x+=.111*sin(wave)*turn;
   transformed.z+=.021*turn*turn*abs(sin(wave));
   transformed.y+=.375*sin(t*.73+phase)+.093*cos(t*1.07+phase*2.37);
  `,
      )
  }
  underwater(mat, fresh, 0.57, 0.72, true)
  const geom = geometry({ p, c, ix })
  const count = lite ? 6 : spec.vault ? 7 : deep ? 27 : 16,
    groups = []
  for (let j = 0; j < count; j++) {
    let items = [],
      size = spec.vault ? r(0.196, 0.359) : deep ? r(0.16, 0.417) : r(0.073, 0.173),
      amount = lite ? 32 : r(51, 189)
    for (let k = 0; k < amount; k++) {
      let x = r(-1, 1),
        y = r(-1, 1),
        z = r(-1, 1)
      let s = size * r(0.54, 1)
      if (x * x + y * y + z * z > 1) continue
      items.push(matrix(x * size * 3, y * size * 4.12, z * size * 15.7, s, s, s, r(-0.198, 0.19)))
    }
    let node = instances(tank, geom, mat, items, false, true),
      direction = j % 3 ? 1 : -1
    groups.push([
      node,
      deep ? r(-19, 19) : r(-21, 21),
      spec.vault ? r(0.69, 3.6) : r(deep ? -4 : fresh ? 1.52 : 0.57, deep ? 13 : fresh ? 3.43 : 5.75),
      -spec.d * r(0.34, fresh ? 0.75 : 0.83),
      direction,
      r(0.16, 0.423),
    ])
  }
  return (dt, t) => {
    for (let [node, x, y, z, dir, speed] of groups) {
      let a = (t + 0.91 * Math.sin(t * 0.29 + z)) * speed * 0.11 + x
      node.position.set(x + dir * Math.sin(a) * 8, y + Math.sin(t * 0.29 + x) * 0.32, z + Math.cos(a) * 2)
      node.rotation.y = Math.atan2(dir * Math.cos(a) * 8, -Math.sin(a) * 2)
    }
  }
}
