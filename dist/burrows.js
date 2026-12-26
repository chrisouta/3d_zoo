import { throughArch, top } from './threshold-view.js'
import * as T from './three.module.min.js'
import { time, clamp, v, waitImages, DEG, mix, lite, smooth } from './space.js'
import { habitat } from './den-habitat.js'
import { gallery } from './den-gallery.js'
import { releaseModels } from './specimen.js'

// This is the same metre scale and eye height as the outdoor route.
// The gallery floor is 1.10 m below the animal's feet.
export async function burrow(id, lang, zoo, onStep, portal) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.009, 30)
  scene.userData.borrowed = new Set()
  scene.background = new T.Color(0x140e0b)
  scene.add(new T.HemisphereLight(0xffe6c6, 0xc19174, 0.57))
  let glass, home, arch
  function dispose() {
    arch?.dispose()
    const parts = new Set()
    scene.traverse((m) => {
      if (m.shadow) parts.add(m.shadow)
      if (m.isInstancedMesh) parts.add(m)
      if (m.skeleton) parts.add(m.skeleton)
      if (m.geometry && !m.geometry.userData.shared) parts.add(m.geometry)
      if (m.customDepthMaterial) parts.add(m.customDepthMaterial)
      for (const material of [m.material].flat()) {
        if (!material || material.userData.shared) continue
        if (m.userData.localMap || material.map?.isCanvasTexture || material.map?.userData.local)
          parts.add(material.map)
        parts.add(material)
      }
    })
    for (const p of parts) p?.dispose()
    releaseModels(scene)
    scene.clear()
  }
  try {
    home = await habitat(scene, id)
    ;({ glass } = gallery(scene, id, lang))
    await waitImages()
  } catch (err) {
    dispose()
    throw err
  }
  const renderer = zoo.stage.renderer
  arch = throughArch(renderer, portal.group, portal.doorway, scene)
  const walk = { x: 0, z: 5.38, yaw: 0, tilt: -0.034 }
  let elapsed = 0,
    mode = 0,
    pan = 0,
    tilt = 0,
    zoom = 1,
    glide = null,
    steps = 0,
    rest = 0,
    phase = null
  const ease = (t) => t * t * (3 - 2 * t)
  function moveTo(end, seconds = 2.86) {
    automatic = false
    mode = 0
    zoom = 1
    const to = { x: 0, z: end, yaw: 0, tilt: end < 3 ? -0.116 : -0.034 }
    walk.yaw = Math.atan2(Math.sin(walk.yaw), Math.cos(walk.yaw))
    if (seconds && Math.abs(walk.z - end) > 0.1)
      glide = { from: { ...walk }, to, duration: seconds, elapsed: 0 }
    else {
      Object.assign(walk, to)
      glide = null
    }
    phase = null
  }
  function drag(dx, dy) {
    glide = null
    automatic = false
    if (!mode) {
      walk.yaw += dx / zoom
      walk.tilt = clamp(walk.tilt + dy / zoom, -1.16, 1.19)
    } else {
      pan = clamp(pan + (dx * 0.53) / zoom, -0.56, 0.56)
      tilt = clamp(tilt + (dy * 0.53) / zoom, -0.42, 0.42)
    }
  }
  function change(n) {
    automatic = false
    mode = n
    zoom = 1
    pan = 0
    tilt = 0
    glide = null
    phase = null
  }
  function centered() {
    if (mode) change(mode)
    else moveTo(walk.z < 3 ? 1.77 : 5.38, 0)
  }
  function lensFov(lens, ratio) {
    return Math.min(105, (Math.atan(Math.tan(lens * DEG * 0.5) * Math.max(1, 1.01 / ratio)) * 2) / DEG)
  }
  let entryLens = 0,
    automatic = false
  function enter(x = 0, z = 5.38, yaw = 0, tilt = -0.034, lens = 0, walkIn = false) {
    change(0)
    Object.assign(walk, { x, z, yaw, tilt })
    api.paused = zoo.still
    api.ir = false
    steps = 0
    entryLens = lens
    automatic = walkIn
  }
  function preview(camera, dt) {
    arch.view(camera, true, (view) => {
      glass.visible = true
      elapsed += dt
      home.update(dt, elapsed)
      renderer.render(scene, view)
    })
  }
  function draw(dt) {
    let { x, z, turn, up, speed } = zoo.move
    if (automatic) {
      if (x || z || turn || up || mode) automatic = false
      else if (walk.z <= 2.02) {
        moveTo(1.76, 0.35)
        automatic = false
      } else {
        z = 1
        walk.yaw *= Math.exp(-dt * 5)
        walk.tilt = mix(walk.tilt, walk.z > 5 ? -0.045 : -0.12, 1 - Math.exp(-dt * 3.4))
      }
    }
    const ratio = innerWidth / innerHeight
    camera.aspect = ratio
    if (turn || up) drag(turn * dt, up * dt)
    if (mode) {
      const lens = home.cameras[mode - 1]
      if (x || z) drag(x * dt, z * dt)
      camera.position.fromArray(lens.eye)
      camera.rotation.order = 'YXZ'
      camera.lookAt(v(...lens.target))
      camera.rotation.y -= pan
      camera.rotation.x += tilt
      camera.fov = Math.min(
        108,
        (Math.atan((Math.tan(lens.fov * DEG * 0.5) * Math.max(1, 1.36 / ratio)) / zoom) * 2) / DEG,
      )
    } else {
      if (x || z) {
        const step = (dt * (speed ? 3.5 : 1.923)) / Math.max(1, Math.hypot(x, z))
        glide = null
        walk.z = Math.max(1.55, walk.z + (Math.sin(walk.yaw) * x - Math.cos(walk.yaw) * z) * step)
        const span = mix(1.04, 0.68, clamp((walk.z - 8.8) / 1.2))
        walk.x = clamp(walk.x + (Math.cos(walk.yaw) * x + Math.sin(walk.yaw) * z) * step, -span, span)
        steps += step * 6.8
      }
      if (glide) {
        const t = clamp((glide.elapsed += dt) / glide.duration)
        for (const key of Object.keys(walk)) walk[key] = mix(glide.from[key], glide.to[key], ease(t))
        if (t === 1) glide = null
      }
      const bob = x || z ? Math.sin(steps) * 0.014 : 0
      const stair = clamp((walk.z - 10.25) / 3)
      camera.position.set(walk.x, 0.55 + 1.68 * stair + bob, walk.z)
      // Ease the horizon towards the stair pitch. Both ends meet level
      // ground at zero correction, so crossing never snaps a dragged view.
      const slope = smooth(9.73, 11.24, walk.z) * smooth(13.7, 12.77, walk.z)
      const incline = 0.376 * slope * Math.cos(walk.yaw)
      camera.rotation.set(clamp(walk.tilt - incline, -1.34, 1.34), -walk.yaw, 0, 'YXZ')
      const lens = 52 + 5 * clamp((walk.z - 2) / 2)
      const natural = lensFov(lens, ratio)
      const stepLens = mix(natural, entryLens || natural, clamp((walk.z - 9.85) / 3.45))
      camera.fov = stepLens / zoom
      if (walk.z >= top) {
        zoo.emerge(portal, walk, camera.fov)
        return
      }
    }
    camera.updateProjectionMatrix()
    glass.visible = !mode
    const active = mode
      ? 'camera'
      : glide || automatic
        ? 'moving'
        : walk.z < 3.12
          ? 'glass'
          : walk.z > 8.85 && Math.cos(walk.yaw) < -0.4
            ? 'exit'
            : 'path'
    if (active !== phase) {
      phase = active
      onStep(active)
    }
    let motion = api.paused ? 0 : dt
    time.value = elapsed += motion
    home.update(motion, elapsed)
    rest += dt
    if (rest > (lite ? 0.083 : 0.04) || dt === 0) {
      renderer.shadowMap.needsUpdate = true
      rest = 0
    }
    if (!mode) arch.view(camera, false, (view) => zoo.fromTunnel(view, dt))
    time.value = elapsed
    renderer.render(scene, camera)
  }
  const api = {
    id,
    camera,
    scene,
    walk,
    draw,
    preview,
    enter,
    change,
    dispose,
    drag,
    centered,
    moveTo,
    paused: zoo.still,
    get phase() {
      return phase
    },
    get mode() {
      return mode
    },
    stopGlide() {
      glide = null
      automatic = false
    },
    closer(f) {
      zoom = clamp(zoom * f, 1, 3.8)
    },
    snapshot() {
      draw(0)
      const image = renderer.domElement
      if (!api.ir || !mode) return image.toDataURL('image/png')
      const copy = document.createElement('canvas')
      copy.width = image.width
      copy.height = image.height
      const brush = copy.getContext('2d')
      brush.filter = getComputedStyle(document.getElementById('stageWrap')).filter
      brush.drawImage(image, 0, 0)
      return copy.toDataURL('image/png')
    },
  }
  return api
}
