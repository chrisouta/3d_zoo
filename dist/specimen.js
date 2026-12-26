import { strigidae } from './owls.js'
import { hasPortrait } from './portraits.js'
import { naturalist } from './naturalist.js'
import { penguinColony } from './penguins.js'
import { calibrations } from './measurements.js'
import { fringedLeafFrog } from './fringed.js'
import { jumpingSpider } from './salticid.js'
import { odobenus } from './odobenus.js'
import { ailurus } from './ailurus.js'
import { landAnimator } from './landmotion.js'
import { dressLand } from './landdetail.js'
import { finishMini } from './mini-detail.js'
import { arrangeBehaviour } from './behaviour.js'
import { poseMesh } from './motion.js'
import * as T from './three.module.min.js'
import { GLTFLoader, MeshoptDecoder, cloneRig } from './lib/loaders.js'
import { bounds } from './bounds.js'
import { DEG, group, shade } from './space.js'
// Positive Z points to the muzzle. Axis and fraction specify the length being measured.
// Shoulder heights and head-body lengths refer to the anatomical measurement, excluding the tail.
export const fit = {
  ...calibrations,
  agama: [180, 'z', 1.105],
  golden: [0, 'z', 0.84],
  seal: [0, 'z', 1, -1],
  flatback: [0, 'z', 0.737, 0],
  leatherback: [0, 'z', 0.662, 0],
  sturgeon: [0, 'z', 1, 0],
  narwhal: [0, 'z', 0.693],
  kingcrab: [90, 'z', 1],
  greatwhite: [0, 'z', 1, 1],
  whaleshark: [0, 'z', 1],
  greathead: [0, 'z', 1, 0],
  manta: [0, 'x', 1],
  orca: [90, 'x', 1],
  dolphin: [0, 'z', 1, 0],
  bluewhale: [0, 'z', 1, 0],
  rightwhale: [0, 'z', 1, 0],
  turtle: [0, 'z', 0.681, 0],
  reefshark: [90, 'x', 1, 0],
  blacktip: [-90, 'x', 1, 0],
  mako: [-90, 'x', 1, 0],
  porpoise: [0, 'z', 1, 0],
  koi: [-90, 'x', 1],
  tang: [90, 'x', 1],
  lunulata: [-90, 'x', 0.91],
  seahorse: [90, 'y', 1],
  neon: [0, 'z', 1, 0],
  butterflyfish: [-90, 'x', 1],
  clown: [90, 'x', 1],
  limulus: [0, 'z', 1],
  gar: [0, 'z', 1, 0],
  bass: [0, 'z', 1, 0],
  bluegill: [0, 'z', 1, 0],
  eel: [0, 'z', 1.16, 0],
  pumpkinseed: [0, 'z', 1, 0],
  striper: [0, 'z', 1, 0],
  painted: [0, 'z', 0.65, 0],
  giraffe: [-90, 'y', 1],
  giraffe2: [-90, 'y', 1, 1],
  zebra: [0, 'y', 0.746],
  rhino: [90, 'y', 0.91],
  gazelle: [0, 'y', 0.57],
  buffalo: [0, 'y', 0.99],
  hog: [0, 'y', 0.92],
  eleaf: [90, 'y', 0.93, 0],
  calf: [0, 'y', 0.92],
  hippo: [0, 'y', 0.79],
  hippo2: [90, 'y', 0.92],
  flamingo: [0, 'y', 1],
  lion: [0, 'y', 0.73],
  lioness: [0, 'y', 0.8],
  leopard: [0, 'z', 0.67],
  tiger: [0, 'z', 0.67],
  hyena: [0, 'y', 0.92],
  cub: [0, 'y', 0.825],
  dc: [0, 'y', 0.68],
  wolfrest: [90, 'x', 0.72, 0],
  lemur: [0, 'z', 0.88],
  capybara: [0, 'y', 0.899, 0],
  fox: [0, 'z', 0.64],
  macaque: [0, 'y', 1.05],
  tokay: [180, 'z', 1.025],
  flying: [180, 'z', 1.205],
  tigerfrog: [22, 'z', 0.89],
  poison: [104, 'x', 0.83],
  chameleon: [0, 'x', 1.13],
  cobra: [0, 'z', 1.165],
  mantis: [0, 'z', 0.97],
  spider: [0, 'z', 0.52],
  scorpion: [0, 'z', 1.131],
  bee: [180, 'z', 0.851, 0],
  monarch: [0, 'x', 1.88],
  ladybug: [0, 'z', 0.842],
  dragonfly: [180, 'z', 1],
  beetle: [-45, 'z', 1.18],
  roach: [-90, 'x', 0.721],
  cheetah: [0, 'y', 0.82],
  leopardrest: [0, 'z', 0.61, 0],
  wildebeest: [0, 'y', 0.875],
  female: [0, 'y', 0.89],
  gorilla: [0, 'y', 1.26],
  ape: [0, 'y', 1.07],
  jaguar: [0, 'z', 0.83, 0],
  croc: [0, 'z', 0.986, 0],
  wolf: [0, 'z', 0.686],
  moose: [-90, 'y', 0.928],
  brown: [-90, 'y', 0.89],
  bison: [90, 'y', 0.985, 0],
  redpanda: [90, 'x', 0.56, 0],
  sloth: [0, 'y', 1.03],
  otter: [-90, 'x', 0.707],
  dromedary: [0, 'y', 0.745],
  macaw: [0, 'y', 1.28],
  toucan: [0, 'z', 1, 0],
  eagle: [0, 'x', 1],
  ghowl: [0, 'y', 0.982],
  owl: [0, 'y', 0.86],
  tortoise: [43, 'z', 1.11],
  komodo: [-57, 'x', 1.29],
  polar: [0, 'z', 0.965, 0],
  emperor: [-90, 'y', 1],
  chick: [90, 'y', 1, 0],
  afpeng: [0, 'y', 1],
  littlepeng: [180, 'y', 1],
}
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const source = new Map()
const owners = new Map()
function acquire(home, id) {
  let p = home
  while (p && !p.userData.borrowed) p = p.parent
  if (!p || p.userData.borrowed.has(id)) return
  p.userData.borrowed.add(id)
  owners.set(id, (owners.get(id) || 0) + 1)
}
export function releaseModels(root) {
  for (let id of root.userData.borrowed) {
    const n = (owners.get(id) || 0) - 1
    if (n > 0) {
      owners.set(id, n)
      continue
    }
    owners.delete(id)
    const entry = source.get(id)
    if (!entry) continue
    source.delete(id)
    entry.then(
      ({ scene }) => {
        const resources = new Set()
        scene.traverse((m) => {
          if (!m.isMesh) return
          resources.add(m.geometry)
          for (const mat of [m.material].flat()) {
            resources.add(mat)
            for (let map of Object.values(mat)) if (map?.isTexture) resources.add(map)
          }
        })
        for (let item of resources) item.dispose()
      },
      () => {},
    )
  }
  root.userData.borrowed.clear()
}
export function asset(id) {
  if (!source.has(id))
    source.set(
      id,
      loader.loadAsync('fauna/' + id + '.glb').catch((e) => {
        source.delete(id)
        throw e
      }),
    )
  return source.get(id)
}
export function dimensions(name, size, clip) {
  const [degree, axis, fraction, defaultClip = -1] = fit[name],
    rot = degree * DEG
  const act = clip ?? defaultClip
  const [center, rest] = bounds[name][act + 1]
  const k = size / (rest['xyz'.indexOf(axis)] * fraction)
  const w = (Math.abs(Math.cos(rot)) * rest[0] + Math.abs(Math.sin(rot)) * rest[2]) * k
  const d = (Math.abs(Math.cos(rot)) * rest[2] + Math.abs(Math.sin(rot)) * rest[0]) * k
  return { center, rest, k, w, d, h: k * rest[1], rot, act }
}
export async function animal(home, name, size, opt = {}) {
  if (name === 'redeye') return (await import('./emerald.js')).redEye(home, size)
  if (name === 'garden') return (await import('./helix.js')).gardenSnail(home, size)
  if (name === 'fringe') return fringedLeafFrog(home, size)
  if (name === 'jumping') return jumpingSpider(home, size)
  if (name === 'roach' && !opt.scanned) {
    const { hissingCockroach } = await import('./hisser.js')
    const a = await animal(home, name, size, { ...opt, scanned: true, noBase: true, motion: false })
    return hissingCockroach(home, a, size)
  }
  if (['afpeng', 'littlepeng', 'emperor', 'chick'].includes(name)) return penguinColony(home, name, size, opt)
  if (name === 'owl' || name === 'ghowl') return strigidae(home, name, size, opt)
  if (name === 'meerkat') return (await import('./suricata.js')).suricata(home, size, opt)
  if (name === 'redpanda') return ailurus(home, size, opt)
  if (name === 'walrus') return odobenus(home, size, opt)
  acquire(home, name)
  const { scene, animations } = await asset(name)
  const { k, w, d, h, center, rest, rot, act } = dimensions(name, size, opt.clip)
  const body = group(home),
    pivot = group(body)
  pivot.rotation.y = -rot
  const ref = group(pivot, -center[0] * k, (rest[1] / 2 - center[1]) * k, -center[2] * k)
  ref.scale.setScalar(k)
  const raw = cloneRig(scene)
  ref.add(raw)
  body.updateWorldMatrix(true, true)
  const phase = opt.phase ?? 1
  raw.traverse((m) => {
    if (!m.isMesh) return
    m.geometry.userData.shared = true
    m.castShadow = opt.shadow !== false
    m.receiveShadow = true
    if (m.isSkinnedMesh || m.morphTargetInfluences) m.frustumCulled = false
    const mat = (m.material = m.material.clone())
    mat.metalness = 0
    mat.roughness = opt.water ? 0.52 : 0.82
    if (mat.map) mat.map.anisotropy = 4
    if (mat.normalMap) mat.normalScale.setScalar(0.72)
    if (mat.transparent && mat.opacity === 1) {
      mat.alphaTest = 0.34
      mat.transparent = false
      mat.depthWrite = true
    }
    if (opt.tint) mat.color.multiply(new T.Color(opt.tint))
    if (act < 0)
      poseMesh(
        m,
        body,
        name,
        phase,
        w,
        h,
        d,
        opt.motion === false ? null : opt.motion || 'idle',
        opt.strength,
      )
    if (name === 'otter') {
      const hook = mat.onBeforeCompile
      mat.customProgramCacheKey = () => 'otter'
      mat.onBeforeCompile = (shader, ...args) => {
        hook.call(mat, shader, ...args)
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      float value=dot(diffuseColor.rgb,vec3(.32,.58,.1));
      vec3 wet=diffuseColor.rgb*vec3(.647,.588,.48);
      diffuseColor.rgb=mix(diffuseColor.rgb,wet,smoothstep(.128,.54,value));
    `,
        )
      }
    }
    if (opt.brightness) mat.color.multiplyScalar(opt.brightness)
  })
  let mixer, clip
  if (act >= 0 && animations[act]) {
    mixer = new T.AnimationMixer(raw)
    clip = animations[act]
    // Apply our own flight loop once. Hold the imported global roots at their
    // initial positions while the beak, legs and wings retain the original rig.
    if (name === 'toucan') {
      clip = clip.clone()
      for (const t of clip.tracks) {
        if (['Armature.position', 'English_Dragon.position'].includes(t.name)) {
          for (let j = 3; j < t.values.length; j++) t.values[j] = t.values[j % 3]
        }
      }
    }
    let action = mixer.clipAction(clip)
    if (opt.pingpong) action.setLoop(T.LoopPingPong, Infinity)
    action.play()
    mixer.update((phase * clip.duration) % clip.duration)
  }
  const rig = { name, body, raw, mixer, clip, phase, w, h, d, opt }
  dressLand(rig)
  finishMini(rig)
  const animate =
    opt.profile && hasPortrait(name)
      ? arrangeBehaviour(rig)
      : opt.profile || opt.motion === false
        ? null
        : landAnimator(rig) || arrangeBehaviour(rig)
  naturalist(rig)
  if (!opt.profile && name === 'joro') (await import('./orbweb.js')).addOrbWeb(body, size)
  if (!opt.noBase) {
    shade(home, [[0, 0.033, 0, w * 1.75, d * 1.12]], 0.58)
  }
  return {
    name,
    home,
    raw,
    body,
    ref,
    mixer,
    h,
    w,
    d,
    play(dt, t) {
      if (animate) return animate(dt, t)
      if (mixer) mixer.update(dt * (opt.speed || 1))
    },
  }
}
