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
await g.evaluate(() => { gg.S.hinted = true; document.querySelector('#finger').hidden = true; document.querySelector('#hint').hidden = true; gg.S.mode = 'idle'; gg.S.ang = 0.5; for (const s of ['#hud', '#staff', '#vPlay .wall', '#vPlay .maku', '#vPlay .table', '#corner']) document.querySelector(s).style.visibility = 'hidden'; document.body.style.background = 'transparent'; const M = gg.M; gg.S.balls = [{ k: 'card', b: { id: 'aika' }, x: M.cx + M.R * 0.1, y: M.trayY - M.R * 0.12, vx: 0, vy: 0, r: M.R * 0.1 }] })
await g.waitForTimeout(200)
const drum = await g.locator('#cv').screenshot({ omitBackground: true, path: ROOT + '/shots/og-drum.png' })
const page = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage()
await page.goto(`http://localhost:${PORT}/`); await page.waitForFunction(() => window.__ggReady)
await page.evaluate(() => {
  // 見せ場: ガラポンから赤玉が出て、後ろが金色に光り、グラドルのカードが扇にめくれる瞬間。写真は生成した架空の人だけ（img/f1〜f3）
  const conf = Array.from({ length: 70 }, (_, i) => { const x = (i * 97) % 1200, y = (i * 53) % 560 + 40, r = (i * 37) % 360, c = ['#d8242f', '#f3c74a', '#fff', '#e85a6b', '#fff6c8'][i % 5]; return `<i style="position:absolute;left:${x}px;top:${y}px;width:${9 + (i % 3) * 3}px;height:${15 + (i % 4) * 3}px;background:${c};transform:rotate(${r}deg);border-radius:2px;opacity:.9"></i>` }).join('')
  const card = (src, x, y, r, w, z) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;padding:9px 9px 11px;background:#fff;border-radius:10px;transform:rotate(${r}deg);z-index:${z};box-shadow:0 0 0 4px #f3c74a,0 0 40px 10px rgba(255,214,110,.85),0 18px 40px rgba(0,0,0,.45)"><div style="aspect-ratio:3/4;background:url(${src}) center 25%/cover;border-radius:5px"></div></div>`
  document.body.innerHTML = `<div style="position:fixed;inset:0;overflow:hidden;font-family:'Zen Kaku Gothic New';background:radial-gradient(circle at 46% 52%,#fff3c4 0,#f3c56a 22%,#c0392b 58%,#5a0f12 100%)">
  <div style="position:absolute;left:-200px;top:-400px;width:1500px;height:1500px;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,245,200,.55) 0 7deg,transparent 7deg 18deg);transform-origin:50% 50%;left:-190px;top:-430px"></div>
  <div style="position:absolute;left:0;right:0;top:0;height:64px;background:repeating-linear-gradient(90deg,#c41a26 0 40px,#fdfbf6 40px 80px);box-shadow:0 6px 14px rgba(0,0,0,.35)"></div>
  ${conf}
  <img src="shots/og-drum.png" style="position:absolute;left:-60px;top:150px;height:520px;filter:drop-shadow(0 12px 20px rgba(0,0,0,.45))">
  ${card('img/f2.webp', 240, 170, -14, 230, 1)}${card('img/f3.webp', 510, 170, 13, 230, 1)}${card('img/f1.webp', 360, 120, -2, 280, 2)}
  <div style="position:absolute;left:300px;top:52px;font-family:'Yuji Syuku';font-size:68px;color:#fff;transform:rotate(-6deg);text-shadow:0 4px 0 #7a0d14,0 0 24px rgba(255,190,60,1);z-index:3">大当たり〜！</div>
  <div style="position:absolute;right:30px;top:120px;width:430px;text-align:center;background:#fdfbf6;border:5px solid #b3141f;outline:4px solid #fdfbf6;padding:16px 10px 20px;transform:rotate(2deg);box-shadow:0 14px 30px rgba(0,0,0,.45);z-index:3">
   <div style="display:inline-block;background:#b3141f;color:#fff;font-weight:900;font-size:22px;padding:4px 14px;letter-spacing:.1em">駅前商店街の福引</div>
   <div style="font-family:'Yuji Syuku';font-size:90px;line-height:1.05;color:#2a1a12;margin-top:8px;white-space:nowrap">グラドル<br><span style="color:#b3141f">福引</span></div>
   <div style="font-weight:900;font-size:28px;margin-top:12px;color:#2a1a12">回すと、グラドルを<br>ひとり紹介</div>
  </div></div>`
})
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800)
await page.screenshot({ path: ROOT + '/og.png' })
await b.close(); sv.kill()
