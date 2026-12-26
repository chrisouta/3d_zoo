import { byId } from './collection.js'
import { code } from './delta.js'
import { locales } from './words.js'
import { stopsText } from './stops.js'

export function burrowUI(s, b, icon) {
  const v = s.under,
    l = s.lang
  const txt = (...a) => a[l]
  const btn = (act, symbol, label, kind = '', on) =>
    b(
      act,
      (symbol ? icon(symbol, 18) : '') + '<span>' + label + '</span>',
      label,
      kind,
      on == null ? '' : 'aria-pressed="' + on + '"',
    )
  const tool = (a, i, label, on) =>
    b(a, icon(i, 20), label, 'denTool', on == null ? '' : 'aria-pressed="' + on + '"')
  const e = byId[v.id],
    name = e[locales[l]].animal
  const face = v.mode > 0,
    still = v.static
  const key = face ? 'CAM 0' + v.mode : code(e.zone)
  const title = face ? stopsText.cam[l] + ' 0' + v.mode : stopsText.den[l]
  const hint = still
    ? txt('静态导览', 'Still view', '静止画')
    : face
      ? txt(
          '拖动转向 · 滚轮或双指变焦',
          'Drag to pan · Scroll or pinch to zoom',
          'ドラッグで見回す · ピンチで拡大',
        )
      : txt(
          '拖动环视 · WASD 或摇杆行走',
          'Drag to look · WASD or stick to move',
          'ドラッグで見回す · WASD またはスティックで歩く',
        )
  let phase = v.phase
  const walk =
    phase === 'moving'
      ? btn('denstop', 'Pause', txt('停在这里', 'Stop here', 'ここで停止'))
      : phase === 'glass'
        ? btn('denstart', 'RotateCcw', txt('回到入口', 'To entrance', '入口へ'))
        : phase === 'exit'
          ? btn('denclose', 'ArrowUpRight', stopsText.trail[l])
          : btn('denwalk', 'Footprints', txt('走到窗前', 'Walk to glass', '窓まで歩く'))
  return (
    '<div class="denTop">' +
    btn('denclose', 'ArrowLeft', stopsText.trail[l], 'toLight') +
    '<div class="denTitle"><small>' +
    title +
    '</small><strong>' +
    name +
    '</strong></div>' +
    '<div class="denTools">' +
    (face && !still
      ? tool(
          'denpause',
          v.paused ? 'Play' : 'Pause',
          txt('暂停或继续', 'Pause / play', '一時停止・再生'),
          v.paused,
        )
      : '') +
    tool('camera', 'Camera', txt('保存画面', 'Snapshot', '撮影')) +
    tool('clean', 'EyeOff', txt('收起界面', 'Hide controls', '操作を隠す')) +
    '</div></div>' +
    (face
      ? '<div class="feed"><i></i>' +
        key +
        '　' +
        (still ? hint : txt('模拟监测', 'SIMULATION', 'シミュレーション')) +
        '</div>'
      : '') +
    '<div class="denDeck"><small>' +
    hint +
    '</small><div class="changer">' +
    btn('lens/0', 'Footprints', txt('隧道', 'Tunnel', '通路'), '', !face) +
    [1, 2]
      .map((n) => btn('lens/' + n, 'Scan', txt('镜头 ', 'Cam ', 'カメラ ') + n, '', v.mode === n))
      .join('') +
    '</div></div><div class="denUtility">' +
    (face
      ? btn(
          'thermal',
          v.ir ? 'Sun' : 'Moon',
          v.ir ? txt('彩色', 'Colour', 'カラー') : txt('夜视', 'Night vision', '暗視'),
          '',
          v.ir,
        )
      : still
        ? ''
        : walk) +
    '</div>' +
    (still
      ? ''
      : '<div class="denZoom">' +
        tool('in', 'Plus', txt('放大', 'Zoom in', '拡大')) +
        tool('out', 'Minus', txt('缩小', 'Zoom out', '縮小')) +
        tool('reset', 'RotateCcw', txt('重置', 'Reset', 'リセット')) +
        '</div>')
  )
}
