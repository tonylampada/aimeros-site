// node shoot.mjs <out folder> [address]: photographs both pages at three sizes, plays the film and uses the demo. Without an address, the built page.
import { chromium } from 'playwright-core'
import { spawn } from 'child_process'; import fs from 'fs'
const out = process.argv[2] || 'shots'; fs.mkdirSync(out, { recursive: true })
let url = process.argv[3], srv
if (!url) { srv = spawn('npx', ['vite', 'preview', '--port', '4391', '--strictPort'], { detached: true }); url = 'http://localhost:4391/'; await new Promise((r) => setTimeout(r, 1800)) }
const b = await chromium.launch({ channel: 'chrome' })
try {
  await Promise.all([['desktop', 1440, 900], ['laptop', 1024, 700], ['phone', 390, 844]].map(async ([name, width, height]) => {
    const p = await b.newPage({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, deviceScaleFactor: width < 500 ? 2 : 1 })
    p.on('pageerror', (e) => console.log(name, 'ERROR', e.message)); p.on('response', (r) => r.status() >= 400 && console.log(name, r.status(), r.url()))
    const wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    const shot = (n) => p.screenshot({ path: `${out}/${name}-${n}.png` })
    await p.goto(url); await p.waitForTimeout(700); await shot('1-top')
    for (const s of ['film', 'plugins', 'install']) { await p.evaluate((s) => document.getElementById(s).scrollIntoView({ behavior: 'instant' }), s); await p.waitForTimeout(500); await shot('2-' + s) }
    await p.evaluate(() => document.getElementById('film').scrollIntoView({ behavior: 'instant' }))
    await p.locator('button.film').click(); await p.waitForTimeout(3500); await shot('3-playing')
    console.log(name, 'film:', await p.locator('video').evaluate((v) => [v.currentSrc.split('/').pop(), v.currentTime.toFixed(1), v.duration.toFixed(1), v.videoWidth, v.muted, v.error?.message]), 'sideways:', await wide())
    console.log(name, 'jump to 100 s:', await p.locator('video').evaluate((v) => new Promise((r) => { v.onseeked = () => r(v.currentTime.toFixed(1)); v.currentTime = 100; setTimeout(() => r('no'), 8000) })))
    await p.locator('.try a').click(); await p.waitForTimeout(800); await shot('4-demo')
    await p.getByRole('button', { name: 'Point at something' }).first().click(); await p.locator('button.dk-pick').nth(2).click()
    await p.locator('.dk-send').click(); await p.waitForTimeout(2500); await shot('5-demo-answer')
    console.log(name, 'demo:', p.url(), await p.title(), 'sideways:', await wide(), 'taller than window:', await p.evaluate(() => document.documentElement.scrollHeight - innerHeight))
    await p.locator('.demo header .btn').click(); await p.waitForTimeout(900)
    console.log(name, 'Install lands at:', await p.evaluate(() => Math.round(document.getElementById('install').getBoundingClientRect().top)))
  }))
} finally { await b.close(); if (srv) process.kill(-srv.pid) }
