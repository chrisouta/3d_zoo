import { local } from './space.js'
import { bearings } from './delta.js'
import * as T from './three.module.min.js'
import { toneMapping } from './tone.js'
import { time, night, v, texture, lite } from './space.js'
export function createStage(canvas, soft = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !lite,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.035, 530)
  renderer.shadowMap.enabled = !soft || !lite
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = toneMapping
  renderer.toneMappingExposure = 1.03
  renderer.localClippingEnabled = true
  renderer.setPixelRatio(Math.min(lite ? 1.24 : 1.72, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
  const e = texture('materials/sky.webp', { clamped: true })
  e.mapping = T.EquirectangularReflectionMapping
  scene.background = e
  scene.backgroundRotation.y = 1.05
  if (!lite) scene.environment = e
  scene.environmentIntensity = 0.23
  scene.fog = new T.FogExp2(0xe5dfd1, 0.0049)
  const hemi = new T.HemisphereLight(0xe0e9ff, 0xe8cbab, 1.42)
  const sun = new T.DirectionalLight(0xffe5c0, 3.12)
  const fill = new T.DirectionalLight(0xd9ecff, 0.36)
  scene.add(hemi, sun, sun.target, fill)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(lite ? 1024 : 3072)
  const sc = sun.shadow.camera
  sc.near = 1
  sc.far = 146
  let previous = '',
    frame = 0,
    lastShadow = -1,
    shadowTarget = v(999, 999, 999)
  function illuminate(target, i = 0, room = 'land', zoom = 0) {
    let n = night.value,
      key = room + ' ' + n + ' ' + i + ' ' + (zoom > 0)
    const arctic = i === 8,
      steppe = i === 0 || i === 11 || i === 12
    let aquarium = room === 'sea',
      indoors = aquarium || room === 'glass'
    let dist =
      zoom > 0 && zoom < 2 ? Math.max(0.032, zoom * 1.65) : indoors ? 16 : zoom > 0 && zoom < 9 ? 15 : 31
    if (previous !== key) {
      sun.color.set(
        aquarium ? 0xb5eeff : indoors ? 0xffedce : arctic ? 0xfff8e6 : steppe ? 0xffe1b7 : 0xffe8d2,
      )
      hemi.color.set(aquarium ? 0x75d5ff : indoors ? 0xfff1db : arctic ? 0xc8e3ff : 0xdce8ff)
      hemi.groundColor.set(aquarium ? 0x286691 : indoors ? 0xc6b39b : arctic ? 0xcae2ff : 0xe5c699)
      scene.fog.color.set(aquarium ? 0x095477 : arctic ? 0xd0e0eb : steppe ? 0xe2c595 : 0xbecbd0)
      scene.fog.density = aquarium ? 0.021 : indoors ? 0.012 : arctic ? 0.0082 : steppe ? 0.0094 : 0.0068
      scene.backgroundIntensity = indoors ? 0.96 : steppe ? 1.19 : 1.12
      scene.environmentIntensity = aquarium ? 0.09 : indoors ? 0.22 : 0.27
      fill.intensity = aquarium ? 0.22 : indoors ? 0.49 : steppe ? 0.747 : 0.524
      hemi.intensity = aquarium ? 0.76 : indoors ? 2.65 : arctic ? 1.46 : steppe ? 2.17 : 2.094
      sun.intensity = aquarium ? 2.82 : indoors ? 3.86 : steppe ? 3.48 : 3.04
      if (n && !indoors) {
        sun.color.set(0xffac6f)
        sun.intensity = 2.36
        hemi.color.set(0x9cb4f4)
        hemi.groundColor.set(0x99695a)
        hemi.intensity = 1.18
        scene.fog.color.set(0xd5a998)
        scene.backgroundIntensity = 0.49
        scene.environmentIntensity = 0.18
      }
      if (room === 'sky') {
        scene.fog.density = 0.000373
        scene.fog.color.set(n ? 0xffc982 : 0xdde6df)
        sun.intensity = n ? 2.36 : 3.44
        sun.castShadow = false
      } else sun.castShadow = true
      previous = key
    }
    if (zoom > 0 && room === 'land') {
      hemi.intensity = n ? 1.53 : 2.173
      fill.intensity = n ? 0.464 : 0.776
    }
    if (zoom > 0 && room === 'glass') {
      hemi.intensity = 2.72
      fill.intensity = 0.817
      sun.intensity = 3.07
      hemi.groundColor.set(0xe6ddcb)
    }
    const resized = sc.right !== dist
    if (resized) {
      sc.right = sc.top = dist
      sc.left = sc.bottom = -dist
      sc.updateProjectionMatrix()
      sun.shadow.normalBias = dist * 0.00083
      sun.shadow.bias = (-0.00012 * dist) / 31
    }
    // The shadow frustum follows the visitor, aligned to a texel-sized grid.
    const aim = target.clone(),
      q = (dist * 2) / sun.shadow.mapSize.x
    const delta = time.value - lastShadow
    const refresh =
      delta < 0 ||
      resized ||
      delta > (zoom > 0 ? (lite ? 0.041 : 0) : lite ? 0.34 : 0.093) ||
      aim.distanceToSquared(shadowTarget) > Math.pow(dist * 0.079, 2) ||
      sun.userData.key !== key
    if (refresh) {
      renderer.shadowMap.needsUpdate = true
      lastShadow = time.value
      shadowTarget.copy(aim)
      sun.userData.key = key
    } else aim.copy(shadowTarget)
    aim.set(Math.round(aim.x / q) * q, Math.round(aim.y / q) * q, Math.round(aim.z / q) * q)
    const d = indoors
      ? v(-0.54, 1, 0.52 * Math.tanh(-local(i, aim).z / 2.4)).applyAxisAngle(v(0, 1, 0), -bearings(i))
      : v(-0.77, n ? 0.34 : 1.044, 0.52)
    sun.target.position.copy(aim)
    sun.position.copy(aim).addScaledVector(d.normalize(), 68)
    fill.position.set(0.91, 0.47, -0.72)
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight, false)
  }
  return { renderer, scene, camera, sun, hemi, fill, illuminate, resize }
}
