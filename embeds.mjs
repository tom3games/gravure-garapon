// 全員のポストがログインなしで埋め込めるか（iframe が出て、写真・動画の高さがあるか）。node embeds.mjs
import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'child_process'
const PORT = 8793
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 800))
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 420, height: 900 } })
await p.goto(`http://localhost:${PORT}/`)
const r = await p.evaluate(async () => {
  await new Promise(res => { const s = document.createElement('script'); s.src = 'https://platform.twitter.com/widgets.js'; s.onload = res; document.head.appendChild(s) })
  const out = []
  for (const x of GG_DATA.IDOLS) {
    const box = document.createElement('div'); box.style.width = '380px'; document.body.appendChild(box)
    let el
    if (x.ig) { const f = document.createElement('iframe'); f.src = `https://www.instagram.com/p/${x.ig}/embed/`; f.style.cssText = 'width:380px;height:640px;border:0'; box.appendChild(f); el = await Promise.race([new Promise(r => f.onload = () => r(f)), new Promise(r => setTimeout(() => r('timeout'), 15000))]) }
    else el = await Promise.race([twttr.widgets.createTweet(x.post, box, { conversation: 'none', dnt: true }), new Promise(r => setTimeout(() => r('timeout'), 15000))])
    await new Promise(r => setTimeout(r, 1500))
    out.push({ ja: x.ja, ok: !!el && el !== 'timeout', h: Math.round(box.getBoundingClientRect().height) })
    box.remove()
  }
  return out
})
await b.close(); srv.kill()
const bad = r.filter(x => !x.ok || x.h < 300)
console.log(r.map(x => `${x.ok ? 'ok ' : 'NG '} ${x.h}px ${x.ja}`).join('\n'))
console.log(bad.length ? 'NG ' + bad.length : 'all ok ' + r.length)
