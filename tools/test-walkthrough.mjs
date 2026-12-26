import assert from 'node:assert/strict'
import { browser, root, watch } from './browser.mjs'
import { dens } from '../dist/stops.js'
import { publicId } from '../dist/delta.js'
import { byId } from '../dist/collection.js'

async function keeper(page) {
  const point = await page.evaluate(() => {
    let pos
    zoo.zones.get(0).arch.traverseVisible((node) => {
      if (node.userData.resident?.role === 'ranger') {
        const centre = zoo.pos.clone().setFromMatrixPosition(node.matrixWorld)
        centre.y += 1.2
        pos = zoo.project(centre)
      }
    })
    if (!pos || zoo.pick(pos.x, pos.y)?.id !== 'resident/ranger') return null
    return pos
  })
  assert(point, 'A1 keeper is in the opening view')
  await page.mouse.click(point.x, point.y)
  await page.locator('#message.show').filter({ hasText: '饲养员' }).waitFor()
  console.log('A1 keeper responds to a click')
}

// Keep a single continuous press through each doorway. Re-pressing or
// assigning zoo.move directly would hide a lost pointer capture on the stairs.
async function controls(page, mobile) {
  if (!mobile)
    return async (active, fast) => {
      if (active) {
        if (fast) await page.keyboard.down('Shift')
        await page.keyboard.down('w')
      } else {
        await page.keyboard.up('w')
        await page.keyboard.up('Shift')
      }
    }
  const c = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) =>
    c.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
  return async (active) => {
    if (!active) return touch('End')
    const rect = await page.locator('#stick').boundingBox()
    assert(rect)
    const x = rect.x + 0.5 * rect.width,
      y = rect.y + 0.5 * rect.height
    await touch('Start', { x, y, id: 1 })
    await touch('Move', { x, y: y - 0.54 * rect.width, id: 1 })
  }
}
async function roundtrip(p, id, drive, mobile) {
  await p.evaluate((id) => {
    location.hash = 'entrance/' + id
  }, id)
  await p.waitForFunction((id) => {
    const gate = zoo.zones.get(zoo.zone)?.portal
    return (
      !zoo.busy &&
      !zoo.excursion &&
      location.hash === '#entrance/' + id &&
      gate?.id === id &&
      gate.inside &&
      !!document.querySelector('[data-id="den/' + id + '"]')
    )
  }, id)
  const zone = byId[id].zone
  const outside = () =>
    p.evaluate(() => {
      const gate = zoo.zones.get(zoo.zone).portal
      return gate.group.worldToLocal(zoo.pos.clone()).z
    })
  assert((await outside()) > 1)
  await drive(true, id !== 'meerkat')
  await p.waitForFunction(() => zoo.excursion?.walk.z > 11)
  assert.equal(await p.evaluate(() => zoo.excursion.id), id)
  assert.equal(new URL(p.url()).hash, '#den/' + id)
  await p.waitForFunction(() => zoo.excursion?.walk.z < 9.5)
  assert.equal(await p.evaluate(() => zoo.excursion.phase), 'path')
  assert(await p.evaluate(() => zoo.excursion.camera.position.y < 0.7))
  await p.waitForFunction(() => zoo.excursion?.walk.z < 1.9)
  await drive(false)
  await p.waitForFunction(() => !zoo.move.z)
  assert(
    await p.evaluate(
      () => zoo.excursion.walk.z >= 1.55 && zoo.excursion.phase === 'glass' && !zoo.excursion.mode,
    ),
  )
  await p.evaluate(() => zoo.excursion.drag(Math.PI, 0))
  await drive(true, true)
  await p.waitForFunction(() => zoo.excursion?.phase === 'exit' && zoo.excursion.walk.z > 11.5)
  assert(await p.evaluate(() => zoo.excursion.camera.position.y > 1.18))
  await p.waitForFunction(() => !zoo.excursion)
  await p.waitForFunction(() => {
    const gate = zoo.zones.get(zoo.zone).portal
    return gate.group.worldToLocal(zoo.pos.clone()).z > 1.4
  })
  await drive(false)
  await p.waitForFunction(() => !zoo.move.z)
  assert.equal(new URL(p.url()).hash, '#zone/' + publicId(zone))
  assert.equal(await p.evaluate(() => zoo.zone), zone)
  assert.equal(await p.locator('body.underground').count(), 0)
  assert(await p.locator('#inside').isHidden())
  console.log(mobile ? 'Touch' : 'Keyboard', id, 'walked down to the glass and back out')
}
const b = await browser()
try {
  for (const mobile of [false, true]) {
    const page = await b.newPage(
      mobile
        ? { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
        : { viewport: { width: 1380, height: 824 } },
    )
    const errors = watch(page)
    page.setDefaultTimeout(22000)
    try {
      await page.goto(new URL('?lang=zh', root).href)
      await page.waitForFunction(() => window.zoo?.ready)
      assert.equal(await page.evaluate(() => !!zoo.static), false)
      if (!mobile) await keeper(page)
      const drive = await controls(page, mobile)
      for (const id of mobile ? ['meerkat'] : dens) await roundtrip(page, id, drive, mobile)
      assert.deepEqual(errors, [])
    } catch (e) {
      console.error(
        await page.evaluate(() => [
          location.hash,
          zoo.zone,
          zoo.move,
          zoo.excursion?.phase,
          zoo.excursion?.walk,
          zoo.zones.get(zoo.zone)?.portal?.group.worldToLocal(zoo.pos.clone()).toArray(),
        ]),
        errors.slice(0, 3),
      )
      throw e
    } finally {
      await page.close()
    }
  }
} finally {
  await b.close()
}
