import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import ru from '../src/i18n/ru.json' with { type: 'json' }
import uz from '../src/i18n/uz.json' with { type: 'json' }

const serverURL = new URL(process.argv[2] ?? 'http://localhost:4173')
const output = fileURLToPath(new URL('../docs/screenshots/', import.meta.url))
const viewports = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]
const scenarios = [
  { name: 'empty', reagents: [], waitMs: 0 },
  { name: 'cuso4-naoh', reagents: ['cuso4', 'naoh'], waitMs: 3500, designAWaitMs: 4600 },
  { name: 'zn-hcl', reagents: ['Zn', 'hcl'], waitMs: 1500 },
  { name: 'na-h2o', reagents: ['Na', 'h2o'], waitMs: 1000 },
  { name: 'phenolphthalein-naoh', reagents: ['naoh', 'phenolphthalein'], waitMs: 2000 },
  { name: 'uz-cuso4-naoh', reagents: ['cuso4', 'naoh'], waitMs: 3500, designAWaitMs: 4600, language: 'uz' },
]
const formulas = {
  cuso4: ['CuSO4', 'CuSO₄'],
  naoh: ['NaOH', 'NaOH'],
  hcl: ['HCl', 'HCl'],
  h2o: ['H2O', 'H₂O'],
  phenolphthalein: ['Fenolftalein', 'C₂₀H₁₄O₄'],
}
const atomicNumbers = { Na: 11, Zn: 30 }
const controls = {
  a: { root: '.a-lab', contents: '.a-contents > li', compoundsTab: 'tab' },
  b: { root: '.b-lab', contents: '.b-contents-list > li', compoundsTab: 'button' },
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

async function addThroughCatalog(page, design, id, messages) {
  const search = page.getByRole('searchbox')
  if (id in atomicNumbers) {
    if (design === 'a') {
      await search.fill(id)
      await page.locator(`[data-a-reagent="${id}"]`).click()
      await page.getByRole('button', { name: messages.a.add, exact: true }).click()
    } else {
      await page.locator(`[data-atomic="${atomicNumbers[id]}"]`).click()
    }
    return
  }

  const [query, formula] = formulas[id]
  await page.getByRole(controls[design].compoundsTab, { name: messages.catalog.tabs.compounds, exact: true }).click()
  await search.fill(query)
  const result = design === 'a'
    ? page.locator(`[data-a-reagent="${id}"]`)
    : page.locator('.b-compound').filter({ has: page.getByText(formula, { exact: true }) })
  await result.click()
}

async function prepareScenario(page, design, scenario, fallbacks) {
  const language = scenario.language ?? 'ru'
  if (scenario.language) {
    await page.getByRole('button', { name: uz.settings.languages.uz, exact: true }).click()
    await page.locator(`${controls[design].root}[lang="uz"]`).waitFor()
  }
  const messages = language === 'uz' ? uz : ru
  const contents = page.locator(controls[design].contents)
  if (await contents.count() !== 0) throw new Error('The flask was populated after reload')

  for (const [index, id] of scenario.reagents.entries()) {
    const formula = formulas[id]?.[1] ?? id
    const addedReagent = contents.nth(index).getByText(formula, { exact: true })
    try {
      await addThroughCatalog(page, design, id, messages)
      await addedReagent.waitFor()
    } catch (error) {
      fallbacks.push({ reagent: id, reason: error.message.split('\n')[0] })
      await page.evaluate((reagent) => window.__kimyolab.add(reagent), id)
      await addedReagent.waitFor()
    }
  }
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

async function captureViewport(browser, design, viewport, directory) {
  const url = new URL(serverURL)
  url.searchParams.set('design', design)
  url.searchParams.set('e2e', '1')
  const size = `${viewport.width}x${viewport.height}`
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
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

    for (const scenario of scenarios) {
      consoleErrors = []
      const response = scenario === scenarios[0] ? await page.goto(url.href) : await page.reload()
      if (!response?.ok()) throw new Error(`Failed to load ${url.href} (HTTP ${response?.status()})`)
      await page.locator(`${controls[design].root}[lang="ru"]`).waitFor()
      await page.evaluate(() => document.fonts.ready)

      const result = { consoleErrors }
      const fallbacks = []
      try {
        await prepareScenario(page, design, scenario, fallbacks)
      } catch (error) {
        result.scenarioError = error.message.split('\n')[0]
        process.exitCode = 1
      }
      if (fallbacks.length) result.uiFallbacks = fallbacks

      const frameTime = scenario.name === 'na-h2o' && !result.scenarioError ? measureFrameTime(page) : null
      const waitMs = design === 'a' ? scenario.designAWaitMs ?? scenario.waitMs : scenario.waitMs
      await delay(waitMs)
      await page.screenshot({ path: join(directory, `${size}-${scenario.name}.png`) })
      result.scrollbars = await page.evaluate(() => ({
        vertical: document.documentElement.scrollHeight > innerHeight,
        horizontal: document.documentElement.scrollWidth > innerWidth,
      }))
      if (frameTime) result.averageFrameTimeMs = await frameTime
      scenariosReport[scenario.name] = result
      console.log(`Captured ${design}/${size}-${scenario.name}.png${result.scenarioError ? ' (scenario error)' : ''}`)
    }

    return scenariosReport
  } finally {
    await context.close()
  }
}

const browser = await launchChromium()
try {
  const report = {}
  for (const design of Object.keys(controls)) {
    const directory = join(output, design)
    await mkdir(directory, { recursive: true })
    report[design] = {}
    for (const viewport of viewports) {
      const size = `${viewport.width}x${viewport.height}`
      report[design][size] = await captureViewport(browser, design, viewport, directory)
    }
  }
  await writeFile(join(output, 'report.json'), `${JSON.stringify(report, null, 2)}\n`)
} finally {
  await browser.close()
}
