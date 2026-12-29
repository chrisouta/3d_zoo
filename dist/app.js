import { response } from './park-life.js'
import { dens, counters, counterSite, localCounter, features, linkTitle, items } from './stops.js'
import { places } from './facilities.js'
import { burrowUI } from './burrow-ui.js'
import { mark } from './atlas.js'
import { HUB, hamlets, publicId, fromId, circuit, code, districtOf } from './delta.js'
import { soundscape } from './soundscape.js'
import { voices, locales, terms } from './words.js'
import { byId, measure, routes } from './collection.js'
import { areas } from './plan.js'
import { v, DEG, local, clamp, cycle, isMobile, mix, smooth } from './space.js'
import { controls } from './controls.js'
import { display, $, html, button, I } from './ui.js'
import { engine } from './engine.js'
import { stills } from './folio.js'

const body = document.body,
  dialog = $('#modal'),
  world = $('#world')
const query = new URLSearchParams(location.search)
function read(k, value) {
  try {
    return JSON.parse(localStorage.getItem('isle2.' + k)) ?? value
  } catch {
    return value
  }
}
function write(k, value) {
  try {
    localStorage.setItem('isle2.' + k, JSON.stringify(value))
  } catch {}
}
// An explicit link wins, then the last choice made here, then the browser's preference.
function preferredLanguage() {
  const linked = locales.indexOf(query.get('lang'))
  if (linked >= 0) return linked
  const saved = read('language', null)
  if (Number.isInteger(saved) && locales[saved]) return saved
  for (const tag of navigator.languages || []) {
    const l = locales.indexOf(tag.toLowerCase().split('-')[0])
    if (l >= 0) return l
  }
  return 1
}
const recent = (key) => new Set(read(key, []).filter((id) => byId[id]))
const ambience = soundscape()
const s = {
  audio: false,
  under: null,
  cards: recent('cards'),
  placeTab: 'all',
  snack: null,
  bar: read('scaleBar', true),
  lang: preferredLanguage(),
  zone: 0,
  id: null,
  zoo: null,
  folded: false,
  clean: false,
  label: read('names', true),
  query: '',
  filter: -1,
  filterBy: 'all',
  pick: 0,
  panel: '',
  popup: '',
  station: false,
  quality: query.get('quality') || read('quality', 'auto'),
  seen: recent('seen'),
  saved: recent('saved'),
  reading: false,
  tour: null,
  opening: true,
}
let zoo,
  noticeTimer,
  routeTimer,
  routeStamp,
  loadingTimer,
  tipTimer,
  ping = 0,
  lastFocus = null,
  clear = () => {},
  setup = 0
const t = (k) => terms[k][s.lang],
  view = () => display(s),
  name = (id) => byId[id]?.[locales[s.lang]].animal
function notify(text, time = 2900) {
  clearTimeout(noticeTimer)
  $('#message').textContent = text
  $('#message').classList.add('show')
  noticeTimer = setTimeout(() => $('#message').classList.remove('show'), time)
}
function awake(closeStation = true) {
  if (closeStation && s.station) {
    s.station = false
    html('#station', '')
  }
  $('#hints').classList.add('asleep')
}
function hints() {
  clearTimeout(tipTimer)
  $('#hints').classList.remove('asleep')
  tipTimer = setTimeout(() => awake(false), s.id ? 5900 : 9400)
}
function reserve() {
  if (!s.id || s.folded || s.clean) return {}
  const rect = $('.fieldCard')?.getBoundingClientRect()
  if (!rect) return {}
  if ((innerWidth <= 760 && innerHeight >= innerWidth) || (innerWidth <= 760 && innerHeight > 550))
    return { bottom: Math.round(innerHeight - rect.top) + (s.tour ? 43 : 4), top: 59, right: 22 }
  return { right: Math.round(innerWidth - rect.left) + 11, top: 28, bottom: s.tour ? 81 : 16 }
}
let lastStep = null,
  waiting = -1
function scaleBar() {
  if (!s.id || !s.bar || s.clean || s.panel || zoo?.static) return
  const visible = !!zoo?.pixelsPerMetre
  const el = $('#lengthBar')
  if (el.hidden === visible) el.hidden = !visible
  if (!visible) return
  const px = zoo.pixelsPerMetre,
    ideal = Math.min(119, innerWidth * 0.216) / px
  const unit = Math.pow(10, Math.floor(Math.log10(ideal)))
  const distance =
    [1, 2, 5, 10]
      .map((k) => k * unit)
      .filter((k) => k <= ideal * 1.16)
      .pop() || unit
  const len = Math.round(distance * px)
  const track = $('#lengthBar')
  const key = [len, distance].join('-')
  if (lastStep !== key) {
    lastStep = key
    track.style.setProperty('--length', len + 'px')
    track.firstElementChild.textContent = measure(distance)
  }
}
function renderHUD() {
  view().HUD()
  html(
    '#provisions',
    s.snack
      ? button(
          'finish',
          I('Leaf', 15) + items[counters[s.snack.spot][2]][s.snack.index][s.lang] + I('X', 13),
          ['用完', 'Finish', 'ごちそうさま'][s.lang],
          'paper',
        )
      : '',
  )
  popLabels()
  updateMarkers(zoo?.hints || [])
  zoo?.rest()
  zoo?.changed()
  if (s.station) view().station()
  scaleBar()
}
function listen() {
  if (s.under) {
    ambience.duck(true)
    return
  }
  ambience.duck(s.reading)
  ambience.listen(s.audio, s.zone, !!s.id, zoo?.evening).catch(() => {
    s.audio = false
    view().header()
    notify(t('noSound'))
    ambience.listen(false, s.zone).catch(() => {})
  })
}
function arrive(zone, id, walking) {
  s.zone = zone
  s.id = id || null
  s.station = false
  waiting = -1
  if (!id) s.folded = false
  if (id) {
    s.seen.add(id)
    write('seen', [...s.seen])
  }
  listen()
  s.opening = false
  renderHUD()
  if (!walking) hints()
  setURL()
  if (walking && !s.clean && !zoo?.journey)
    notify(areas[zone]?.title[s.lang] || t(zoo?.path === 'W' ? 'centre' : 'link'), 1540)
}
function setURL() {
  const tag = s.id ? 'animal/' + s.id : 'zone/' + publicId(s.zone)
  if (location.hash !== '#' + tag) history.replaceState(null, '', '#' + tag)
}
function popup(name) {
  if (name === s.popup) name = ''
  if (s.station) {
    s.station = false
    html('#station', '')
  }
  s.popup = name
  $('#popover').hidden = !name
  if (name) {
    $('#popover').classList.toggle('languageOnly', name === 'language')
    html('#popover', view().settings(name === 'language'))
  }
}
function show(key) {
  if (document.pointerLockElement) document.exitPointerLock()
  if ((s.panel === 'talk' || ['talk', 'menu', 'places'].includes(key)) && s.reading) {
    clearReading()
    redrawSound()
  }
  popup('')
  if (key === 'map') {
    s.pick = s.zone
    s.facilityMap = false
  }
  if (!dialog.open) lastFocus = document.activeElement
  s.panel = key
  clear()
  zoo?.pause(true)
  if (!dialog.open) dialog.showModal()
  dialog.className = key
  dialog.setAttribute('aria-label', key === 'photo' ? name(s.id) : key === 'credits' ? t('source') : t(key))
  html('#sheet', view().modal(key))
  if (key === 'guide' && !isMobile) $('#search').focus({ preventScroll: true })
  if (key === 'scale' || key === 'credits') {
    import('./records.js')
      .then((mod) => {
        if (s.panel === key) mod.openRecord(key, s, $('#content'))
      })
      .catch((err) => {
        console.error(err)
        notify(t('retry'))
      })
  }
}
function close() {
  if (!s.panel) return
  if (s.panel === 'talk') clearReading()
  if (s.panel === 'menu' && s.snack) renderHUD()
  s.panel = ''
  dialog.close()
  zoo?.pause(false)
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true })
  if (s.tour?.auto) autoplay()
}
function clearReading() {
  ambience.duck(false)
  if (s.reading && 'speechSynthesis' in window) speechSynthesis.cancel()
  s.reading = false
  ping++
}
function redrawSound() {
  if (s.panel === 'talk') html('#content', places('talk', s, button, I))
  const group = $('.inspectorActions')
  if (group) group.outerHTML = view().toolbar()
}
function speak(id = s.id) {
  if (!id) return
  if (s.reading) {
    clearReading()
    redrawSound()
    return
  }
  if (!('speechSynthesis' in window)) return notify(t('noSpeech'))
  const item = byId[id][locales[s.lang]]
  const stamp = ++ping
  const u = new SpeechSynthesisUtterance(
    [item.animal, item.fact, item.guide].join(s.lang === 1 ? '. ' : '。').replace(/([.。])[.。]/g, '$1'),
  )
  u.lang = voices[s.lang]
  u.rate = 0.962
  let all = speechSynthesis.getVoices(),
    match = all.find((a) => a.lang === u.lang) || all.find((a) => a.lang.startsWith(locales[s.lang]))
  if (!match && all.length) return notify(t('noSpeech'))
  if (match) u.voice = match
  u.onend = u.onerror = (ev) => {
    if (ping !== stamp) return
    if (ev.error && !['canceled', 'interrupted'].includes(ev.error)) notify(t('noSpeech'))
    ambience.duck(false)
    s.reading = false
    redrawSound()
  }
  speechSynthesis.cancel()
  ambience.duck(true)
  speechSynthesis.speak(u)
  s.reading = true
  redrawSound()
}
function load(j, id, wait) {
  clearTimeout(loadingTimer)
  if (setup && wait) {
    loadingTimer = setTimeout(() => {
      $('#load span').textContent =
        t('loading') + ' ' + (id ? name(id) : areas[j]?.title[s.lang] || t('centre'))
      $('#load').hidden = false
    }, 220)
  }
}
function loaded() {
  clearTimeout(loadingTimer)
  setup++
  $('#load').hidden = true
  $('#cover').classList.add('loaded')
  $('#ui').classList.add('ready')
  $('#arrival').style.removeProperty('opacity')
}
function fail(e) {
  console.error(e)
  if (!zoo?.static) useStills(t('loadingError'))
}
async function go(j, id, individual) {
  close()
  popup('')
  clearReading()
  clear()
  s.station = false
  try {
    const result = await zoo.go(j, id, individual)
    if (result === false) return
    if (s.tour?.auto) autoplay()
  } catch (e) {
    console.error(e)
    useStills(t('loadingError'))
    await zoo.go(j, id)
  }
}
const see = (id, individual) => (byId[id] ? go(byId[id].zone, id, individual) : null)
function walkTo(j) {
  endTour()
  if (j === s.zone && s.id && !zoo.static) {
    close()
    popup('')
    clearReading()
    clear()
    zoo.resume(true)
    arrive(j, null)
    return
  }
  go(j, null)
}
function follow(dir) {
  if (s.tour) return tourStep(dir)
  const zone = areas[s.zone],
    slot = byId[s.id]?.slot
  if (zone && slot != null) return see(zone.items[cycle(slot + dir, zone.items.length)].id)
}
function autoplay() {
  clearTimeout(routeTimer)
  if (!s.tour?.auto || s.panel || document.hidden) return
  routeTimer = setTimeout(
    () => {
      if (!s.tour?.auto || s.panel || document.hidden) return
      if (s.reading || zoo.busy) return autoplay()
      tourStep(1)
    },
    s.tour.fast ? 6700 : 13500,
  )
}
function begin(line) {
  s.tour = { line, idx: 0, auto: false }
  s.folded = false
  see(routes[line][0])
}
function tourStep(dir) {
  if (!s.tour) return
  const { line, idx } = s.tour,
    ids = routes[line]
  const step = idx + dir
  if (step >= ids.length) {
    endTour()
    renderHUD()
    notify(t('done'))
    return
  }
  s.tour.idx = cycle(step, ids.length)
  see(ids[s.tour.idx])
}
function endTour() {
  if (!s.tour) return
  clearTimeout(routeTimer)
  s.tour = null
  body.classList.remove('guided')
  html('#touring', '')
}
function popLabels() {
  const label = $('#markers')
  label.classList.toggle('shut', !s.label || !!s.id || !!s.clean)
}
function overheadMarks() {
  const host = $('#skyPins'),
    sky = zoo.sky
  if (!sky || s.clean || s.panel) {
    if (host.children.length) host.replaceChildren()
    return
  }
  const tiny = innerWidth < 610
  const sectors = sky.sector != null
  const detail = sectors || sky.r < (tiny ? 390 : 490)
  const groups = detail ? (sectors ? [...hamlets[sky.sector].ids] : [...circuit, HUB]) : [0, 1, 2, 3, 4]
  // Retain button identity (and keyboard focus) throughout a pan.
  const nodes = new Map(Array.from(host.children, (n) => [n.dataset.action, n]))
  let next = host.firstElementChild
  function retain(key, create) {
    let node = nodes.get(key)
    if (!node) {
      const t = document.createElement('template')
      t.innerHTML = create()
      node = t.content.firstElementChild
    }
    nodes.delete(key)
    if (node !== next) host.insertBefore(node, next)
    next = node.nextElementSibling
    return node
  }
  const visible = []
  const point = (i) => {
    const [x, z, y] = mark(i)
    return v(x, y, z)
  }
  const top = innerWidth < 700 ? 83 : 101
  for (const i of groups) {
    const k = detail ? districtOf(i) : i,
      a = hamlets[k]
    const p = detail ? point(i) : v(a.place[0], 4, a.place[1])
    const pt = zoo.project(p)
    if (pt.z >= 1 || pt.x < 4 || pt.x > innerWidth - 4 || pt.y < top - 26 || pt.y > innerHeight - 44) continue
    const label = detail ? areas[i]?.title[s.lang] || t('centre') : a.name[s.lang]
    const num = detail ? code(i) : String.fromCharCode(65 + k)
    const color = a?.tone || '#244a39'
    const x = clamp(pt.x, tiny ? 50 : 66, innerWidth - (tiny ? 50 : 66))
    const y = clamp(pt.y, top, innerHeight - 48)
    const short =
      detail &&
      ((tiny && !sectors) || visible.some(([u, w]) => Math.abs(u - x) < 132 && Math.abs(w - y) < 48))
    visible.push([x, y])
    const key = detail ? 'visit/' + i : 'sector/' + i
    const node = retain(key, () =>
      button(key, '<b style="--tone:' + color + '">' + num + '</b><span></span>', label, 'skyTag'),
    )
    if (node.dataset.caption !== label) {
      node.dataset.caption = label
      node.lastElementChild.textContent = label
      node.title = label
      node.setAttribute('aria-label', label)
    }
    node.classList.toggle('microPin', short)
    node.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,-85%)'
  }
  if (sectors)
    retain('allSky', () => button('allSky', I('Layers', 17) + t('overview'), t('overview'), 'paper wideSky'))
  for (const node of nodes.values()) node.remove()
}
function updateMarkers(list) {
  if (zoo?.journey) {
    const q = zoo.journey
    if ($('#remain')) $('#remain').textContent = Math.ceil(q.length - q.progress)
    if ($('#walkingBar')) $('#walkingBar').style.width = (100 * q.progress) / (q.length || 1) + '%'
  }
  if (zoo?.sky) {
    overheadMarks()
    return
  }

  if (!zoo || s.id || s.clean) return
  const spot = $('#miniYou')
  if (spot)
    spot.setAttribute(
      'transform',
      'translate(' +
        zoo.pos.x.toFixed(2) +
        ' ' +
        zoo.pos.z.toFixed(2) +
        ') rotate(' +
        (zoo.heading / DEG).toFixed(2) +
        ')',
    )
  if (!s.label || s.panel || s.station || zoo.static || zoo.journey) {
    const layer = $('#markers')
    if (layer.firstChild) layer.replaceChildren()
    return
  }
  const container = $('#markers'),
    remaining = new Map(Array.from(container.children, (el) => [el.dataset.id, el])),
    live = [],
    used = []
  const narrow = innerWidth < 700
  for (let h of list) {
    if (!h.e.first || h.d > 25 || h.y < 99 || h.y > innerHeight - 83 || h.x < 35 || h.x > innerWidth - 35)
      continue
    if (live.length >= (narrow ? 1 : 3)) break
    if (
      !h.landmark &&
      list.some(
        (p) =>
          p.landmark &&
          p.d < 7.2 &&
          p.d < h.d &&
          Math.abs(p.x - h.x) < (innerHeight * 1.61) / p.d &&
          Math.abs(p.y - h.y) < (innerHeight * 1.2) / p.d,
      )
    )
      continue
    let id = h.id,
      label = h.landmark ? linkTitle(id, s.lang) : name(id)
    const nearby = h.landmark && h.d < 7.3
    if (nearby && id.startsWith('menu/')) label = ['查看菜单', 'Menu', 'メニュー'][s.lang]
    if (nearby && id.startsWith('den/')) label = ['走进隧道', 'Walk inside', '歩いて入る'][s.lang]
    if (nearby && id.startsWith('talk/')) label = ['听讲解', 'Listen & read', '解説を見る'][s.lang]
    // Keep the dot on the same side of the subject. Only the text can
    // fold inward at a screen edge. Pixel offsets are independent of yaw.
    let node = remaining.get(id)
    const anchor = node?.anchor ?? (h.x > innerWidth * 0.59 ? -1 : 1)
    const width = Math.min(232, (s.lang === 1 ? 8.4 : 15.5) * label.length + 51)
    const close = h.landmark ? smooth(8.7, 6.9, h.d) : 0
    const offset = id.startsWith('menu/') ? 0.322 : id.startsWith('talk/') ? 0.203 : 0.233
    const inset = Math.min(innerWidth * 0.29, innerHeight * offset)
    const dx = narrow
      ? 19
      : Math.min(innerWidth * 0.16, Math.max(24, h.r * (id === 'giraffe' ? 0.487 : 1.03)))
    const dy = narrow ? -h.h * 1.24 : -Math.max(42, h.h * (id === 'zebra' ? 1.176 : 0.558))
    const x = h.x + mix(anchor * dx, narrow ? -16 : anchor * inset, close)
    const y =
      h.y +
      mix(
        dy,
        innerHeight * (id.startsWith('menu/') ? (narrow ? 0.26 : 0.247) : narrow ? 0.15 : -0.017),
        close,
      )
    if (x < 12 || x > innerWidth - 16 || y < 110 || y > innerHeight - 85) continue
    let side = node ? (node.classList.contains('left') ? -1 : 1) : anchor
    if (side > 0 && x + width + 12 > innerWidth) side = -1
    else if (side < 0 && x - width < 12) side = 1
    const center = x + (side * width) / 2
    if (used.some(([cx, cy, w]) => Math.abs(center - cx) < (w + width) / 2 + 9 && Math.abs(y - cy) < 51))
      continue
    used.push([center, y, width])
    live.push(id)
    remaining.delete(id)
    if (!node) {
      node = document.createElement('button')
      node.className = 'tag' + (h.landmark ? ' poiTag' : '')
      node.dataset.id = id
      node.anchor = anchor
      node.dataset.action = h.landmark ? id : 'see/' + id
      container.appendChild(node)
    }
    if (node.dataset.caption !== label) {
      node.dataset.caption = label
      node.innerHTML = '<i></i><span>' + label + I('MoveUpRight', 13) + '</span>'
    }
    node.classList.toggle('left', side < 0)
    node.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)'
  }
  for (const el of remaining.values()) el.remove()
}
function nearest() {
  if (s.id) return back()
  if (zoo.static || s.zone === HUB) return show('map')
  let best = Infinity,
    candidate
  for (let h of zoo.hints) {
    if (!h.e.first) continue
    const d = Math.hypot(h.x - innerWidth * 0.5, h.y - innerHeight * 0.5) + h.d * 1.8
    if (d < best) {
      best = d
      candidate = h
    }
  }
  if (candidate?.landmark) return action(candidate.id)
  if (candidate) return see(candidate.id, candidate.e)
  const localP = local(s.zone, zoo.pos)
  let items = areas[s.zone].items
  const nearest = items.reduce((a, b) =>
    Math.abs(a.site.x - localP.x) < Math.abs(b.site.x - localP.x) ? a : b,
  )
  return see(nearest.id)
}
function tapped(x, y) {
  if (s.under) {
    if (s.clean) return action('clean')
    if (
      s.under.phase === 'glass' &&
      Math.abs(x - innerWidth / 2) < innerWidth * 0.34 &&
      Math.abs(y - innerHeight / 2) < innerHeight * 0.32
    )
      return action('lens/1')
    return
  }
  if (s.popup) {
    popup('')
    return
  }
  if (s.clean || s.panel) return
  if (s.station) {
    s.station = false
    html('#station', '')
    return
  }
  if (s.id) {
    if (s.tour?.auto) autoplay()
    return
  }
  let hit = zoo.pick(x, y)
  if (!hit) return
  if (hit.person) {
    hit.person.respond(hit.t)
    notify(response(hit.person, s.lang), 4050)
    return
  }
  if (hit.id.includes('/')) return action(hit.id)
  if (hit.id.startsWith('zone-')) return walkTo(+hit.id.split('-')[1])
  return see(hit.id, hit.e)
}
function back() {
  if (s.panel) return close()
  if (s.clean) return action('clean')
  if (s.popup) return popup('')
  if (zoo.sky) return action('sky')
  if (zoo.journey) return zoo.halt()
  if (s.station) {
    s.station = false
    html('#station', '')
    return
  }
  if (s.id) {
    endTour()
    clearReading()
    if (zoo.static) return go(s.zone)
    const j = s.zone
    s.id = null
    s.folded = false
    zoo.resume()
    arrive(j, null)
  } else if (document.pointerLockElement) document.exitPointerLock()
}
function saved() {
  if (!s.id) return
  if (s.saved.has(s.id)) s.saved.delete(s.id)
  else s.saved.add(s.id)
  write('saved', [...s.saved])
  redrawSound()
}
async function language(j) {
  s.lang = j
  document.documentElement.lang = voices[j]
  document.title = t('page')
  write('language', j)
  clearReading()
  if (s.zoo) renderHUD()
  if (s.popup) popup('')
  if (s.panel) show(s.panel)
  const face = j === 2 ? 'JP' : 'SC'
  zoo?.language(j)
  await Promise.allSettled([
    document.fonts.load('16px Marcellus'),
    document.fonts.load('17px "Noto Serif ' + face + '"'),
    document.fonts.load('15px "Noto Sans ' + face + '"'),
  ])
  zoo?.language(j)
}
async function fullScreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen()
    else if (document.documentElement.webkitRequestFullscreen)
      document.documentElement.webkitRequestFullscreen()
    else action('clean')
  } catch {
    action('clean')
  }
}
function capture() {
  const a = document.createElement('a')
  a.download = 'Wild-Isle-' + (s.id || s.zone + 1) + (zoo.static ? '.webp' : '.png')
  a.href = (s.under || zoo).snapshot()
  if (s.under)
    a.download = 'Wild-Isle-' + s.under.id + '-cam' + s.under.mode + (zoo.static ? '.webp' : '.png')
  a.click()
  notify(t('saveImage'))
}
function choose(i) {
  s.pick = i
  $('#content').innerHTML = view().map(i)
  if (innerWidth < 721) $('#content').scrollTo({ top: $('.mapPaper').offsetHeight - 61, behavior: 'smooth' })
}
let ticket = 0
function redrawBurrow() {
  const d = s.under
  if (!d) return
  body.classList.toggle('camFeed', !!d.mode)
  body.classList.toggle('denNight', !!d.mode && !!d.ir)
  body.classList.toggle('denClean', s.clean)
  $('#stick').hidden = !!d.mode || s.clean || !!d.static
  $('#inside').hidden = s.clean
  $('#recover').hidden = !s.clean
  html('#inside', burrowUI(s, button, I))
  const tag = '#den/' + d.id + (d.mode ? '/' + d.mode : '')
  if (location.hash !== tag) history.replaceState(null, '', tag)
}
function releaseDen(onFoot = false) {
  ticket++
  if (s.entering) {
    s.entering = false
    $('#load').hidden = true
    zoo.pause(false)
  }
  if (!s.under) return
  if (s.under.static) s.under.dispose()
  zoo.excursion = s.under = null
  body.classList.remove('underground', 'denNight', 'camFeed', 'denClean')
  $('#inside').hidden = true
  $('#inside').replaceChildren()
  s.clean = false
  if (!onFoot) clear()
  zoo.changed()
  if (!onFoot) zoo.pause(false)
  renderHUD()
  listen()
}
function siteLens(type, value) {
  let o =
    type === 'shop'
      ? localCounter(counterSite(value))
      : type === 'entrance'
        ? zoo.zones?.get(s.zone)?.portal
        : zoo.zones?.get(s.zone)?.reader
  if (!o || zoo.static) return
  const [x, z, height] = o.view
  const [a, b, c] = o.anchor.toArray?.() ?? o.anchor
  zoo.look(
    x,
    z,
    a,
    b,
    c,
    innerWidth < innerHeight
      ? type === 'shop'
        ? 97
        : 80
      : type === 'shop'
        ? 62
        : type === 'entrance'
          ? 63
          : 52,
    1.65 + height,
  )
  awake()
}
async function placeAt(type, value) {
  if (type === 'shop' && !Object.hasOwn(counters, value)) return
  const zone = type === 'shop' ? counters[value][0] : type === 'entrance' ? byId[value]?.zone : +value
  if (zone !== HUB && !areas[zone]) return
  releaseDen()
  const current = ticket
  endTour()
  await go(zone, null)
  if (current !== ticket || s.zone !== zone) return
  if (zoo.static) {
    if (type === 'shop') return openMenu(value)
    if (type === 'screen') return openTalk(+value)
    return
  }
  siteLens(type, value)
  history.replaceState(null, '', '#' + type + '/' + value)
}
async function enterDen(id, lens = 0) {
  if (!dens.includes(id)) return
  releaseDen()
  const current = ticket
  endTour()
  close()
  clearReading()
  clear()
  popup('')
  if (document.pointerLockElement) document.exitPointerLock()
  if (s.id || zoo.sky || s.zone !== byId[id].zone || zoo.busy) await go(byId[id].zone, null)
  if (current !== ticket || s.zone !== byId[id].zone) return
  zoo.halt?.()
  zoo.pause(true)
  s.entering = true
  $('#load span').textContent = t('loading') + ' ' + name(id)
  $('#load').hidden = false
  try {
    let d
    if (zoo.static) {
      const poster = document.createElement('img')
      poster.id = 'burrowStill'
      poster.alt = name(id)
      $('#stageWrap').append(poster)
      d = {
        static: true,
        id,
        mode: 0,
        change(n) {
          this.mode = n
          poster.src = 'views/den-' + id + '-' + n + '.webp'
        },
        dispose() {
          poster.remove()
        },
        snapshot() {
          return poster.src
        },
      }
    } else {
      d = await zoo.tunnel()
      if (ticket !== current || !d) return
      d.enter()
    }
    if (ticket !== current) {
      if (d.static) d.dispose()
      return
    }
    s.under = d
    d.change([1, 2].includes(+lens) ? +lens : 0)
    if (!zoo.static) zoo.excursion = d
    body.classList.add('underground')
    s.seen.add(id)
    write('seen', [...s.seen])
    s.clean = false
    zoo.pause(false)
    ambience.duck(true)
    hints()
    redrawBurrow()
    d.draw?.(0)
  } catch (err) {
    console.error(err)
    releaseDen()
    zoo.pause(false)
    $('#load').hidden = true
    notify(t('loadingError'))
  } finally {
    if (ticket === current) {
      s.entering = false
      $('#load').hidden = true
    }
  }
}
function switchUnder(key, value) {
  const d = s.under
  switch (key) {
    case 'back':
    case 'escape':
    case 'denclose':
      if (s.clean) {
        s.clean = false
        redrawBurrow()
        return
      }
      releaseDen()
      siteLens('entrance', d.id)
      setURL()
      return
    case 'lens':
      d.change(+value)
      break
    case 'denstop':
      d.stopGlide?.()
      break
    case 'denstart':
      d.moveTo?.(8.43, options.motion ? 3.5 : 0)
      break
    case 'denwalk':
      d.moveTo?.(1.76, options.motion ? 2.54 : 0)
      break
    case 'hold':
    case 'denpause':
      d.paused = !d.paused
      break
    case 'thermal':
      d.ir = !d.ir
      break
    case 'camera':
      return capture()
    case 'clean':
      s.clean = !s.clean
      break
    case 'in':
      return d.closer?.(1.26)
    case 'out':
      return d.closer?.(1 / 1.26)
    case 'reset':
      return d.centered?.()
    case 'fullscreen':
      return fullScreen()
    case 'nearest':
      if (d.mode || d.static) d.change(d.mode ? 0 : 1)
      else if (d.phase === 'glass') d.change(1)
      else return switchUnder(d.phase === 'moving' ? 'denstop' : d.phase === 'exit' ? 'denclose' : 'denwalk')
      break
    case 'prevA':
    case 'nextA':
      d.change((d.mode + (key === 'nextA' ? 1 : 2)) % 3)
      break
    case 'map':
    case 'routes':
    case 'guide':
    case 'places':
      releaseDen()
      setURL()
      return show(key)
    default:
      return
  }
  redrawBurrow()
}
function openTalk(i, id) {
  if (!areas[i]) return
  clearReading()
  const live = zoo.zones?.get(+i)?.reader?.current()
  s.folio = areas[i].items.find((e) => e.id === id || (!id && e.id === live))?.id || features[i]
  show('talk')
}
function openMenu(k) {
  if (!Object.hasOwn(counters, k)) return
  s.store = k
  s.chosen = null
  show('menu')
}
function visitAction(key, value, n) {
  switch (key) {
    case 'feed':
      return enterDen(...value.split('-'))
    case 'den':
      if (!s.panel && !s.station && !s.id && zoo?.approach?.(value)) return
      return enterDen(value)
    case 'screen':
    case 'shop':
    case 'entrance':
      return placeAt(key, value)
    case 'menu':
      return openMenu(value)
    case 'talk':
      return openTalk(n)
    case 'card':
      if (byId[value]) openTalk(byId[value].zone, value)
      return
    case 'page': {
      const i = byId[s.folio].zone,
        list = areas[i].items
      return openTalk(i, list[cycle(list.findIndex((e) => e.id === s.folio) + n, list.length)].id)
    }
    case 'take': {
      if (s.cards.has(s.folio)) s.cards.delete(s.folio)
      else s.cards.add(s.folio)
      write('cards', [...s.cards])
      html('#content', places('talk', s, button, I))
      return
    }
    case 'order': {
      if (n < 0 || n > 2) return
      s.chosen = n
      s.snack = { spot: s.store, index: n }
      html('#content', places('menu', s, button, I))
      setTimeout(() => $('.takeAway')?.focus({ preventScroll: true }))
      return
    }
    case 'finish': {
      s.snack = null
      renderHUD()
      return
    }
    case 'leaveStore': {
      close()
      renderHUD()
      return
    }
    case 'narrate':
      return speak(s.folio)
    case 'collection':
      s.placeTab = value
      return show('places')
    case 'places':
      s.readerZone = null
      s.placeTab = 'all'
      return show('places')
  }
}

function action(token) {
  if (s.entering) {
    if (token === 'escape' || token === 'back') releaseDen()
    return
  }
  const [key, value] = token.split('/'),
    n = Number(value)
  if (s.under) return switchUnder(key, value)
  if (
    [
      'feed',
      'den',
      'shop',
      'screen',
      'entrance',
      'menu',
      'talk',
      'card',
      'page',
      'take',
      'order',
      'finish',
      'leaveStore',
      'narrate',
      'collection',
      'places',
    ].includes(key)
  )
    return visitAction(key, value, n)
  switch (key) {
    case 'close':
      return close()
    case 'back':
    case 'escape':
      return back()
    case 'spotMap':
      s.facilityMap = !s.facilityMap
      html('#content', view().map(s.pick))
      return
    case 'controls':
    case 'map':
    case 'guide':
    case 'routes':
    case 'credits':
      return show(key)
    case 'settings':
    case 'language':
      return popup(key)
    case 'lang':
      return language(n)
    case 'popupClose':
      return popup('')
    case 'fullscreen':
      return fullScreen()
    case 'reset':
      return zoo.centered()
    case 'in':
      return zoo.closer(1.24)
    case 'out':
      return zoo.closer(1 / 1.24)
    case 'camera':
      popup('')
      return capture()
    case 'evening':
    case 'day':
    case 'dusk':
      zoo.evening = key === 'evening' ? !zoo.evening : key === 'dusk'
      listen()
      if (s.popup) html('#popover', view().settings(false))
      return
    case 'playback':
    case 'hold':
    case 'freeze':
      if (key === 'playback') {
        zoo.playback = zoo.playback === 1 ? 0.5 : zoo.playback === 0.5 ? 0.25 : 1
        zoo.still = false
      } else zoo.still = !zoo.still
      if ($('.playback')) {
        const focus = $('.playback').contains(document.activeElement)
        html('.playback', view().playback())
        if (focus) $('.playback [data-action="' + key + '"]')?.focus({ preventScroll: true })
      }
      if (s.popup) html('#popover', view().settings(false))
      return
    case 'bar': {
      s.bar = !s.bar
      write('scaleBar', s.bar)
      $('#lengthBar').hidden = !s.id || !s.bar
      scaleBar()
      if (s.popup) html('#popover', view().settings(false))
      return
    }
    case 'labels':
      s.label = !s.label
      write('names', s.label)
      if (s.popup) html('#popover', view().settings(false))
      updateMarkers(zoo.hints)
      popLabels()
      return
    case 'ambience':
      s.audio = !s.audio
      listen()
      view().header()
      if (s.popup) html('#popover', view().settings(false))
      return
    case 'quality':
      if (value === s.quality) return
      write('quality', value)
      {
        let url = new URL(location.href)
        url.searchParams.delete('quality')
        if (url.href === location.href) location.reload()
        else location.replace(url.href)
      }
      return
    case 'station':
      if (s.zone === HUB) return show('map')
      s.station = !s.station
      if (s.station) view().station()
      else html('#station', '')
      updateMarkers(zoo.hints)
      return
    case 'clean':
      popup('')
      s.clean = !s.clean
      renderHUD()
      return
    case 'previous':
    case 'next':
      return walkTo(
        circuit[
          cycle(
            s.zone === HUB
              ? key === 'previous'
                ? -1
                : 0
              : circuit.indexOf(s.zone) + (key === 'previous' ? -1 : 1),
          )
        ],
      )
    case 'visit':
      return walkTo(n)
    case 'sky': {
      if (zoo?.static) return show('map')
      close()
      popup('')
      clearReading()
      endTour()
      clear()
      if (s.id) {
        s.id = null
        s.folded = false
        zoo.resume(true)
        setURL()
      }
      zoo.overview(!zoo.sky)
      s.station = false
      renderHUD()
      hints()
      return
    }
    case 'sector':
      if (zoo.sky) zoo.frameRegion(n)
      return
    case 'allSky':
      if (zoo.sky) zoo.centered()
      return
    case 'travel':
      if (zoo?.static) return walkTo(n)
      close()
      popup('')
      endTour()
      clear()
      clearReading()
      if (s.id) {
        zoo.resume(true)
        s.id = null
        s.folded = false
        setURL()
      }
      s.station = false
      zoo.travel(n)
      renderHUD()
      awake()
      return
    case 'pace':
      if (zoo.journey) {
        const a = zoo.journey
        a.speed = a.speed === 1 ? 2 : a.speed === 2 ? 4 : 1
        view().travel()
      }
      return
    case 'halt':
      return zoo.halt?.()
    case 'begin':
      return begin(n)
    case 'tourAuto':
      if (s.tour) {
        s.tour.auto = !s.tour.auto
        view().tour()
        autoplay()
      }
      return
    case 'tourPrev':
      return tourStep(-1)
    case 'tourNext':
      return tourStep(1)
    case 'end':
      endTour()
      renderHUD()
      return
    case 'prevA':
      return follow(-1)
    case 'nextA':
      return follow(1)
    case 'save':
      return saved()
    case 'speak':
      return speak()
    case 'info':
      if (!s.id) return action('station')
      s.folded = !s.folded
      renderHUD()
      return
    case 'photo':
    case 'scale':
      if (s.id) return show(key)
      return
    case 'nearest':
      return nearest()
    case 'see':
      endTour()
      s.folded = false
      return see(value)
    case 'clear':
      s.filter = -1
      s.query = ''
      s.filterBy = 'all'
      return show('guide')
    case 'filter':
      s.filterBy = value
      for (let el of document.querySelectorAll('.filterGroup button'))
        el.classList.toggle('chosen', el.dataset.action === token)
      return html('#results', view().results())
    case 'album':
      return show('guide')
  }
}
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]'),
    choice = ev.target.closest('[data-choose]')
  if (choice) return choose(+choice.dataset.choose)
  if (ev.target === dialog) return close()
  if (el) {
    if (s.popup && !el.closest('#popover') && !['language', 'settings'].includes(el.dataset.action)) popup('')
    action(el.dataset.action)
  } else if (s.popup && !ev.target.closest('#popover')) popup('')
})
dialog.addEventListener('keydown', (e) => {
  const place = e.target.closest('.amenityPin')
  if (place && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault()
    action(place.dataset.action)
    return
  }
  const g = e.target.closest('[data-choose]')
  if (g && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault()
    choose(+g.dataset.choose)
  }
})
dialog.addEventListener('cancel', (ev) => {
  ev.preventDefault()
  close()
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'readerZone') {
    s.readerZone = +e.target.value
    html('#content', places('places', s, button, I))
    $('#readerZone').focus({ preventScroll: true })
    return
  }
  if (e.target.id === 'search') {
    s.query = e.target.value
    html('#results', view().results())
  }
  if (e.target.id === 'zoneFilter') {
    s.filter = +e.target.value
    html('#results', view().results())
  }
})
document.addEventListener('visibilitychange', () => {
  listen()
  if (!document.hidden && s.tour?.auto) autoplay()
})
document.addEventListener('fullscreenchange', () => {
  view().header()
  zoo?.resize()
})
function readDest() {
  const [type, key] = location.hash.slice(1).split('/')
  if (type === 'tour' && Number.isInteger(+key) && +key >= 1 && +key <= routes.length) {
    const line = +key - 1,
      id = routes[line][0]
    s.tour = { line, idx: 0, auto: false }
    return [byId[id].zone, id]
  }
  if (type === 'animal' && Object.hasOwn(byId, key)) return [byId[key].zone, key]
  return [type === 'zone' && Number.isInteger(+key) && +key >= 1 && +key <= HUB + 1 ? fromId(+key) : 0, null]
}
function destination() {
  const [kind, key, n] = location.hash.slice(1).split('/')
  if (['den', 'entrance'].includes(kind) && dens.includes(key)) return [byId[key].zone, null, kind, key, n]
  if (kind === 'shop' && Object.hasOwn(counters, key)) return [counters[key][0], null, kind, key]
  if (kind === 'screen' && Number.isInteger(+key) && areas[+key]) return [+key, null, kind, key]
  if (kind === 'places') return [0, null, 'places']
  return readDest()
}
async function navigate([j, id, kind, key, n]) {
  const current = ticket
  await go(j, id)
  if (current !== ticket) return
  if (kind === 'den') await enterDen(key, n)
  else if (kind === 'places') action('places')
  else if (kind) await placeAt(kind, key)
}
window.addEventListener('hashchange', () => {
  releaseDen()
  endTour()
  navigate(destination())
})
const options = {
  mode: s.quality,
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  reserve,
  localLanguage: () => s.lang,
  tunnelStep: redrawBurrow,
  descend(d) {
    s.under = d
    s.station = false
    s.seen.add(d.id)
    write('seen', [...s.seen])
    body.classList.add('underground')
    s.clean = false
    ambience.duck(true)
    redrawBurrow()
  },
  emerge() {
    releaseDen(true)
    setURL()
  },
  arrive,
  load,
  loaded,
  error: fail,
  travel() {
    view().travel()
  },
  lost() {
    notify(t('loadingError'))
    setTimeout(() => {
      if (zoo?.stage?.renderer?.getContext()?.isContextLost()) {
        useStills(t('loadingError'))
        go(s.zone, s.id)
      }
    }, 3800)
  },
  restored() {
    notify(t('resume'))
  },
  waiting(next) {
    if (waiting === next) return
    waiting = next
    notify(t('loading') + ' ' + areas[next].title[s.lang], 2060)
  },
  tick(dt, hints) {
    if (s.under || s.entering) return
    if (s.id) scaleBar()
    else if (!s.panel && !s.clean) updateMarkers(hints)
  },
}
const actions = {
  awake,
  key: action,
  tap: tapped,
  outside() {
    return !!s.panel || !!s.entering
  },
  resized() {
    zoo.resize()
    zoo.rest()
  },
}
function useStills(reason) {
  if (zoo?.static) return
  if (s.under) releaseDen()
  zoo?.stop?.()
  zoo = s.zoo = stills(options)
  if (window.zoo) {
    window.zoo = zoo
    zoo.ready = true
  }
  notify(reason, 6000)
}
async function init() {
  const initial = destination(),
    [j, id] = initial
  s.zone = j
  s.id = id
  if (j !== 0 || id) {
    $('#arrival').removeAttribute('srcset')
    $('#arrival').src = 'views/' + (id || 'zone-' + j) + '.webp'
  }
  $('#load span').textContent = t('loading') + ' ' + (id ? name(id) : areas[j]?.title[s.lang] || t('centre'))
  if (query.has('stills')) useStills(t('fallbackIntro'))
  else {
    try {
      zoo = s.zoo = engine(world, options)
    } catch (err) {
      console.warn(err)
      useStills(t('fallbackIntro'))
    }
  }
  language(s.lang)
  clear = controls(
    new Proxy(
      {},
      {
        get: (_, k) => {
          if (s.under) {
            if (k === 'focus') return null
            if (k === 'busy') return true
            if (k === 'drag' || k === 'closer') return s.under[k] || (() => {})
          }
          return zoo[k]
        },
      },
    ),
    actions,
  )
  await navigate(initial)
  if (!initial[2] && query.has('aerial') && !zoo.static && !s.id) action('sky')
  else if (!initial[2] && (query.has('map') || query.has('aerial')) && !s.id) action('map')
  zoo.begin()
  window.zoo = zoo
  window.zoo.ready = true
}
init().catch((err) => {
  console.error(err)
  $('#load span').textContent = t('retry')
  $('#load').onclick = () => location.reload()
})
