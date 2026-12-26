import { locales } from './words.js'
import { byId, measure } from './collection.js'
import { areas } from './plan.js'
import { circuit, code, HUB, hamlets, districtOf } from './delta.js'
import { dens, counters, items, stopsText, features } from './stops.js'

const icons = {
  snacks: [
    '<path fill="#d85e39" d="M25 42h70l-10 56H35z"/><path stroke="#fff1d3" stroke-width="9" d="M59 42v56M37 42l7 56M81 42l-6 56"/>' +
      Array.from(
        { length: 15 },
        (_, j) =>
          '<circle cx="' +
          (29 + (j % 5) * 15 + Math.sin(j) * 4) +
          '" cy="' +
          (42 - Math.floor(j / 5) * 9 + Math.cos(j) * 4) +
          '" r="10" stroke="#dc9d44" stroke-width="1" fill="' +
          ['#ffda78', '#fff3b1', '#fff6c1'][j % 3] +
          '"/>',
      ).join(''),
    '<g transform="rotate(39 60 60)"><rect x="38" y="12" rx="22" width="44" height="82" fill="#db8532"/>' +
      Array.from(
        { length: 32 },
        (_, i) =>
          '<rect x="' +
          (42 + (i % 4) * 9) +
          '" y="' +
          (23 + Math.floor(i / 4) * 8) +
          '" width="8" height="7" rx="2" fill="' +
          (i % 9 ? '#ffcd51' : '#ffb03d') +
          '"/>',
      ).join('') +
      '<path d="M55 108C42 88 17 74 31 50Q28 60 58 79Q78 69 88 42Q106 64 66 103L68 113H52Z" fill="#669565"/></g>',
    '<g fill="none" stroke="#a96124" stroke-linecap="round"><path stroke-width="19" d="M27 81Q48 80 66 50C87 13 113 40 95 69Q86 91 60 91T23 68C4 33 37 15 56 48Q71 74 90 81"/><path stroke="#e69847" stroke-width="12" d="M27 78Q48 77 66 47C87 10 113 37 95 66Q86 88 60 88T23 65C4 30 37 12 56 45Q71 71 90 78"/></g><path stroke="ivory" stroke-width="5" stroke-dasharray="4 11" fill="none" d="M29 79Q48 78 66 48C87 11 113 38 95 67Q86 89 60 89T23 66C4 31 37 13 56 46Q71 72 90 79"/>',
  ],
  drinks: ['#ed952a', '#ae672e', '#d1b95c'].map(
    (color, j) =>
      '<path d="M32 36H89L81 99H39z" fill="' +
      color +
      '" stroke="#b48b50" stroke-width="2"/><path fill="#fff9ee66" d="M39 44h7l4 44h-6z"/><path stroke="#377261" stroke-width="5" fill="none" d="M62 36L74 17h17"/><path stroke="#eee3cc" stroke-width="8" d="M28 34h65"/><circle cx="61" cy="65" r="14" fill="#fff9dc"/><path d="M54 71q-4-10 15-15-2 17-15 15" fill="#326352"/>' +
      (j === 1
        ? '<path fill="#588452" d="M36 29Q15 28 15 7Q36 9 36 29Q36 10 56 11Q53 32 36 29"/>'
        : '<circle cx="33" cy="32" r="17" fill="#fffae4" stroke="' +
          (j ? '#829738' : '#ef9b27') +
          '" stroke-width="3"/><circle cx="33" cy="32" r="7" fill="none" stroke="#f6c64e" stroke-dasharray="4 1.5" stroke-width="11"/>'),
  ),
}
function food(type, j) {
  return (
    '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="100" rx="41" ry="5" fill="#66533622"/>' +
    icons[type][j] +
    '</svg>'
  )
}

export function places(key, s, button, I) {
  const l = s.lang,
    L = locales[l]
  const t = (...phrases) => phrases[l],
    w = (k) => stopsText[k][l]
  const name = (id) => byId[id][L].animal
  const open = (token, icon, word, kind = '') => button(token, I(icon, 17) + word, word, 'utilityBtn ' + kind)
  const heading = (name, aside = '') =>
    '<div class="facilityHeading"><h2>' + name + '</h2>' + aside + '</div>'
  const district = (i) => code(i) + '  ·  ' + areas[i].title[l]
  const stall = (k) =>
    k === 'W' ? t('湖心导览亭', 'Lake Pavilion', '湖の案内所') : hamlets[districtOf(counters[k][0])].name[l]
  if (key === 'talk') {
    const e = byId[s.folio],
      zone = e.zone
    const item = e[L],
      owned = s.cards.has(e.id)
    const prev = button('page/-1', I('ChevronLeft'), t('上一张', 'Previous', '前へ'))
    const next = button('page/1', I('ChevronRight'), t('下一张', 'Next', '次へ'))
    return (
      '<div class="study"><div class="fieldVisual"><img src="views/' +
      e.id +
      '.webp" alt="' +
      item.animal +
      '"><div class="stepStrip">' +
      prev +
      '<span>' +
      String(e.slot + 1).padStart(2, '0') +
      '　/　' +
      String(areas[zone].items.length).padStart(2, '0') +
      '</span>' +
      next +
      '</div></div>' +
      '<article><small>' +
      district(zone) +
      '</small><h2>' +
      item.animal +
      '</h2><em>' +
      e.latin +
      '</em>' +
      '<div class="readRow">' +
      open('narrate', s.reading ? 'StopCircle' : 'Volume2', s.reading ? w('stop') : w('listen')) +
      open(
        'take',
        owned ? 'Check' : 'BookMarked',
        owned ? w('kept') : w('collect'),
        owned ? 'selected' : '',
      ) +
      '</div>' +
      '<strong>' +
      item.metric +
      '　' +
      measure(e.size) +
      '</strong><p>' +
      item.fact +
      '</p><p>' +
      item.guide +
      '</p>' +
      '<div class="readRow">' +
      open('see/' + e.id, 'Binoculars', w('discover'), 'selected') +
      (dens.includes(e.id) ? open('den/' + e.id, 'Footprints', w('den')) : '') +
      open('collection/cards', 'BookOpen', w('all')) +
      '</div></article></div>'
    )
  }
  if (key === 'menu') {
    const [, , type, names] = counters[s.store]
    return (
      '<div class="cafe"><small>' +
      stall(s.store) +
      '　/　' +
      t('虚拟体验 · 无需支付', 'Virtual refreshments · No payment', 'バーチャル体験・無料') +
      '</small><h2>' +
      names[l] +
      '</h2>' +
      '<div class="dishes">' +
      items[type]
        .map((e, i) =>
          button(
            'order/' + i,
            food(type, i) + '<b>' + e[l] + '</b>' + I(s.chosen === i ? 'CircleCheck' : 'Plus', 19),
            e[l],
            s.chosen === i ? 'selected' : '',
          ),
        )
        .join('') +
      '</div>' +
      (s.chosen == null
        ? '<p>' +
          t(
            '选一份带上，边走边逛。请勿投喂动物。',
            'Pick a treat for your walk. Please keep food away from animals.',
            'お好きな一品をどうぞ。動物には与えないでください。',
          ) +
          '</p>'
        : '<p role="status">' +
          t('已取餐', 'Picked up', 'お受け取り済み') +
          '　·　' +
          items[type][s.chosen][l] +
          '</p>') +
      open('leaveStore', 'Footprints', t('继续游览', 'Keep exploring', '散策を続ける'), 'takeAway selected') +
      '</div>'
    )
  }
  const d = s.placeTab === 'cards'
  const back = open('collection/all', 'ArrowLeft', t('全部设施', 'All facilities', 'すべての施設'))
  const row = (id) =>
    button(
      'card/' + id,
      '<img alt="" src="views/' +
        id +
        '.webp"><span><small>' +
        district(byId[id].zone) +
        '</small><b>' +
        name(id) +
        '</b></span>' +
        I('ChevronRight', 16),
      name(id),
      'slip',
    )
  if (d)
    return (
      '<section class="facilities">' +
      heading(w('all') + '　' + s.cards.size + ' / 200', back) +
      (s.cards.size
        ? '<div class="slips">' + [...s.cards].reverse().map(row).join('') + '</div>'
        : '<p>' +
          t(
            '点开动物讲解屏，选择「收进卡册」。可以先从这几张开始。',
            'Open a field station and choose “Collect card”. Try one of these.',
            '動物ガイドで「カードを集める」を選んでください。',
          ) +
          '</p><div class="slips">' +
          dens.map(row).join('') +
          '</div>') +
      '</section>'
    )
  const jump = t('入口', 'Entrance', '入口')
  const active = s.zone === HUB ? 0 : s.zone
  const current = s.readerZone ?? active
  const first = features[current]
  const denTile = (id) => {
    const i = byId[id].zone
    return (
      '<div class="burrowTile">' +
      button(
        'den/' + id,
        '<img src="views/den-' +
          id +
          '-1.webp" alt=""><span>' +
          code(i) +
          '</span><div>' +
          name(id) +
          I('ArrowUpRight', 18) +
          '</div>',
        w('den') + ' · ' + name(id),
        'tileCover',
      ) +
      '<div>' +
      button('entrance/' + id, I('MapPin', 14) + jump, jump) +
      [1, 2]
        .map((n) =>
          button('feed/' + id + '-' + n, I('Scan', 14) + t('镜头', 'Cam ', 'カメラ') + n, w('cam') + ' ' + n),
        )
        .join('') +
      '</div></div>'
    )
  }
  return (
    '<section class="facilities">' +
    heading(w('den'), open('collection/cards', 'BookMarked', w('all') + '  ' + s.cards.size)) +
    '<div class="denTiles">' +
    dens.map(denTile).join('') +
    '</div><div class="facilityLower"><article>' +
    heading(
      w('screen'),
      '<select id="readerZone" aria-label="' +
        w('screen') +
        '">' +
        circuit
          .map(
            (i) =>
              '<option value="' +
              i +
              '"' +
              (i === current ? ' selected' : '') +
              '>' +
              district(i) +
              '</option>',
          )
          .join('') +
        '</select>',
    ) +
    '<div class="featuredCard">' +
    row(first) +
    '<div class="readRow">' +
    open('talk/' + current, 'PlayCircle', t('打开讲解', 'Open guide', '解説を見る'), 'selected') +
    (!s.zoo.static ? open('screen/' + current, 'MapPin', w('desk')) : '') +
    '</div></div></article>' +
    '<article>' +
    heading(w('seats')) +
    '<div class="counters">' +
    Object.keys(counters)
      .map((k) => {
        const [, , type, names] = counters[k]
        return button(
          'shop/' + k,
          food(type, k === 'N' || k === 'K' ? 1 : k === 'X' || k === 'S' ? 2 : 0) +
            '<div><small>' +
            stall(k) +
            '</small><b>' +
            names[l] +
            '</b></div>' +
            I('ChevronRight', 15),
          names[l],
        )
      })
      .join('') +
    '</div></article></div></section>'
  )
}
