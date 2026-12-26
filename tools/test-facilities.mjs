import { browser, root, watch } from './browser.mjs'
import { dens, counters } from '../dist/stops.js'
import assert from 'node:assert/strict'
const b = await browser()
const all = []
async function tour(device, url) {
  const p = await b.newPage(device)
  const errors = watch(p)
  all.push(errors)
  const act = (x) =>
    p
      .locator('[data-action="' + x + '"]:visible')
      .first()
      .click()
  const key = (k) => p.keyboard.press(k)
  const screen = async (tag) => {
    await p.waitForFunction((h) => location.hash === '#' + h && !zoo.busy, tag)
  }
  await p.goto(new URL(url, root).href)
  await p.waitForFunction(() => window.zoo?.ready)
  const still = await p.evaluate(() => !!zoo.static)
  assert.equal(still, url.includes('stills'))
  if (still) {
    for (const id of dens) {
      await p.evaluate((id) => {
        location.hash = 'den/' + id
      }, id)
      for (let j = 0; j < 3; j++) {
        if (j) await act('lens/' + j)
        await p.waitForFunction(
          (src) => {
            let img = document.querySelector('#burrowStill')
            return img?.naturalWidth && img.src.endsWith(src)
          },
          'den-' + id + '-' + j + '.webp',
        )
      }
      await act('denclose')
    }
    await act('places')
    await act('shop/W')
  } else {
    await act('map')
    await act('spotMap')
    assert.equal(await p.locator('.amenityPin').count(), 10)
    await p.locator('.amenityPin[data-action="den/meerkat"]').click()
    for (const id of dens) {
      if (id !== dens[0]) {
        await act('places')
        await act('den/' + id)
      }
      await screen('den/' + id)
      await p.waitForFunction(() => zoo.excursion?.phase === 'path')
      if (id === 'meerkat') {
        await p.keyboard.down('w')
        await p.waitForFunction(() => zoo.excursion.walk.z < 4.96)
        await p.keyboard.up('w')
        await act('denwalk')
        await p.waitForFunction(() => zoo.excursion.phase === 'glass')
        assert((await p.evaluate(() => zoo.excursion.walk.z)) < 2)
      }
      await act('lens/1')
      await screen('den/' + id + '/1')
      await act('thermal')
      await p.waitForSelector('body.denNight')
      await act('denpause')
      assert(await p.evaluate(() => zoo.excursion.paused))
      await act('denpause')
      await act('lens/2')
      await screen('den/' + id + '/2')
      await act('lens/0')
      await act('denclose')
      await p.waitForFunction(() => !zoo.excursion)
      await p.evaluate(() => zoo.draw(0))
      assert.equal(await p.evaluate(() => zoo.pick(innerWidth / 2, innerHeight / 2)?.id), 'den/' + id)
      console.log('Tunnel, camera pair and exit', id)
    }
    await act('places')
    await p.selectOption('#readerZone', '14')
    await act('screen/14')
    await screen('screen/14')
    await p.waitForFunction(() => zoo.pick(innerWidth / 2, innerHeight / 2)?.id === 'talk/14')
    await p.locator('#world').click({ force: true })
    await p.waitForSelector('dialog.talk[open]')
    await act('take')
    await act('collection/cards')
    assert.equal(await p.locator('.slips .slip').count(), 1)
    await p.locator('.slips .slip').click()
    await act('page/1')
    await act('page/-1')
    await act('close')
    for (const k of Object.keys(counters)) {
      await act('places')
      await act('shop/' + k)
      await screen('shop/' + k)
      await p.waitForFunction((k) => zoo.pick(innerWidth / 2, innerHeight / 2)?.id === 'menu/' + k, k)
      await p.locator('#world').click({ force: true })
      if (k !== 'X') {
        await act('order/0')
        await act('leaveStore')
        await act('finish')
      }
      console.log('Shop', k)
    }
  }
  await act('order/2')
  await act('leaveStore')
  await act('finish')
  assert.equal(await p.locator('#provisions button').count(), 0)
  if (!still) {
    await p.reload()
    await p.waitForFunction(() => window.zoo?.ready)
    await act('places')
    await act('collection/cards')
    assert.equal(await p.locator('.slips .slip').count(), 1)
  }
  await p.close()
  assert.deepEqual(errors, [])
}
try {
  await tour({ viewport: { width: 1344, height: 790 } }, '?lang=zh')
  await tour(
    { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } },
    '?lang=en&quality=low',
  )
  await tour({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 720 } }, '?lang=ja&stills')
  console.log('Desktop, mobile and static facilities checked')
} finally {
  for (const errors of all) if (errors.length) console.log(errors)
  await b.close()
}
