import * as T from './three.module.min.js'
import { TAU } from './space.js'

// Smooth a circular sequence in track space, not in world space. Keep the mean
// bone orientation of the source and the timing differences between joints.
// The copy is shared within a school. The original GLB and its data stay intact.
const loops = new WeakMap()
function seamless(clip, name, gain) {
  if (loops.has(clip)) return loops.get(clip)
  const copy = clip.clone()
  for (const track of copy.tracks) {
    if (track.times.length < 3) continue
    const width = track.getValueSize()
    const rotation = track.name.endsWith('.quaternion')
    const steps = Math.max(24, Math.round(clip.duration * 30))
    const sample = track.createInterpolant(new Float32Array(width))
    const data = new Float32Array(steps * width)
    const average = new Float64Array(width)
    for (let i = 0; i < steps; i++) {
      const row = sample.evaluate((i * clip.duration) / steps)
      let sign = 1
      if (rotation && i) {
        let projection = 0
        for (let k = 0; k < 4; k++) projection += data[k] * row[k]
        if (projection < 0) sign = -1
      }
      for (let k = 0; k < width; k++) {
        data[i * width + k] = row[k] * sign
        average[k] += (row[k] * sign) / steps
      }
    }
    const weights = [0.07, 0.24, 0.38, 0.24, 0.07]
    const values = new Float32Array((steps + 1) * width)
    const times = new Float32Array(steps + 1)
    // Keep fine fin articulation in the long flowing tail of the comet goldfish.
    let amplitude = name === 'goldfish' && /Fin|Gill|Jaw/.test(track.name) ? 0.88 : gain
    if (name === 'leatherback' && /Head|Jaw/.test(track.name)) amplitude = 0.54
    if (name === 'greathead' && /gill|eye/.test(track.name)) amplitude = 0.96
    if (name === 'neon' && /position/.test(track.name)) amplitude = 0.22
    for (let i = 0; i < steps; i++) {
      let norm = 0
      for (let k = 0; k < width; k++) {
        let local = 0
        for (let j = 0; j < 5; j++) local += weights[j] * data[((i + steps - 2 + j) % steps) * width + k]
        let value = average[k] + (local - average[k]) * amplitude
        values[i * width + k] = value
        if (rotation) norm += value * value
      }
      if (rotation && norm > 1e-10) {
        const scale = 1 / Math.sqrt(norm)
        for (let k = 0; k < width; k++) values[i * width + k] *= scale
      }
      times[i] = (clip.duration * i) / steps
    }
    times[steps] = clip.duration
    values.set(values.subarray(0, width), steps * width)
    track.times = times
    track.values = values
  }
  loops.set(clip, copy)
  return copy
}

// Convert an anatomical axis to the parent joint's own basis once. The bones
// may have mirrored parents or an exporter-specific up axis.
function joint(body, bone, x, y, z) {
  const basis = bone.parent.matrixWorld.clone().invert().multiply(body.matrixWorld)
  const axis = new T.Vector3(x, y, z).transformDirection(basis)
  if (basis.determinant() < 0) axis.negate()
  const neutral = bone.quaternion.clone()
  const q = new T.Quaternion()
  return (angle) => bone.quaternion.copy(neutral).premultiply(q.setFromAxisAngle(axis, angle))
}

function flatback(a) {
  // This scan has a rig, but the only authored clip acts on an empty node.
  // Recovery starts at the shoulder. The forearm pitches over before the
  // broad blade sweeps backwards. Hind paddles open on the outside of a turn.
  a.mixer?.stopAllAction()
  a.home.updateWorldMatrix(true, true)
  const hinge = (name, x, y, z) => joint(a.body, a.raw.getObjectByName(name + '_body_rig'), x, y, z)
  const neck = hinge('neckBase', 1, 0, 0),
    look = hinge('neckMid1', 0, 1, 0)
  const limbs = []
  for (const s of [-1, 1]) {
    const side = s < 0 ? '_R' : '_L'
    const upper = hinge('shoulder' + side, 0.05, 0.22, s)
    const elbow = hinge('ulna' + side, 0.03, s, 0.15)
    const palm = hinge('wrist' + side, 0.45, 0, s)
    const tip = hinge('hand' + side, 0.09, 0, s)
    const rear = hinge('thigh' + side, 0, s, 0.34)
    const ankle = hinge('ankle' + side, 1, 0, 0)
    limbs.push(({ beat, effort, turn }) => {
      const phase = beat + 0.16 * Math.sin(beat) + 0.12 * s * turn
      const drive = effort * (1 - 0.18 * s * turn)
      upper(0.244 + 0.636 * Math.sin(phase) * drive)
      elbow(0.116 - 0.38 * drive * Math.cos(phase - 0.071))
      palm(0.278 * drive * Math.sin(phase - 0.74))
      tip(0.121 * drive * Math.sin(phase - 1.11))
      rear(0.147 * s * turn + 0.073 * Math.cos(phase - 1.37))
      ankle(0.121 * Math.sin(phase + 2.53) + 0.094 * s * turn)
    })
  }
  return (state) => {
    neck(-0.066 * state.event + 0.041 * Math.cos(state.beat))
    look(0.102 * state.turn + 0.045 * Math.sin(state.clock * 0.69))
    for (const run of limbs) run(state)
  }
}

function manta(a) {
  a.home.updateWorldMatrix(true, true)
  const bends = []
  a.raw.traverse((bone) => {
    if (!bone.isBone) return
    const wing = bone.name.match(/^pectoral([LR])(\d+)_\d+/)
    const horn = bone.name.match(/^cephalic_fin(\d+)([LR])_\d+/)
    const gill = bone.name.match(/^gill(\d+)([LR])_\d+/)
    if (wing) {
      const s = wing[1] === 'L' ? 1 : -1,
        n = Number(wing[2])
      const angle = joint(a.body, bone, 0, 0.076, s)
      const amplitude = n === 1 ? 0.018 : n < 5 ? 0.112 : n < 9 ? 0.078 : 0.045
      bends.push(({ beat, effort, turn }) => {
        const local = beat - 0.185 * (n - 1) + s * 0.103 * turn
        angle(amplitude * ((1 - 0.088 * s * turn) * effort * Math.sin(local) + 0.165))
      })
    } else if (horn) {
      const s = horn[2] === 'L' ? 1 : -1,
        n = Number(horn[1])
      const curl = joint(a.body, bone, 1, 0.32 * s, 0.14 * s)
      bends.push(({ clock, event }) =>
        curl(0.057 * Math.cos(clock * 0.82 - n * 0.36 + s * 0.16) + 0.064 * event),
      )
    } else if (gill) {
      const open = joint(a.body, bone, 1, 0, 0)
      const lag = 0.49 * Number(gill[1])
      bends.push(({ clock }) => open(0.032 * (1 + Math.sin(2.61 * clock - lag))))
    }
  })
  return (state) => {
    for (const run of bends) run(state)
  }
}

// Add steering and feeding to the authored tracks. Save each animated local
// rotation before adding a gesture so a paused joint cannot accumulate drift.
function gestures(a) {
  const joints = []
  const { name, raw, body } = a
  a.home.updateWorldMatrix(true, true)
  function add(label, x, y, z, offset) {
    const bone = raw.getObjectByName(label)
    if (!bone) return
    const basis = bone.parent.matrixWorld.clone().invert().multiply(body.matrixWorld)
    const axis = new T.Vector3(x, y, z).transformDirection(basis)
    if (basis.determinant() < 0) axis.negate()
    const base = bone.quaternion.clone(),
      delta = new T.Quaternion()
    joints.push({
      clear() {
        bone.quaternion.copy(base)
      },
      apply(state) {
        base.copy(bone.quaternion)
        bone.quaternion.premultiply(delta.setFromAxisAngle(axis, offset(state)))
      },
    })
  }
  switch (name) {
    case 'turtle':
      add('Head003_02', 1, 0, 0, (s) => -0.095 * s.event + 0.028 * Math.cos(s.beat))
      add('Hind_L001_07', 0, 1, 0, (s) => -0.18 * s.turn + 0.067 * s.coast)
      add('Hind_R001_010', 0, 1, 0, (s) => -0.18 * s.turn - 0.067 * s.coast)
      break
    case 'leatherback':
      add('Head002_03', 1, 0, 0, (s) => -0.114 * s.event)
      add('Hind_L001_07', 1, 0.21, 0, (s) => 0.073 * s.turn + 0.058 * Math.sin(s.beat - 0.72))
      add('Hind_R001_010', 1, -0.21, 0, (s) => -0.073 * s.turn + 0.058 * Math.sin(s.beat - 0.91))
      break
    case 'kemp':
      add('Bone010_KR_Armature', 1, 0, 0, (s) => 0.112 * s.event - 0.026 * Math.cos(s.beat))
      add('Bone020_KR_Armature', 0, 1, 0, (s) => 0.081 * s.turn)
      add('Bone017_KR_Armature', 0, 1, 0, (s) => -0.141 * s.turn + 0.09 * s.coast)
      add('Bone023_KR_Armature', 0, 1, 0, (s) => -0.141 * s.turn - 0.09 * s.coast)
      break
    case 'painted':
      add('neckBase_9', 1, 0, 0, (s) => -0.104 * s.event)
      add('neckMid2_6', 0, 1, 0, (s) => 0.117 * s.turn)
      add('footL_28', 0, 1, 0, (s) => 0.146 * Math.cos(s.beat) - 0.125 * s.turn)
      add('footR_34', 0, 1, 0, (s) => -0.146 * Math.cos(s.beat + Math.PI) - 0.125 * s.turn)
      break
    case 'greatwhite':
      add('L_Fin129_29', 0, 0.213, 1, (s) => 0.09 * s.turn + 0.046 * s.coast)
      add('R_Fin132_32', 0, -0.213, 1, (s) => 0.09 * s.turn - 0.046 * s.coast)
      add('Jaw6_6', 1, 0, 0, (s) => 0.025 + 0.021 * Math.sin(s.clock * 2.15))
      break
    case 'mako':
      add('PFinL_34', 0, 1, 0, (s) => 0.167 * s.push + 0.054 * s.turn)
      add('PFinR_32', 0, 1, 0, (s) => -0.167 * s.push + 0.054 * s.turn)
      break
    case 'greathead':
      add('head_37', 0, 1, 0, (s) => 0.047 * Math.sin(s.beat + 0.35) + 0.035 * s.turn)
      add('gills_outL_28', 0, 1, 0, (s) => 0.033 * Math.sin(s.clock * 2.42))
      add('gills_outR_30', 0, 1, 0, (s) => -0.033 * Math.sin(s.clock * 2.42))
      break
    case 'blacktip':
      add('Head_Shark_Armature', 0, 1, 0, (s) => 0.064 * s.turn + 0.027 * Math.sin(s.beat - 0.83))
      break
    case 'rightwhale':
      add('Jaw_R_Whale_Armature', 1, 0, 0, (s) => 0.041 * s.event + 0.017 * s.coast)
      break
    case 'dolphin':
      add('flipperL_3', 0, 1, 0.32, (s) => 0.15 * s.push + 0.14 * s.turn)
      add('flipperR_5', 0, 1, -0.32, (s) => -0.15 * s.push + 0.14 * s.turn)
      add('head_01_2', 1, 0, 0, (s) => -0.068 * s.event + 0.015 * Math.cos(s.beat - 0.54))
      break
    case 'porpoise':
      add('flipperL_3', 0, 0.47, 1, (s) => 0.147 * s.turn + 0.055 * s.coast)
      add('flipperR_5', 0, -0.47, 1, (s) => 0.147 * s.turn - 0.055 * s.coast)
      break
    case 'bass':
      add('jaw_22', 1, 0, 0, (s) => 0.185 * s.event ** 2 + 0.023 * Math.sin(2.76 * s.clock))
      break
    case 'bluegill':
      add('jaw_22', 1, 0, 0, (s) => 0.045 * (1 + Math.sin(4.53 * s.clock)))
      add('fin_peckL_21', 0, 1, 0, (s) => 0.139 * Math.cos(1.34 * s.beat) + 0.065 * s.coast)
      add('fin_peckR_27', 0, 1, 0, (s) => 0.139 * Math.cos(1.34 * s.beat + 0.56) - 0.065 * s.coast)
      break
    case 'gar':
      add('head_32', 0, 1, 0, (s) => 0.054 * s.turn + 0.018 * s.coast * Math.cos(s.clock * 1.76))
      add('jaw_31', 1, 0, 0, (s) => 0.101 * s.event ** 3)
      break
    case 'striper':
      add('jaw_024', 1, 0, 0, (s) => 0.028 * (1 + Math.cos(3.28 * s.clock)))
      break
    case 'eel':
      add('head_14', 0, 1, 0, (s) => 0.042 * Math.sin(s.beat - 0.274) + 0.064 * s.turn)
      add('jaw_13', 1, 0, 0, (s) => 0.042 * (1 + Math.sin(s.clock * 2.83)))
      break
    case 'sturgeon':
      add('head_30', 1, 0, 0, (s) => 0.056 * s.event)
      add('jaw_29', 1, 0, 0, (s) => 0.11 * s.event * (0.6 + 0.4 * Math.cos(4.28 * s.clock)))
      break
    case 'goldfish':
      add('B_DEF_Jaw_03', 1, 0, 0, (s) => 0.136 * s.event * (0.53 + 0.47 * Math.sin(6.11 * s.clock)))
      add('B_DEF_Gill_L_00', 0, 1, 0, (s) => 0.043 * Math.sin(3.31 * s.clock))
      add('B_DEF_Gill_R_06', 0, 1, 0, (s) => -0.043 * Math.sin(3.31 * s.clock))
      break
  }
  return joints
}

// The angle identifies the open-flipper or tail-centred part of a stride.
// Spend extra time there during a glide without ever reversing the clip.
const holds = {
  turtle: [0.164, 0.171],
  leatherback: [0.073, 0.164],
  kemp: [0.497, 0.303],
  painted: [0.214, 0.24],
  porpoise: [0.269, 0.17],
  dolphin: [0.391, 0.321],
  bluewhale: [0.417, 0.376],
  rightwhale: [0.419, 0.28],
  greatwhite: [0.295, 0.237],
  reefshark: [0.482, 0.178],
  sturgeon: [0.33, 0.206],
}

export function aquaticRig(a, profile, sourceClip) {
  if (a.name === 'flatback') return flatback(a)
  if (a.name === 'manta') return manta(a)
  if (!a.mixer || !sourceClip) return null
  const loop = seamless(sourceClip, a.name, profile.gain)
  a.mixer.stopAllAction()
  const action = a.mixer.clipAction(loop)
  action.play()
  const duration = loop.duration
  const controls = gestures(a)
  const hold = holds[a.name]
  // Sample an absolute stroke phase. Background culling or changing frame
  // rate cannot restart the action or disconnect the tail from forward travel.
  return (state) => {
    for (const bone of controls) bone.clear()
    let beat = hold ? state.beat - hold[1] * Math.sin(state.beat - TAU * hold[0]) : state.beat
    // The green turtle flips its blade over abruptly during recovery. Give
    // that wrist rotation time to finish before extending the flipper.
    if (a.name === 'turtle') beat -= 0.118 * Math.sin(2 * (beat - TAU * 0.617))
    const cycle = beat / (TAU * (profile.beats || 1))
    action.time = (cycle - Math.floor(cycle)) * duration
    a.mixer.update(0)
    for (const bone of controls) bone.apply(state)
  }
}

// The source koi was scanned in a tight U-turn. Its centreline lies in the
// horizontal plane. Unwind the centreline before applying a swimming wave,
// then normalise the resulting nose-to-tail length to the catalogue length.
// One local geometry is shared by the entire shoal and disposed with it.
const straightCarp = new WeakMap()
export function unwindCarp(a) {
  a.home.updateWorldMatrix(true, true)
  const toBody = a.body.matrixWorld.clone().invert()
  a.raw.traverse((m) => {
    if (!m.isMesh) return
    let result = straightCarp.get(m.geometry)
    if (!result) {
      const curve = new T.CatmullRomCurve3(
        [
          [-0.115, 0.552],
          [-0.008, 0.415],
          [0.109, 0.269],
          [0.177, 0.163],
          [0.222, 0.042],
          [0.231, -0.055],
          [0.209, -0.142],
          [0.163, -0.224],
          [0.091, -0.311],
          [0.006, -0.376],
          [-0.121, -0.436],
          [-0.227, -0.472],
          [-0.338, -0.498],
        ].map(([x, z]) => new T.Vector3(x, 0, z)),
      )
      curve.arcLengthDivisions = 512
      const samples = curve.getSpacedPoints(256)
      const length = curve.getLength()
      const tangent = samples.map((_, j) => curve.getTangentAt(j / 256))
      const transform = toBody.clone().multiply(m.matrixWorld)
      const inverse = transform.clone().invert()
      const source = m.geometry.attributes
      const count = source.position.count
      const positions = new Float32Array(count * 3),
        normals = new Float32Array(count * 3)
      const p = new T.Vector3(),
        n = new T.Vector3()
      for (let j = 0; j < count; j++) {
        p.fromBufferAttribute(source.position, j).applyMatrix4(transform).divideScalar(a.d)
        n.fromBufferAttribute(source.normal, j).transformDirection(transform)
        const height = p.y
        p.y = 0
        let hit = 0,
          best = Infinity
        for (let i = 0; i < samples.length; i++) {
          const distance = p.distanceToSquared(samples[i])
          if (distance < best) {
            best = distance
            hit = i
          }
        }
        const axis = tangent[hit]
        p.sub(samples[hit])
        const axial = -((length * hit) / 256 + p.dot(axis))
        p.set(-p.x * axis.z + p.z * axis.x, height, axial).toArray(positions, j * 3)
        n.set(-n.x * axis.z + n.z * axis.x, n.y, -n.dot(axis))
          .transformDirection(inverse)
          .toArray(normals, j * 3)
      }
      const bound = new T.Box3().setFromArray(positions)
      const size = bound.getSize(new T.Vector3())
      const pivot = bound.getCenter(new T.Vector3())
      pivot.y = bound.min.y
      for (let j = 0; j < count; j++) {
        p.fromArray(positions, 3 * j)
          .sub(pivot)
          .multiplyScalar(a.d / size.z)
          .applyMatrix4(inverse)
          .toArray(positions, 3 * j)
      }
      const geometry = m.geometry.clone()
      geometry.userData = { ...geometry.userData, shared: false }
      geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
      geometry.setAttribute('normal', new T.BufferAttribute(normals, 3))
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()
      result = { geometry, width: size.x / size.z, height: size.y / size.z }
      straightCarp.set(m.geometry, result)
    }
    m.geometry = result.geometry
    a.w = result.width * a.d
    a.h = result.height * a.d
  })
}
