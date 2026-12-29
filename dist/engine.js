import { seesExterior, approach as seaApproach } from './sea-door.js'
import { top as stairTop } from './threshold-view.js'
import { crossingStaff } from './park-life.js'
import {
  HUB,
  frames as plots,
  hamlets,
  bearings,
  isGallery,
  isSea,
  isLand,
  lane,
  projection as nearestPath,
} from './delta.js'
import { route } from './navigation.js'
import * as T from './three.module.min.js'
import {
  DEG,
  PI,
  v,
  point,
  angleDiff,
  local,
  clamp,
  smooth,
  mix,
  waitImages,
  night,
  lite,
  setLite,
  isMobile,
  deferHidden,
  time,
} from './space.js'
import { areas } from './plan.js'
import { byId, stops } from './collection.js'
import { areasManager, onPath } from './venue.js'
import { park } from './lagoon.js'
import { optics, setForeground } from './optics.js'
import { createStage } from './light.js'
import { setLanguage } from './promenade.js'
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
const ez = (t) => 1 - Math.pow(1 - t, 3)
const unitY = v(0, 1)
const standard = 55
const aim = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
const eyeHeight = 1.65
export function engine(canvas, opts = {}) {
  const ctx = canvas.getContext('webgl2', {
    antialias: isMobile,
    powerPreference: 'high-performance',
    alpha: false,
  })
  if (!ctx) throw Error('WebGL 2')
  const info = ctx.getExtension('WEBGL_debug_renderer_info')
  const soft = info && /swiftshader|llvmpipe|software/i.test(ctx.getParameter(info.UNMASKED_RENDERER_WEBGL))
  setLite(opts.mode === 'low' || (opts.mode !== 'high' && (soft || isMobile || navigator.deviceMemory < 4)))
  const stage = createStage(canvas, soft),
    { camera, scene, renderer, sun } = stage
  const paint = optics(stage),
    zones = areasManager(scene),
    base = park(scene),
    passers = crossingStaff(base.lake)
  deferHidden(base.lake)
  let pixelRatio = Math.min(lite ? (soft ? 0.72 : 1.29) : 1.68, devicePixelRatio)
  renderer.setPixelRatio(pixelRatio)
  const pos = v(0, eyeHeight, 0),
    direction = v(),
    primary = v()
  let i = -1,
    arm = 0,
    heading = 0,
    pitch = 0,
    fov = standard,
    lock = null,
    loading = false
  let bob = 0,
    clock = 0,
    playback = 1,
    tracking = null,
    blur = 0,
    hints = [],
    timeLast = performance.now(),
    lastStream = 0,
    serial = 0,
    phase = 0
  let host = { width: innerWidth, height: innerHeight, x: 0, y: 0 },
    tween = null
  let pause = false,
    hush = false,
    ticking = false,
    dirty = true,
    freeze = false
  let move = { x: 0, z: 0, turn: 0, up: 0, speed: false },
    worldYaw = 0,
    walkLength = 0
  let fps = 0,
    frames = 0,
    tick = 0,
    sample = 0,
    lastT = 0,
    adaptive = 0
  let tilt = 0,
    angle = 0,
    dolly = 1,
    tip = 0,
    metre = 0
  let insideGlass = true,
    trim = 0
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    freeze = true
    opts.lost?.()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    freeze = false
    dirty = true
    opts.restored?.()
  })
  function changed() {
    dirty = true
  }
  function rest() {
    const value = opts.reserve?.() || {}
    let w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight)
    let left = value.left || 0,
      right = value.right || 0,
      top = value.top || 0,
      bottom = value.bottom || 0
    let r = Math.max(0.16, (w - right - left) / w),
      b = Math.max(0.16, (h - top - bottom) / h)
    host = { width: w * r, height: h * b, x: (left - right) / 2, y: (top - bottom) / 2 }
    if (left || right || top || bottom) camera.setViewOffset(w, h, -host.x, -host.y, w, h)
    else camera.clearViewOffset()
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function resize() {
    stage.resize()
    rest()
    changed()
  }
  function orient(target) {
    const delta = target.clone().sub(pos)
    heading = Math.atan2(delta.x, -delta.z)
    pitch = Math.atan2(delta.y, Math.hypot(delta.x, delta.z))
  }
  // Every station shares horizontal coordinates and elevation with the path survey.
  function viewpoint(j, id) {
    if (j === HUB) return [0, 0, 0, 0, 3.61, -9, 73]
    let [x, z, u, h, w, field] = areas[j].start
    let height = 0
    if (id) {
      let a = byId[id].site
      u = a.x
      w = a.z
      h = 1.44
      field = 57
      ;[x, z] = a.view || [a.x, a.side > 0 ? -0.21 : a.opt?.flight ? -0.68 : isLand(j) ? -1.85 : 0.19]
    }
    if (innerWidth < innerHeight && j === 0 && !id) {
      x = -9.48
      z = 1.814
      u = -7.08
      h = 2.162
      w = -10.5
      field = 65
    }
    if (isLand(j) && id && byId[id].site.view) {
      height = byId[id].site.view[2]
    } else if (isLand(j)) {
      const walk = lane(j, x)
      height = walk[2]
      z = walk[1] + clamp(z, -2.04, 2.04)
    }
    return [x, z, height, u, h, w, field]
  }
  function place(j, id) {
    arm = i = j
    const [x, z, y, tx, ty, tz, field] = viewpoint(j, id)
    pos.copy(point(j, x, eyeHeight + y, z))
    const best = onPath(pos)
    if (best.zone === j) pos.copy(best.position)
    pathName = best.path
    orient(point(j, tx, ty, tz))
    fov = field
    bob = 0
  }
  let journey = null,
    pathName = 'W',
    sky = null
  function destination(j) {
    let [x, z, y] = viewpoint(j)
    return plots[j].world(x, z, y)
  }
  function frameRegion(j) {
    const k = hamlets[j],
      xs = k.ids.map((i) => plots[i].x),
      zs = k.ids.map((i) => plots[i].z)
    const x = (Math.min(...xs) + Math.max(...xs)) * 0.5,
      z = (Math.min(...zs) + Math.max(...zs)) * 0.5
    const r = Math.max(
      231,
      ((Math.max(...xs) - Math.min(...xs) + 145) * innerHeight) / innerWidth,
      (Math.max(...zs) - Math.min(...zs) + 113) * 1.31,
    )
    sky = { x, z: z + 9, r, el: 0.927, az: 0.073, sector: j }
    changed()
  }
  function travel(j) {
    if (loading || i < 0) return
    if (lock) resume(true)
    tween = null
    sky = null
    const [x, z, y, u, h, w, field] = viewpoint(j)
    const end = plots[j].world(x, z, y)
    journey = { ...route(pos, end), target: j, to: point(j, u, h, w), progress: 0, speed: 1, field }
    opts.travel?.(journey)
    changed()
  }
  function halt() {
    if (!journey) return
    journey = null
    opts.travel?.(null)
    changed()
  }
  function tour(dt) {
    const q = journey,
      d = Math.min(q.progress + dt * 5.3 * q.speed, q.length)
    const [x, z, y] = q.get(d)
    const best = onPath(v(x, y + 1.65, z))
    if (waitFor(best.zone)) return
    if (d >= q.length) {
      if (waitFor(q.target)) return
      i = q.target
      zones.prepare(i)
      place(i)
      halt()
      opts.arrive?.(i, null, true)
      return
    }
    const [u, w, h] = q.get(d + 5.7)
    const remain = q.length - d
    const gaze = v(u, h + 1.53, w)
    const mixEnd = smooth(8, 0, remain)
    const bearing = aim(best.position, gaze)
    const angle = bearing + mixEnd * angleDiff(bearing, aim(best.position, q.to))
    heading += angleDiff(heading, angle) * Math.min(1, dt * (q.speed > 1 ? 13 : 7))
    const slope = Math.atan2(gaze.y - best.position.y, Math.max(2, Math.hypot(u - x, w - z)))
    pitch = mix(
      pitch,
      mix(slope, Math.atan2(q.to.y - best.position.y, Math.hypot(q.to.x - x, q.to.z - z)), mixEnd),
      clamp(dt * 5),
    )
    fov = mix(fov, mix(67, q.field, mixEnd), clamp(dt * 4))
    q.progress = d
    walkTo(best)
  }
  function waitFor(next) {
    if (next === i || next === HUB || zones.get(next)?.complete) return false
    if (!zones.get(next)) zones.request(next).catch(opts.error)
    opts.waiting?.(next)
    return true
  }
  function walkTo(best) {
    const next = best.zone
    walkLength += best.position.distanceTo(pos)
    const crossed = i === HUB && best.zone === i && (pathName === 'W') !== (best.path === 'W')
    pos.copy(best.position)
    arm = best.arm
    pathName = best.path
    if (crossed) opts.arrive?.(i, null, true)
    if (next !== i) {
      i = next
      zones.prepare(i)
      opts.arrive?.(i, null, true)
    }
  }
  function resetSky() {
    const aspect = innerWidth / innerHeight
    sky = { x: 7, z: 48, r: 667 * Math.max(1, 0.965 / aspect), az: -0.021, el: 1.015 }
  }
  function overview(on) {
    if (lock || loading) return false
    halt()
    tween = null
    if (on) resetSky()
    else sky = null
    hints = []
    changed()
    return true
  }
  function skyCamera() {
    const { x, z, r, az, el } = sky
    const ring = r * Math.cos(el)
    camera.position.set(x + ring * Math.sin(az), r * Math.sin(el), z + ring * Math.cos(az))
    camera.lookAt(x, 0, z)
    camera.near = Math.max(2, r * 0.046)
    camera.far = r + 920
    camera.fov = 48
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    camera.getWorldDirection(direction)
    worldYaw = Math.atan2(direction.x, -direction.z)
  }
  function fly(dx, dz) {
    const s = Math.sin(sky.az),
      c = Math.cos(sky.az),
      r = sky.r
    sky.x = clamp(sky.x + (c * dx - s * dz) * r, -303, 303)
    sky.z = clamp(sky.z + (-s * dx - c * dz) * r, -244, 224)
    changed()
  }
  function setupFocus(target) {
    lock = target
    tracking = null
    dolly = 1
    angle = target.opt.angle || 0
    tilt = Math.atan(target.opt.pitch ?? (target.opt.flight ? 0.16 : 0.238))
    const yaw = target.pivot.rotation.y
    const side = target.info.site.side
    if (
      (target.opt.sea && !target.opt.drifts && !target.opt.bottom) ||
      target.opt.walk ||
      target.opt.flight
    ) {
      const s = Math.sin(yaw)
      tip = -(s >= 0 ? 1 : -1) * (target.opt.flight ? 1.15 : target.opt.walk ? 1.03 : 1.37)
    } else tip = 0
    if (target.id === 'walrus') {
      tilt = 0.236
      angle = 0.076
    }
    if (target.id === 'narwhal') tilt = 0.4
    if (target.id === 'eagleray' || target.id === 'stingray') {
      tilt = 0.929
      tip = 0
      angle = -1.04
    }
    if (target.id === 'manta') {
      // From below, the pale belly stands out against the lit surface.
      tilt = -0.36
      tip = 0
      angle = -0.09
    }
    if (target.id === 'giraffe') {
      tilt = 0.109
      angle = -0.212
    }
    const poses = {
      meerkat: [0.62, 0.178],
      ostrich: [-2.306, 0.154],
      eagle: [1.525, 0.17],
      hare: [0.105, 0.118],
      emu: [-0.456, 0.122],
      kookaburra: [-0.216, 0.123],
      kangaroo: [0.773, 0.152],
      wombat: [-0.34, 0.168],
      quoll: [0.403, 0.147],
      tasmanian: [0.91, 0.157],
      cockatoo: [1.16, 0.134],
      yak: [1.76, 0.178],
      donkey: [-0.083, 0.183],
      panda: [-0.32, 0.031],
      goat: [0.44, 0.117],
      sheep: [0.292, 0.189],
      rabbit: [-0.61, 0.283],
      ferret: [0.247, 0.214],
      raccoon: [-0.12, 0.189],
      deer: [0.327, 0.137],
      squirrel: [0.841, 0.238],
      badger: [-0.541, 0.304],
      bobcat: [-0.189, 0.191],
      quail: [0.692, 0.146],
      tundraswan: [-0.171, 0.174],
      alligator: [0.365, 0.386],
      asian: [0.329, 0.133],
      shoveler: [0.136, 0.232],
      redhead: [0.759, 0.201],
      roller: [0.354, 0.115],
      barnowl: [0.248, 0.127],
      goldeneagle: [-1.086, 0.17],
      kingfisher: [1.082, 0.128],
      woodpecker: [0.184, 0.19],
      turkeyvulture: [-0.196, 0.131],
      peacock: [-0.241, 0.198],
      buffalo: [-0.421, 0.133],
      gazelle: [-0.218, 0.14],
      rhino: [-0.37, 0.22],
      wildebeest: [0.132, 0.096],
      hippo: [0.29, 0.179],
      croc: [0.224, 0.42],
      croc2: [-0.3, 0.36],
      eleaf: [0.014, 0.156],
      lion: [0.44, 0.093],
      leopard: [0.196, 0.196],
      cheetah: [-0.27, 0.185],
      tiger: [-0.32, 0.11],
      gorilla: [0.32, 0.088],
      macaw: [0.691, 0.137],
      lemur: [-0.46, 0.13],
      sloth: [-0.515, 0.072],
      capybara: [0.235, 0.116],
      jaguar: [-0.46, 0.252],
      ghowl: [-0.433, 0.123],
      moose: [-0.303, 0.108],
      brown: [-0.35, 0.131],
      redpanda: [-0.437, 0.171],
      wolf: [0.26, 0.133],
      fox: [0.206, 0.309],
      dromedary: [0.439, 0.122],
      bison: [0.147, 0.108],
      hog: [-0.12, 0.226],
      greathead: [0, 0.411],
      flatback: [0, 0.457],
      leatherback: [0.08, 0.501],
      turtle: [0, 0.378],
      polar: [0, 0.157],
      emperor: [0.348, 0.124],
      afpeng: [0.456, 0.135],
      littlepeng: [-0.66, 0.174],
      otter: [-1.384, 0.259],
      kingcrab: [0.34, 0.663],
    }
    if (poses[target.id]) [angle, tilt] = poses[target.id]
    if (target.id === 'zebra') {
      tilt = 0.115
      angle = -0.41
    }
    if (target.id === 'ladybug') tilt = 0.714
    if (target.id === 'owl') tilt = 0.113

    if (target.id === 'scorpion') tilt = 0.62
    if (target.id === 'macaque') tilt = 0.14
    if (target.id === 'dragonfly') tilt = 0.527
  }
  function focusCamera(dt) {
    const { size: s, opt, zone, id, pivot } = lock
    const site = lock.info.site
    const target = lock.position()
    let yaw = -bearings(zone) + angle + (site.face ?? (site.side > 0 ? PI : 0))
    // Track the animal's centre but keep a stable horizon. A camera
    // welded to its heading would spin a full turn at the end of a pool.
    // Filter only automatic panning. Pointer orbit remains one-to-one.
    if (tip || id === 'manta' || id === 'eagleray' || id === 'stingray') {
      const limit = opt.walk ? 0.48 : opt.flight ? 0.36 : tip ? 0.551 : 0.513
      const desired = limit * Math.sin(pivot.rotation.y + tip)
      if (tracking === null) tracking = desired
      const pan = (desired - tracking) * -Math.expm1(-(opt.walk ? 3.9 : 2.73) * dt)
      tracking += clamp(pan, -0.539 * dt, 0.539 * dt)
      yaw += tracking
    }
    let tall = s.y,
      broad = Math.max(s.x, s.z),
      narrow = Math.min(s.x, s.z)
    const horizontal = host.width / innerHeight,
      vertical = host.height / innerHeight
    const ratio = clamp(horizontal / vertical, 0.22, 3.62)
    let span = Math.max(tall * 1.115 + 0.076 * broad, (broad + 0.167 * narrow) / ratio)
    if (opt.micro && !opt.span) span = Math.max(span, broad * 0.64)
    if (opt.sea) span = Math.max(span, broad * 0.48)
    const pad = {
      eagleray: 0.932,
      stingray: 1.334,
      monkfish: 1.251,
      tasmanian: 1.161,
      octopus: 1.18,
      ostrich: 1.106,
      hare: 1.14,
      panda: 1.142,
      kingfisher: 1.113,
      squirrel: 1.169,
      cockatoo: 1.24,
      barnowl: 1.26,
      kookaburra: 1.32,
      yak: 1.12,
      meerkat: 1.16,
      roller: 1.166,
      woodpecker: 1.21,
      tundraswan: 1.17,
      emu: 1.389,
      deer: 1.099,
      fox: 1.096,
      ladybug: 1.211,
      hippo: 1.178,
      buffalo: 1.08,
      jumping: 1.12,
      python: 1.048,
      morpho: 0.917,
      gecko: 0.88,
      ant: 1.12,
      flying: 1.29,
      fringe: 1.284,
      poison: 1.07,
      dragonfly: 1.22,
      monarch: 1.14,
      tokay: 1.04,
      cobra: 1.17,
      komodo: 0.932,
      walrus: 1.245,
      wolf: 1.101,
      leatherback: 1.34,
      kingcrab: 1.29,
      golden: 1.21,
      agama: 1.14,
      otter: 1.19,
      chameleon: 1.141,
      toucan: 1.35,
      eagle: 0.965,
      jaguar: 1.19,
      leopard: 1.156,
      scorpion: 1.155,
      spider: 1.162,
      bee: 1.34,
      beetle: 0.904,
      giraffe: 1.075,
      lemur: 1.11,
      lion: 1.119,
      croc: 1.212,
      moose: 1.099,
      sloth: 1.098,
      macaque: 1.069,
      emperor: 1.102,
      littlepeng: 1.161,
      afpeng: 1.131,
      clown: 1.23,
      tang: 1.18,
      manta: 1.24,
      blacktip: 1.21,
      koi: 1.11,
      bluewhale: 0.987,
    }
    span *= pad[id] || 1.035
    if (id === 'eagle') span = Math.max(span, broad * 1.004)
    if (id === 'shelduck') span = Math.max(span, broad * 0.776)
    if (id === 'polar') span = Math.max(span, broad * 0.793)
    if (ratio < 0.92 && tall > broad) span *= 1.14
    let dist = ((span * 0.5) / Math.tan(24 * DEG) + 0.233 * narrow + 0.106 * broad) / dolly
    dist = Math.max(0.33 * Math.max(broad, tall), dist)
    let tan = (1 / vertical) * Math.tan(24 * DEG)
    let field = (2 * Math.atan(tan)) / DEG
    // Move the lens closer in narrow galleries and widen the lens to preserve the field.
    function limit(nearWall) {
      if (dist > nearWall && dolly >= 1) {
        let k = dist / nearWall
        field = (2 * Math.atan(tan * k)) / DEG
        dist = nearWall
      }
    }
    if (opt.micro) {
      const depth = site.d
      if (broad > depth * 0.56) limit(Math.max(1.1, depth + 0.6))
    }
    let horizontalDistance = dist * Math.cos(tilt)
    camera.position.set(
      target.x + horizontalDistance * Math.sin(yaw),
      target.y + dist * Math.sin(tilt),
      target.z + horizontalDistance * Math.cos(yaw),
    )
    if (!opt.sea && !opt.micro) {
      // Stay above the waterline and the relief, including the bank in front.
      const at = local(zone, camera.position)
      const level = zones.get(zone)?.surfaceHeight?.(at.x, at.z) ?? -Infinity
      const clear = Math.min(0.24, dist * 0.09)
      camera.position.y = plots[zone].y + Math.max(-0.468, level + clear, at.y)
    }
    camera.lookAt(target)
    camera.fov = clamp(field, 24, 112)
    const gap = Math.min(dist * 0.49, dist - 0.599 * s.length())
    const land = areas[zone].room === 'land'
    camera.near = land ? Math.max(0.02, dist * 0.012) : Math.max(0.00003, dist * 0.0044, gap)
    trim = land ? gap : 0
    camera.far = areas[zone].room === 'land' ? 513 : dist < 0.1 ? 8 : dist < 0.5 ? 19 : dist < 2 ? 67 : 424
    return dist
  }
  function walkCamera() {
    camera.position.copy(pos)
    camera.position.y += Math.sin(walkLength * 3.72) * bob * 0.023
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch, -heading, 0)
    camera.fov = fov
    camera.near = zones.get(i)?.portal ? 0.009 : 0.032
    camera.far = 492
  }
  // Travel through the front pane of a case. Logarithmic interpolation keeps
  // motion perceptible across the three orders of magnitude from aisle to leaf.
  function caseApproach(t, progress, focus) {
    let forward = !!lock
    let k = forward ? progress : 1 - progress
    const aim = t.entry.position()
    const site = t.entry.info.site,
      face = (site.face ?? (site.side > 0 ? PI : 0)) - bearings(t.entry.zone)
    const normal = v(Math.sin(face), 0, Math.cos(face))
    const far = (forward ? t.from : camera.position).clone().sub(aim)
    const near = (forward ? camera.position : t.from).clone().sub(aim)
    let outer = far.length(),
      inner = Math.max(0.0001, near.length())
    const distance = Math.exp(mix(Math.log(outer), Math.log(inner), smooth(0, 1, k)))
    const offset = far.normalize().lerp(normal, smooth(0, 0.36, k))
    offset.lerp(near.normalize(), smooth(0.27, 0.94, k))
    camera.position.copy(aim).addScaledVector(offset.normalize(), distance)
    const original = (forward ? t.quat : camera.quaternion).clone()
    const field = forward ? camera.fov : t.field
    const walkFov = forward ? t.field : camera.fov
    camera.lookAt(aim)
    camera.quaternion.slerp(original, 1 - smooth(0, 0.31, k))
    camera.fov = mix(walkFov, field, smooth(0, 0.82, k))
    camera.near = Math.max(0.000025, Math.min(0.027, distance * 0.036))
    camera.far = distance < 0.15 ? 13 : distance < 0.45 ? 32 : 184
    insideGlass = distance < site.d * 0.472 || k > 0.93
    return distance
  }
  function projection(dt) {
    let focus = 0
    insideGlass = true
    trim = 0
    if (lock) focus = focusCamera(dt)
    else walkCamera()
    if (tween) {
      const u = clamp((performance.now() - tween.at) / tween.ms)
      if (tween.entry && u < 1) {
        focus = caseApproach(tween, u, focus)
      } else {
        let k = ez(u)
        camera.position.lerp(tween.from, 1 - k)
        camera.quaternion.slerp(tween.quat, 1 - k)
        camera.fov = mix(tween.field, camera.fov, k)
        if (k >= 1) tween = null
        else {
          camera.near = Math.min(0.027, camera.near)
          camera.far = 488
          focus = trim = 0
        }
      }
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    setForeground(camera, trim)
    camera.getWorldDirection(direction)
    worldYaw = Math.atan2(direction.x, -direction.z)
    return focus
  }
  function transit(ms = 440, entry = null) {
    if (opts.motion === false || ms <= 0) {
      tween = null
      return
    }
    tween = {
      ms,
      entry,
      at: performance.now(),
      from: camera.position.clone(),
      quat: camera.quaternion.clone(),
      field: camera.fov,
    }
  }
  function startFocus(id, individual) {
    const target = zones.get(i)?.primary[id]
    if (!target) return false
    if (!lock && !loading && target.opt.micro && target.size.length() < 0.355) {
      if (pos.distanceTo(target.position()) > 5.36) {
        place(i, id)
        walkCamera()
      }
      transit(1090, target)
    } else if (
      !lock &&
      !loading &&
      i === target.zone &&
      !target.opt.sea &&
      !target.opt.micro &&
      pos.distanceTo(target.position()) < 15
    )
      transit(550)
    else tween = null
    setupFocus(target)
    hints = []
    rest()
    changed()
    return true
  }
  function resume(anchor = false) {
    const before = lock
    if (!before) return
    const returnViaCase =
      !tween &&
      before.opt.micro &&
      before.size.length() < 0.355 &&
      Math.abs(angle) < 0.96 &&
      tilt > -0.01 &&
      tilt < 0.96
    lock = null
    tween = null
    if (anchor || isGallery(i) || Math.abs(local(i, pos).x - before.info.site.x) > 6.6) place(i, before.id)
    if (before.zone === i) orient(before.position())
    fov = 56
    if (returnViaCase) transit(756, before)
    else if (!before.opt.sea && !before.opt.micro && pos.distanceTo(before.position()) < 17) transit(450)
    rest()
    changed()
  }
  async function go(j, id, individual) {
    approachTo = null
    halt()
    sky = null
    if (id && !byId[id]) throw Error('Unknown exhibit ' + id)
    if (j < 0 || j > HUB) throw Error('Unknown area ' + j)
    const token = ++serial,
      arriving = i !== j
    if (!arriving && loading) {
      loading = false
      opts.loaded?.()
    }
    if (!arriving && id) {
      if (!lock && (isGallery(j) || Math.abs(local(j, pos).x - byId[id].site.x) > 9.16)) {
        place(j, id)
        walkCamera()
      }
      startFocus(id, individual)
      opts.arrive?.(j, id)
      rest()
      return true
    }
    if (!arriving && !id && lock) {
      resume()
      opts.arrive?.(j, null)
      rest()
      return true
    }
    const pending = j < HUB && !zones.get(j)?.complete
    tween = null
    loading = true
    opts.load?.(j, id, pending)
    try {
      if (pending) await frame()
      await zones.visit(j)
      if (j === HUB) await Promise.all([waitImages(), base.boards()])
      if (serial !== token) return false
      zones.prepare(j)
      place(j, id)
      lock = null
      clock = 0
      time.value = 0
      walkLength = 0
      if (id) startFocus(id, individual)
      opts.arrive?.(j, id)
      rest()
      renderer.shadowMap.needsUpdate = true
      display(0, true)
      if (serial !== token) return false
      return true
    } finally {
      if (serial === token) {
        loading = false
        lastT = performance.now()
        opts.loaded?.()
        changed()
      }
    }
  }
  // The ten steps start in the actual rail opening. A point on the apron
  // has both survey coordinates and gallery coordinates, with identical yaw.
  let approachTo = null
  function tunnel(block = zones.get(i)) {
    const gate = block?.portal
    if (!gate) return null
    const language = opts.localLanguage?.() ?? 0
    if (gate.task && gate.language === language) return gate.task
    gate.inside?.dispose()
    gate.inside = null
    gate.language = language
    const task = (gate.task = import('./burrows.js')
      .then(({ burrow }) => burrow(gate.id, language, api, opts.tunnelStep ?? (() => {}), gate))
      .then((d) => {
        if (block.disposed || gate.task !== task) {
          d.dispose()
          return null
        }
        gate.inside = d
        changed()
        return d
      })
      .catch((e) => {
        if (gate.task === task) {
          gate.task = null
          gate.failed = language
        }
        throw e
      }))
    return task
  }
  const front = (gate) => -gate.group.rotation.y + bearings(i)
  function approach(id) {
    const gate = zones.get(i)?.portal
    if (lock || sky || gate?.id !== id || opts.motion === false || !gate.inside) return false
    const start = gate.group.worldToLocal(pos.clone())
    if (start.z < 0 || start.z > 6 || Math.abs(start.x) > 4.8) return false
    halt()
    tween = null
    approachTo = gate
    return true
  }
  function onApron(gate, desired, automatic) {
    const g = gate.group
    const here = g.worldToLocal(pos.clone()),
      next = g.worldToLocal(desired.clone())
    if (
      here.z > 1.85 ||
      here.z < -0.4 ||
      Math.abs(here.x) > 1.65 ||
      next.z > 1.24 ||
      (Math.abs(next.x) > 0.7 && here.z > 0.83)
    )
      return false
    next.x = clamp(next.x, -0.68, 0.68)
    next.y = 1.664
    if (next.z <= 0 && gate.inside) {
      const d = gate.inside
      d.enter(
        next.x,
        stairTop + Math.min(-0.001, next.z),
        angleDiff(front(gate), heading),
        pitch,
        fov,
        automatic,
      )
      approachTo = null
      api.excursion = d
      opts.descend?.(d)
      return true
    }
    next.z = Math.max(0.012, next.z)
    const w = g.localToWorld(next)
    walkLength += w.distanceTo(pos)
    pos.copy(w)
    return true
  }
  function emerge(gate, walk, lens) {
    pos.copy(gate.group.localToWorld(v(walk.x, 1.664, Math.max(0.004, walk.z - stairTop))))
    heading = front(gate) + walk.yaw
    pitch = walk.tilt
    fov = clamp(lens, 22, 105)
    bob = 0
    api.excursion = null
    opts.emerge?.()
    display(0, true)
  }
  function fromTunnel(view, dt) {
    const gate = zones.get(i).portal
    const step = hush ? 0 : dt
    clock += step
    time.value = clock
    const outside = gate.group.localToWorld(v(0, 1.65, 0.03))
    const near = zones.show(i, outside, i, null, step, clock, heading)
    base.show(i, near, outside, null)
    passers(step, clock, outside, false)
    zones.cull(view, null)
    stage.illuminate(gate.group.localToWorld(v(0, 1.65, 7)), i, 'land', 0)
    renderer.render(scene, view)
  }
  function step(dt) {
    if (loading || pause || freeze) return
    let { x, z, turn: rot, up, speed } = move
    if (x || z || rot || up || journey || sky || lock) approachTo = null
    if (approachTo) {
      const g = approachTo.group
      const q = g.worldToLocal(pos.clone())
      heading += angleDiff(heading, front(approachTo)) * Math.min(1, dt * 5.7)
      pitch = mix(pitch, -0.139, Math.min(1, dt * 3.1))
      const distance = dt * 2.15
      // Line up with the arch before leaving the deck.
      if (Math.abs(q.x) > 0.025) {
        q.x -= clamp(q.x, -distance, distance)
        q.z = mix(q.z, Math.max(q.z, 1.6), Math.min(1, dt * 5.3))
      } else q.z -= distance
      const w = g.localToWorld(q)
      if (!onApron(approachTo, w, true)) walkTo(onPath(w))
      return
    }
    if (sky) {
      if (x || z) fly(x * dt * 0.437, z * dt * 0.437)
      if (rot || up) drag(rot * dt, up * dt)
      return
    }
    if (journey) {
      if (x || z || rot || up) halt()
      else {
        tour(dt)
        return
      }
    }
    if (rot || up) {
      drag(rot * dt * 1.16, up * dt * 1.16)
      tween = null
    }
    if (lock) {
      if (x) angle += x * dt * 1.3
      if (z) dolly = clamp(dolly * Math.exp(z * dt), 0.59, 3.7)
      return
    }
    bob = mix(bob, x || z ? 1 : 0, clamp(dt * 9))
    if (!x && !z) return
    tween = null
    let distance = ((speed ? 5.48 : 2.828) * dt) / Math.max(1, Math.hypot(x, z))
    const c = Math.cos(heading),
      s = Math.sin(heading)
    let desired = pos.clone()
    desired.x += (x * c + z * s) * distance
    desired.z += (x * s - z * c) * distance
    const gate = zones.get(i)?.portal
    if (gate && onApron(gate, desired, false)) return
    const best = onPath(desired)
    if (!waitFor(best.zone)) walkTo(best)
  }
  function drag(dx, dy) {
    approachTo = null
    if (loading || pause) return
    tween = null
    if (sky) {
      sky.az -= dx
      sky.el = clamp(sky.el - dy, 0.342, 1.547)
      changed()
      return
    }
    halt()
    if (lock) {
      angle += dx
      tilt = clamp(tilt + dy, lock.opt.sea ? -0.93 : lock.opt.micro ? -0.127 : -0.221, 1.384)
    } else {
      heading += (dx * fov) / standard
      pitch = clamp(pitch + (dy * fov) / standard, -1.372, 1.462)
    }
    changed()
  }
  function closer(factor) {
    tween = null
    if (sky) {
      sky.r = clamp(sky.r / factor, 74, Math.max(977, (1001 * innerHeight) / innerWidth))
      if (sky.r > 500 * Math.max(1, innerHeight / innerWidth)) sky.sector = null
    } else if (lock) dolly = clamp(dolly * factor, 0.53, 4.21)
    else fov = clamp(fov / factor, 22, 82)
    changed()
  }
  function centered() {
    approachTo = null
    tween = null
    halt()
    if (sky) resetSky()
    else if (lock) setupFocus(lock)
    else place(i)
    changed()
  }
  function project(p) {
    const pt = p.clone().project(camera)
    return { x: ((pt.x + 1) * innerWidth) / 2, y: ((1 - pt.y) * innerHeight) / 2, z: pt.z }
  }
  function landmarks() {
    if (sky || lock || loading || tween) return []
    const marks = []
    function here(id, p) {
      const d = p.distanceTo(camera.position)
      if (d < 1.38 || d > 18.3) return
      const pt = project(p)
      if (pt.z < 0 || pt.z >= 1 || pt.x < 0 || pt.x > innerWidth || pt.y < 0 || pt.y > innerHeight) return
      marks.push({ ...pt, d, id, e: { first: true }, r: 14, h: 31, landmark: true })
    }
    const block = zones.get(i)
    for (const [k, p] of [
      ['den/' + block?.portal?.id, block?.portal],
      ['talk/' + i, block?.reader],
    ]) {
      if (p) here(k, point(i, p.anchor.x, p.anchor.y, p.anchor.z))
    }
    for (const shop of base.shops)
      if (shop.node.visible) {
        const a = shop.a
        here('menu/' + a.key, v(a.x - a.c * 1.25, a.y + 2.28, a.z - a.s * 1.25))
      }
    return marks
  }
  function marks() {
    if (isSea(i) && Math.abs(local(i, pos).x) > 33.53) return (hints = landmarks())
    const entries = zones.get(i)?.entries || []
    // Hide the names of animals beyond the solid vault as the eye enters.
    const gate = zones.get(i)?.portal?.group
    const here = gate?.worldToLocal(camera.position.clone())
    const arch = here && here.z > 0 && here.z < 12 && Math.abs(here.x) < 10 ? here : null
    let results = landmarks()
    for (let e of entries) {
      const p = e.position(),
        pixel = project(p)
      if (
        pixel.z < 0 ||
        pixel.z >= 1 ||
        pixel.x < 0 ||
        pixel.y < 0 ||
        pixel.x > innerWidth ||
        pixel.y > innerHeight
      )
        continue
      if (arch) {
        const at = gate.worldToLocal(p.clone())
        if (at.z < 0) {
          const k = arch.z / (arch.z - at.z)
          const x = mix(arch.x, at.x, k),
            y = mix(arch.y, at.y, k)
          if (Math.abs(x) < 1.55 && y < 3.115) continue
        }
      }
      const d = p.distanceTo(camera.position)
      const scale = (innerHeight * camera.projectionMatrix.elements[5] * 0.5) / d
      if ((isGallery(i) && d > 8.32) || d > 50 || (!e.first && d > 19)) continue
      const R = clamp(0.468 * Math.max(e.size.z, e.size.x, e.size.y) * scale, 16, innerWidth * 0.45)
      results.push({ ...pixel, id: e.id, e, d, r: R, h: scale * e.size.y * 0.51 })
    }
    results.sort((a, b) => Number(!!b.landmark) - Number(!!a.landmark) || a.d - b.d)
    hints = results
    return results
  }
  const ray = new T.Raycaster()
  function pick(x, y) {
    if (i < 0 || loading || lock || tween) return null
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera)
    if (sky) {
      const hit = v()
      if (ray.ray.intersectPlane(new T.Plane(unitY, 0), hit)) {
        let item = nearestPath(hit.x, hit.z, true)
        if (item.dist < 45) return { id: 'zone-' + item.part.path.zone }
      }
      return null
    }
    const signs = base.hits()
    for (let b of zones.live.values()) if (b.root.visible) signs.push(...b.signs)
    const hit = ray.intersectObjects(signs, false)[0]
    let closest = Math.min(hit?.distance ?? Infinity, 9),
      selected
    const belly = v(),
      head = v(),
      near = v(),
      point = v()
    function detect(node) {
      const person = node.userData.resident
      if (!person) return
      belly.setFromMatrixPosition(node.matrixWorld)
      if (belly.distanceToSquared(pos) > 100) return
      belly.y += 0.46
      head.copy(belly)
      head.y += person.role === 'junior' ? 0.69 : 1.04
      const gap = ray.ray.distanceSqToSegment(belly, head, point, near)
      if (gap > 0.24 ** 2) return
      const d = point.distanceTo(pos)
      if (d < closest) {
        closest = d
        selected = person
      }
    }
    const arch = zones.get(i)?.arch
    if (arch?.visible) arch.traverseVisible(detect)
    if (base.lake.visible) passers.node.traverseVisible(detect)
    if (selected) return { id: 'resident/' + selected.role, person: selected, t: clock }
    if (hit && hit.distance < 35) return { id: hit.object.userData.link }
    let best = null,
      d = 1
    for (let h of hints) {
      const dx = Math.abs(x - h.x),
        dy = Math.abs(y - h.y)
      let width = Math.max(23, h.r * 1.08),
        height = Math.max(24, h.h * 1.17, h.r * 0.46)
      let score = (dx * dx) / (width * width) + (dy * dy) / (height * height)
      if (score < d) {
        best = h
        d = score
      }
    }
    if (best) return best
    if (isGallery(i)) {
      const p = local(i, pos),
        dir = ray.ray.direction.clone().applyAxisAngle(unitY, bearings(i))
      let closest = 12,
        selection
      for (const a of stops[i]) {
        const f = a.face ?? (a.side > 0 ? PI : 0)
        const s = Math.sin(f),
          c = Math.cos(f)
        const along = dir.x * s + dir.z * c
        if (along > -0.05) continue
        const d = ((a.x - p.x) * s + (a.z - p.z) * c + a.d * 0.5) / along
        if (d < 0 || d > closest) continue
        const across = (p.x + dir.x * d - a.x) * c - (p.z + dir.z * d - a.z) * s
        if (
          Math.abs(across) < a.w * 0.5 + 0.16 &&
          Math.abs(p.y + d * dir.y - a.floor - a.h * 0.5) < a.h * 0.5 + 0.21
        ) {
          closest = d
          selection = { id: a.id }
        }
      }
      if (selection) return selection
    }
    return null
  }
  function display(dt, now = false) {
    if (i < 0) return
    if (sky) {
      skyCamera()
      passers(0, clock, pos, true)
      zones.show(i, pos, arm, null, 0, clock, heading, true)
      base.show(i, [], pos, null, true)
      stage.illuminate(v(sky.x, 0, sky.z), HUB, 'sky', 0)
      paint({ post: false })
      opts.tick?.(dt, [])
      dirty = false
      return
    }
    const p = local(arm, pos),
      room = i === HUB ? 'land' : areas[i].room
    if (!now && !loading && !lock && performance.now() - lastStream > 360) {
      zones.stream(i, pos, heading, arm, move)
      lastStream = performance.now()
    }
    const motionDelta = pause || hush || (loading && !now) ? 0 : dt * (lock ? playback : 1)
    clock += motionDelta
    time.value = clock
    let near = zones.show(i, pos, arm, lock, motionDelta, clock, heading)
    base.show(i, near, pos, lock)
    passers(motionDelta, clock, pos, !!lock)
    const caseTarget = tween?.entry
    const focus = projection(motionDelta)
    const gate = zones.get(i)?.portal
    if (gate && !lock && !tween && gate.group.getWorldPosition(v()).distanceTo(pos) < 20) {
      if (
        (!gate.task || gate.language !== (opts.localLanguage?.() ?? 0)) &&
        gate.failed !== (opts.localLanguage?.() ?? 0)
      )
        tunnel()?.catch((e) => console.warn('Gallery', e))
      gate.inside?.preview(camera, motionDelta)
    }
    if (caseTarget && tween && i !== HUB) zones.get(i).arch.visible = !insideGlass
    metre = focus ? (innerHeight * camera.projectionMatrix.elements[5]) / (2 * focus) : 0
    zones.cull(camera, caseTarget && tween ? (insideGlass ? caseTarget : null) : lock)
    if (caseTarget && tween) primary.copy(caseTarget.position())
    else if (lock) primary.copy(lock.position())
    else primary.copy(pos).addScaledVector(direction, room === 'land' ? 9 : 3.2)
    const outdoor = room !== 'land' && !lock && Math.abs(p.x) > 33.17
    stage.illuminate(primary, outdoor ? HUB : i, outdoor ? 'land' : room, focus)
    const doorX = room === 'sea' && arm !== i ? local(i, pos).x : p.x
    const door =
      room === 'sea' && !lock && Math.abs(doorX) < seaApproach
        ? { outside: base.lake, room: zones.get(i).root, approach: doorX }
        : null
    if (door) door.outside.visible = seesExterior(camera, door.room, doorX)
    paint({
      door,
      water: room === 'land' && !lock?.opt.flight ? plots[i].y - 0.61 : null,
      focus,
      aperture: focus ? (lock?.id === 'jelly' ? 0 : lock?.opt.sea ? 2.83 : 3.586) : 0,
      sea: room === 'sea',
    })
    // Sample the rendered pose and camera together on every presented frame.
    // These same projections also serve the tap hit test.
    if (!lock && !tween) marks()
    else hints = []
    opts.tick?.(dt, hints)
    dirty = false
  }
  function loop(now) {
    if (!ticking) return
    requestAnimationFrame(loop)
    let delta = (now - lastT) / 1000
    if (
      freeze ||
      document.hidden ||
      loading ||
      (!dirty &&
        (pause ||
          (!api.excursion &&
            (hush || sky) &&
            !journey &&
            !tween &&
            !move.x &&
            !move.z &&
            !move.turn &&
            !move.up))) ||
      delta < 0.001
    ) {
      if (delta > 0.001) lastT = now
      return
    }
    if ((!dirty || api.excursion) && delta < (soft ? 0.057 : 0.013)) return
    lastT = now
    let dt = clamp(delta, 0, 0.103)
    if (api.excursion) api.excursion.draw(dt)
    else {
      step(dt)
      display(dt)
    }
    frames++
    sample++
    tick += Math.min(0.35, delta)
    if (tick > 1.3) {
      fps = sample / tick
      sample = 0
      tick = 0
      if (!opts.fixed && opts.mode !== 'high' && frames > 13 && !soft) {
        let old = pixelRatio
        if (fps < 23 && pixelRatio > 0.71) pixelRatio = Math.max(0.69, pixelRatio * 0.83)
        else if (fps > 53 && pixelRatio < Math.min(devicePixelRatio, lite ? 1.3 : 1.62) * 0.98)
          pixelRatio = Math.min(pixelRatio * 1.095, devicePixelRatio)
        if (pixelRatio !== old) {
          renderer.setPixelRatio(pixelRatio)
          changed()
        }
      }
    }
  }
  const api = {
    stage,
    excursion: null,
    approach,
    tunnel,
    emerge,
    fromTunnel,
    base,
    zones,
    destination,
    frameRegion,
    travel,
    halt,
    overview,
    project,
    fly,
    get path() {
      return pathName
    },
    get sky() {
      return sky
    },
    get journey() {
      return journey
    },
    pos,
    move,
    go,
    closer,
    centered,
    drag,
    pick,
    rest,
    changed,
    resize,
    resume,
    marks,
    begin() {
      if (!ticking) {
        ticking = true
        lastT = performance.now()
        requestAnimationFrame(loop)
      }
    },
    stop() {
      ticking = false
    },
    language(n) {
      setLanguage(n)
      changed()
    },
    pause(on) {
      pause = on
      Object.assign(move, { x: 0, z: 0, turn: 0, up: 0 })
      lastT = performance.now()
      changed()
    },
    get playback() {
      return playback
    },
    set playback(rate) {
      if ([1, 0.5, 0.25].includes(rate)) playback = rate
      changed()
    },
    set still(on) {
      hush = on
      lastT = performance.now()
      changed()
    },
    get still() {
      return hush
    },
    set evening(on) {
      night.value = on ? 1 : 0
      changed()
    },
    get evening() {
      return !!night.value
    },
    get zoom() {
      return lock ? dolly : standard / fov
    },
    get heading() {
      return worldYaw
    },
    get zone() {
      return i
    },
    get arm() {
      return arm
    },
    get focus() {
      return lock
    },
    get transitioning() {
      return !!tween
    },
    get busy() {
      return loading
    },
    get hints() {
      return hints
    },
    get frame() {
      return frames
    },
    get stats() {
      return {
        fps,
        ratio: pixelRatio,
        calls: stage.stats?.calls,
        triangles: stage.stats?.triangles,
        ...renderer.info.memory,
      }
    },
    get pixelsPerMetre() {
      return metre
    },
    get degrees() {
      return camera.fov
    },
    look(x, z, tx, ty, tz, field = 55, y = eyeHeight, dt = 0) {
      lock = null
      tween = null
      sky = null
      halt()
      approachTo = null
      pos.copy(i === HUB ? v(x, y, z) : point(i, x, y, z))
      orient(i === HUB ? v(tx, ty, tz) : point(i, tx, ty, tz))
      fov = field
      display(dt, true)
    },
    snapshot() {
      display(0, true)
      return canvas.toDataURL('image/png')
    },
    draw(dt = 0) {
      display(dt, true)
    },
  }
  return api
}
