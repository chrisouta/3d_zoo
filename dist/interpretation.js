import * as T from './three.module.min.js'
import { PI, TAU, v, mesh, group, surface, unlit, shade, Build, lite, rng, matrix } from './space.js'
import { panel, finishes } from './promenade.js'
import { catalog } from './catalog.js'
const mouth = ['河湾', 'River bends', '川のよどみ']
const caption = [
  ['gar', -9.6, mouth],
  ['striper', 0, ['支流', 'Tributaries', '支流']],
  ['sturgeon', 9.6, ['河口', 'Estuaries', '河口']],
  ['eel', 19.2, ['外海', 'Open ocean', '外洋']],
]
const roman = 'Marcellus, "Noto Serif SC", "Noto Serif JP", serif'
const face = 'Arial, "Noto Sans SC", "Noto Sans JP", sans-serif'
function typeset(c, lang, value, width, size) {
  c.font = size + 'px ' + face
  const pieces = value.split(lang === 1 ? ' ' : '')
  let line = '',
    paragraph = []
  for (let piece of pieces) {
    let word = piece + (lang === 1 ? ' ' : '')
    if (c.measureText(line + word).width > width) {
      paragraph.push(line)
      line = ''
    }
    line += word
  }
  paragraph.push(line)
  return paragraph
}
export function migration(root, b) {
  const { iron, gold, white, black, oak } = finishes()
  for (let [j, [key, x, title]] of caption.entries()) {
    const photo = new Image(),
      record = catalog[key]
    const w = 3.28,
      h = 1.726,
      y = 1.83
    b.box(iron, x, y, 2.847, w + 0.12, h + 0.124, 0.18)
    b.box(gold, x, y, 2.754, w + 0.056, h + 0.061, 0.012)
    b.box(black, x, y, 2.742, w + 0.031, h + 0.037, 0.022)
    b.box(iron, x, 2.822, 2.682, w + 0.124, 0.085, 0.536)
    b.box(white, x, 2.773, 2.52, w - 0.15, 0.018, 0.121)
    const board = panel(
      root,
      w,
      h,
      x,
      y,
      2.725,
      PI,
      0,
      (c, l, W, H) => {
        const color = '#a3d5c2',
          locale = record[['zh', 'en', 'ja'][l]]
        c.fillStyle = '#112e31'
        c.fillRect(0, 0, W, H)
        c.fillStyle = color
        c.font = '26px ' + roman
        c.fillText(['河海之间', 'From river to sea', '川から海へ'][l], 41, 58)
        c.fillStyle = '#deb87a'
        c.font = '39px Marcellus'
        c.textAlign = 'right'
        c.fillText('0' + (j + 1), 978, 60)
        c.strokeStyle = '#97bcb2'
        c.lineWidth = 1.4
        c.beginPath()
        c.moveTo(42, 97)
        for (let i = 0; i < 157; i++)
          c.lineTo(42 + i * 6, 97 + 4 * Math.sin(0.24 * i) + 6 * Math.sin(0.086 * i))
        c.stroke()
        for (let k = 0; k < 4; k++) {
          const m = 20 + k * 38
          c.fillStyle = j === k ? '#e0bc73' : '#6ca79e'
          c.beginPath()
          c.arc(42 + 6 * m, 97 + 4 * Math.sin(0.24 * m) + 6 * Math.sin(0.086 * m), k === j ? 10 : 5, 0, TAU)
          c.fill()
        }
        const start = 41,
          top = 144
        if (photo.naturalWidth) {
          const sw = 417,
            sh = 353,
            scale = Math.max(sw / photo.width, sh / photo.height)
          const a = sw / scale,
            d = sh / scale
          c.drawImage(photo, (photo.width - a) / 2, (photo.height - d) * 0.5, a, d, start, top, sw, sh)
        }
        c.textAlign = 'left'
        c.fillStyle = '#fcf6e7'
        c.font = '49px ' + roman
        c.fillText(title[l], 499, 185, 483)
        c.fillStyle = '#e1be82'
        c.font = '30px ' + roman
        c.fillText(locale.animal, 501, 242, 471)
        c.fillStyle = '#9cc4bb'
        c.font = 'italic 21px Georgia'
        c.fillText(record.latin, 503, 278, 461)
        let size = 25,
          lines = typeset(c, l, locale.fact, 464, size)
        while (lines.length * size * 1.51 > 191 && size > 16) lines = typeset(c, l, locale.fact, 464, --size)
        c.fillStyle = '#e4eee0'
        lines.forEach((ln, a) => c.fillText(ln, 501, 334 + a * size * 1.5, 465))
      },
      key,
      true,
      lite ? 640 : 1280,
    )
    photo.onload = () => board.userData.repaint()
    photo.src = record.photo.image
  }
}
// A planted high shelf on the piers. Suspended fronds are instanced separately
// so that the wall text remains legible from both directions.
export function greenwall(b, nursery, side, i) {
  const { gold, iron, cap, black } = finishes()
  const r = rng(i * 83 + side)
  const pot = surface('concrete_wall', 0xbab19a, 0.73, 0.74, 0, 0.42)
  for (let x of [-28.8, -19.2, -9.6, 0, 9.6, 19.2, 28.8]) {
    if (i === 4 && x > 27 && side === -1) continue
    const z = side * 2.578
    b.box(cap, x, 2.798, z, 1.78, 0.097, 0.902)
    b.box(gold, x, 2.741, z, 1.73, 0.024, 0.854)
    b.box(pot, x, 2.92, z, 1.61, 0.197, 0.678)
    b.box(black, x, 3.023, z, 1.617, 0.012, 0.672)
    for (const dir of [-1, 1]) {
      b.pole(iron, v(x + dir * 0.734, 2.855, side * 2.225), v(x + dir * 0.734, 3.468, side * 2.225), 0.01)
      b.box(iron, x + dir * 0.734, 3.497, side * 2.226, 0.063, 0.089, 0.058)
    }
    for (let j = 0; j < 6; j++) {
      let t = r(0.76, 1.23)
      nursery.plant(
        'fern',
        x + r(-0.642, 0.65),
        2.997,
        z + r(-0.19, 0.19),
        t,
        r(0, TAU),
        j % 2 ? 0xbbdc95 : 0x94cf89,
        t,
        t,
        false,
      )
    }
    if (!lite)
      for (let a of [-1, 1]) {
        nursery.rock(
          'grass',
          x + a * 0.581,
          2.763,
          side * 2.135,
          0.82,
          0.718,
          0.572,
          r(0, TAU),
          0x7ea75a,
          PI,
          0.42 * a,
          1,
          false,
        )
      }
  }
}
