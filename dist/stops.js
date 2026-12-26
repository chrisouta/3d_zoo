import { HUB, junctions, lane, frames, isLand, isSea, districtOf } from './delta.js'
export const dens = ['meerkat', 'wombat', 'rabbit', 'badger']
export const denIn = (i) => ({ 0: 'meerkat', 12: 'wombat', 13: 'rabbit', 14: 'badger' })[i]
export const counters = {
  W: [HUB, 225, 'drinks', ['湖心饮品屋', 'Lakeside Drinks', '湖畔のドリンク屋']],
  B: [0, 76, 'snacks', ['草原小吃铺', 'Savanna Snacks', '草原の軽食店']],
  K: [13, 16, 'drinks', ['松林茶亭', 'Pine Tea House', '松林の茶屋']],
  N: [3, -40.5, 'snacks', ['林间小吃铺', 'Canopy Kitchen', '森の軽食店']],
  S: [18, 106.5, 'drinks', ['花园果饮铺', 'Garden Juices', '花園のジュース屋']],
  X: [7, 76.5, 'snacks', ['海风小吃铺', 'Seabreeze Snacks', '潮風の軽食店']],
}
export const counterIn = (i) => (i === HUB ? 'W' : 'BKNSX'[districtOf(i)])
export const items = {
  drinks: [
    ['鲜橙汁', 'Orange juice', 'オレンジジュース'],
    ['冷泡茶', 'Cold brew tea', '水出し茶'],
    ['柠檬气泡水', 'Sparkling lemonade', 'レモンソーダ'],
  ],
  snacks: [
    ['爆米花', 'Popcorn', 'ポップコーン'],
    ['烤玉米', 'Grilled corn', '焼きとうもろこし'],
    ['椒盐卷饼', 'Pretzel', 'プレッツェル'],
  ],
}
export const stopsText = {
  den: ['地下观察隧道', 'Burrow tunnel', '地中の観察トンネル'],
  screen: ['动物讲解屏', 'Field station', '動物ガイド'],
  walk: ['前往入口', 'Find entrance', '入口へ'],
  cam: ['洞内镜头', 'Den cam', '巣穴カメラ'],
  visit: ['前往店铺', 'Visit shop', '店へ行く'],
  trail: ['回到步道', 'Back to trail', '歩道に戻る'],
  seats: ['休息补给', 'Refreshments', '売店・休憩'],
  cards: ['观察卡', 'Field cards', '観察カード'],
  desk: ['前往讲解屏', 'Find the screen', 'ガイドへ'],
  listen: ['听讲解', 'Listen', '解説を聞く'],
  stop: ['停止朗读', 'Stop', '停止'],
  collect: ['收进卡册', 'Collect card', 'カードを集める'],
  kept: ['已收集', 'Collected', '収集済み'],
  all: ['我的卡册', 'My collection', 'マイカード'],
  discover: ['去看动物', 'See animal', '動物を見る'],
}
export const features =
  'meerkat eleaf lion macaw chameleon morpho clown orca emperor koi redpanda flamingo wombat rabbit badger tundraswan kingfisher redeye garden cuttle octopus'.split(
    ' ',
  )
export function counterSite(key) {
  const [zone, deg, type, names] = counters[key],
    a = (deg * Math.PI) / 180
  const [x, z, y] = junctions[key],
    r = key === 'W' ? 9.15 : 4.75
  const c = Math.cos(a),
    s = Math.sin(a)
  return { key, zone, type, names, c, s, x: x + r * c, z: z + r * s, y: y + 0.052, angle: -Math.PI * 0.5 - a }
}
export const concessions = Object.keys(counters).map(counterSite)
// The edge of the service counter blocks the last metre of the plaza, leaving all trail lines open.
export function avoidCounter(w) {
  for (const a of concessions) {
    if (Math.abs(w.x - a.x) > 3 || Math.abs(w.z - a.z) > 3) continue
    let dx = w.x - a.x,
      dz = w.z - a.z,
      n = -dx * a.c - dz * a.s,
      t = -dx * a.s + dz * a.c
    if (Math.abs(n) < 1.51 && Math.abs(t) < 2.33) {
      if (1.51 - Math.abs(n) < 2.33 - Math.abs(t)) n = n < 0 ? -1.51 : 1.51
      else t = t < 0 ? -2.33 : 2.33
      w.x = a.x - a.c * n - a.s * t
      w.z = a.z - a.s * n + a.c * t
    }
    // Visitors can approach the A-frame, and pass between the two standing tables.
    for (const [u, z, r] of a.key === 'W'
      ? [
          [-1.69, 1.65, 0.53],
          [2.84, 2.32, 0.8],
          [-2.84, 2.32, 0.8],
        ]
      : [[-1.69, 1.65, 0.53]]) {
      const dist = Math.hypot(t - u, n - z)
      if (dist >= r) continue
      const m = Math.atan2(n - z, t - u)
      t = u + r * Math.cos(m)
      n = z + r * Math.sin(m)
      if (Math.abs(t) < 2.33) n = Math.max(n, 1.52)
      w.x = a.x - a.c * n - a.s * t
      w.z = a.z - a.s * n + a.c * t
    }
  }
  return w
}
export function localCounter(a) {
  const f = frames[a.zone],
    near = a.key === 'W' ? 5.4 : 5.12
  const [x, z] = f.local(a.x, a.z),
    [u, w] = f.local(a.x - near * a.c, a.z - near * a.s)
  return { view: [u, w, a.y - 0.052 - f.y], anchor: [x, a.y - f.y + 1.54, z] }
}
// Power and lecterns are on the outside of each curve. Pick the side away from the adjacent den door.
export function screenSite(i) {
  let x = [
    -11.65, -14.5, -17, -17, -37, -37, -38, -38, -18, 37, -16, -20, -16, -13, -18, -15, -13, -37, -37, -38,
    -38,
  ][i]
  const side = [0, 12, 16, 13].includes(i) ? -1 : 1
  let [, z, h] = lane(i, x),
    dir = Math.atan2(lane(i, x + 0.3)[1] - lane(i, x - 0.3)[1], 0.6)
  const r = side * (isLand(i) ? 2.416 : isSea(i) ? 2.25 : 2.66)
  const c = Math.cos(dir),
    s = Math.sin(dir)
  return {
    x: x - r * s,
    z: z + r * c,
    y: h,
    angle: (side === 1 ? Math.PI : 0) - dir,
    view: [x + side * 1.65 * s + 1.55 * c, z - side * 1.65 * c + 1.55 * s, h],
    c,
    s,
    side,
  }
}
export function linkTitle(token, l) {
  const [kind, key] = token.split('/')
  return kind === 'menu'
    ? counters[key][3][l]
    : kind === 'den'
      ? stopsText.den[l]
      : kind === 'talk'
        ? stopsText.screen[l]
        : stopsText.cards[l]
}

export const doorSites = {
  0: [-10.76, 1],
  12: [-1.7, 1],
  13: [7.92, 1],
  14: [19.21, -1],
}
