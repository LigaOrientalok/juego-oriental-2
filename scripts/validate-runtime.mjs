import { chromium } from 'playwright-core'
import path from 'node:path'

const exe = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium_headless_shell-1234', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe')
const exe2 = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1234', 'chrome-win64', 'chrome.exe')
import fs from 'node:fs'
const executablePath = fs.existsSync(exe) ? exe : exe2

const browser = await chromium.launch({ executablePath, headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))

await page.goto('http://127.0.0.1:4174', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
console.log('MENU title:', await page.locator('.menu-title').innerText())

// Day selector then start
await page.getByRole('button', { name: /DÍA/ }).click()
await page.getByRole('button', { name: /JUGAR PARTIDO/ }).click()
await page.waitForTimeout(2500)
console.log('HUD scoreboard visible:', await page.locator('text=CONTROL:').count())

// movement + actions
await page.keyboard.down('w')
await page.waitForTimeout(800)
await page.keyboard.up('w')
await page.keyboard.press('Space')
await page.keyboard.press('e')
await page.keyboard.press('+')
await page.waitForTimeout(600)

// measure FPS via rAF over 2s
const fps = await page.evaluate(() => new Promise((resolve) => {
  let frames = 0
  const start = performance.now()
  function tick() {
    frames++
    if (performance.now() - start < 2000) requestAnimationFrame(tick)
    else resolve(Math.round(frames / ((performance.now() - start) / 1000)))
  }
  requestAnimationFrame(tick)
}))
console.log('FPS (software renderer):', fps)
console.log('Errors:', errors.length ? errors : 'none')
console.log('HUD env before day shot:', await page.locator('button[title="Cambiar ambiente día/noche"]').innerText())
await page.screenshot({ path: 'validation-day.png' })

// toggle night + shoot
await page.locator('button[title="Cambiar ambiente día/noche"]').click()
await page.waitForTimeout(500)
console.log('after force click:', await page.locator('button[title="Cambiar ambiente día/noche"]').innerText())
await page.keyboard.press('Space')
await page.waitForTimeout(800)
console.log('HUD env before night shot:', await page.locator('button[title="Cambiar ambiente día/noche"]').innerText())
await page.screenshot({ path: 'validation-night.png' })
console.log('Errors after toggle:', errors.length ? errors : 'none')
await browser.close()
