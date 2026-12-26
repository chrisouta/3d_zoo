import { pedestrian } from './visitors.js'
import { patrols, route } from './trail-patrol.js'
import { angleDiff, group, shade, clamp, rng, smooth, mix, lite } from './space.js'
import { paths, frames, isGallery, isSea, HUB } from './delta.js'
import { denIn } from './stops.js'

// Distances and elevations refer to the finished walks. The passing lane
// stays between the people at the rail and the centre used by guided tours.
function beat(i, role) {
  const ranger = role === 'ranger',
    side = ranger ? -1 : 1
  const rows = []
  if (isGallery(i)) {
    for (let n = 0; n <= 50; n++) {
      const t = side * (0.04 + (Math.PI * 1.93 * n) / 50)
      const dx = Math.cos(t),
        dz = Math.sin(t)
      rows.push([16.75 * side + 7.13 * dx, 7.13 * dz, 0.006, dx, dz])
    }
  } else {
    const frame = frames[i],
      path = paths[i]
    const pts = path.points.map(([x, z, y]) => [...frame.local(x, z), y - frame.y])
    for (let j = 1; j < pts.length - 1; j++) {
      const [x, z, y] = pts[j]
      if (Math.abs(x) > (isSea(i) ? 30 : 36)) continue
      const dx = pts[j + 1][0] - pts[j - 1][0],
        dz = pts[j + 1][1] - pts[j - 1][1]
      const k = side / Math.hypot(dx, dz),
        nx = -dz * k,
        nz = dx * k
      const off = 0.79 + (i === 0 && ranger ? 0.48 * smooth(3, 0, Math.abs(x + 8)) : 0)
      rows.push([x + nx * off, z + nz * off, y, nx, nz])
    }
  }
  return route(role + i, role, rows)
}
function resident(root, path, seed, zone, family = false) {
  const random = rng(seed * 241 + 79)
  const ranger = path.role === 'ranger',
    first = zone === 0 && ranger,
    hub = path.id === 'W-north'
  const pace = ranger ? random(1.03, 1.26) : random(0.83, 1.09)
  let d = path.length * (first ? 0.38 : hub ? 0.74 : zone === 0 ? 0.81 : random(0.16, 0.84))
  if (first) while (path.at(d).x < -8.38 && d < path.length) d += 0.04
  let dir = first || hub ? -1 : random() < 0.5 ? 1 : -1
  let distance = 0,
    speed = 0,
    wait = first ? 5.8 : 0,
    next = random(6.6, 14),
    facing,
    last = -1,
    look = 0,
    greeting = -20
  let pauseDir = 0,
    avoid = 0,
    elapsed = 0
  let members = []
  const node = group(root)
  node.name = 'path-' + path.id
  function spawn(role, index) {
    const mount = group(node),
      model = pedestrian(mount, role, seed + index * 131)
    const size = index ? 0.55 : 0.78
    shade(mount, [[0, 0.019, 0, size, size * 0.8]], 0.48)
    mount.userData.resident = {
      role,
      zone,
      seed,
      respond(t) {
        greeting = t
        wait = 3.3
      },
    }
    members.push({ mount, model })
  }
  return (dt, t, eye) => {
    const start = last < 0 || t < last
    last = t
    const here = path.at(d)
    const dx = eye.x - here.x,
      dz = eye.z - here.z
    const range = Math.hypot(dx, dz)
    node.visible = range < (lite ? 35 : 49)
    // Keep checking visibility every frame, but a distant walker only
    // needs occasional route updates until they come back into range.
    if (start) elapsed = 0
    elapsed += dt
    if (!node.visible && !start && elapsed < 0.2) return
    dt = elapsed
    elapsed = 0
    const a = path.at(d - 0.34),
      b = path.at(d + 0.34)
    const forward = Math.atan2(dir * (b.x - a.x), dir * (b.z - a.z))
    const toward = Math.atan2(dx, dz)
    if (start || facing == null) {
      greeting = -20
      facing = first || hub ? toward : forward
      if (first) greeting = t - 0.35
    }
    if (
      ranger &&
      range < (hub ? 6.4 : 4.7) &&
      t - greeting > 16 &&
      Math.abs(angleDiff(facing, toward)) < 1.96
    ) {
      greeting = t
      wait = Math.max(wait, 3.35)
    }
    const since = t - greeting,
      acknowledge = since < 3.36 && range < 10
    const wave = ranger && acknowledge ? smooth(0, 0.52, since) * smooth(2.93, 2.13, since) : 0
    const offset = path.at(d, 1)
    const outward = Math.atan2(offset.x - here.x, offset.z - here.z)
    const resting = wait > 0.86
    const bearing = acknowledge ? toward : resting ? outward + pauseDir : forward
    const heading = angleDiff(facing, bearing)
    facing += clamp(heading * (1 - Math.exp(-dt * 5.2)), -2.36 * dt, 2.36 * dt)
    const lookGoal =
      acknowledge || resting
        ? angleDiff(facing, bearing)
        : 0.45 * Math.sin(0.93 * t + seed) * Math.sin(0.61 * t + seed)
    look = mix(look, clamp(lookGoal, -0.94, 0.94), 1 - Math.exp(-dt * 7))
    const side = dx * (offset.x - here.x) + dz * (offset.z - here.z)
    const bypass = smooth(2.15, 0.42, range) * smooth(0.85, 0.08, Math.abs(side))
    avoid = mix(avoid, (side > -0.21 ? -0.68 : 0.32) * bypass, 1 - Math.exp(-dt * 6))
    wait = Math.max(0, wait - dt)
    const room = Math.min(next, dir > 0 ? path.length - d : d)
    const target =
      wait > 0 || Math.abs(heading) > 0.52 ? 0 : Math.min(pace, Math.sqrt(Math.max(0, room) * 3.25))
    speed += clamp(target - speed, -dt * 1.94, dt * 1.52)
    const delta = Math.min(speed * dt, room)
    distance += delta
    d += dir * delta
    next -= delta
    if (room - delta < 0.003) {
      if (d < 0.01 || d > path.length - 0.01) dir *= -1
      next = random(9.7, 21.6)
      wait = random(2.8, 5.9)
      pauseDir = random(-0.27, 0.28)
      speed = 0
    }
    // Advance the route even outside draw distance so walkers can return.
    if (!node.visible) return
    if (!members.length) {
      spawn(path.role, 0)
      if (family) spawn('junior', 1)
    }
    for (let j = 0; j < members.length; j++) {
      const { mount, model } = members[j]
      const p = path.at(d, avoid + j * 0.73)
      mount.position.set(p.x, p.y + 0.006, p.z)
      mount.rotation.y = facing
      mount.visible = Math.hypot(p.x - eye.x, p.z - eye.z) > 0.53
      if (mount.visible) model.update(dt, t, range, { distance, speed, look, wave })
    }
  }
}

export function colleagues(block) {
  const steps = ['ranger', 'walker'].map((role, k) =>
    resident(block.arch, beat(block.i, role), 405 + 123 * block.i + k, block.i),
  )
  return (dt, t, eye) => {
    for (const update of steps) update(dt, t, eye)
  }
}
export function crossingStaff(root) {
  const node = group(root)
  const jobs = patrols.map((path, j) =>
    resident(node, path, 5509 + j * 179, HUB, ['W-east', 'WL', 'ZA'].includes(path.id)),
  )
  const show = (dt, t, eye, hide) => {
    node.visible = !hide
    if (!hide) for (const step of jobs) step(dt, t, eye)
  }
  show.node = node
  return show
}
export function response(person, lang) {
  const ranger = person.role === 'ranger'
  const title = ranger ? ['巡场饲养员', 'Keeper', '飼育員'] : ['游客', 'Visitor', '来園者']
  const lines = ranger
    ? denIn(person.zone)
      ? [
          '想看看地底下吗？从石拱门走下去，就能看到洞穴。',
          'Walk down the steps under the stone arch to see the burrow.',
          '石のアーチの階段を降りると、巣穴が見えますよ。',
        ]
      : person.zone === HUB
        ? [
            '欢迎来森屿！从湖心出发，可以沿桥去看动物。',
            'Welcome to Wild Isle! Cross the lake bridges to find the animals.',
            'ようこそ！湖の橋を渡って動物たちに会いに行きましょう。',
          ]
        : isGallery(person.zone)
          ? [
              '小家伙藏在叶子间，点铭牌就能凑近看。',
              'Tiny animals hide among the leaves. Tap a plaque for a closer look.',
              '葉の間に小さな生き物がいます。名札を押すと近くで見られますよ。',
            ]
          : isSea(person.zone)
            ? [
                '在玻璃前多等一会儿，看看谁会游过来。',
                'Wait by the glass for a moment and see who swims by.',
                'ガラスの前で少し待ってみて。誰が泳いでくるかな？',
              ]
            : [
                '累了可以歇一歇，沿路的讲解屏还能收集观察卡。',
                'Take a break and collect a field card at the exhibit screen.',
                'ひと休みしてガイド画面で観察カードも集めてみませんか。',
              ]
    : person.role === 'junior'
      ? ['下一站我想看企鹅！', 'I want to see the penguins next!', '次はペンギンに会いたい！']
      : person.seed % 2
        ? [
            '刚才拍了张好照片，站在这里看得很清楚。',
            'I just got a lovely photo. The view here is great.',
            'ここからよく見えるね。いい写真が撮れたよ。',
          ]
        : [
            '走了好久，去湖心喝杯橙汁吧。',
            'Time for an orange juice by the lake.',
            'たくさん歩いたね。湖の売店でジュースを飲もう。',
          ]
  return title[lang] + '  ·  ' + lines[lang]
}
