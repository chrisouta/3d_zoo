import { clamp, DEG, isMobile } from './space.js'
export function controls(zoo, actions) {
  const world = document.querySelector('#world'),
    stick = document.querySelector('#stick')
  const fingers = new Map(),
    keys = new Set()
  // Cancel browser fling inertia on the two camera controls, preserving scrolling inside panels.
  for (const el of [world, stick])
    el.addEventListener(
      'touchmove',
      (event) => {
        if (event.cancelable) event.preventDefault()
      },
      { passive: false },
    )
  let finger = -1,
    shift = 0,
    pinch = 0,
    drag = false
  let joyX = 0,
    joyZ = 0
  const pressed = (...a) => (a.some((e) => keys.has(e)) ? 1 : 0)
  function drive() {
    const turn = pressed('ArrowRight', 'KeyE') - pressed('ArrowLeft', 'KeyQ')
    const up = pressed('ArrowUp') - pressed('ArrowDown')
    Object.assign(zoo.move, {
      x: pressed('KeyD') - pressed('KeyA') + joyX,
      z: pressed('KeyW') - pressed('KeyS') + joyZ,
      turn,
      up,
      speed: pressed('ShiftLeft', 'ShiftRight'),
    })
    if (joyX || joyZ || keys.size) actions.awake()
  }
  function clear() {
    fingers.clear()
    finger = -1
    joyX = joyZ = shift = pinch = 0
    keys.clear()
    drag = false
    world.classList.remove('dragging')
    stick.firstElementChild.style.transform = ''
    drive()
  }
  function dist() {
    let [a, b] = [...fingers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  function turn(dx, dy, locked = false) {
    const r = (locked ? 0.00184 : 1.343 / Math.max(380, innerHeight)) * (zoo.focus ? 1.92 : 1)
    const s = zoo.focus ? 1 : -1
    zoo.drag(dx * r * (locked ? 1 : s), dy * r * (locked ? -1 : 1))
  }
  world.addEventListener('pointerdown', (ev) => {
    if (actions.outside() || ev.button === 2 || ev.button === 1) return
    if (document.pointerLockElement === world) return
    world.setPointerCapture(ev.pointerId)
    const { clientX: x, clientY: y } = ev
    if (!fingers.size) shift = 0
    fingers.set(ev.pointerId, { x, y })
    if (fingers.size === 2) {
      pinch = dist()
      shift = Infinity
    }
    world.classList.add('dragging')
  })
  world.addEventListener('pointermove', (ev) => {
    if (document.pointerLockElement === world) {
      turn(ev.movementX, ev.movementY, true)
      return
    }
    if (!fingers.has(ev.pointerId)) {
      if (ev.pointerType === 'mouse' && !zoo.focus && !zoo.busy)
        world.style.cursor = zoo.pick(ev.clientX, ev.clientY) ? 'pointer' : 'grab'
      return
    }
    const p = fingers.get(ev.pointerId)
    const dx = ev.clientX - p.x,
      dy = ev.clientY - p.y
    p.x = ev.clientX
    p.y = ev.clientY
    shift += Math.hypot(dx, dy)
    if (fingers.size > 1) {
      let d = dist()
      if (pinch > 6 && d > 6) zoo.closer(d / pinch)
      pinch = d
    } else if (shift > 3) {
      turn(dx, dy)
      actions.awake()
    }
  })
  function up(ev) {
    if (!fingers.has(ev.pointerId)) return
    fingers.delete(ev.pointerId)
    if (!fingers.size) {
      world.classList.remove('dragging')
      if (shift < 7 && ev.type === 'pointerup') actions.tap(ev.clientX, ev.clientY)
    }
  }
  for (let e of ['pointerup', 'pointercancel', 'lostpointercapture']) world.addEventListener(e, up)
  world.addEventListener(
    'wheel',
    (ev) => {
      if (actions.outside()) return
      ev.preventDefault()
      actions.awake()
      zoo.closer(Math.exp(clamp(-ev.deltaY * (ev.deltaMode ? 17 : 1) * 0.0018, -0.43, 0.43)))
    },
    { passive: false },
  )
  world.addEventListener('contextmenu', (ev) => ev.preventDefault())
  function joystick(ev) {
    let rect = stick.getBoundingClientRect()
    let x = ev.clientX - rect.left - rect.width / 2,
      z = ev.clientY - rect.top - rect.height / 2
    const radius = rect.width * 0.321,
      r = Math.max(radius, Math.hypot(x, z))
    joyX = x / r
    joyZ = -z / r
    stick.firstElementChild.style.transform = 'translate(' + joyX * radius + 'px,' + -joyZ * radius + 'px)'
    drive()
    zoo.move.speed = r > radius * 1.31
  }
  stick.addEventListener('pointerdown', (ev) => {
    ev.preventDefault()
    stick.setPointerCapture((finger = ev.pointerId))
    joystick(ev)
  })
  stick.addEventListener('pointermove', (ev) => {
    if (ev.pointerId === finger) joystick(ev)
  })
  for (let event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    stick.addEventListener(event, (ev) => {
      if (ev.pointerId !== finger) return
      finger = -1
      joyX = joyZ = 0
      drive()
      stick.firstElementChild.style.transform = ''
    })
  const motion = [
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
    'ArrowLeft',
    'ArrowUp',
    'ArrowDown',
    'ArrowRight',
    'KeyQ',
    'KeyE',
    'ShiftLeft',
    'ShiftRight',
  ]
  const nav = {
    KeyM: 'map',
    KeyU: 'places',
    Digit1: 'lens/1',
    Digit2: 'lens/2',
    Digit0: 'lens/0',
    KeyV: 'sky',
    KeyC: 'guide',
    KeyT: 'routes',
    KeyI: 'info',
    KeyL: 'labels',
    KeyB: 'save',
    KeyN: 'evening',
    KeyR: 'reset',
    KeyH: 'clean',
    KeyP: 'camera',
    KeyG: 'fullscreen',
    KeyJ: 'prevA',
    KeyK: 'nextA',
    BracketLeft: 'previous',
    BracketRight: 'next',
    Slash: 'controls',
    Minus: 'out',
    Equal: 'in',
    Enter: 'nearest',
    Space: 'nearest',
    Escape: 'escape',
  }
  document.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return
    let code = ev.code
    if (
      ev.target.closest?.('input,select,textarea,[contenteditable]') ||
      document.querySelector('dialog[open]')
    )
      return
    if (
      ev.target.closest?.('button,a') &&
      ['Space', 'Enter'].includes(code) &&
      ev.target.matches(':focus-visible')
    )
      return
    if (motion.includes(code)) {
      if (ev.repeat) return
      keys.add(code)
      drive()
      if (!code.startsWith('Shift')) ev.preventDefault()
      return
    }
    if (code === 'KeyF') {
      if (document.pointerLockElement) document.exitPointerLock?.()
      else
        try {
          world.requestPointerLock?.()?.catch(() => {})
        } catch {}
    }
    if (nav[code]) {
      ev.preventDefault()
      if (!ev.repeat || code === 'Equal' || code === 'Minus') actions.key(nav[code])
    }
  })
  document.addEventListener('keyup', (ev) => {
    if (keys.delete(ev.code)) drive()
  })
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('resize', () => {
    clear()
    actions.resized()
  })
  world.addEventListener('dblclick', (ev) => ev.preventDefault())
  return clear
}
