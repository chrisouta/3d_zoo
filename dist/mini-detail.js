import { appendages } from './mini-appendages.js'
import { insects, insectSkin } from './mini-elytra.js'
import { reptiles, scaleSkin, reptileForms } from './mini-reptilia.js'
import { v } from './space.js'
import { fair, finishSkin, skinSpots } from './mini-surface.js'
import { amphibians, amphibianSkin, frogForms } from './mini-amphibia.js'

export function finishMini(rig) {
  const { name, body, raw, w, h, d } = rig
  const profile = amphibians[name] || reptiles[name] || insects[name]
  if (!profile) return
  body.updateWorldMatrix(true, true)
  const inv = body.matrixWorld.clone().invert()
  const span = v(w, h, d)
  const base = []
  raw.traverse((m) => {
    if (m.isMesh) base.push(m)
  })
  base.forEach((m) => {
    fair(m, name)
    const frame = { span, bind: inv.clone().multiply(m.matrixWorld) }
    if (m.isSkinnedMesh) skinSpots(m, frame, name)
    if (reptiles[name]) return scaleSkin(name, m, frame)
    if (insects[name]) return insectSkin(name, m, frame, rig)
    finishSkin(m.material, frame, profile, profile[4], amphibianSkin, 'amphibia')
  })
  if (reptiles[name]) return reptileForms(rig)
  if (insects[name]) return appendages(rig)
  frogForms(rig)
}
