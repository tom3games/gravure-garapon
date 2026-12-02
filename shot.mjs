import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const ROOT = import.meta.dirname, PORT = Number(process.env.VPORT || 6251)
mkdirSync(ROOT + '/shots', { recursive: true })
const sv = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: Number(process.env.W || 390), height: Number(process.env.H || 844) }, locale: 'ja-JP' })
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
await p.goto(`http://localhost:${PORT}/?seed=7`); await p.waitForFunction(() => window.__ggReady); await p.waitForTimeout(600)
await p.screenshot({ path: ROOT + '/shots/s-title.png' })
await p.click('#bStart'); await p.waitForTimeout(500); await p.screenshot({ path: ROOT + '/shots/s-play.png' })
// 指でハンドルの周りに円を描く
async function circle(turns, ms) {
  const M = await p.evaluate(() => { const r = document.querySelector('#cv').getBoundingClientRect(); return { x: r.left + gg.M.cx, y: r.top + gg.M.cy, R: gg.M.R } })
  const n = Math.round(turns * 36); await p.mouse.move(M.x + M.R * 0.7, M.y); await p.mouse.down()
  for (let i = 1; i <= n; i++) { const a = i / 36 * Math.PI * 2; await p.mouse.move(M.x + Math.cos(a) * M.R * 0.7, M.y + Math.sin(a) * M.R * 0.7); await p.waitForTimeout(ms / 36) }
  await p.mouse.up()
}
await circle(0.6, 900); await p.screenshot({ path: ROOT + '/shots/s-spin.png' })
await circle(2.2, 900)
await p.waitForFunction(() => gg.S.mode !== 'spin', null, { timeout: 8000 }).catch(() => {})
await p.waitForTimeout(250); await p.screenshot({ path: ROOT + '/shots/s-drop.png' })
await p.waitForSelector('#cardOv:not([hidden])', { timeout: 10000 }); await p.waitForTimeout(700); await p.screenshot({ path: ROOT + '/shots/s-card.png' })
console.log(JSON.stringify({ st: await p.evaluate(() => ({ t: gg.st.tickets, got: gg.st.got, tis: gg.st.tissue, d: gg.st.doubles })), errs }))
await b.close(); sv.kill()
