import * as T from './three.module.min.js'
import { TAU, rng } from './space.js'
const leafMaps = {}
export function cuticle(tone) {
  if (leafMaps[tone]) return leafMaps[tone]
  const c = document.createElement('canvas'),
    w = 1024,
    h = 512
  c.width = w
  c.height = h
  const cc = c.getContext('2d'),
    r = rng(246753 + tone)
  // Each half of the leaf has its own value gradient, primary veins and finer capillaries.
  let fill = cc.createLinearGradient(0, 0, 0, h)
  for (let [u, col] of [
    [0, '#778f45'],
    [0.27, '#95ac44'],
    [0.478, '#acc152'],
    [0.492, '#758c38'],
    [0.5, '#e4d87e'],
    [0.511, '#718535'],
    [0.78, '#768e34'],
    [1, '#9fa643'],
  ])
    fill.addColorStop(u, col)
  cc.fillStyle = fill
  cc.fillRect(0, 0, w, h)
  for (let s of [-1, 1])
    for (let j = 0; j < 17; j++) {
      let x = 26 + j * 62 + r(-15, 12),
        b = r(122, 204),
        y = h * 0.5
      cc.lineCap = 'round'
      for (let i = 0; i < 3; i++) {
        let z = y + s * (i - 1) * 2
        cc.strokeStyle = ['#344b244f', '#e3f3a285', '#f6e69a61'][i]
        cc.lineWidth = i === 1 ? r(2, 3.45) : r(0.81, 1.5)
        cc.beginPath()
        cc.moveTo(x, z)
        cc.quadraticCurveTo(x + b * 0.2, z + s * 158, x + b, z + s * 256)
        cc.stroke()
      }
      for (let j = 0; j < 42; j++) {
        let t = r(),
          a = x + 0.4 * b * t + 0.6 * b * t * t,
          b0 = y + s * (316 * t - 60 * t * t)
        cc.lineWidth = r(0.38, 1.65)
        cc.strokeStyle = r() < 0.64 ? '#e0d8895e' : '#304c1759'
        cc.beginPath()
        cc.moveTo(a, b0)
        cc.quadraticCurveTo(a + r(0, 19), b0 + s * r(-6, 7), a + 42, b0 + s * r(-36, 8))
        cc.stroke()
      }
    }
  for (let j = 0; j < 15000; j++) {
    cc.fillStyle = r() < 0.5 ? '#35531829' : '#eee7af2d'
    cc.fillRect(r(0, w), r(0, h), r(1, 3), r(1, 2))
  }
  let t = new T.CanvasTexture(c)
  t.anisotropy = 8
  t.colorSpace = T.SRGBColorSpace
  return (leafMaps[tone] = t)
}
