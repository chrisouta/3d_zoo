import { byId, exhibits, measure } from './collection.js'
import { point, turn, clamp } from './space.js'
export function stills(opts) {
  const canvas = document.querySelector('#arrival'),
    world = document.querySelector('#world')
  document.body.classList.add('stills')
  let i = 0,
    item = null,
    factor = 1,
    x = 0,
    y = 0
  const api = {
    async go(j, id) {
      i = j
      item = id ? { id, info: byId[id] } : null
      api.pos = j === 21 ? point(21, 0, 1.65, 0) : point(j, 0, 1.65, 0)
      opts.arrive(j, id)
      api.centered()
      canvas.removeAttribute('srcset')
      canvas.src =
        j === 0 && !id && innerWidth < innerHeight
          ? 'views/arrival-mobile.webp'
          : 'views/' + (id || 'zone-' + j) + '.webp'
      await canvas.decode().catch(() => {})
      opts.loaded?.()
    },
    pos: point(0, -6.15, 1.65, -2.43),
    frame: 0,
    move: {},
    heading: 0,
    still: true,
    hints: [],
    static: true,
    get busy() {
      return false
    },
    get zone() {
      return i
    },
    get focus() {
      return item
    },
    get zoom() {
      return factor
    },
    drag(a, b) {
      x += a * 264
      y += b * 264
      api.closer(1)
    },
    closer(n) {
      factor = clamp(factor * n, 1, 4.2)
      x = clamp(x, -(factor - 1) * innerWidth * 0.5, (factor - 1) * innerWidth * 0.5)
      y = clamp(y, -(factor - 1) * innerHeight * 0.5, (factor - 1) * innerHeight * 0.5)
      canvas.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + factor + ')'
    },
    centered() {
      x = y = 0
      factor = 1
      api.closer(1)
    },
    pick() {},
    rest() {},
    resize() {},
    pause() {},
    changed() {},
    begin() {},
    language() {},
    snapshot() {
      return canvas.src
    },
  }
  return api
}
