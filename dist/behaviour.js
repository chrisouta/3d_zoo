import { forest } from './forest-motion.js'
import { bird } from './plumage.js'
import { nativeMotion } from './performance.js'
import { carnivore } from './prowl.js'
import { grazer } from './browsers.js'
export function arrangeBehaviour(r) {
  if (r.mixer && r.name !== 'bison' && r.name !== 'chick') return nativeMotion(r)
  return grazer(r) || carnivore(r) || bird(r) || forest(r)
}
