import './mute-auto.mjs'
// SNS 用の画像 og.png（1200x630）。ガラポンから金の玉が出た瞬間＋金箔カード＋題名
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = 6281
const sv = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const b = await chromium.launch()
// ガラポンの絵だけ先に撮る
const g = await (await b.newContext({ viewport: { width: 520, height: 700 }, deviceScaleFactor: 2, locale: 'ja-JP' })).newPage()
await g.goto(`http://localhost:${PORT}/?seed=1`); await g.waitForFunction(() => window.__ggReady)
await g.click('#bStart'); await g.waitForTimeout(200)
await g.evaluate(() => { gg.S.hinted = true; document.querySelector('#finger').hidden = true; document.querySelector('#hint').hidden = true; gg.S.mode = 'idle'; gg.S.ang = 0.5; for (const s of ['#poster', '#hud', '#staff', '#vPlay .wall', '#vPlay .maku', '#vPlay .table', '#corner']) document.querySelector(s).style.visibility = 'hidden'; document.body.style.background = 'transparent'; const M = gg.M; gg.S.balls = [{ k: 'gold', x: M.cx + M.R * 0.1, y: M.trayY - M.R * 0.12, vx: 0, vy: 0, r: M.R * 0.1 }] })
await g.waitForTimeout(200)
const drum = await g.locator('#cv').screenshot({ omitBackground: true, path: ROOT + '/shots/og-drum.png' })
const page = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage()
await page.goto(`http://localhost:${PORT}/`); await page.waitForFunction(() => window.__ggReady)
await page.evaluate(() => {
  document.body.innerHTML = `<div style="position:fixed;inset:0;background:linear-gradient(#efe3c8,#d9c59c);overflow:hidden;font-family:'Zen Kaku Gothic New'">
  <div style="position:absolute;left:0;right:0;top:0;height:86px;background:repeating-linear-gradient(90deg,#c41a26 0 40px,#fdfbf6 40px 80px);box-shadow:inset 0 -10px 14px -8px rgba(0,0,0,.35)"></div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(#fdfcf8,#ece6d8);border-top:3px solid #d8cfbb"></div>
  <img src="shots/og-drum.png" style="position:absolute;left:-10px;top:70px;height:600px">
  <div id="cd" style="position:absolute;left:330px;top:110px"></div>
  <div style="position:absolute;right:46px;top:150px;text-align:right">
   <div style="display:inline-block;background:#b3141f;color:#fff;font-weight:900;font-size:22px;padding:4px 14px;letter-spacing:.1em">駅前商店街 夏の大売り出し</div>
   <div style="font-family:'Yuji Syuku';font-size:96px;line-height:1.05;color:#2a1a12;margin-top:14px">グラドル<br><span style="color:#b3141f">福引</span></div>
   <div style="font-weight:900;font-size:30px;margin-top:16px;color:#2a1a12">ガラポンを指でぐるぐる</div>
  </div></div>`
})
await page.evaluate(() => { const back = (c1, c2, bd) => `<div style="width:230px;aspect-ratio:3/4;border:9px solid ${bd};border-radius:8px;box-shadow:0 14px 34px rgba(0,0,0,.4);background:repeating-linear-gradient(45deg,${c1} 0 12px,${c2} 12px 24px);display:flex;align-items:center;justify-content:center;font-family:'Yuji Syuku';font-size:96px;color:#fff7e0;text-shadow:0 3px 0 rgba(0,0,0,.35)">福</div>`
  document.querySelector('#cd').innerHTML = `<div style="position:relative;width:420px;height:420px"><div style="position:absolute;left:0;top:40px;transform:rotate(-12deg)">${back('#b3141f', '#c62430', '#fff')}</div><div style="position:absolute;left:150px;top:30px;transform:rotate(10deg)">${back('#1f4c94', '#2f6fd0', '#fff')}</div><div style="position:absolute;left:70px;top:0;transform:rotate(-2deg)">${back('#9c7412', '#d9a61c', '#f7dc77')}</div></div>` })
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800)
await page.screenshot({ path: ROOT + '/og.png' })
await b.close(); sv.kill()
