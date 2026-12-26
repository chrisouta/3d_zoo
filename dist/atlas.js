import { doorSites, concessions, denIn } from './stops.js'
import { catalog } from './catalog.js'
import { locales } from './words.js'
import { areas } from './plan.js'
import { HUB, circuit, districtOf, hamlets, frames, paths, links, junctions, code, pointOn } from './delta.js'
export { code } from './delta.js'

function line(points) {
  return 'M' + points.map(([x, z]) => x.toFixed(1) + ' ' + z.toFixed(1)).join('L')
}
const scene = links.map(({ points, r, type, zone }) => {
  const d = line(points.filter((a, n) => n % 3 === 0 || n === points.length - 1))
  const c = zone === HUB ? '#997347' : hamlets[districtOf(zone)].tone
  const w = 2 * r
  return { d, c, w, zone }
})
function veins(small) {
  return ['#674939', '#fff6d8', ...(small ? [] : [''])]
    .map((tone, k) =>
      scene
        .map(({ d, w, zone, c }) => {
          const size = small ? (k === 0 ? 13 : 8.1) : k === 0 ? w + 2.51 : k === 1 ? w + 1.1 : w * 0.48
          const paint = small && k === 0 ? '#17362b' : small && k === 1 ? '#e9e2be' : tone || c
          return (
            '<path stroke="' +
            paint +
            '" stroke-width="' +
            size +
            '" d="' +
            d +
            '" ' +
            (k === 2 && zone === HUB ? 'stroke-dasharray="1 4.1"' : '') +
            '/>'
          )
        })
        .join(''),
    )
    .join('')
}
const roads = '<g fill="none" stroke-linejoin="round" stroke-linecap="round">' + veins(false) + '</g>'
const pins = Object.values(junctions)
  .map(
    ([x, z]) =>
      '<circle cx="' + x + '" cy="' + z + '" r="4.41" fill="#fdf5d7" stroke="#866a41" stroke-width=".89"/>',
  )
  .join('')
export function mark(i) {
  if (i === HUB) return [0, 0, 14.2]
  const f = frames[i]
  return f.world(0, 0, 2.5)
}
const dial =
  '<g transform="translate(315 -218)" fill="#183d36"><path fill="none" stroke="#20493f" stroke-width="1" d="M0 -19A19 19 0 1 1 -.01 -19Z"/><path d="M0 -24L8 12L0 6L-8 12Z"/><path d="M0 -19V5L6 9Z" fill="#fff8dc"/><text x="0" text-anchor="middle" y="-28" style="font:16px Marcellus">N</text></g>'
const scale =
  '<g transform="translate(-334 256)" fill="#1c4038"><path stroke="#23483e" stroke-width="1.41" d="M0 -4V3H100V-4M50 3V-4" fill="none"/><path d="M0 -2H50V2H0Z"/><g style="font:12px Marcellus"><text y="-8">0</text><text x="44" y="-8">50</text><text x="86" y="-8">100 m</text></g></g>'
const caps = [
  [-159, 1],
  [-8, -137],
  [172, -74],
  [138, 57],
  [-1, 153],
]
function amenities(l) {
  let html = ''
  function pin(token, x, z, label, fill, left = false) {
    const w = Math.min(l === 1 ? 150 : 133, 14 + label.length * (l === 1 ? 8.7 : 16.5))
    const tag = left ? -13 - w : 13
    const dz = token === 'shop/N' ? -33 : token === 'shop/S' ? 19 : 0
    html +=
      '<path d="M' +
      x +
      ' ' +
      z +
      'v' +
      dz +
      '" fill="none" stroke="#fff9de" stroke-width="5"/><path d="M' +
      x +
      ' ' +
      z +
      'v' +
      dz +
      '" stroke="' +
      fill +
      '" stroke-width="2"/><circle cx="' +
      x +
      '" cy="' +
      z +
      '" r="3" fill="' +
      fill +
      '"/>'
    z += dz
    html +=
      '<g tabindex="0" role="button" class="amenityPin" data-action="' +
      token +
      '" aria-label="' +
      label +
      '" transform="translate(' +
      x +
      ' ' +
      z +
      ')"><rect x="' +
      (tag - 6) +
      '" y="-13" width="' +
      (w + 11) +
      '" height="26" fill="' +
      fill +
      '" stroke="#fff9dd" rx="6" stroke-width="1.5"/><text x="' +
      (tag + w / 2) +
      '" y="5" text-anchor="middle" fill="#fffae8" style="font:600 15px var(--sans)" textLength="' +
      (w - 8) +
      '" lengthAdjust="spacingAndGlyphs">' +
      label +
      '</text><circle r="13" fill="' +
      fill +
      '" stroke="#fffae8" stroke-width="2"/><path d="' +
      (token.startsWith('den/')
        ? 'M-7 6V-1A7 7 0 0 1 7 -1V6H3V0A3 3 0 0 0 -3 0V6Z'
        : 'M-6 -4H5V0Q5 6 -1 6T-6 0ZM5 -3Q11 -3 8 1L5 2M-6 8H6') +
      '" fill="none" stroke="#fff9dd" stroke-width="1.8"/></g>'
  }
  for (const a of concessions)
    pin('shop/' + a.key, a.x, a.z, a.names[l], '#9c502d', a.key === 'N' || a.key === 'B')
  for (const [zone, [x, side]] of Object.entries(doorSites)) {
    const [u, w] = frames[zone].world(x, side * 2.7),
      id = denIn(zone)
    pin('den/' + id, u, w, catalog[id][locales[l]].animal, '#13483a', zone === '14')
  }
  return html
}
export function atlas(selected, l, zoo, route, facilities = false) {
  const sx = zoo?.pos?.x,
    sz = zoo?.pos?.z
  let map =
    '<svg class="atlas" xmlns="http://www.w3.org/2000/svg" viewBox="-364 -274 728 562" role="group" aria-label="' +
    ['园区地图', 'Visitor map', '園内マップ'][l] +
    '"><image x="-364" y="-274" width="728" height="562" href="assets/valley.webp"/>'
  map += roads + pins + dial + scale
  if (!facilities)
    for (let [j, a] of hamlets.entries()) {
      const [x, z] = caps[j],
        w = l === 1 ? 13 + a.name[l].length * 7.24 : 11 + a.name[l].length * 15.7
      map +=
        '<g transform="translate(' +
        x +
        ' ' +
        z +
        ')" style="cursor:pointer" data-choose="' +
        a.lead +
        '"><text x="0" y="4" style="font:600 ' +
        (l === 1 ? 16 : l === 2 ? 15 : 16.6) +
        'px ' +
        (l === 1 ? 'Marcellus' : 'var(--serif)') +
        ';paint-order:stroke;stroke:#fffbe5;stroke-width:3.71px;fill:' +
        a.tone +
        ';letter-spacing:.15px" text-anchor="middle">' +
        a.name[l] +
        '</text></g>'
    }
  if (facilities) return map + amenities(l) + '</svg>'
  if (route && route.length > 6) {
    const d = line(route.points)
    map +=
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#fffce5" stroke-width="7.4" d="' +
      d +
      '"/><path stroke="#bd421e" stroke-width="4.5" d="' +
      d +
      '"/></g>'
  }
  for (let i of [...circuit, HUB]) {
    let [x, z] = mark(i)
    // Keep the visitor precisely on the surveyed path. If a symbol would
    // cover that position, move the symbol and give it a short leader.
    if (sx != null && Math.hypot(x - sx, z - sz) < 27) {
      let best = -Infinity,
        a = x,
        b = z
      for (let j = 0; j < 16; j++) {
        let t = (Math.PI * j) / 8,
          u = x + 33 * Math.cos(t),
          w = z + 33 * Math.sin(t)
        let margin = Math.min(351 - Math.abs(u), 268 - Math.abs(w), Math.hypot(u - sx, w - sz) - 16)
        for (let [r, f] of caps)
          margin = Math.min(margin, Math.hypot(Math.max(0, Math.abs(u - r) - 39), w - f) - 9)
        for (let h of [...circuit, HUB]) {
          if (i === h) continue
          let [r, f] = mark(h)
          margin = Math.min(margin, Math.hypot(u - r, w - f) - 19)
        }
        if (margin > best) {
          a = u
          b = w
          best = margin
        }
      }
      map +=
        '<path d="M' +
        x +
        ' ' +
        z +
        'L' +
        a +
        ' ' +
        b +
        '" stroke="#fffdf0" stroke-width="4"/><path d="M' +
        x +
        ' ' +
        z +
        'L' +
        a +
        ' ' +
        b +
        '" stroke="#56361d" stroke-width="1.5"/>'
      x = a
      z = b
    }
    const title = areas[i]?.title[l] || ['湖心导览亭', 'Lake Pavilion', '湖の案内所'][l]
    const k = districtOf(i),
      tone = hamlets[k]?.tone || '#214238'
    const active = i === selected
    const rad = active ? 16 : 14.32
    map +=
      '<g data-choose="' +
      i +
      '" role="button" tabindex="0" aria-pressed="' +
      active +
      '" aria-label="' +
      code(i) +
      ' ' +
      title +
      '" class="stopPin" transform="translate(' +
      x.toFixed(1) +
      ' ' +
      z.toFixed(1) +
      ')"><title>' +
      code(i) +
      ' · ' +
      title +
      '</title><circle r="22" fill="transparent"/>'
    map += '<circle r="' + (rad + 1.3) + '" fill="#18352766" cy="1.76"/>'
    if (active)
      map += '<circle r="' + (rad + 3.25) + '" stroke="#ad441c" stroke-width="2.117" fill="#fff8ea"/>'
    map +=
      '<circle class="pinDisc" r="' +
      rad +
      '" stroke="#fffee9" stroke-width="1.682" fill="' +
      (active ? '#b84723' : tone) +
      '"/><text y="5.07" text-anchor="middle" style="font:600 14.13px Marcellus,serif;fill:#fffef0">' +
      code(i) +
      '</text></g>'
  }
  if (sx != null) {
    const mx = sx,
      mz = sz
    map +=
      '<g transform="translate(' +
      mx +
      ' ' +
      mz +
      ')" pointer-events="none"><circle r="6.42" fill="#fffefa" stroke="#70402c" stroke-width=".83"/><circle r="4.41" fill="#dd451c"/><path fill="#c54418" stroke="#fffefa" stroke-width="1.4" transform="rotate(' +
      ((zoo.heading * 180) / Math.PI).toFixed(2) +
      ')" d="M0 -16L-5.6 -7L0 -8.59L5.6 -7Z"/></g>'
  }
  return map + '</svg>'
}
let small
export function miniPlan(zoo) {
  if (!small) {
    const dots = Object.entries(junctions)
      .map(
        ([name, [x, z]]) =>
          '<circle cx="' + x + '" cy="' + z + '" r="' + (name === 'W' ? 18 : 8.4) + '" fill="#f7e5b0"/>',
      )
      .join('')
    small =
      '<svg id="compass" viewBox="-358 -358 716 716" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="circleMask"><circle r="312"/></clipPath></defs><circle r="350" fill="#152e25d6" stroke="#e7d9b381" stroke-width="3"/><circle r="333" stroke="#c2ac78" stroke-dasharray="4.1 12" fill="none" stroke-width="4.3"/><g clip-path="url(#circleMask)"><circle fill="#547970" r="312"/><image href="assets/valley.webp" x="-364" y="-274" width="728" height="562" opacity=".53" preserveAspectRatio="xMidYMid slice"/><g fill="none" stroke-linecap="round">' +
      veins(true) +
      '</g>' +
      dots +
      '<circle r="311" fill="none" stroke="#e6dbc0" stroke-width="4"/></g><path d="M0 -337L-27 -276L0 -289L27 -276Z" fill="#fff0c3"/>'
  }
  return (
    small +
    '<g id="miniYou" transform="translate(' +
    (zoo?.pos.x || 0) +
    ' ' +
    (zoo?.pos.z || 0) +
    ') rotate(' +
    ((zoo?.heading || 0) * 180) / Math.PI +
    ')"><path d="M0 0L-88 -128Q0 -174 88 -128Z" fill="#fff3ad62"/><path d="M0 -62L-37 23L0 9L37 23Z" fill="#d14e25" stroke="#fffde9" stroke-width="9.2" stroke-linejoin="round"/></g></svg>'
  )
}
