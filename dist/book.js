import { HUB, publicId, hamlets, walkMetres } from './delta.js'
import { orderedAreas as areas } from './plan.js'
import { exhibits, byId, routes, routeNames, measure } from './collection.js'
import { locales, voices, terms, choices } from './words.js'
import { profiles } from './profiles/sizes.js'
import { atlas, code } from './atlas.js'
import { escapeText as safe, link } from './ui.js'

const l = Math.max(0, locales.indexOf(new URLSearchParams(location.search).get('lang')))
const L = locales[l],
  t = (k) => terms[k][l],
  pick = (...args) => args[l]
document.documentElement.lang = voices[l]
document.title = t('brand') + ' · ' + t('handbook')
const base = './?lang=' + L
const target = (type, id) => base + '#' + type + '/' + id
const href = (id) => target('animal', id)
const visit = (i) => target('zone', publicId(i))
const shot = (id, cls = '') => `<img alt="" class="${cls}" data-view="${id}" src="views/${id}.webp">`
const txt = (id) => byId[id][L].animal
const head = (title) =>
  `<header><a href="${base}"><img src="assets/emblem.svg" alt="">${t('brand')}　<b>WILD ISLE</b></a><span>${title}</span></header>`
const printText = pick('打印或保存 PDF', 'Print or save PDF', '印刷・PDF 保存')
document.querySelector('nav').innerHTML =
  `<a href="${base}">${t('brand')}</a>` +
  choices.map((text, i) => (i === l ? '' : `<a href="?lang=${locales[i]}">${text}</a>`)).join('') +
  `<button>${printText}</button>`
document.querySelector('button').addEventListener('click', () => print())
function resize() {
  document.body.style.setProperty('--zoom', Math.min(1, innerWidth / 807))
}
resize()
addEventListener('resize', resize)
const pages = []
const foli = (n) => String(n).padStart(2, '0')
function add(title, kind, content, right = t('handbook'), note = t('brand'), child = false) {
  const folio = pages.length + 1
  const footer = `<footer><a href="${base}">${note}</a><b>${foli(folio)}</b></footer>`
  pages.push({
    title,
    child,
    html: `<section class="${kind}" data-page="${folio}">${kind === 'cover' ? content : head(right) + content}${footer}</section>`,
  })
}
const label = pick(
  `${hamlets.length} 个大区　·　${areas.length} 个展区　·　${exhibits.length} 种动物`,
  `${hamlets.length} regions　·　${areas.length} habitats　·　${exhibits.length} species`,
  `${hamlets.length} ゾーン　·　${areas.length} エリア　·　${exhibits.length} 種`,
)
add(
  t('brand'),
  'cover',
  `
<a class="hero" href="${visit(0)}">${shot('arrival')}</a>
<div class="coverTitle"><img src="assets/emblem.svg" alt=""><div class="en">WILD ISLE　/　FIELD GUIDE</div><h1>${t('brand')}</h1><p>${label}</p></div>
<div class="strip">${['redeye', 'eagleray', 'panda'].map((id) => `<a href="${href(id)}">${shot(id)}</a>`).join('')}</div>`,
  '',
  pick('进入三维动物园', 'Enter the 3D park', '3D 動物園へ'),
)
const chapters = areas.map((a) => {
  const n = Math.ceil(a.items.length / 4)
  return Array.from({ length: n }, (_, i) => {
    const round = a.items.length === 5 ? Math.ceil : Math.floor
    const start = round((a.items.length * i) / n),
      end = round((a.items.length * (i + 1)) / n)
    return a.items.slice(start, end)
  })
})
const park = pick(
  '从湖心导览亭 W 出发，四座桥分别通往河谷、雪岭、森林和南岸水族馆。前往温室可从森林或河岸步入。点选展区名进入园区，右端数字是页码。',
  'Four bridges link W to the valley, mountains, forest and aquarium. Reach the gardens from the forest or the river. Select a habitat to visit. Page numbers are on the right.',
  '案内所 W から4本の橋が谷、雪山、森、水族館へと続きます。温室には森や川から歩いて行けます。エリア名を押すと園内に移動します。右端はページ番号です。',
)
const terminal = pick('湖心导览亭', 'Lake Pavilion', '湖の案内所')
add(
  t('map'),
  'park',
  `
<div class="line"><h2>${t('map')}</h2><span class="en">A — E　 /　 ${(walkMetres / 1000).toFixed(2)} km</span></div>
<p class="lede">${park}</p>
${atlas(-1, l)}
<div class="contents">${areas.map((a) => `<a href="${visit(a.id)}"><b>${code(a.id)}</b><span>${a.title[l]}</span><i>${foli(chapters.slice(0, areas.indexOf(a)).flat().length + 5)}</i></a>`).join('')}</div>`,
  'WILD ISLE　/　MAP',
  'W　·　' + terminal,
)
add(
  t('routes'),
  'itineraries',
  `
<div class="line"><h2>${t('routes')}</h2><span class="en">TOURS</span></div>
<p class="lede">${pick('选择图片或路线名，从第一站开始游览。', 'Select a route to enter the park at its first stop.', '写真やコース名を押すと最初の観察地に移動します。')}${l === 1 ? ' ' : ''}${t('tourIntro')}</p>
${routes
  .map(
    (ids, i) => `<a class="routeBlock" href="${target('tour', i + 1)}">
${shot(['eleaf', 'jumping', 'turtle', 'polar', 'hippo', 'flamingo'][i])}
<span><div class="line"><h3>${routeNames[i][l]}</h3><small>${ids.length} ${t('stops')}</small></div><p>${terms.tourBody[i][l]}</p><p class="small">${[ids[0], ids[Math.floor(ids.length / 2)], ids.at(-1)].map(txt).join('　/　')}</p></span></a>`,
  )
  .join('')}`,
  'WILD ISLE　/　TOURS',
)
function compare(ids, mmPerMetre, step, columns) {
  const dx = step * mmPerMetre
  let lines = ''
  for (let x = 0; x <= 178; x += dx) lines += 'M' + x + ' 0v38'
  for (let y = 38; y >= 0; y -= dx) lines += 'M0 ' + y + 'h178'
  const grid = `<svg viewBox="0 0 178 38"><path d="${lines}" fill="none" stroke="#d7dfd5" stroke-width=".215"/></svg>`
  return `<div class="scaleBand" style="--cols:${columns.map((w) => w + 'mm').join(' ')}"><div class="chart">${grid}<span class="bar" style="width:${dx}mm">${measure(step)}</span>
 ${ids
   .map((id) => {
     const [w, h] = profiles[id]
     return `<a href="${href(id)}"><img alt="${txt(id)}" style="width:${w * mmPerMetre}mm;height:${h * mmPerMetre}mm" src="profiles/${id}.webp"></a>`
   })
   .join('')}</div>
 <div class="caption">${ids.map((id) => `<a href="${href(id)}">${txt(id)}<small>${byId[id][L].metric}　${measure(byId[id].size)}</small></a>`).join('')}</div></div>`
}
const scale = pick('从毫米到米', 'From millimetres to metres', 'ミリメートルからメートルへ')
add(
  scale,
  'scale',
  `
<div class="line"><h2>${scale}</h2><span class="en">SCALE</span></div>
<p class="lede">${pick('每行共用一把尺，左上角标出一格的长度。轮廓取自园内三维模型，包含姿势和附肢。想想为什么切叶蚁的轮廓会比工蚁体长更宽。', 'Each row has its own scale. The bar at the top left marks one grid square. The outlines include limbs and antennae. Why is the leafcutter’s outline wider than its body length?', '各段はそれぞれ同じ縮尺です。左上に1目盛りの長さを示します。輪郭には脚や触角も含まれます。ハキリアリの輪郭が体長より幅広く見えるのはどうしてでしょう。')}</p>
${compare(['jumping', 'ladybug', 'ant', 'bee'], 2850, 0.005, [37, 42, 42, 57])}
${compare(['emperor', 'zebra', 'eleaf', 'giraffe'], 6.65, 1, [39, 42, 55, 42])}
${compare(['dolphin', 'whaleshark', 'bluewhale'], 3.88, 5, [38, 43, 97])}
<p class="small">${t('scaleNote')} ${t('realism')}</p>`,
  'WILD ISLE　/　SCALE',
)
const tap = pick(
  '点击图片或动物名，进入园内近景。',
  'Select a picture or name for the 3D view.',
  '写真や名前を押すと近くで観察できます。',
)
for (const area of areas) {
  const { id, title, guide, color } = area,
    list = chapters[areas.indexOf(area)]
  for (const [index, items] of list.entries()) {
    const n = items.length
    const intro = index ? (n === 4 ? items[0][L].guide : '') : guide[l]
    const banner = n === 2 || (!index && n < 4)
    const row = items
      .map((e) => {
        const a = e[L],
          url = href(e.id),
          brief = a.animal.length > (l === 1 ? 21 : 12)
        return `<article class="entry"><a href="${url}">${shot(e.id)}</a><div>
   <h3 class="${brief ? 'long' : ''}"><a href="${url}">${a.animal}</a></h3><em>${e.latin}</em>
   <p class="size">${a.metric}　${measure(e.size)}</p>
   <p>${a.fact}</p>
   ${n === 2 || (index && n === 3) ? `<p class="observe">${a.guide}</p>` : ''}
   <p class="facts">${a.ref}　${link(e.url, t('src'))}</p>
   </div></article>`
      })
      .join('')
    const sub = foli(index + 1) + ' / ' + foli(list.length)
    add(
      title[l] + (index ? '　' + sub : ''),
      'count' + n,
      `
  <div class="heading"><b style="color:${color}">${code(id)}</b><h2><a href="${visit(id)}">${title[l]}</a></h2><small>${sub}</small></div>
  ${intro ? `<p class="introduction">${intro}</p>` : ''}
  ${banner ? `<a href="${visit(id)}">${shot('zone-' + id, 'band')}</a>` : ''}
  <div class="cards">${row}</div>`,
      t('guide') + '　 /　' + area.title[1].toUpperCase(),
      tap,
      index > 0,
    )
  }
}
const resources = await fetch('./credits/models.json').then((r) => r.json())
const entries = Object.values(resources).sort(
  (a, b) => a.author.localeCompare(b.author, 'en') || a.title.localeCompare(b.title, 'en'),
)
const assets = pick('场景图与模型来源', 'Scene and model credits', '景観とモデルの出典')
const notice = pick(
  '插图截取自园内三维场景。模型经缩放、重设姿态、材质与动画调整，衍生图像沿用相应授权。点击标题可查阅原作。',
  'Illustrations are rendered in the park. Adaptations include scaling, poses, textures and animation. Derivatives retain their respective licences. Select a title for its source.',
  '図版は園内の3D映像です。寸法、姿勢、材質や動きを調整し、派生図版は各作品のライセンスに従います。作品名から原作を確認できます。',
)
const per = 36
for (let i = 0; i < entries.length; i += per) {
  const group = entries.slice(i, i + per)
  const sources = group
    .map(
      (a) =>
        `<div class="item">${link('https://sketchfab.com/3d-models/' + a.uid, a.title.replace(/\p{Extended_Pictographic}/gu, ''))}${link(a.profile, a.author)}${link(a.url, a.license)}</div>`,
    )
    .join('')
  add(
    assets + '　' + foli(i / per + 1),
    'credit',
    `
 <div class="line"><h2>${assets}</h2><span class="en">${foli(i / per + 1)} / ${foli(Math.ceil(entries.length / per))}</span></div>
 <p>${notice}</p><div class="creditList">${sources}</div>
 <p>${link('https://huggingface.co/datasets/allenai/objaverse', 'Objaverse 1.0 · ODC-By')}　/　${link('https://polyhaven.com/', 'Poly Haven · CC0')}　/　${link('credits/meridian-MIT.txt', 'Meridian Museum · © 2026 chrisouta · MIT')}</p>`,
    'WILD ISLE　/　CREDITS',
    t('brand'),
    i > 0,
  )
}
document.querySelector('main').innerHTML = pages.map((p) => p.html).join('')
document.querySelector('.park footer a').href = visit(HUB)
document.querySelectorAll('.atlas [data-choose]').forEach((el) => {
  const jump = () => (location.href = visit(+el.dataset.choose))
  el.style.cursor = 'pointer'
  el.addEventListener('click', jump)
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') jump()
  })
})
window.outline = pages.map((p, i) => [p.child ? 2 : 1, p.title, i + 1])
