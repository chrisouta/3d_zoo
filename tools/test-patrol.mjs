import assert from 'node:assert/strict'
import { HUB, bridges, projection } from '../dist/delta.js'
import { patrols } from '../dist/trail-patrol.js'

// Run against the same path constraints as the walking camera, without WebGL.
globalThis.matchMedia = () => ({ matches: false })
globalThis.innerWidth = 1366
const { onPath } = await import('../dist/navigation.js')
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y)

assert.equal(new Set(patrols.map((p) => p.id)).size, patrols.length)
const covered = new Set()
let count = 0
for (const patrol of patrols) {
  const { id, role, length, at } = patrol
  const path = id.split('-')[0]
  assert.ok(length > 5 && length < 90, id)
  assert.ok(role === 'ranger' || role === 'walker')
  assert.deepEqual(at(-1), at(0))
  assert.deepEqual(at(length + 1), at(length))
  const steps = Math.ceil(length / 0.1)
  let previous
  for (let i = 0; i <= steps; i++) {
    const d = (length * i) / steps
    const a = at(d),
      b = at(d, 0.74)
    assert.ok(Math.abs(distance(a, b) - 0.74) < 0.02, id + ' companion')
    if (previous) assert.ok(Math.abs(distance(previous, a) - length / steps) < 0.001, id + ' stride')
    previous = a
    for (const point of [a, b]) {
      const { x, y, z } = point
      const t = onPath(point)
      const where = id + ' at ' + d.toFixed(2) + ' m'
      assert.equal(t.zone, HUB, where)
      assert.equal(t.path, path, where)
      assert.ok(Math.hypot(t.position.x - x, t.position.z - z) < 0.001, where + ' obstruction')
      if (path === 'W') {
        // Keep clear of the compass, tables, signs, piers and planting bays.
        assert.ok(Math.hypot(x, z) > 4.4 && Math.hypot(x, z) < 8, where)
        assert.ok(x > -3, where)
        assert.ok(Math.abs(y - 0.048) < 0.0001, where)
      } else {
        const q = projection(x, z)
        assert.ok(Math.abs(y + 1.65 - t.position.y) < 0.015, where + ' deck')
        assert.ok(q.dist > 0.66 && q.dist < 1.6, where + ' rail')
        assert.ok(q.at > 8 && q.part.path.length - q.at > 8, where + ' landing')
      }
      covered.add(t.path)
      count++
    }
  }
}
assert.deepEqual(covered, new Set(['W', ...bridges.map((b) => b.id)]))
console.log(
  'Pavilion and ' + bridges.length + ' bridges, ' + patrols.length + ' routes, ' + count + ' positions OK',
)
