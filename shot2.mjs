import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = 6252
const sv = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto(`http://localhost:${PORT}/?seed=3`); await p.waitForFunction(() => window.__ggReady); await p.waitForTimeout(500)
await p.screenshot({ path: ROOT + '/shots/s2-title.png' })
await p.evaluate(() => gg.fast(true)); await p.click('#bStart'); await p.waitForTimeout(300)
await p.screenshot({ path: ROOT + '/shots/s2-play.png' })
let k = 0; const shot = {}
while (await p.evaluate(() => gg.st.tickets > 0 || gg.S.mode !== 'idle') && k < 400) {
  k++
  if (await p.isVisible('#cardOv')) { const c = await p.evaluate(() => document.querySelector('#cardBox > div').className); const cls = c.split(' ')[1] || 'tissue'; if (!shot[cls]) { shot[cls] = 1; await p.waitForTimeout(cls === 'tissue' ? 300 : 5000); await p.screenshot({ path: ROOT + `/shots/s2-card-${cls}.png` }) } await p.click('#bNext'); await p.waitForTimeout(80); continue }
  if (await p.evaluate(() => gg.S.mode === 'spin')) await p.evaluate(() => gg.spin(Math.PI * 4, 6))
  await p.waitForTimeout(150)
}
await p.waitForSelector('#vEnd:not([hidden])', { timeout: 8000 }); await p.waitForTimeout(6000)
await p.screenshot({ path: ROOT + '/shots/s2-end.png' })
await p.click('#bZukan2'); await p.waitForTimeout(500); await p.screenshot({ path: ROOT + '/shots/s2-zukan.png' })
console.log(JSON.stringify({ shot, errs, st: await p.evaluate(() => ({ got: gg.st.got.length, tis: gg.st.tissue })) }))
await b.close(); sv.kill()
