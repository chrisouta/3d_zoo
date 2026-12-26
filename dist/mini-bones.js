import * as T from './three.module.min.js'
import { sin, abs, event, timing } from './mini-joints.js'

// The five exported armatures disagree on local axes. Convert each correction
// into the joint parent's bind basis once (including any mirrored axes).
// Restore the sampled quaternion before the mixer advances. This is important
// for bones without a keyed track and for consecutive samples at the same time.
export function bonePose(actor, id) {
  const profile = actions[id]
  if (!profile) return null
  const { body, raw, mixer } = actor
  mixer?.setTime(0)
  body.updateWorldMatrix(true, true)
  const inverse = body.matrixWorld.clone().invert()
  const euler = new T.Euler(0, 0, 0, 'YXZ'),
    rot = new T.Matrix4(),
    q = new T.Quaternion()
  const controls = []
  function bone(name) {
    const node = raw.getObjectByName(name)
    const basis = inverse.clone().multiply(node.parent.matrixWorld).setPosition(0, 0, 0)
    const parent = basis.clone().invert()
    const base = node.quaternion.clone()
    controls.push({ node, base })
    return (pitch = 0, yaw = 0, roll = 0) => {
      rot
        .makeRotationFromEuler(euler.set(pitch, yaw, roll))
        .premultiply(parent)
        .multiply(basis)
      node.quaternion.premultiply(q.setFromRotationMatrix(rot).normalize()).normalize()
    }
  }
  const { pose, clock } = profile(bone)
  return (t) => {
    for (const { node, base } of controls) node.quaternion.copy(base)
    if (mixer) {
      mixer.setTime(clock(t))
      for (const { node, base } of controls) base.copy(node.quaternion)
    }
    pose(t)
  }
}

const actions = {
  // The original walking take travels off the narrow log. Keep the four
  // spread feet in their authored rest pose, with the head and tail free.
  tokay(bone) {
    const neck = bone('head001_06'),
      head = bone('head002_07')
    const root = bone('Tail_038'),
      middle = bone('Tail001_039'),
      end = bone('Tail003_041')
    const toes = [
      'frontL_toe_1008_015',
      'frontL_toe_1002_017',
      'frontL_toe_1004_019',
      'frontL_toe_1006_021',
      'frontL_toe_1_023',
    ].map(bone)
    return {
      pose(t) {
        const u = timing(t, 14.73)
        const focus = event(u, 0.28, 0.66, 1.67, 1.32),
          listen = event(u, 6.11, 0.41, 2.38, 1.64)
        neck(-0.086 * focus - 0.037 * listen, -0.231 * focus + 0.281 * listen, 0.034 * focus)
        head(0.051 * focus, -0.043 * focus + 0.051 * listen, 0.087 * listen)
        const flex = (v) => event(v, 1.94, 1.39, 0.71, 2.45) - 0.61 * event(v, 8.35, 1.58, 0.42, 2.14)
        root(0, 0.054 * flex(u))
        middle(0, 0.139 * flex(u - 0.56))
        end(0.039 * abs(flex(u - 1.11)), -0.228 * flex(u - 1.11))
        toes.forEach((move, i) => {
          const lift = event(u, 5.63 + 0.042 * i, 0.203, 0.09, 0.39)
          move(-0.058 * lift, 0, 0.117 * lift)
        })
      },
    }
  },
  house(bone) {
    const head = bone('head001_2'),
      throat = bone('throat_0')
    const bend = bone('tail006_30'),
      tip = bone('tail008_28')
    return {
      clock: (t) => 0.77 * t + 0.197 * sin(1.11 * t),
      pose(t) {
        const u = timing(t, 11.44)
        const see = event(u, 0.39, 0.39, 1.68, 0.74) - 0.87 * event(u, 4.52, 0.38, 2.19, 1.17)
        head(-0.089 * abs(see), 0.236 * see, -0.061 * see)
        throat(0.104 * event(u, 2.43, 0.17, 0.14, 0.31) + 0.032 * sin(t * 4.27))
        const lift = event(u, 5.22, 0.96, 0.46, 1.77)
        bend(0, 0.138 * lift, 0.088 * lift)
        tip(0.029 * lift, 0.279 * event(u, 5.71, 0.89, 0.53, 1.61), 0.106 * lift)
      },
    }
  },
  flying(bone) {
    const neck = bone('head001_2'),
      head = bone('head002_1'),
      throat = bone('throat_0')
    const fan = bone('tail003_33'),
      curve = bone('tail005_31'),
      tip = bone('tail008_28')
    return {
      clock: (t) => 0.662 * t + 0.188 * sin(0.88 * t),
      pose(t) {
        const u = timing(t, 16.54)
        const look = event(u, 0.49, 1.34, 2.49, 2.28),
          duck = event(u, 7.56, 0.84, 1.47, 1.56)
        neck(-0.054 * look, 0.194 * look - 0.112 * duck, -0.071 * look)
        head(-0.031 * look + 0.023 * duck, 0.111 * look - 0.067 * duck, 0.027 * duck)
        throat(0.124 * event(u, 3.8, 0.22, 0.115, 0.29))
        const shift = (v) => event(v, 3.04, 1.13, 1.27, 2.08) - 0.72 * event(v, 10.37, 1.11, 1.49, 1.39)
        fan(0, 0.051 * shift(u))
        curve(0, -0.165 * shift(u - 0.62))
        tip(0, -0.139 * shift(u - 1.25), 0.082 * abs(shift(u - 1.25)))
      },
    }
  },
  bee(bone) {
    const head = bone('BN_Head_08'),
      abdomen = bone('BN_Spine_B_03')
    const left = bone('BN_L_Wing_A_063'),
      right = bone('BN_L_Wing_A(mirrored)_061')
    const l = bone('BN_L_Czolko_A_010'),
      r = bone('BN_R_Czolko_A_019')
    return {
      clock: (t) => 0.856 * t + 0.112 * sin(1.41 * t),
      pose(t) {
        const u = timing(t, 9.71)
        const lower = event(u, 0.42, 0.71, 1.21, 0.72),
          check = event(u, 5.25, 0.4, 0.92, 0.78)
        head(0.241 * lower - 0.082 * check, -0.172 * check + 0.073 * lower)
        abdomen(-0.076 * lower + 0.03 * sin(5.04 * t))
        const open = event(u, 2.43, 0.41, 0.38, 0.38) + 0.71 * event(u, 7.64, 0.26, 0.12, 0.43)
        const flex = event(u, 3.57, 0.14, 0.16, 0.29) * (0.51 + 0.49 * sin(24.1 * t))
        left(0.189 * open + 0.118 * flex, -0.284 * open, 0.082 * open)
        right(0.175 * open + 0.117 * flex, 0.284 * open, -0.082 * open)
        l(0.18 * lower, 0.131 * sin(4.79 * t))
        r(0.24 * lower, -0.19 * sin(5.36 * t + 0.4))
      },
    }
  },
  scorpion(bone) {
    const base = bone('tailSeg1_09'),
      arch = bone('tailSeg3_011'),
      tip = bone('tailSeg5_013')
    const sting = bone('Stringer_014')
    const arms = ['R', 'L'].map((s, i) => ({
      arm: bone('armMid_' + s + '_0' + (16 + i * 5)),
      claw: bone('pincerMain_' + s + '_0' + (18 + i * 5)),
      thumb: bone('pincer_' + s + '_0' + (19 + i * 5)),
    }))
    return {
      clock: (t) => 0.61 * t + 0.21 * sin(0.738 * t),
      pose(t) {
        const u = timing(t, 18.63)
        const curl = (v) => event(v, 2.46, 2.14, 1.54, 2.79)
        base(0.086 * curl(u), 0.111 * curl(u))
        arch(0.218 * curl(u - 0.69), 0, 0.136 * curl(u - 0.69))
        tip(0.206 * curl(u - 1.1))
        sting(0.13 * curl(u - 1.51))
        arms.forEach(({ arm, claw, thumb }, i) => {
          const s = i ? 1 : -1
          const move = event(u, i ? 10.7 : 0.39, 1.08, 1.24, 1.49)
          const open = event(u, i ? 11.64 : 1.55, 0.47, 0.74, 0.56)
          arm(-0.094 * move, -s * 0.098 * move)
          claw(-0.06 * move, -s * 0.144 * move)
          thumb(0, -s * 0.193 * open)
        })
      },
    }
  },
}
