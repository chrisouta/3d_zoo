import { stopsText, denIn, dens, counterIn, counters } from './stops.js'
import { places } from './facilities.js'
import { hamlets, HUB, walkMetres, circuit, districtOf } from './delta.js'
import { route } from './navigation.js'
import { terms, choices, locales } from './words.js'
import { byId, exhibits, measure, routes, routeNames } from './collection.js'
import { areas } from './plan.js'
import { icons } from './icons.js'
import { atlas, code, miniPlan } from './atlas.js'

export const $ = (s) => document.querySelector(s)
export const html = (selector, value) => {
  $(selector).innerHTML = value
}
export const escapeText = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
export const I = (name, width = 19) =>
  '<svg class="icon" aria-hidden="true" width="' +
  width +
  '" height="' +
  width +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.68" stroke-linecap="round" stroke-linejoin="round">' +
  (icons[name] || [])
    .map(
      ([tag, attr]) =>
        '<' +
        tag +
        ' ' +
        Object.entries(attr)
          .map(([a, v]) => a + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
export function button(action, body, title, kind = '', attr = '') {
  return (
    '<button type="button" data-action="' +
    action +
    '" ' +
    (title ? 'aria-label="' + escapeText(title) + '" title="' + escapeText(title) + '"' : '') +
    ' class="' +
    kind +
    '" ' +
    attr +
    '>' +
    body +
    '</button>'
  )
}
export function link(url, name, cls = '') {
  if (!url) return escapeText(name)
  return (
    '<a class="' +
    cls +
    '" rel="noopener noreferrer" target="_blank" href="' +
    escapeText(url) +
    '">' +
    escapeText(name) +
    '</a>'
  )
}
const number = (n) => String(n).padStart(2, '0')
function thumb(src, name, kind = '') {
  return (
    '<img src="' +
    src +
    '" alt="' +
    escapeText(name) +
    '" class="' +
    kind +
    '" loading="lazy" draggable="false">'
  )
}
const dot = '<i class="separator"></i>'
export function display(state) {
  const s = state,
    l = s.lang,
    L = locales[l],
    Z = s.zone,
    zoo = s.zoo,
    area = areas[Z],
    e = byId[s.id]
  const t = (k) => terms[k]?.[l] || k,
    caption = area?.title[l] || t(zoo?.path && zoo?.path !== 'W' ? 'link' : 'centre')
  const icon = (act, key, name, kind = '', width = 19) => button(act, I(name, width), t(key), kind)
  const textBtn = (act, key, name, kind = '', w = 19) =>
    button(act, (name ? I(name, w) : '') + '<span>' + t(key) + '</span>', t(key), kind)
  const tabs = [
    ['map', 'Map'],
    ['guide', 'BookOpen'],
    ['routes', 'Route'],
    ['places', 'Signpost'],
  ]
  const btnTab = (k, n, active = false) =>
    button(
      k,
      I(n, 19) + '<span class="long">' + t(k) + '</span><span class="short">' + t(k + 'S') + '</span>',
      t(k),
      active ? 'active' : '',
    )
  const entryName = (id) => byId[id][L].animal
  const region = (i) => areas[i]?.title[l] || t('centre')
  function header() {
    html(
      '#brand',
      '<img src="assets/emblem.svg" width="49" height="49" alt=""><span><strong>' +
        t('brand') +
        '</strong><small>' +
        t('caption') +
        '</small></span>',
    )
    $('#brand').title = t('map')
    html(
      '#toolbar',
      '<div class="group paper primaryNav">' +
        tabs.map(([k, n]) => btnTab(k, n)).join(dot) +
        '</div><div class="group paper tools">' +
        button(
          'language',
          I('Globe2', 18) + '<span>' + ['中', 'EN', '日'][l] + '</span>' + I('ChevronDown', 12),
          t('language'),
          'lang',
        ) +
        dot +
        button(
          'ambience',
          I(s.audio ? 'Volume2' : 'VolumeX', 18),
          t(s.audio ? 'soundOff' : 'soundOn'),
          'ambience' + (s.audio ? ' lit' : ''),
          'aria-pressed="' + s.audio + '"',
        ) +
        dot +
        icon('settings', 'settings', 'SlidersHorizontal') +
        dot +
        icon(
          'fullscreen',
          document.fullscreenElement ? 'unwide' : 'wide',
          document.fullscreenElement ? 'Minimize' : 'Maximize',
          'full',
        ) +
        '</div>',
    )
    $('#world').setAttribute('aria-label', caption + ' · ' + t('page'))
    html('#recover', I('Eye', 21))
    $('#recover').title = t('show')
  }
  function HUD() {
    header()
    document.body.classList.toggle('focused', !!e)
    document.body.classList.toggle('compact', !!e && s.folded)
    document.body.classList.toggle('guided', !!s.tour)
    document.body.classList.toggle('hasPanel', !!e && !s.folded)
    const sky = !!zoo?.sky
    document.body.classList.toggle('bird', sky)
    document.body.classList.toggle('roaming', !!zoo?.journey)
    const district = hamlets[districtOf(Z)]
    const suffix = district ? district.name[l] : t('centre')
    if (!e) {
      html(
        '#bottom',
        '<div class="loc">' +
          '<div class="overline"><b>' +
          code(Z) +
          '</b><i></i><span>' +
          (area
            ? suffix + ' · ' + (l === 1 ? area.title[0] : area.title[1])
            : code(Z) === 'W'
              ? t('overview')
              : suffix) +
          '</span></div>' +
          button('station', '<span>' + caption + '</span>' + I('Info', 19), t('letter'), 'locTitle') +
          '</div><div class="locArrows">' +
          icon('previous', 'previous', 'ChevronLeft', 'glassBtn', 22) +
          icon('next', 'next', 'ChevronRight', 'glassBtn', 22) +
          '</div>',
      )
      html(
        '#dial',
        button('map', miniPlan(zoo), t('map'), 'compassBtn') +
          (!zoo?.static ? button('sky', I('Layers', 17) + t('sky'), t('sky'), 'aerialBtn') : ''),
      )
      if (sky) {
        html('#bottom', button('sky', I('ArrowLeft', 18) + t('ground'), t('ground'), 'paper returnSky'))
        html(
          '#dial',
          '<div class="zoomKit">' +
            icon('in', 'enlarge', 'Plus') +
            icon('out', 'reduce', 'Minus') +
            icon('reset', 'reset', 'RotateCcw') +
            icon('camera', 'camera', 'Camera') +
            '</div>',
        )
      }
      html('#station', '')
    }
    hints()
    travel()
    html('#skyPins', '')
    html('#markers', '')
    inspector()
    tour()
    const tools =
      icon('in', 'enlarge', 'Plus') +
      icon('out', 'reduce', 'Minus') +
      icon('reset', 'reset', 'RotateCcw') +
      icon('camera', 'camera', 'Camera') +
      icon('clean', 'clean', 'EyeOff')
    html('#magnify', '<div class="zoomKit">' + tools + '</div>')
    const bar = $('#lengthBar')
    bar.hidden = !e || !s.bar || zoo?.static
    bar.title = t('barHelp')
    bar.setAttribute('aria-label', t('barHelp'))
    $('#magnify').hidden = !e
    $('#dial').hidden = !!e
    $('#bottom').hidden = !!e
    $('#stick').hidden = !!e || !!zoo?.static
    $('#recover').hidden = !s.clean
    $('#ui').hidden = s.clean
  }
  function travel() {
    const a = zoo?.journey
    document.body.classList.toggle('roaming', !!a)
    if (!a) {
      html('#excursion', '')
      return
    }
    html(
      '#excursion',
      '<div class="travelBar paper">' +
        I('Footprints', 20) +
        '<span><b>' +
        region(a.target) +
        '</b><small>' +
        t('remaining') +
        ' <span id="remain">' +
        Math.ceil(a.length - a.progress) +
        '</span> m</small><i><s id="walkingBar"></s></i></span>' +
        button('pace', a.speed + '×', t('speed'), 'pace') +
        button('visit/' + a.target, I('ChevronsRight', 20), t('place')) +
        icon('halt', 'stopWalk', 'X') +
        '</div>',
    )
  }
  function hints() {
    if (zoo?.sky) {
      html('#hints', button('controls', I('Rotate3D', 21) + t('skyHelp'), t('controls'), 'hintBox'))
      return
    }
    if (zoo?.static) {
      html(
        '#hints',
        button(
          e ? 'back' : 'guide',
          I('Image', 17) + t('fallback') + ' · ' + t(e ? 'closeFocus' : 'guide'),
          t('fallback'),
          'fallback',
        ),
      )
      return
    }
    let content = e
      ? I('Rotate3D', 20) + t('orbit') + dot + I('ZoomIn', 18) + t('zoom')
      : '<span class="keys">' +
        ['W', 'A', 'S', 'D'].map((n) => '<kbd>' + n + '</kbd>').join('') +
        '</span>' +
        t('walk') +
        dot +
        I('Mouse', 18) +
        t('look') +
        dot +
        I('MousePointer2', 17) +
        t('tap')
    html('#hints', button('controls', content, t('controls'), 'hintBox'))
  }
  function toolbar() {
    if (!e) return ''
    let fav = s.saved.has(e.id)
    return (
      '<div class="inspectorActions">' +
      icon('save', fav ? 'starred' : 'save', 'Star', fav ? 'saved' : '') +
      icon('scale', 'scale', 'Ruler') +
      icon('photo', 'life', 'Image') +
      icon(
        'speak',
        s.reading ? 'stop' : 'listen',
        s.reading ? 'StopCircle' : 'Volume2',
        s.reading ? 'lit' : '',
      ) +
      '</div>'
    )
  }
  function insight(e) {
    const record = e[L],
      photo = e.photo
    let txt =
      '<div class="measure"><div><strong>' +
      measure(e.size) +
      '</strong><span>' +
      record.metric +
      '</span></div><p>' +
      record.ref +
      '</p></div>'
    return (
      txt +
      '<p class="copy body">' +
      record.fact +
      '</p><div class="readout"><span>' +
      I('Binoculars', 16) +
      t('see') +
      '</span><p>' +
      record.guide +
      '</p></div>' +
      '<div class="sources"><p>' +
      t('src') +
      ' &nbsp; ' +
      link(e.url, e.source) +
      I('ExternalLink', 12) +
      (e.calibration && e.calibration !== e.url ? '<br>' + link(e.calibration, t('measure')) : '') +
      '</p>' +
      (photo
        ? '<p>' +
          t('life') +
          ' &nbsp; ' +
          link(photo.url, photo.author) +
          ' · ' +
          link(photo.licenseUrl, photo.license) +
          '</p>'
        : '') +
      '</div>'
    )
  }
  function playback() {
    if (zoo?.static) return ''
    const label = zoo.playback + '×'
    return (
      button('playback', label, t('animalSpeed') + ' · ' + label, 'rate') +
      icon('hold', zoo.still ? 'play' : 'pauseWildlife', zoo.still ? 'Play' : 'Pause', 'playToggle', 16)
    )
  }
  function inspector() {
    if (!e) {
      html('#inspector', '')
      return
    }
    const rec = e[L],
      pic = e.photo
    const prevNext =
      icon('prevA', 'prevA', 'ChevronLeft', 'square', 22) +
      icon('nextA', 'nextA', 'ChevronRight', 'square', 22)
    const name = '<strong>' + rec.animal + '</strong><em>' + e.latin + '</em>'
    if (s.folded) {
      html(
        '#inspector',
        '<div class="miniCard paper">' +
          icon('back', 'closeFocus', 'ArrowLeft', 'backI') +
          button('info', name, t('details'), 'miniName') +
          icon('info', 'details', 'PanelRightOpen', 'panelIcon') +
          prevNext +
          '</div>',
      )
      return
    }
    html(
      '#inspector',
      '<aside class="fieldCard paper" aria-label="' +
        t('guide') +
        '">' +
        '<div class="cardBar">' +
        textBtn('back', 'closeFocus', 'ArrowLeft', 'return', 18) +
        (zoo.static ? '' : '<div class="playback">' + playback() + '</div>') +
        icon('info', 'collapse', 'PanelRightOpen', 'fold') +
        '</div>' +
        '<div class="cardScroll" tabindex="0"><div class="cardPhoto">' +
        button('photo', thumb(pic.image, rec.animal) + I('Expand', 17), t('life')) +
        '</div>' +
        '<div class="cardBody"><div class="minor"><span>' +
        code(Z) +
        ' &nbsp; ' +
        caption +
        '</span><span>' +
        number(e.slot + 1) +
        ' / ' +
        number(area.items.length) +
        '</span></div>' +
        '<h1>' +
        rec.animal +
        '</h1><em>' +
        e.latin +
        '</em>' +
        (dens.includes(e.id)
          ? button('den/' + e.id, I('Footprints', 16) + stopsText.den[l] + I('ArrowRight', 15), null, 'goDen')
          : '') +
        toolbar() +
        insight(e) +
        '</div></div>' +
        '<div class="cardFooter">' +
        button('prevA', I('ChevronLeft') + t('prevA'), t('prevA')) +
        dot +
        button('nextA', t('nextA') + I('ChevronRight'), t('nextA')) +
        '</div></aside>',
    )
  }
  function tour() {
    if (!s.tour) {
      html('#touring', '')
      return
    }
    const { line, idx, auto } = s.tour,
      ids = routes[line]
    let bar =
      icon('tourPrev', 'lastStop', 'ChevronLeft') +
      icon('tourAuto', auto ? 'pause' : 'autoTour', auto ? 'Pause' : 'Play', 'mainPlay', 17) +
      icon('tourNext', 'nextStop', 'ChevronRight')
    bar +=
      '<div class="routeNow"><b>' +
      routeNames[line][l] +
      '</b><small>' +
      number(idx + 1) +
      ' / ' +
      number(ids.length) +
      '</small><i><s id="progress" style="width:' +
      ((idx + 1) / ids.length) * 100 +
      '%"></s></i></div>'
    html('#touring', '<div class="tourNow paper">' + bar + icon('end', 'stopTour', 'X') + '</div>')
  }
  function shortcuts(n) {
    const d = denIn(n),
      c = counterIn(n)
    return (
      '<div class="shortcuts">' +
      (d ? button('den/' + d, I('Footprints', 15) + stopsText.den[l], null, 'goDen') : '') +
      (n !== HUB ? button('talk/' + n, I('PlayCircle', 16) + stopsText.screen[l]) : '') +
      button('shop/' + c, I('MapPin', 15) + counters[c][3][l]) +
      '</div>'
    )
  }
  function station() {
    if (!area) return
    html(
      '#station',
      '<section class="habitatCard paper"><div class="sectionTitle"><h2>' +
        area.title[l] +
        '</h2>' +
        icon('station', 'dismiss', 'X') +
        '</div><p>' +
        area.guide[l] +
        '</p>' +
        shortcuts(Z) +
        '<div class="nearList">' +
        area.items.map((a) => row(a)).join('') +
        '</div></section>',
    )
  }
  function row(a) {
    return button(
      'see/' + a.id,
      thumb(a.photo.image, a[L].animal) +
        '<span>' +
        a[L].animal +
        '<em>' +
        a.latin +
        '</em></span>' +
        I(s.seen.has(a.id) ? 'CircleCheck' : 'ChevronRight', 17),
      null,
      'animalRow',
    )
  }
  function settings(lang) {
    if (lang)
      return (
        '<div class="langs">' +
        choices
          .map((name, i) =>
            button('lang/' + i, name + (i === l ? I('Check', 17) : ''), name, i === l ? 'active' : ''),
          )
          .join('') +
        '</div>'
      )
    function choice(key, options, sel) {
      return (
        '<p class="optionName">' +
        t(key) +
        '</p><div class="switches">' +
        options.map(([name, txt]) => button(name, txt, null, sel === name ? 'active' : '')).join('') +
        '</div>'
      )
    }
    return (
      '<div class="sectionTitle"><h2>' +
      t('settings') +
      '</h2>' +
      icon('popupClose', 'dismiss', 'X') +
      '</div>' +
      choice(
        'language',
        choices.map((n, j) => ['lang/' + j, n]),
        'lang/' + l,
      ) +
      button(
        'ambience',
        I('AudioLines', 17) + t('ambience') + '<span class="toggle ' + (s.audio ? 'on' : '') + '"></span>',
        null,
        'optionRow',
        'aria-pressed="' + s.audio + '"',
      ) +
      (zoo.static
        ? ''
        : choice(
            'light',
            [
              ['day', I('Sun', 16) + t('day')],
              ['dusk', I('Sunset', 16) + t('night')],
            ],
            zoo.evening ? 'dusk' : 'day',
          ) +
          choice(
            'level',
            ['auto', 'high', 'low'].map((q) => ['quality/' + q, t(q)]),
            'quality/' + s.quality,
          ) +
          '<p class="dim">' +
          t('levelHint') +
          '</p>' +
          button(
            'labels',
            I('Tag', 17) + t('names') + '<span class="toggle ' + (s.label ? 'on' : '') + '"></span>',
            null,
            'optionRow',
          ) +
          button(
            'bar',
            I('Ruler', 17) + t('bar') + '<span class="toggle ' + (s.bar ? 'on' : '') + '"></span>',
            t('barHelp'),
            'optionRow',
          ) +
          button(
            'freeze',
            I('Pause', 17) +
              t('pauseWildlife') +
              '<span class="toggle ' +
              (zoo.still ? 'on' : '') +
              '"></span>',
            null,
            'optionRow',
          ) +
          textBtn('clean', 'clean', 'EyeOff', 'optionRow') +
          textBtn('camera', 'camera', 'Camera', 'optionRow')) +
      textBtn('controls', 'controls', 'CircleHelp', 'optionRow') +
      '<a class="optionRow" target="_blank" rel="noopener" href="guidebook.html?lang=' +
      L +
      '">' +
      I('BookOpen', 17) +
      t('handbook') +
      I('MoveUpRight', 13) +
      '</a>' +
      textBtn('credits', 'source', 'BookOpenText', 'optionRow')
    )
  }
  function map(pick) {
    const a = areas[pick],
      regionID = districtOf(pick),
      district = hamlets[regionID]
    const way = !zoo?.static && zoo?.pos && zoo?.stage ? route(zoo.pos, zoo.destination(pick)) : null
    const distance = way ? Math.ceil(way.length) : 0
    const walk =
      distance > 5
        ? button(
            'travel/' + pick,
            I('Footprints', 17) + '<span>' + t('autoWalk') + '</span><small>' + distance + ' m</small>',
            t('autoWalk'),
            'walkBtn',
          )
        : ''
    const doors =
      '<div class="visitButtons">' +
      button('visit/' + pick, t('place') + I('MoveUpRight', 17), t('place'), 'action primary') +
      walk +
      '</div>'
    const shade = district?.tone || '#214a36'
    let cover = '<img class="zoneImage" alt="' + region(pick) + '" src="views/zone-' + pick + '.webp">'
    let side =
      '<div class="mapInfo" style="--tone:' +
      shade +
      '">' +
      cover +
      '<div class="mapBody"><div class="regionHeading">' +
      (district?.name[l] || t('overview')) +
      '</div><div class="sectionTitle"><span class="areaCount">' +
      code(pick) +
      '</span><h2>' +
      region(pick) +
      '</h2></div>' +
      '<p>' +
      (a ? a.guide[l] : t('pavilion')) +
      '</p>' +
      doors +
      shortcuts(pick) +
      (a
        ? '<div class="minor"><b>' +
          t('listed') +
          '</b><span>' +
          a.items.length +
          '</span></div>' +
          a.items.map(row).join('')
        : '') +
      '</div></div>'
    const legend =
      '<div class="mapLegend"><span><b>' +
      hamlets.length +
      '</b> ' +
      t('regions') +
      '</span>' +
      dot +
      '<span><b>' +
      areas.length +
      '</b> ' +
      t('nArea') +
      '</span>' +
      dot +
      '<span><b>' +
      exhibits.length +
      '</b> ' +
      t('species') +
      '</span>' +
      dot +
      '<span><b>' +
      (walkMetres / 1000).toFixed(2) +
      ' km</b> ' +
      t('network') +
      '</span></div>'
    return (
      '<div class="mapPanel"><div class="mapPaper">' +
      legend +
      atlas(pick, l, zoo, way, s.facilityMap) +
      '<div class="mapHelp">' +
      (s.facilityMap
        ? '<span class="denKey">' +
          stopsText.den[l] +
          '</span><span class="shopKey">' +
          stopsText.seats[l] +
          '</span>'
        : '<span><i></i>' + t('position') + '</span><span class="mapText">' + t('mapText') + '</span>') +
      button(
        'spotMap',
        I('MapPinned', 16) + (s.facilityMap ? t('map') : ['设施分布', 'Facilities', '施設マップ'][l]),
        t('places'),
        'mapPlaces',
      ) +
      (!zoo?.static ? dot + button('sky', I('Layers', 17) + t('sky'), t('sky'), 'mapSky') : '') +
      '</div></div>' +
      side +
      '</div>'
    )
  }
  function guide() {
    return (
      '<div class="catalogue"><div class="query"><label class="search">' +
      I('Search', 18) +
      '<input id="search" type="search" value="' +
      escapeText(s.query) +
      '" placeholder="' +
      t('search') +
      '" aria-label="' +
      t('search') +
      '" autocomplete="off"></label>' +
      '<label class="select">' +
      I('MapPin', 17) +
      '<select aria-label="' +
      t('area') +
      '" id="zoneFilter"><option value="-1">' +
      t('allArea') +
      '</option>' +
      circuit
        .map((i) => areas[i])
        .map(
          ({ title, id }) =>
            '<option value="' +
            id +
            '" ' +
            (s.filter === id ? 'selected' : '') +
            '>' +
            code(id) +
            ' ' +
            title[l] +
            '</option>',
        )
        .join('') +
      '</select>' +
      I('ChevronDown', 15) +
      '</label>' +
      '<div class="filterGroup">' +
      ['all', 'seen', 'starred']
        .map((k) =>
          button(
            'filter/' + k,
            (k === 'all' ? '' : I(k === 'starred' ? 'Star' : 'Check', 17)) + t(k),
            t(k),
            k === s.filterBy ? 'chosen' : '',
          ),
        )
        .join('') +
      '</div></div><div id="results" class="results" tabindex="0">' +
      results() +
      '</div></div>'
    )
  }
  function results() {
    const q = s.query.trim().toLowerCase()
    const items = exhibits.filter((a) => {
      if (s.filter >= 0 && a.zone !== s.filter) return false
      if ((s.filterBy === 'seen' && !s.seen.has(a.id)) || (s.filterBy === 'starred' && !s.saved.has(a.id)))
        return false
      return (
        !q ||
        [...locales.map((L) => a[L].animal), a.latin, ...areas[a.zone].title]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
    })
    if (!items.length)
      return (
        '<div class="empty">' +
        I('BookOpen', 45) +
        '<p>' +
        t(s.filterBy === 'starred' && !s.saved.size ? 'noStar' : 'empty') +
        '</p>' +
        textBtn('clear', 'clear', 'RotateCcw', 'action') +
        '</div>'
      )
    return (
      '<div class="minor"><span>' +
      items.length +
      ' ' +
      t('species') +
      '</span><span>' +
      t('seen') +
      ' ' +
      s.seen.size +
      ' / ' +
      exhibits.length +
      '</span></div><div class="speciesGrid">' +
      items
        .map((a) =>
          button(
            'see/' + a.id,
            '<div class="framed">' +
              thumb(a.photo.image, a[L].animal) +
              '<span>' +
              code(a.zone) +
              ' &nbsp; ' +
              region(a.zone) +
              '</span></div>' +
              '<div class="tileInfo"><strong>' +
              a[L].animal +
              '</strong><em>' +
              a.latin +
              '</em><small>' +
              a[L].metric +
              ' &nbsp; ' +
              measure(a.size) +
              '</small></div>' +
              (s.saved.has(a.id) ? I('Star', 17) : s.seen.has(a.id) ? I('CircleCheck', 17) : ''),
            null,
            'tile',
          ),
        )
        .join('') +
      '</div>'
    )
  }
  function tourList() {
    const covers = ['giraffe', 'jumping', 'turtle', 'polar', 'hippo', 'eleaf']
    return (
      '<div class="tours"><p>' +
      t('tourIntro') +
      '</p><div class="routesGrid">' +
      routes
        .map((ids, j) =>
          button(
            'begin/' + j,
            '<div class="tourPic">' +
              thumb(byId[covers[j]].photo.image, entryName(covers[j])) +
              '<span>' +
              I('Route', 16) +
              ids.length +
              ' ' +
              t('stops') +
              '</span></div>' +
              '<div class="routeMeta"><strong>' +
              routeNames[j][l] +
              '</strong><p>' +
              terms.tourBody[j][l] +
              '</p><span>' +
              t('start') +
              I('ArrowRight', 18) +
              '</span></div>',
            null,
            'routeTile',
          ),
        )
        .join('') +
      '</div></div>'
    )
  }
  function photo() {
    const p = e.photo
    return (
      '<div class="original">' +
      thumb(p.image, e[L].animal) +
      '<p>' +
      link(p.url, p.title) +
      ' · ' +
      escapeText(p.author) +
      ' · ' +
      link(p.licenseUrl, p.license) +
      '</p></div>'
    )
  }
  function help() {
    return (
      '<div class="help prose"><h3>' +
      t('key') +
      '</h3><p><kbd>W A S D</kbd> &nbsp; ' +
      t('keydesc') +
      '</p><h3>' +
      t('device') +
      '</h3><p>' +
      t('devicedesc') +
      '</p><h3>' +
      t('spatial') +
      '</h3><p>' +
      t('desc') +
      '</p><p>' +
      t('realism') +
      '</p>' +
      '<h3>' +
      t('shortcut') +
      '</h3><div class="shortcuts">' +
      [
        ['M', 'map'],
        ['C', 'guide'],
        ['T', 'routes'],
        ['U', 'places'],
        ['V', 'sky'],
        ['[ ]', 'hop'],
        ['Enter', 'see'],
        ['J K', 'cycle'],
        ['I', 'details'],
        ['B', 'save'],
        ['+ −', 'zooming'],
        ['L', 'names'],
        ['R', 'reset'],
        ['N', 'night'],
        ['H', 'clean'],
        ['P', 'camera'],
        ['G', 'wide'],
        ['F', 'sit'],
        ['/', 'controls'],
        ['Esc', 'back'],
      ]
        .map(([a, b]) => '<span><kbd>' + a + '</kbd>' + t(b) + '</span>')
        .join('') +
      '</div>' +
      '<div class="helpFoot">' +
      textBtn('credits', 'source', 'BookOpen', 'action') +
      textBtn('close', 'resume', 'ArrowRight', 'action primary') +
      '</div></div>'
    )
  }
  function modal(key) {
    const isTab = tabs.some(([k]) => k === key)
    const head = isTab
      ? '<nav class="tabs">' + tabs.map(([k, n]) => btnTab(k, n, k === key)).join('') + '</nav>'
      : '<h2>' +
        escapeText(key === 'photo' ? e[L].animal : key === 'credits' ? t('source') : t(key)) +
        '</h2>'
    const content = ['places', 'talk', 'menu'].includes(key)
      ? places(key, s, button, I)
      : key === 'guide'
        ? guide()
        : key === 'routes'
          ? tourList()
          : key === 'map'
            ? map(s.pick)
            : key === 'controls'
              ? help()
              : key === 'photo'
                ? photo()
                : ''
    return (
      '<div class="sheetHead">' +
      head +
      icon('close', 'dismiss', 'X', 'dismiss', 23) +
      '</div><div id="content">' +
      content +
      '</div>'
    )
  }
  return {
    t,
    HUD,
    hints,
    travel,
    header,
    inspector,
    playback,
    tour,
    toolbar,
    station,
    settings,
    modal,
    map,
    results,
  }
}
