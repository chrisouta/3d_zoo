import { browser, root, watch } from './browser.mjs'
import { writeFile } from 'node:fs/promises'
import { dens } from '../dist/stops.js'
import assert from 'node:assert/strict'
const b = await browser()
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 855 } })
  const errors = watch(page)
  await page.goto(new URL('?lang=zh&quality=high#den/meerkat', root).href)
  await page.waitForFunction(() => window.zoo?.ready && zoo.excursion)
  for (const id of dens) {
    await page.evaluate((id) => {
      location.hash = 'den/' + id
    }, id)
    await page.waitForFunction((id) => zoo.excursion?.id === id, id)
    for (const n of [0, 1, 2]) {
      const pixels = await page.evaluate((n) => {
        const d = zoo.excursion
        d.change(n)
        d.draw(0.032)
        return zoo.stage.renderer.domElement.toDataURL('image/webp', 0.917).split(',')[1]
      }, n)
      assert(pixels.length > 10000)
      await writeFile(
        new URL('../dist/views/den-' + id + '-' + n + '.webp', import.meta.url),
        Buffer.from(pixels, 'base64'),
      )
    }
    console.log(id)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
