import { browser, root, watch } from './browser.mjs'
import assert from 'node:assert/strict'
import { byId, exhibits } from '../dist/collection.js'
import { circuit, code, hamlets, HUB, publicId, walkMetres } from '../dist/delta.js'
import { areas } from '../dist/plan.js'
import { locales, terms, voices } from '../dist/words.js'

assert.equal(exhibits.length, 200)
assert.equal(new Set(exhibits.map((e) => e.latin)).size, exhibits.length)
assert.equal(publicId(HUB), 13, 'Keep the original Lake Pavilion bookmark')
assert.deepEqual([hamlets.length, circuit.length, new Set(circuit).size], [5, 21, 21])

const b = await browser()
const errors = []
const device = { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } }
async function visit(path, mobile = false, still = false) {
  const page = await b.newPage(
    mobile ? device : { viewport: { width: 1344, height: 791 }, acceptDownloads: true },
  )
  errors.push(watch(page))
  await page.goto(new URL(path, root).href)
  await page.waitForFunction(() => window.zoo?.ready)
  assert.equal(await page.evaluate(() => !!zoo.static), still)
  await page.locator('#ui.ready').waitFor()
  return page
}
const act = (p, label) => p.locator('[data-action="' + label + '"]:visible').first()
const pin = (p, zone) => p.locator('#modal .stopPin[data-choose="' + zone + '"]')
async function expectScene(p, i, id = null) {
  await p.waitForFunction(
    ([i, id]) => !zoo.busy && !zoo.sky && !zoo.journey && zoo.zone === i && (zoo.focus?.id || null) === id,
    [i, id],
  )
  assert.equal(new URL(p.url()).hash, id ? '#animal/' + id : '#zone/' + publicId(i))
}
async function checkMap(p, lang, zone) {
  const l = locales.indexOf(lang)
  await p.locator('#modal .atlas').waitFor()
  assert.equal(await p.locator('html').getAttribute('lang'), voices[l])
  assert.deepEqual(await p.locator('.mapLegend b').allTextContents(), [
    String(hamlets.length),
    String(circuit.length),
    String(exhibits.length),
    (walkMetres / 1000).toFixed(2) + ' km',
  ])
  const labels = await p
    .locator('#modal .stopPin')
    .evaluateAll((pins) => pins.map((el) => [Number(el.dataset.choose), el.getAttribute('aria-label')]))
  assert.deepEqual(
    labels,
    [...circuit, HUB].map((i) => [i, code(i) + ' ' + (areas[i]?.title[l] || terms.centre[l])]),
  )
  assert.equal(await pin(p, zone).getAttribute('aria-pressed'), 'true')
  assert.ok(await p.locator('.mapPanel').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
}
async function checkSelection(p, lang, zone) {
  assert.equal(await pin(p, zone).getAttribute('aria-pressed'), 'true')
  const info = p.locator('#modal .mapInfo')
  assert.equal(await info.locator('.areaCount').textContent(), code(zone))
  const l = locales.indexOf(lang)
  assert.equal(await info.locator('h2').textContent(), areas[zone]?.title[l] || terms.centre[l])
  assert.deepEqual(
    await info.locator('.animalRow').evaluateAll((rows) => rows.map((el) => el.dataset.action)),
    (areas[zone]?.items || []).map((e) => 'see/' + e.id),
  )
}
async function walk() {
  const p = await visit('?lang=en#tour/2')
  await expectScene(p, 4, 'poison')
  for (const rate of [0.5, 0.25, 1]) {
    await act(p, 'playback').click()
    assert.equal(await p.evaluate(() => zoo.playback), rate)
    assert.equal(await act(p, 'playback').innerText(), rate + '×')
  }
  await act(p, 'hold').click()
  assert.equal(await p.evaluate(() => zoo.still), true)
  await act(p, 'hold').click()
  assert.equal(await p.evaluate(() => zoo.still), false)
  assert.equal(await p.locator('.routeNow b').innerText(), 'Small wonders')
  await act(p, 'tourNext').click()
  await expectScene(p, 4, 'fringe')
  await act(p, 'back').click()
  await expectScene(p, 4)
  await p.keyboard.press('m')
  await checkMap(p, 'en', 4)
  await pin(p, 17).press('Enter')
  await checkSelection(p, 'en', 17)
  await pin(p, 5).click()
  await checkSelection(p, 'en', 5)
  await act(p, 'visit/5').click()
  await expectScene(p, 5)
  await act(p, 'guide').click()
  assert.equal(await p.locator('.tile').count(), exhibits.length)
  await p.locator('#zoneFilter').selectOption('18')
  assert.equal(await p.locator('.tile').count(), areas[18].items.length)
  await p.locator('#zoneFilter').selectOption('-1')
  await p.locator('#search').fill('Habronattus')
  assert.equal(await p.locator('.tile').count(), 1)
  await act(p, 'see/jumping').click()
  await expectScene(p, 5, 'jumping')
  await act(p, 'scale').click()
  await p.locator('#compareWith').selectOption('ant')
  assert.equal(await p.locator('#compareWith optgroup option').count(), exhibits.length - 1)
  await p.waitForFunction(() => document.querySelector('#compareKey')?.textContent.includes('Leafcutter'))
  await p.keyboard.press('Escape')
  await act(p, 'photo').click()
  await p.waitForFunction(() => document.querySelector('#modal img')?.naturalWidth > 300)
  await p.keyboard.press('Escape')
  await act(p, 'save').click()
  await act(p, 'language').click()
  await act(p, 'lang/2').click()
  await p.waitForFunction(() => document.documentElement.lang === 'ja-JP')
  assert.equal(await p.locator('#inspector h1').textContent(), byId.jumping.ja.animal)
  await act(p, 'settings').click()
  assert.ok((await p.locator('#popover a').first().getAttribute('href')).endsWith('?lang=ja'))
  await act(p, 'dusk').click()
  await act(p, 'freeze').click()
  assert.ok(await p.evaluate(() => zoo.still && zoo.evening))
  await act(p, 'popupClose').click()
  const file = p.waitForEvent('download')
  await act(p, 'camera').click()
  const snapshot = await file
  assert.equal(snapshot.suggestedFilename(), 'Wild-Isle-jumping.png')
  assert.equal(await snapshot.failure(), null)
  await p.reload()
  await p.waitForFunction(() => window.zoo?.ready)
  assert.equal(await p.locator('.inspectorActions .saved').count(), 1)
  await act(p, 'guide').click()
  await act(p, 'filter/starred').click()
  assert.deepEqual(await p.locator('.tile strong').allTextContents(), [byId.jumping.en.animal])
  await p.close()
  console.log('Tours, map, search, scale, photo, saving, language and screenshot')
}
async function navigate() {
  const p = await visit('?lang=en&aerial#zone/13')
  const sectors = p.locator('#skyPins [data-action^="sector/"]')
  await sectors.first().waitFor()
  assert.deepEqual(
    await sectors.locator('span').allTextContents(),
    hamlets.map((h) => h.name[1]),
  )
  const radius = await p.evaluate(() => zoo.sky.r)
  await act(p, 'in').click()
  await p.waitForFunction((r) => zoo.sky.r < r, radius)
  await act(p, 'reset').click()
  await p.waitForFunction((r) => zoo.sky.r === r, radius)
  await act(p, 'sector/3').click()
  await act(p, 'allSky').waitFor()
  assert.deepEqual(await p.locator('#skyPins .skyTag b').allTextContents(), hamlets[3].ids.map(code))
  await act(p, 'allSky').click()
  await act(p, 'sector/3').click()
  await act(p, 'visit/17').click()
  await expectScene(p, 17)

  // Cross a district boundary in walking order, which differs from the URL numbering.
  await act(p, 'previous').click()
  await expectScene(p, 4)
  await act(p, 'next').click()
  await expectScene(p, 17)
  await p.locator('.compassBtn').click()
  await pin(p, 12).click()
  await checkSelection(p, 'en', 12)
  const distance = parseInt(await p.locator('.walkBtn small').textContent(), 10)
  assert.ok(distance > 100)
  await act(p, 'travel/12').click()
  await p.waitForFunction(() => zoo.journey?.progress > 0)
  assert.equal(await p.evaluate(() => Math.ceil(zoo.journey.length)), distance)
  for (const speed of [2, 4, 1]) {
    await act(p, 'pace').click()
    assert.equal(await p.evaluate(() => zoo.journey.speed), speed)
  }
  await p.waitForFunction(
    (d) =>
      Number(document.querySelector('#remain').textContent) < d &&
      parseFloat(document.querySelector('#walkingBar').style.width) > 0,
    distance,
  )
  await act(p, 'halt').click()
  assert.ok(await p.evaluate(() => !zoo.journey && !document.body.classList.contains('roaming')))
  await p.keyboard.press('v')
  await sectors.first().waitFor()
  await p.keyboard.press('Escape')
  await p.waitForFunction(() => !zoo.sky)
  await p.close()
  console.log('Aerial view, regions, trail order, route distance, walking speed and stop')
}
async function fingers() {
  const p = await visit('?lang=zh', true)
  const c = await p.context().newCDPSession(p)
  const touch = (type, ...points) =>
    c.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id: id + 1, radiusX: 4, radiusY: 4 })),
    })
  const start = await p.evaluate(() => zoo.pos.toArray())
  const rect = await p.locator('#stick').boundingBox()
  assert(rect)
  const x = rect.x + rect.width * 0.5,
    y = rect.y + rect.height * 0.5
  await touch('Start', [x, y])
  await touch('Move', [x + 39, y])
  await p.waitForFunction((pos) => Math.hypot(zoo.pos.x - pos[0], zoo.pos.z - pos[2]) > 0.61, start)
  await touch('End')
  await p.waitForFunction(() => !zoo.move.x && !zoo.move.z)
  const yaw = await p.evaluate(() => zoo.heading)
  await touch('Start', [150, 330])
  await touch('Move', [254, 317])
  await touch('End')
  await p.waitForFunction((y) => Math.abs(zoo.heading - y) > 0.051, yaw)
  await act(p, 'guide').tap()
  await p.locator('#search').fill('切叶蚁')
  await act(p, 'see/ant').tap()
  await expectScene(p, 5, 'ant')
  await act(p, 'hold').tap()
  assert.equal(await p.evaluate(() => zoo.still), true)
  await act(p, 'playback').tap()
  assert.deepEqual(await p.evaluate(() => [zoo.still, zoo.playback]), [false, 0.5])
  await touch('Start', [130, 278], [234, 278])
  await touch('Move', [90, 278], [277, 278])
  await touch('End')
  await p.waitForFunction(() => zoo.zoom > 1.24)
  await act(p, 'reset').tap()
  await p.waitForFunction(() => Math.abs(zoo.zoom - 1) < 0.01)
  await act(p, 'info').tap()
  await p.waitForSelector('.miniCard')
  await act(p, 'back').tap()
  await expectScene(p, 5)
  await act(p, 'map').tap()
  await checkMap(p, 'zh', 5)
  await pin(p, 18).tap()
  await checkSelection(p, 'zh', 18)
  await act(p, 'travel/18').tap()
  await p.waitForFunction(() => zoo.journey?.target === 18 && zoo.journey.progress > 0)
  await act(p.locator('#excursion'), 'visit/18').tap()
  await expectScene(p, 18)
  await act(p, 'station').tap()
  await act(p.locator('#station'), 'see/joro').tap()
  await expectScene(p, 18, 'joro')
  assert.equal(await p.locator('#inspector h1').textContent(), byId.joro.zh.animal)
  await act(p, 'map').tap()
  await p.locator('.mapSky').tap()
  await act(p, 'sector/3').tap()
  await act(p, 'visit/17').tap()
  await expectScene(p, 17)
  await p.close()
  console.log('Touch stick, drag, pinch, reset, fold, walk shortcut, station and aerial view')
}
async function checkStill(p, name) {
  await p.waitForFunction((name) => {
    const img = document.querySelector('#arrival')
    return img.currentSrc.endsWith('/views/' + name + '.webp') && img.complete && img.naturalWidth > 0
  }, name)
}
async function fallback() {
  const p = await visit('?stills&lang=ja#animal/bluewhale', true, true)
  await expectScene(p, 7, 'bluewhale')
  await checkStill(p, 'bluewhale')
  assert.equal(await p.locator('.playback').count(), 0)
  await act(p, 'back').tap()
  await expectScene(p, 7)
  await act(p, 'map').tap()
  await checkMap(p, 'ja', 7)
  await pin(p, HUB).tap()
  await checkSelection(p, 'ja', HUB)
  assert.equal(await p.locator('#modal .walkBtn, #modal .mapSky').count(), 0)
  await act(p, 'visit/' + HUB).tap()
  await expectScene(p, HUB)
  await checkStill(p, 'zone-' + HUB)
  await p.goto(new URL('?stills&lang=ja#zone/14', root).href)
  await expectScene(p, 12)
  await checkStill(p, 'zone-12')
  await p.close()
  console.log('Static deep links, observation windows and Lake Pavilion')
}
async function all() {
  const p = await visit('?lang=zh')
  for (const { id, zone, zh } of exhibits) {
    await p.evaluate(([zone, id]) => zoo.go(zone, id), [zone, id])
    await p.waitForFunction(() => !zoo.busy && !zoo.transitioning)
    const report = await p.evaluate(() => {
      zoo.draw(0.05)
      const e = zoo.focus
      if (!e) return null
      const { x, y, z } = zoo.project(e.position())
      const card = document.querySelector('.fieldCard').getBoundingClientRect()
      let meshes = 0
      e.pivot.traverseVisible((part) => {
        if (part.isMesh && part.geometry.attributes.position?.count) meshes++
      })
      for (let parent = e.pivot.parent; parent; parent = parent.parent) {
        if (!parent.visible) meshes = 0
      }
      return {
        id: e.id,
        name: document.querySelector('#inspector h1')?.textContent,
        onScreen: x > 0 && x < card.left && y > 0 && y < innerHeight && z > -1 && z < 1,
        meshes,
        scale: zoo.pixelsPerMetre,
        zones: zoo.zones.live.size,
        triangles: zoo.stats.triangles,
      }
    })
    const detail = id + ' ' + JSON.stringify(report)
    assert.equal(report?.id, id, detail)
    assert.equal(report.name, zh.animal, detail)
    assert.ok(report.onScreen && report.meshes > 0 && report.triangles > 0, detail)
    assert.ok(report.scale > 0 && Number.isFinite(report.scale) && report.zones <= 3, detail)
  }
  await p.close()
  console.log('GPU views for all ' + exhibits.length + ' exhibits')
}
async function books() {
  for (const [l, lang] of locales.entries()) {
    const p = await b.newPage({ viewport: { width: 1080, height: 820 } })
    errors.push(watch(p))
    await p.emulateMedia({ media: 'print' })
    await p.goto(new URL('guidebook.html?lang=' + lang, root).href)
    await p.waitForFunction(() => window.outline)
    const info = await p.evaluate(async () => {
      await document.fonts.ready
      // Print pages hold hundreds of photographs. Decode each file once, a few
      // at a time. Chromium rejects valid images when all of them decode together.
      const files = [...new Map([...document.images].map((img) => [img.currentSrc || img.src, img])).values()]
      await Promise.all(
        Array.from({ length: 4 }, async () => {
          while (files.length) await files.pop().decode()
        }),
      )
      const pages = [...document.querySelectorAll('section')]
      const entries = [...document.querySelectorAll('article.entry')]
      const links = [...document.links].filter((a) => /^#(zone|animal|tour)\//.test(a.hash))
      return {
        lang: document.documentElement.lang,
        pages: pages.length,
        outline: window.outline.length,
        animals: entries.map((article) => {
          const name = article.querySelector('h3 a')
          return [name.hash, name.textContent]
        }),
        zones: [...new Set(links.filter((a) => a.hash.startsWith('#zone/')).map((a) => a.hash))].sort(),
        languages: [...new Set(links.map((a) => new URL(a.href).searchParams.get('lang')))],
        overflow: pages
          .filter((s) => s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1)
          .map((s) => s.dataset.page),
      }
    })
    assert.equal(info.lang, voices[l])
    assert.equal(info.pages, info.outline, lang)
    assert.equal(info.animals.length, exhibits.length, lang)
    assert.deepEqual(
      new Map(info.animals),
      new Map(exhibits.map((e) => ['#animal/' + e.id, e[lang].animal])),
      lang,
    )
    assert.deepEqual(info.zones, [...circuit, HUB].map((i) => '#zone/' + publicId(i)).sort(), lang)
    assert.deepEqual(info.languages, [lang])
    assert.deepEqual(info.overflow, [], lang + ' print overflow')
    await p.close()
    console.log(lang, info.pages, 'print pages and', info.animals.length, 'animal links')
  }
}
try {
  for (const test of [walk, navigate, fingers, fallback]) await test()
  if (process.argv.includes('--all')) await all()
  await books()
  assert.deepEqual(errors.flat(), [])
} finally {
  if (errors.flat().length) console.error(errors.flat().slice(0, 6))
  await b.close()
}
