import { scans } from './collection.js'
import { profiles } from './profiles/sizes.js'
import { byId, exhibits, measure } from './collection.js'
import { orderedAreas as areas } from './plan.js'
import { locales, terms } from './words.js'
import { escapeText as safe, link } from './ui.js'
const ref = {
  adult: { size: 1.7, w: 0.53, h: 1.7, name: ['成人身高', 'Adult height', '成人の身長'] },
  card: { size: 0.0856, w: 0.0856, h: 0.05398, name: ['标准卡片宽', 'Card width', 'カードの幅'] },
  small: { size: 0.01, w: 0.01, h: 0.01, name: ['1 厘米方格', '1 cm square', '1 cm 角'] },
}
function canvasImage(url) {
  return new Promise((resolve) => {
    let i = new Image()
    i.onload = () => resolve(i)
    i.onerror = () => resolve(null)
    i.src = url
  })
}
function silhouette(c, x, y, w, h, id, im, tint) {
  c.save()
  if (id === 'adult') {
    c.translate(x, y)
    c.scale(w / 53, h / 170)
    let p = new Path2D(
      'M26 0 C35 0 35 10 33 13 Q32 18 30 19L30 22 38 26Q43 27 44 33L46 53 50 74Q53 81 50 86L47 85 45 77 40 62 36 44 36 58 39 81 38 107 35 123 35 142 33 158 39 166Q40 170 37 170L29 170 28 164 28 154 26 131 27 118 26 90 23 117 24 132 19 158 19 169 7 169 6 166 13 159 13 134 15 119 13 94 14 73 17 58 16 43 12 61 7 76 6 86 2 87 1 78 3 71 6 52 8 32Q9 28 13 27L22 23 23 19Q18 13 19 8Q19 1 26 0Z',
    )
    c.fillStyle = tint
    c.fill(p)
  } else if (id === 'card') {
    c.fillStyle = tint
    c.beginPath()
    c.roundRect(0 + x, y, w, h, 0.06 * h)
    c.fill()
    c.fillStyle = '#b89867'
    c.beginPath()
    c.roundRect(x + w * 0.1, y + h * 0.33, 0.2 * w, 0.22 * h, 0.025 * h)
    c.fill()
    c.fillStyle = '#fcfaf391'
    c.fillRect(x + w * 0.1, y + h * 0.69, w * 0.55, h * 0.034)
    c.fillRect(x + w * 0.1, y + h * 0.8, w * 0.26, h * 0.032)
  } else if (id === 'small') {
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
    c.fillStyle = '#fff8'
    for (let j = 1; j < 10; j++) {
      c.fillRect(x + (w * j) / 10, y, 0.66, h)
      c.fillRect(x, y + (h * j) / 10, w, 0.66)
    }
  } else if (im) {
    const a = document.createElement('canvas')
    a.width = im.width
    a.height = im.height
    const side = a.getContext('2d')
    side.drawImage(im, 0, 0)
    side.globalCompositeOperation = 'source-in'
    side.fillStyle = tint
    side.fillRect(0, 0, a.width, a.height)
    c.drawImage(a, x, y, w, h)
  }
  c.restore()
}
function compare(id, l, target) {
  const L = locales[l],
    e = byId[id],
    t = (k) => terms[k][l]
  const rows = ['对照对象', 'Compare with', '比較対象'][l],
    hues = ['#254c3c', '#966c35']
  const desc = [
    '两幅轮廓采用同一比例，网格显示模型在当前姿势下的投影。弯曲的尾巴、折起的翅膀或盘绕的身体会影响投影宽度。',
    'Both outlines use the same scale. The grid shows the pose of each model. A bent tail, folded wings or a coiled body may shorten its projected width.',
    '二つの輪郭は同じ縮尺です。目盛りはモデルの姿勢を投影したもので、尾や翅、体の曲がりによって見える幅は変わります。',
  ][l]
  const initial = e.size >= 0.31 ? 'adult' : e.size > 0.021 ? 'card' : 'small'
  let group = ''
  for (let r of areas) {
    group +=
      '<optgroup label="' +
      r.title[l] +
      '">' +
      r.items
        .filter((a) => a.id !== id)
        .map((a) => '<option value="' + a.id + '">' + a[L].animal + ' · ' + measure(a.size) + '</option>')
        .join('') +
      '</optgroup>'
  }
  target.innerHTML =
    '<section class="comparison"><label>' +
    rows +
    '<select id="compareWith">' +
    Object.keys(ref)
      .map((k) => '<option value="' + k + '">' + ref[k].name[l] + ' · ' + measure(ref[k].size) + '</option>')
      .join('') +
    group +
    '</select></label><canvas id="ruler"></canvas><div id="compareKey"></div><p>' +
    desc +
    ' ' +
    t('scaleNote') +
    '</p></section>'
  const select = target.querySelector('select'),
    canvas = target.querySelector('canvas')
  select.value = initial
  let rev = 0
  async function draw() {
    const j = ++rev,
      other = select.value
    let list = [id, other]
    let pair = await Promise.all(
      list.map((k) =>
        ref[k]
          ? ref[k]
          : canvasImage('profiles/' + k + '.webp').then((img) => {
              const rec = byId[k]
              return {
                img,
                w: profiles[k][0],
                h: profiles[k][1],
                name: locales.map((L) => rec[L].animal),
                size: rec.size,
                unit: rec[L].metric,
              }
            }),
      ),
    )
    if (rev !== j) return
    const W = Math.round(target.clientWidth) - 40,
      H = Math.max(229, Math.min(350, W * 0.55))
    canvas.width = W * 2
    canvas.height = H * 2
    const c = canvas.getContext('2d')
    c.scale(2, 2)
    const left = 56,
      top = 22,
      bottom = H - 32,
      total = W - left - 18,
      height = bottom - top
    const scale =
      Math.min((total - 32) / (pair[0].w + pair[1].w), height / Math.max(pair[0].h, pair[1].h)) * 0.961
    const unit = Math.pow(10, Math.floor(Math.log10(45 / scale)))
    let dv = unit
    for (let span of [1, 2, 5, 10])
      if (unit * span * scale >= 39) {
        dv = unit * span
        break
      }
    const steps = dv * scale
    c.lineWidth = 1
    c.strokeStyle = '#d7dacd'
    c.fillStyle = '#566358'
    c.font = '12px Arial'
    c.textAlign = 'center'
    for (let n = 0; n < total / steps; n++) {
      let a = left + n * steps
      c.beginPath()
      c.moveTo(a, top - 8)
      c.lineTo(a, bottom + 6)
      c.stroke()
      if (n === 0 || n % 2 === 0) c.fillText(n ? measure(n * dv) : '0', a, H - 10)
    }
    c.textAlign = 'right'
    for (let n = 0; n < height / steps + 0.06; n++) {
      let a = bottom - steps * n
      c.beginPath()
      c.moveTo(left - 6, a)
      c.lineTo(left + total, a)
      c.stroke()
      if (n) c.fillText(measure(n * dv), left - 10, a + 4)
    }
    c.strokeStyle = '#858975'
    c.beginPath()
    c.moveTo(left, top - 8)
    c.lineTo(left, bottom)
    c.lineTo(left + total, bottom)
    c.stroke()
    let gap = (total - (pair[0].w + pair[1].w) * scale) / 3
    let x = left + gap
    for (let index = 0; index < 2; index++) {
      let { w, h, img } = pair[index]
      silhouette(c, x, bottom - h * scale, w * scale, h * scale, list[index], img, hues[index])
      x += w * scale + gap
    }
    const small = Math.min(pair[0].size, pair[1].size)
    let ratio = pair.map((v) => (+(v.size / small).toPrecision(3)).toLocaleString()).join(' ∶ ')
    target.querySelector('#compareKey').innerHTML = pair
      .map(
        (a, i) =>
          '<div style="color:' +
          hues[i] +
          '"><b>' +
          a.name[l] +
          '</b><small>' +
          (a.unit || '') +
          ' ' +
          measure(a.size).replace(' ', '\u00a0') +
          '</small></div>',
      )
      .join('<span>' + ratio + '</span>')
  }
  select.addEventListener('change', draw)
  if (target._ruler) target._ruler.disconnect()
  let prev = -1
  const resizer = new ResizeObserver(() => {
    if (!canvas.isConnected) return resizer.disconnect()
    if (prev !== target.clientWidth && target.clientWidth > 100) {
      prev = target.clientWidth
      draw()
    }
  })
  target._ruler = resizer
  resizer.observe(target)
}
async function credits(l, target) {
  const L = locales[l],
    t = (zh, en, ja) => [zh, en, ja][l]
  const records = await fetch('credits/models.json').then((r) => r.json())
  const group = (name, items) =>
    '<details><summary>' +
    name +
    ' <span>' +
    items.length +
    '</span></summary><ol>' +
    items.map((i) => '<li>' + i + '</li>').join('') +
    '</ol></details>'
  let refs = exhibits.map((e) => link(e.url, e[L].animal) + ' · <i>' + e.latin + '</i> · ' + safe(e.source))
  let pics = exhibits.map((e) => {
    let a = e.photo
    return (
      e[L].animal +
      ' · ' +
      link(a.url, a.title) +
      ' · ' +
      safe(a.author) +
      ' · ' +
      link(a.licenseUrl, a.license)
    )
  })
  let assets = Object.entries(records).map(([id, a]) => {
    let source = 'https://sketchfab.com/3d-models/' + a.uid
    return (
      (byId[id]?.[L].animal || safe(id)) +
      ' · ' +
      link(source, a.title) +
      ' · ' +
      link(a.profile, a.author) +
      ' · ' +
      link(a.url, a.license)
    )
  })
  const originals = exhibits
    .filter((e) => !(e.id in records))
    .map((e) => safe(e[L].animal) + ' · <i>' + safe(e.latin) + '</i>')
  let built = [
    link('three-LICENSE.txt', 'Three.js r180 & GLTFLoader · MIT'),
    link('credits/meshoptimizer.txt', 'meshoptimizer · MIT'),
    link('lucide-LICENSE.txt', 'Lucide icons · ISC / MIT'),
    link('credits/meridian-MIT.txt', 'Meridian Museum · © 2026 chrisouta · MIT') +
      ' — ' +
      t(
        '使用了植物、天空与建材资源，改编了植被解码程序。',
        'Plants, sky, architectural materials and adapted vegetation decoder.',
        '植物、空、建材および植物デコーダーを利用・改変。',
      ),
    t(
      '环境音由 Sound 生成，经过裁切、交叉淡化、降噪与混音，供游览时营造氛围。',
      'Ambient soundscapes generated with Sound, trimmed, crossfaded, filtered and mixed for this walk.',
      '環境音は Sound で生成後、長さの調整、クロスフェード、フィルター処理とミックスを施しました。',
    ),
    link('credits/ez-tree-MIT.txt', 'EZ Tree · MIT'),
    link('credits/marcellus.txt', 'Marcellus · OFL'),
    link('assets/OFL.txt', 'Noto Sans SC · OFL'),
    link('credits/notosansjp.txt', 'Noto Sans JP · OFL'),
    link('credits/notoserifsc.txt', 'Noto Serif SC · OFL'),
    link('credits/notoserifjp.txt', 'Noto Serif JP · OFL'),
  ]
  target.innerHTML =
    '<section class="prose creditsText"><h3>' +
    t('关于园区', 'About the park', 'この動物園について') +
    '</h3><p>' +
    terms.desc[l] +
    '</p><p>' +
    terms.realism[l] +
    '</p><p>' +
    t(
      '尺寸为展示个体的参考值。部分三维模型经过姿态修整、去底座、减面、材质压缩、着色与动画处理。由模型衍生的轮廓和场景沿用原素材对应的授权。照片经过尺寸调整和裁切。',
      'Measurements refer to the representative model. Adaptations include pose adjustments, removal of bases, remeshing, texture compression, colour corrections and animation. Derived model silhouettes and modified assets retain their respective licences. Photographs are resized and cropped.',
      '寸法は展示個体の参考値です。3Dモデルには姿勢、台座、ポリゴン数、テクスチャ、色や動きの調整を施しています。輪郭や改変素材には元のライセンスを適用します。写真はサイズや構図を調整しています。',
    ) +
    '</p><p>' +
    link('https://huggingface.co/datasets/allenai/objaverse', 'Objaverse 1.0 · Allen Institute for AI') +
    ' · ' +
    link('https://opendatacommons.org/licenses/by/1-0/', 'ODC-By') +
    ' · ' +
    link('https://www.digitallife3d.org/', 'Digital Life') +
    ' · ' +
    t(
      '使用 Digital Life 的模型进行商业开发前，请先向项目方咨询。',
      'Contact Digital Life about commercial use of its models.',
      'Digital Life モデルの商用利用については同プロジェクトへご相談ください。',
    ) +
    '</p>' +
    group(t('参考资料', 'References', '参考資料'), refs) +
    group(t('实拍照片', 'Field photographs', '実物写真'), pics) +
    group(t('程序建模', 'Procedural animals', 'プログラムによる造形'), originals) +
    group(t('三维模型', '3D models', '3Dモデル'), assets) +
    group(
      'Poly Haven · CC0',
      scans.map((n) => link('https://polyhaven.com/a/' + n, n)),
    ) +
    group(t('程序、场景资源与字体', 'Software, scenery and type', 'ソフトウェア・景観と書体'), built) +
    '</section>'
}
export async function openRecord(type, s, el) {
  if (type === 'scale') compare(s.id, s.lang, el)
  else await credits(s.lang, el)
}
