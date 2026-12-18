import assert from 'node:assert/strict'
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import ru from '../src/i18n/ru.json' with { type: 'json' }
import uz from '../src/i18n/uz.json' with { type: 'json' }

const serverURL = new URL(process.argv[2] ?? 'http://localhost:4173')
serverURL.searchParams.set('e2e', '1')
const output = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const desktopDirectory = join(output, 'a')
const responsiveDirectory = join(output, 'responsive')
const viewports = [
  { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 844, height: 390 },
  { width: 768, height: 1024 }, { width: 1024, height: 768 },
  { width: 1280, height: 720 }, { width: 1366, height: 768 }, { width: 1920, height: 1080 },
]
const responsiveScenarios = new Set(['empty', 'cuso4-naoh', 'reactions-library'])
const scenarios = [
  { name: 'instructions', reagents: [], waitMs: 0, width: 1280 },
  { name: 'reactions-library', reagents: [], waitMs: 0 },
  { name: 'library-run', reagents: [], waitMs: 3000, width: 1280 },
  { name: 'empty', reagents: [], waitMs: 0 },
  { name: 'cuso4-naoh', reagents: ['cuso4', 'naoh'], waitMs: 4600 },
  { name: 'zn-hcl', reagents: ['Zn', 'hcl'], waitMs: 1500 },
  { name: 'na-h2o', reagents: ['Na', 'h2o'], waitMs: 1000 },
  { name: 'phenolphthalein-naoh', reagents: ['naoh', 'phenolphthalein'], waitMs: 2000 },
  { name: 'fe-s', reagents: ['Fe', 'S'], waitMs: 750, width: 1280 },
  { name: 'uz-cuso4-naoh', reagents: ['cuso4', 'naoh'], waitMs: 4600, language: 'uz' },
]
const formulas = {
  cuso4: ['CuSO4', 'CuSO₄'],
  naoh: ['NaOH', 'NaOH'],
  hcl: ['HCl', 'HCl'],
  h2o: ['H2O', 'H₂O'],
  phenolphthalein: ['Fenolftalein', 'C₂₀H₁₄O₄'],
}

async function launchChromium() {
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH
  if (executablePath) return chromium.launch({ executablePath })

  try {
    return await chromium.launch()
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error
    return chromium.launch({ channel: 'chrome' })
  }
}

async function addThroughCatalog(page, id, messages, touch) {
  const reagentsTab = page.locator('#a-view-tab-reagents')
  if (await reagentsTab.isVisible()) await reagentsTab.click()
  const search = page.getByRole('searchbox')
  const compound = formulas[id]
  if (compound) {
    await page.getByRole('tab', { name: messages.catalog.tabs.compounds, exact: true }).click()
  }
  await search.fill(compound?.[0] ?? id)
  const reagent = page.locator(`[data-a-reagent="${id}"]`)
  if (touch) await reagent.tap()
  else await reagent.click()
}

async function prepareScenario(page, scenario, fallbacks, touch) {
  const language = scenario.language ?? 'ru'
  if (scenario.language) {
    await page.getByRole('button', { name: uz.settings.languages.uz, exact: true }).click()
    await page.locator('.a-lab[lang="uz"]').waitFor()
  }
  const messages = language === 'uz' ? uz : ru
  const contents = page.locator('.a-contents > li')
  if (await contents.count() !== 0) throw new Error('The flask was populated after reload')

  for (const [index, id] of scenario.reagents.entries()) {
    const formula = formulas[id]?.[1] ?? id
    const addedReagent = contents.nth(index).getByText(formula, { exact: true })
    try {
      await addThroughCatalog(page, id, messages, touch)
      await addedReagent.waitFor()
    } catch (error) {
      fallbacks.push({ reagent: id, reason: error.message.split('\n')[0] })
      await page.evaluate((reagent) => window.__kimyolab.add(reagent), id)
      await addedReagent.waitFor()
    }
  }
}

async function prepareReactionLibrary(page, phone) {
  const { title, search, groups, entries } = ru.reactionsLibrary
  const trigger = page.getByRole('button', { name: title, exact: true })
  const library = page.getByRole('dialog', { name: title, exact: true })
  const searchBox = library.getByRole('searchbox', { name: search })

  await trigger.click()
  await library.waitFor()
  const initialFocus = phone ? library.getByRole('button', { name: ru.info.close }) : searchBox
  assert.equal(await initialFocus.evaluate((element) => document.activeElement === element), true)
  assert.deepEqual(await library.getByRole('heading', { level: 3 }).allTextContents(), Object.values(groups))
  assert.equal(await library.locator('.a-library-row').count(), Object.keys(entries).length)
  await initialFocus.press('Escape')
  await library.waitFor({ state: 'hidden' })
  assert.equal(await trigger.evaluate((element) => document.activeElement === element), true)

  await page.evaluate(() => window.__kimyolab.add('Kr'))
  await trigger.click()
  await searchBox.fill('Na[Al(OH)4]')
  assert.equal(await library.locator('.a-library-row').count(), 1)
  await library.getByRole('button', { name: new RegExp(entries['al-naoh-h2o']) }).click()
  await library.waitFor({ state: 'hidden' })
  await assertLibraryRun(page, ['Al', 'NaOH', 'H₂O'], '2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑')

  await trigger.click()
  await searchBox.fill(entries['h2o2-mno2'])
  await searchBox.press('Tab')
  const row = library.getByRole('button', { name: new RegExp(entries['h2o2-mno2']) })
  assert.equal(await row.evaluate((element) => document.activeElement === element), true)
  await row.press('Enter')
  await library.waitFor({ state: 'hidden' })
  await assertLibraryRun(page, ['H₂O₂', 'MnO₂'], '2H₂O₂ —MnO₂→ 2H₂O + O₂↑')

  await page.evaluate(() => window.__kimyolab.clear())
  await trigger.click()
  await library.waitFor()
}

async function assertLibraryRun(page, reactants, expectedEquation) {
  const flask = page.locator('.a-contents strong')
  await flask.nth(reactants.length - 1).waitFor()
  assert.deepEqual(await flask.allTextContents(), reactants)
  assert.equal(await page.locator('.a-teacher .a-equation').textContent(), expectedEquation)
}

async function prepareLibraryRun(page) {
  const { title, search, groups, entries } = ru.reactionsLibrary
  await page.getByRole('button', { name: title, exact: true }).click()
  const library = page.getByRole('dialog', { name: title, exact: true })
  await library.getByRole('searchbox', { name: search }).fill('BaCl2 + H2SO4')
  await library.getByRole('region', { name: groups.precipitates, exact: true })
    .getByRole('button', { name: new RegExp(entries['bacl2-h2so4']) }).click()
  await library.waitFor({ state: 'hidden' })
  await assertLibraryRun(page, ['BaCl₂', 'H₂SO₄'], 'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl')
}

async function measureFrameTime(page) {
  return page.evaluate(() => new Promise((resolve) => {
    let start
    let intervals = 0

    function frame(timestamp) {
      start ??= timestamp
      const elapsed = timestamp - start
      if (elapsed >= 3000) {
        resolve(Number((elapsed / intervals).toFixed(2)))
        return
      }
      intervals += 1
      requestAnimationFrame(frame)
    }

    requestAnimationFrame(frame)
  }))
}

async function verifyHeldTouchScroll(browser) {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  })
  try {
    await context.addInitScript(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }))
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    const touch = await context.newCDPSession(page)
    await page.goto(serverURL.href)
    await page.getByRole('dialog', { name: ru.instructions.title }).getByRole('button', { name: ru.info.close }).tap()
    const more = page.getByRole('button', { name: ru.a.moreSettings })
    await more.tap()
    const menu = page.getByRole('group', { name: ru.a.moreSettings })
    assert.equal(await menu.getByRole('switch').getAttribute('aria-checked'), 'true')
    assert.equal(await page.locator('.a-fullscreen').count(), 0)
    await menu.getByRole('button', { name: ru.settings.languages.uz, exact: true }).tap()
    await page.locator('.a-lab[lang="uz"]').waitFor()
    await page.getByRole('button', { name: uz.settings.languages.ru, exact: true }).tap()
    await menu.getByRole('button', { name: ru.instructions.title }).tap()
    await page.getByRole('dialog', { name: ru.instructions.title }).getByRole('button', { name: ru.info.close }).tap()
    assert.equal(await more.evaluate((element) => document.activeElement === element), true)

    await page.locator('#a-view-tab-reagents').tap()
    const element = page.locator('[data-a-reagent="Na"]')
    const box = await element.boundingBox()
    assert.ok(box && box.width >= 44 && box.height >= 44, 'Element tap target must be at least 44×44 CSS pixels')
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await delay(320)
    for (let offset = 20; offset <= 100; offset += 20) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - offset }] })
    }
    assert.equal(await page.locator('body > .pointer-events-none.fixed.z-50').count(), 0)
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForFunction(() => document.querySelector('#a-catalog-elements').scrollTop > 0)
    assert.equal(await page.locator('.a-contents > li').count(), 0, 'A held touch swipe must scroll without adding a reagent')
    await element.tap()
    assert.deepEqual(await page.locator('.a-contents strong').allTextContents(), ['Na'])
    console.log('Verified held touch scrolling, tap-to-add, compact settings, and reduced-motion defaults')
  } finally {
    await context.close()
  }
}

function measureLayout() {
  const root = document.documentElement
  const clippedText = [...document.querySelectorAll('.a-lab *')].flatMap((element) => {
    if (!(element instanceof HTMLElement) || element.scrollWidth <= element.clientWidth + 1
      || !element.textContent.trim() || element.closest('.sr-only') || !element.getClientRects().length) return []
    const style = getComputedStyle(element)
    if (style.visibility !== 'visible' || style.overflowX !== 'hidden'
      || style.textOverflow.includes('ellipsis') || parseInt(style.webkitLineClamp, 10) > 0) return []
    return [{
      element: element.id ? `#${element.id}` : [element.localName, ...element.classList].join('.'),
      text: element.textContent.replace(/\s+/g, ' ').trim().slice(0, 160),
      clientWidth: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }]
  })
  return {
    scrollbars: {
      vertical: root.scrollHeight > root.clientHeight,
      horizontal: root.scrollWidth > root.clientWidth,
    },
    clippedText,
  }
}

async function captureViewport(browser, viewport) {
  const size = `${viewport.width}x${viewport.height}`
  const touch = viewport.width < 1280
  const phone = touch && (viewport.width < 768 || viewport.height < 480)
  const desktopSet = viewport.width === 1280 || viewport.width === 1920
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: touch, isMobile: phone })
  try {
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    const scenariosReport = {}
    let consoleErrors = []
    page.on('console', (message) => {
      if (message.type() !== 'error') return
      const { url } = message.location()
      consoleErrors.push({ source: 'console', message: message.text(), ...(url && { url }) })
    })
    page.on('pageerror', (error) => {
      consoleErrors.push({ source: 'page', message: error.message })
    })

    const viewportScenarios = scenarios.filter(({ name, width }) =>
      responsiveScenarios.has(name) || (desktopSet && (!width || viewport.width === width)))
    for (const [index, scenario] of viewportScenarios.entries()) {
      consoleErrors = []
      const response = index === 0 ? await page.goto(serverURL.href) : await page.reload()
      if (!response?.ok()) throw new Error(`Failed to load ${serverURL.href} (HTTP ${response?.status()})`)
      await page.locator('.a-lab[lang="ru"]').waitFor()
      await page.evaluate(() => document.fonts.ready)

      const result = { consoleErrors }
      const fallbacks = []
      try {
        const instructions = page.getByRole('dialog', { name: ru.instructions.title })
        if (scenario.name === 'instructions') await instructions.waitFor()
        else if (index === 0) await instructions.getByRole('button', { name: ru.info.close }).click()
        else await instructions.waitFor({ state: 'hidden' })
        await prepareScenario(page, scenario, fallbacks, touch)
        if (scenario.name === 'reactions-library') await prepareReactionLibrary(page, phone)
        if (scenario.name === 'library-run') await prepareLibraryRun(page)
        if (scenario.name === 'fe-s') {
          await page.getByText(ru.instructions.equation, { exact: true }).waitFor()
        }
      } catch (error) {
        result.scenarioError = error.message.split('\n')[0]
        process.exitCode = 1
      }
      if (fallbacks.length) result.uiFallbacks = fallbacks

      const frameTime = scenario.name === 'na-h2o' && !result.scenarioError ? measureFrameTime(page) : null
      await delay(scenario.waitMs)
      const filename = `${size}-${scenario.name}.png`
      const responsiveShot = responsiveScenarios.has(scenario.name)
      const folder = desktopSet ? 'a' : 'responsive'
      const screenshotPath = join(output, folder, filename)
      await page.screenshot({ path: screenshotPath })
      if (desktopSet && responsiveShot) await copyFile(screenshotPath, join(responsiveDirectory, filename))
      Object.assign(result, await page.evaluate(measureLayout))
      if (result.scrollbars.horizontal || (viewport.width >= 1280 && result.scrollbars.vertical)
        || result.clippedText.length || consoleErrors.length || fallbacks.length) {
        process.exitCode = 1
      }
      if (frameTime) result.averageFrameTimeMs = await frameTime
      scenariosReport[scenario.name] = result
      console.log(`Captured ${folder}/${filename}${result.scenarioError ? ' (scenario error)' : ''}`)
    }

    return scenariosReport
  } finally {
    await context.close()
  }
}

const browser = await launchChromium()
try {
  await verifyHeldTouchScroll(browser)
  await Promise.all([desktopDirectory, responsiveDirectory].map((directory) => mkdir(directory, { recursive: true })))
  const report = { a: {}, responsive: {} }
  for (const viewport of viewports) {
    const size = `${viewport.width}x${viewport.height}`
    const results = await captureViewport(browser, viewport)
    if (viewport.width === 1280 || viewport.width === 1920) report.a[size] = results
    report.responsive[size] = Object.fromEntries(Object.entries(results).filter(([name]) => responsiveScenarios.has(name)))
  }
  await Promise.all([
    writeFile(join(output, 'report.json'), `${JSON.stringify(report, null, 2)}\n`),
    writeFile(join(responsiveDirectory, 'report.json'), `${JSON.stringify(report.responsive, null, 2)}\n`),
  ])
} finally {
  await browser.close()
}
