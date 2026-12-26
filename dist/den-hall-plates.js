// Enamel wayfinding and illustrative cutaways. All dimensions on the drawings
// are schematic. Words and scale labels follow the animal's field record.
import * as T from './three.module.min.js'
import { catalog } from './catalog.js'
import { rng } from './space.js'

const species = {
  meerkat: {
    num: '01',
    ink: '#203937',
    rock: '#b96e3f',
    horizon: '#f1ba6a',
    sky: '#795339',
    soil: '#593221',
    profile:
      'M16 300 Q80 331 142 300 L206 269 L229 219 Q178 204 171 150 L190 109 L179 85 L133 68 Q124 54 151 43 L207 14 Q262 16 269 56 L256 96 Q321 178 297 248 L282 301 L303 314 L302 324 L237 318 L224 285 L192 300 Q111 342 20 311 Q3 307 16 300 Z M230 111 Q193 187 126 186 L121 200 Q160 220 222 173',
    paths: [
      [0.16, 0.27, 0.25, 0.42, 0.3, 0.69, 0.45, 0.69],
      [0.45, 0.69, 0.64, 0.69, 0.57, 0.45, 0.87, 0.27],
      [0.32, 0.56, 0.47, 0.39, 0.61, 0.53, 0.73, 0.4],
      [0.54, 0.48, 0.43, 0.36, 0.53, 0.32, 0.52, 0.27],
    ],
    fact: [
      '有同伴在地面望风。听见警报，觅食的细尾獴就能迅速钻回地洞。',
      'A lookout scans the sky. A warning call sends foragers back to their burrows.',
      '見張り役が地上で警戒します。警報の声を聞くと、仲間はすばやく巣穴へ戻ります。',
    ],
    clue: ['地面上的哨兵', 'A lookout above', '地上の見張り役'],
    track: 4,
  },
  wombat: {
    num: '02',
    ink: '#263932',
    rock: '#916349',
    horizon: '#d9c090',
    sky: '#516356',
    soil: '#432e25',
    profile:
      'M17 166 L48 126 Q55 97 91 89 L108 69 Q98 27 134 50 L149 73 Q279 22 367 89 Q405 128 393 215 L371 237 L359 268 L356 305 L290 305 L298 278 L264 235 L165 243 L149 291 L108 298 L93 289 L119 238 L118 210 L69 219 Q22 210 17 166 Z',
    paths: [
      [0.14, 0.27, 0.26, 0.33, 0.31, 0.52, 0.42, 0.52],
      [0.42, 0.52, 0.6, 0.51, 0.55, 0.69, 0.79, 0.69],
    ],
    fact: [
      '有力的前爪扒开土，脚把松土向后推。朝后开口的育儿袋让幼崽少沾泥沙。',
      'Strong foreclaws loosen soil. A pouch that opens backwards helps keep dirt off the young.',
      '前足の爪で土を掘り、後ろへかき出します。袋の口は後ろ向きで、土が入りにくい造りです。',
    ],
    clue: ['向后开的育儿袋', 'A backward-facing pouch', '後ろ向きの袋'],
    track: 5,
  },
  rabbit: {
    num: '03',
    ink: '#283e34',
    rock: '#a17b52',
    horizon: '#dfc781',
    sky: '#4e6663',
    soil: '#4b3929',
    profile:
      'M21 179 L43 144 Q56 106 103 110 Q44 22 81 13 Q112 14 139 101 Q166 9 199 12 Q219 52 159 124 L189 154 Q331 79 370 204 Q411 182 417 214 Q421 250 383 241 Q378 288 337 298 L219 302 Q204 294 228 280 L242 275 L171 271 L154 302 L73 302 Q63 288 109 280 L128 224 L110 204 Q62 221 21 179 Z',
    paths: [
      [0.09, 0.27, 0.16, 0.34, 0.19, 0.59, 0.37, 0.59],
      [0.37, 0.59, 0.55, 0.59, 0.57, 0.4, 0.7, 0.43],
      [0.37, 0.59, 0.42, 0.42, 0.37, 0.4, 0.43, 0.27],
      [0.48, 0.57, 0.62, 0.65, 0.56, 0.73, 0.72, 0.72],
      [0.7, 0.43, 0.79, 0.45, 0.82, 0.32, 0.89, 0.27],
    ],
    fact: [
      '一条通道会通向另一条。欧洲穴兔常在地下结群而居，洞穴有多个出入口。',
      'One tunnel leads to another. European rabbits live together in warrens with several entrances.',
      '地下の通路は互いにつながっています。群れで暮らすアナウサギの巣穴には複数の出入口があります。',
    ],
    clue: ['相通的地道', 'Connected tunnels', 'つながる通路'],
    track: 4,
  },
  badger: {
    num: '04',
    ink: '#22363a',
    rock: '#9d6e4b',
    horizon: '#e3ac71',
    sky: '#696468',
    soil: '#462e26',
    profile:
      'M9 203 L72 166 Q100 128 137 142 Q124 109 161 124 L180 136 Q307 74 392 155 L457 197 Q485 209 462 216 Q436 218 397 198 L388 234 L375 271 L297 270 L324 250 L304 231 L183 230 L143 270 L77 271 L99 248 L128 223 Q99 196 42 225 Z',
    paths: [
      [0.21, 0.27, 0.34, 0.35, 0.3, 0.7, 0.55, 0.7],
      [0.55, 0.7, 0.67, 0.71, 0.67, 0.64, 0.78, 0.64],
    ],
    fact: [
      '宽大的前掌和长爪能刨开坚实的土层。美洲獾会在不同的休息洞之间搬家。',
      'Broad feet and long claws cut through packed soil. An American badger uses many resting burrows.',
      '幅の広い前足と長い爪で土を掘ります。アメリカアナグマは休む巣穴をたびたび替えます。',
    ],
    clue: ['开掘的长爪', 'Claws for digging', '穴を掘る長い爪'],
    track: 5,
  },
}
const cream = '#f9ebce',
  gold = '#eabc76'
export function plates(id, lang) {
  const data = species[id],
    record = catalog[id]
  const title = [record.zh.animal, record.en.animal, record.ja.animal][lang]
  const local = (zh, en, ja) => [zh, en, ja][lang]
  const pick = (arr) => arr[lang]
  const serif = "Marcellus,'Noto Serif SC','Noto Serif JP','Songti SC',serif"
  const sans = "Arial,'Noto Sans SC','Noto Sans JP',sans-serif"
  let c, W, H
  const surface = (w, h, fill = data.ink) => {
    const a = document.createElement('canvas')
    a.width = W = w
    a.height = H = h
    c = a.getContext('2d')
    const grad = c.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, fill)
    grad.addColorStop(1, '#111f1c')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
  }
  function texture() {
    const t = new T.CanvasTexture(c.canvas)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    return new T.MeshBasicMaterial({ map: t, toneMapped: false })
  }
  const line = (x, y, x2, y2, width, color) => {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x2, y2)
    c.stroke()
  }
  function print(s, x, y, size, color = cream, style = serif, align = 'left', max = W) {
    c.fillStyle = color
    c.font = `${size}px ${style}`
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillText(s, x, y, max)
  }
  const shape = new Path2D(data.profile)
  function animal(x, y, size, color, flip = false) {
    c.save()
    c.translate(x, y)
    c.scale((flip ? -1 : 1) * size, size)
    c.translate(id === 'meerkat' ? -161 : id === 'badger' ? -232 : -215, -172)
    c.fillStyle = color
    c.fill(shape)
    c.restore()
  }
  function medallion(x, y, r) {
    c.save()
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.strokeStyle = gold
    c.lineWidth = 2
    c.stroke()
    c.clip()
    animal(x, y, r / (id === 'meerkat' ? 194 : id === 'badger' ? 269 : 244), cream)
    c.restore()
  }
  function main() {
    surface(1700, 313)
    medallion(156, 156, 112)
    line(322, 50, 322, 263, 2, '#ac915e')
    print(title, 395, 118, lang === 1 ? 101 : 118, cream, serif, 'left', 911)
    print(record.latin, 395, 232, 57, gold, 'Georgia,serif')
    line(1330, 53, 1330, 260, 2, '#ac915e')
    print(local('观察窗', 'WINDOW', '観察窓'), 1510, 87, 42, gold, sans, 'center')
    print(data.num, 1509, 198, 112, cream, 'Marcellus,serif', 'center')
    return texture()
  }
  function way(exit, dir) {
    surface(1248, 370)
    const primary = exit ? local('返回地面', 'To the surface', '地上へ') : title
    const other = exit ? (lang === 1 ? '出 口   /   地 上 へ' : 'EXIT   /   SURFACE') : record.latin
    const center = dir ? (dir === 1 ? 485 : 756) : 624
    print(primary, center, 138, lang === 1 ? 100 : 109, cream, serif, 'center', dir ? 812 : 864)
    print(other, center, 261, 53, gold, dir && !exit ? 'Georgia,serif' : sans, 'center', 790)
    c.save()
    c.translate(dir ? (dir === 1 ? 1050 : 197) : 1050, 187)
    c.rotate(dir ? (dir === 1 ? 0 : Math.PI) : -Math.PI * 0.5)
    c.strokeStyle = cream
    c.lineWidth = 18
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(-95, 0)
    c.lineTo(92, 0)
    c.moveTo(15, -77)
    c.lineTo(92, 0)
    c.lineTo(15, 77)
    c.stroke()
    c.restore()
    if (!dir) {
      for (let i = 0; i < 4; i++) {
        const y = 246 - 34 * i
        line(112 + i * 34, y, 151 + i * 34, y, 14, cream)
        if (i < 3) line(148 + i * 34, y, 148 + i * 34, y - 36, 14, cream)
      }
    }
    return texture()
  }
  function diagram() {
    surface(1500, 880)
    const r = rng(317 + Number(data.num))
    c.save()
    c.beginPath()
    c.rect(0, 0, W, 665)
    c.clip()
    let sky = c.createLinearGradient(0, 0, 0, 280)
    sky.addColorStop(0, data.sky)
    sky.addColorStop(1, data.horizon)
    c.fillStyle = sky
    c.fillRect(0, 0, W, 260)
    c.fillStyle = cream
    c.beginPath()
    c.arc(1120, 125, 75, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 4; j++) {
      c.fillStyle = `rgba(32,38,31,${0.13 + j * 0.09})`
      c.beginPath()
      c.moveTo(0, 270)
      for (let i = 0; i <= 120; i++) {
        let x = (W * i) / 120
        c.lineTo(
          x,
          134 + 31 * j + 57 * Math.sin(0.006 * x + j * 1.94) + 27 * Math.cos(x * 0.004 - j * 3) + r(0, 6),
        )
      }
      c.lineTo(W, 270)
      c.fill()
    }
    for (let i = 0; i < 670; i++) {
      let x = r(0, W)
      line(x, 240, x + r(-23, 23), r(206, 240), r(1, 5), data.ink)
    }
    const strata = c.createLinearGradient(0, 240, 0, 675)
    strata.addColorStop(0, data.rock)
    strata.addColorStop(1, data.soil)
    c.fillStyle = strata
    c.fillRect(0, 239, W, 450)
    for (let j = 0; j < 19; j++) {
      c.fillStyle = j % 3 ? '#ffc57d10' : '#311d1e26'
      c.beginPath()
      c.moveTo(0, 675)
      for (let i = 0; i <= 120; i++) {
        let x = (W * i) / 120
        c.lineTo(x, 251 + j * 22 + (17 * Math.sin(0.006 * x + j * 0.34) + r(-3, 4)))
      }
      c.lineTo(W, 675)
      c.fill()
    }
    for (let i = 0; i < 3450; i++) {
      c.fillStyle = i % 3 ? '#ffdeb245' : '#21160466'
      c.beginPath()
      c.ellipse(r(0, W), r(245, 665), r(0.3, 5.8), r(0.4, 2.7), r(-0.6, 0.6), 0, Math.PI * 2)
      c.fill()
    }
    for (let i = 0; i < 21; i++) {
      let x = r(30, W - 30),
        y = 242
      for (let j = 0; j < 7; j++) {
        const p = x + r(-23, 23),
          q = y + r(8, 19)
        line(x, y, p, q, 6 - 0.78 * j, '#4e301ebb')
        line(p, q, p + r(-28, 29), q + r(8, 36), 1.8, '#5d311dbb')
        x = p
        y = q
      }
    }
    const end = data.paths.find((p) => p[7] > 0.62)
    c.lineCap = c.lineJoin = 'round'
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = c.fillStyle = ['#492d1d', '#b78a54', '#221b18'][j]
      c.lineWidth = [69, 60, 54][j]
      for (const p of data.paths) {
        c.beginPath()
        c.moveTo(p[0] * W, p[1] * H)
        c.bezierCurveTo(p[2] * W, p[3] * H, p[4] * W, p[5] * H, p[6] * W, p[7] * H)
        c.stroke()
      }
      c.beginPath()
      c.ellipse(end[6] * W, end[7] * H - 24, 109 - j * 4, 68 - j * 4, 0, 0, Math.PI * 2)
      c.fill()
    }
    animal(end[6] * W, end[7] * H - 24, 0.285, cream)
    const a = data.paths[0][0] * W + 103
    animal(a, 181, 0.31, data.ink, true)
    c.restore()
    print(local('地洞剖面', 'Burrow section', '巣穴の断面'), 61, 746, 62)
    print(
      local('示意图 · 非等比例', 'Illustration · Not to scale', '模式図・縮尺は任意'),
      62,
      824,
      33,
      gold,
      sans,
    )
    line(702, 722, 702, 827, 2, '#d9b871')
    print(local('洞口', 'Entrance', '出入口'), 860, 768, 42, cream, sans, 'center')
    print('→', 1041, 765, 58, gold, sans, 'center')
    print(local('休息室', 'Resting chamber', '休息室'), 1267, 768, 42, cream, sans, 'center', 345)
    return texture()
  }
  function story() {
    surface(1500, 880)
    for (let n = 0; n < 12; n++) {
      c.strokeStyle = '#cfb37c29'
      c.lineWidth = 2
      c.beginPath()
      for (let i = 0; i <= 120; i++) {
        let x = (W * i) / 120
        c.lineTo(x, H - 37 - n * 11 + 45 * Math.sin(x * 0.006 + n * 0.085) + 17 * Math.cos(x * 0.017))
      }
      c.stroke()
    }
    print('WILD ISLE    /    ' + data.num, 78, 101, 39, gold, serif)
    medallion(315, 423, 229)
    line(615, 151, 615, 690, 2, '#98764d')
    print(pick(data.clue), 694, 236, 64, cream, serif, 'left', 747)
    const size = lang === 1 ? 44 : 46
    const words = lang === 1 ? pick(data.fact).split(' ') : [...pick(data.fact)]
    c.font = size + 'px ' + sans
    let y = 365,
      wordsOnLine = ''
    for (const word of words) {
      const next = wordsOnLine + (lang === 1 && wordsOnLine ? ' ' : '') + word
      if (c.measureText(next).width > 698 && !/^[、，。]/.test(word)) {
        print(wordsOnLine, 694, y, size, cream, sans)
        y += 74
        wordsOnLine = word
      } else wordsOnLine = next
    }
    print(wordsOnLine, 694, y, size, cream, sans)
    print(record.latin, 310, 735, 42, gold, 'Georgia,serif', 'center', 542)
    return texture()
  }

  function marker() {
    surface(512, 512)
    c.clearRect(0, 0, W, H)
    for (let r of [241, 219]) {
      c.beginPath()
      c.arc(256, 256, r, 0, Math.PI * 2)
      c.strokeStyle = '#c3985e'
      c.lineWidth = r === 241 ? 8 : 3
      if (r === 241) {
        c.fillStyle = data.ink
        c.fill()
      }
      c.stroke()
    }
    c.fillStyle = '#e7c792'
    const n = data.track
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1) - 0.5) * 1.91
      const x = 256 + 129 * Math.sin(t),
        y = 289 - 122 * Math.cos(t)
      c.beginPath()
      c.ellipse(x, y, 21, 31, t * 0.4, 0, Math.PI * 2)
      c.fill()
      if (id !== 'rabbit') {
        c.beginPath()
        c.moveTo(x - 7, y - 42)
        c.lineTo(x + Math.sin(t) * 18, y - 72)
        c.lineTo(x + 10, y - 43)
        c.fill()
      }
    }
    c.beginPath()
    c.moveTo(155, 337)
    c.quadraticCurveTo(240, 150, 350, 312)
    c.quadraticCurveTo(371, 383, 291, 364)
    c.quadraticCurveTo(258, 350, 205, 369)
    c.quadraticCurveTo(146, 381, 155, 337)
    c.fill()
    const mat = texture()
    mat.alphaTest = 0.5
    return mat
  }
  return { data, main, way, story, diagram, marker }
}
