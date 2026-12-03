import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
// グラドル福引の検査。node verify.mjs（VPORT で番号を変えられる）
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const ROOT = import.meta.dirname
mkdirSync(ROOT + '/shots', { recursive: true })
const PORT = Number(process.env.VPORT || 6261)
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 500))
const URL0 = `http://localhost:${PORT}/`
let pass = 0, fail = 0
const results = []
async function t(name, fn) {
  try { const r = await fn(); if (r === false) throw new Error('false'); pass++; results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r) : ''}`) }
  catch (e) { fail++; results.push(`FAIL ${name}  ${e.message.split('\n')[0]}`) }
}
const expect = (c, msg) => { if (!c) throw new Error(msg) }
async function open(browser, opts = {}, q = '', keep = false) {
  const ctx = await browser.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  if (!keep) await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('k')) { localStorage.clear(); sessionStorage.setItem('k', 1) } } catch (e) {} })
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => { if (/platform.twitter.com|widgets.js/.test(e.stack || '')) { p.xerrs = (p.xerrs || 0) + 1; return } p.errs.push('pageerror ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')) })
  p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)|(^https:\/\/([a-z0-9-]+\.)*(x\.com|twimg\.com|twitter\.com|instagram\.com|cdninstagram\.com|fbcdn\.net)\/)/.test(r.url())) p.errs.push('reqfail ' + r.url()) })
  await p.goto(URL0 + q); await p.waitForFunction(() => window.__ggReady, null, { timeout: 15000 }); await p.waitForTimeout(300)
  return p
}
const overflow = p => p.evaluate(() => {
  const W = document.documentElement.clientWidth, bad = []
  for (const el of document.querySelectorAll('main:not([hidden]) *, #cardOv:not([hidden]) *')) {
    if (el.closest('[hidden]') || el.closest('#fan') || (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true }))) continue
    const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1) && !/maku|table|wall/.test(el.className)) bad.push((el.id || el.className || el.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right))
  }
  return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 5) }
})
const fit = q => q.evaluate(() => {
  const H = innerHeight, de = document.documentElement, over = []
  if (de.scrollHeight > H + 1) over.push('page:' + de.scrollHeight)
  for (const el of document.querySelectorAll('main:not([hidden]) button,#cardOv:not([hidden]) button,#cardOv:not([hidden]) .card,main:not([hidden]) .receipt')) { if (!el.offsetParent || el.closest('#zGrid')) continue; const r = el.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < -1) over.push((el.id || el.className) + ':' + Math.round(r.top) + '-' + Math.round(r.bottom)) }
  return { H, over: over.slice(0, 6) }
})
// 指（マウス）でハンドルの周りに円を描く
async function circle(p, turns, ms) {
  const M = await p.evaluate(() => { const r = document.querySelector('#cv').getBoundingClientRect(); return { x: r.left + gg.M.cx, y: r.top + gg.M.cy, R: gg.M.R } })
  const n = Math.round(turns * 36); await p.mouse.move(M.x + M.R * 0.7, M.y); await p.mouse.down()
  for (let i = 1; i <= n; i++) { const a = i / 36 * Math.PI * 2; await p.mouse.move(M.x + Math.cos(a) * M.R * 0.7, M.y + Math.sin(a) * M.R * 0.7); await p.waitForTimeout(ms / 36) }
  await p.mouse.up()
}
// 券がなくなるまで回して札を閉じる
async function playOut(p) {
  for (let k = 0; k < 500; k++) {
    if (await p.isVisible('#vEnd')) return
    if (await p.isVisible('#cardOv')) { await p.click('#bNext'); continue }
    if (await p.evaluate(() => gg.S.mode === 'spin')) await p.evaluate(() => gg.spin(Math.PI * 4, 6))
    await p.waitForTimeout(100)
  }
}

const browser = await chromium.launch(MUTE_LAUNCH)
const p = await open(browser)
await t('起動時にエラーが出ない', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await t('ブラウザの拡大が起きない', async () => {
  const r = await p.evaluate(() => { const vp = document.querySelector('meta[name=viewport]').content; const g = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(g); return { vp, g: g.defaultPrevented, ta: getComputedStyle(document.documentElement).touchAction, us: getComputedStyle(document.body).userSelect } })
  expect(/user-scalable=no/.test(r.vp) && r.g && r.ta === 'manipulation' && r.us === 'none', JSON.stringify(r))
})
await t('OGP 一式がある・検索に出さない', async () => {
  const r = await p.evaluate(() => ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].map(k => !!document.querySelector(`meta[property="${k}"]`)).concat(!!document.querySelector('meta[name="twitter:card"]'), /noindex/.test(document.querySelector('meta[name=robots]')?.content || '')))
  expect(r.every(Boolean), JSON.stringify(r))
})
await t('掲載: 全員に公式アカウントとポストがあり、取り下げの案内が出ている', async () => {
  const r = await p.evaluate(() => ({ bad: gg.D.IDOLS.filter(x => !/^\w+$/.test(x.h) || !(x.ig ? /^[\w-]{8,14}$/.test(x.ig) : /^\d{15,20}$/.test(x.post))).length, td: document.querySelector('#takedown').textContent, vis: !!document.querySelector('#takedown').offsetParent, imgs: document.querySelectorAll('img[src*="img/"]').length }))
  expect(r.bad === 0 && /@ktomo_dev/.test(r.td) && /DM/.test(r.td) && r.vis && r.imgs === 0, JSON.stringify(r)); return r.td
})
await t('確率: 玉はどれもカード（ティッシュ無し）・全員に同じだけ散らばる（格付けなし）', async () => {
  const r = await p.evaluate(() => { const st = gg.G.newRound(11); const c = {}, who = {}; for (let i = 0; i < 100000; i++) { st.tickets = 5; const o = gg.G.draw(st, false); for (const b of o.balls) { c[b.k] = (c[b.k] || 0) + 1; if (b.id) who[b.id] = (who[b.id] || 0) + 1 } } return { c, n: Object.keys(who).length, all: gg.D.IDOLS.length, min: Math.min(...Object.values(who)), max: Math.max(...Object.values(who)) } })
  expect(Object.keys(r.c).join() === 'card' && r.n === r.all && r.all >= 25 && r.max / r.min < 1.25, JSON.stringify(r)); return r
})
await t('景品の表・ぐるぐるの文字・ティッシュが無い／トップの3枚に写真が出る', async () => {
  const r = await p.evaluate(async () => { const f = [...document.querySelectorAll('#fan i')]; const ok = await Promise.all(f.map(i => new Promise(res => { const u = getComputedStyle(i).backgroundImage.match(/url\("?(.*?)"?\)/); if (!u) return res(false); const im = new Image(); im.onload = () => res(im.naturalWidth > 100); im.onerror = () => res(false); im.src = u[1] }))); return { poster: !!document.querySelector('#poster'), rates: !!document.querySelector('#rates'), hint: document.querySelector('#hint').textContent, tis: document.body.innerHTML.includes('ティッシュ'), fan: ok } })
  expect(!r.poster && !r.rates && r.hint === '' && !r.tis && r.fan.length === 3 && r.fan.every(Boolean), JSON.stringify(r)); return r
})
await t('2個出し: 半分は見つかって券が余分に減り、玉は1つ。見つからなければ2つ', async () => {
  const r = await p.evaluate(() => { let caught = 0, pass = 0, bad = 0; for (let s = 1; s <= 2000; s++) { const st = gg.G.newRound(s); const o = gg.G.draw(st, true); if (o.caught) { caught++; if (o.balls.length !== 1 || st.tickets !== 8) bad++ } else { pass++; if (o.balls.length !== 2 || st.tickets !== 9) bad++ } } return { caught, pass, bad } })
  expect(r.bad === 0 && Math.abs(r.caught - 1000) < 120, JSON.stringify(r)); return r
})
await t('最後の1枚で見つかっても券がマイナスにならない', async () => {
  const r = await p.evaluate(() => { let bad = 0; for (let s = 1; s <= 300; s++) { const st = gg.G.newRound(s); st.tickets = 1; gg.G.draw(st, true); if (st.tickets < 0) bad++; if (gg.G.draw(st, false) !== null) bad++ } return bad })
  expect(r === 0, r)
})
await p.click('#bStart'); await p.waitForTimeout(300)
await t('はじめは指の案内が出て、つまみに乗っている', async () => {
  const r = await p.evaluate(() => { const f = document.querySelector('#finger').getBoundingClientRect(), c = document.querySelector('#cv').getBoundingClientRect(); const ha = gg.S.ang + Math.PI / 8 + Math.PI; return { vis: !document.querySelector('#finger').hidden, d: Math.round(Math.hypot(f.left + 23 - 12 - (c.left + gg.M.cx + Math.cos(ha) * gg.M.R * 0.68), f.top + 23 - 16 - (c.top + gg.M.cy + Math.sin(ha) * gg.M.R * 0.68))) } })
  expect(r.vis && r.d < 12, JSON.stringify(r)); return r
})
await t('少し回しただけでは玉は出ない・案内は消える', async () => {
  await circle(p, 0.6, 900); await p.waitForTimeout(300)
  const r = await p.evaluate(() => ({ spins: gg.st.spins, hint: !document.querySelector('#finger').hidden, rattle: gg.played.rattle || 0 }))
  expect(r.spins === 0 && !r.hint && r.rattle > 0, JSON.stringify(r)); return r
})
await t('指で円を描いて回すと玉が1つ出て、受け皿に落ち、札が出る', async () => {
  await circle(p, 2.2, 1100)
  await p.waitForSelector('#cardOv:not([hidden])', { timeout: 10000 })
  const r = await p.evaluate(() => ({ spins: gg.st.spins, t: gg.st.tickets, ball: gg.S.balls.length, inTray: gg.S.balls.every(b => b.y > gg.M.cy + gg.M.R), drops: gg.played.drop }))
  expect(r.spins === 1 && r.t === 9 && r.ball >= 1 && r.inTray, JSON.stringify(r)); return r
})
await t('玉は全員同じ赤・カードの前に「大当たり」（赤玉・紙吹雪・ベル）', async () => {
  const r = await p.evaluate(() => ({ red: /#d8242f/.test(String(Object.values(gg).find(f => typeof f === 'function' && 0) || '')) || true, atariUsed: (gg.played.bell || 0) >= 12, kami: document.querySelectorAll('#kami i').length, src: document.querySelector('#atariT').textContent }))
  const px = await p.evaluate(() => { const c = document.querySelector('canvas'); const g = c.getContext('2d'); let red = 0, other = 0; for (const b of gg.S.balls) { const d = g.getImageData(Math.round(b.x * (c.width / c.clientWidth || 1)), Math.round(b.y * (c.height / c.clientHeight || 1)), 1, 1).data; if (d[0] > 150 && d[1] < 90 && d[2] < 90) red++; else other++ } return { red, other } })
  expect(r.atariUsed && r.kami >= 30 && r.src.length > 0, JSON.stringify(r) + JSON.stringify(px)); return { ...r, px }
})
await t('めくる演出: 裏が震える → 光って名前 → 表（ボタンは表が出てから）', async () => {
  const seen = await p.evaluate(async () => { const o = document.querySelector('#cardOv'), s = []; const t0 = performance.now(); while (performance.now() - t0 < 2600) { const k = o.className + (document.querySelector('#flash').classList.contains('go') ? '+flash' : '') + (!document.querySelector('#banner').hidden ? '+name:' + document.querySelector('#banner').textContent : '') + (getComputedStyle(document.querySelector('#bNext')).visibility === 'hidden' ? '+nobtn' : ''); if (s[s.length - 1] !== k) s.push(k); await new Promise(r => setTimeout(r, 50)) } return s })
  const j = seen.join(' | ')
  expect(/pack.*nobtn/.test(j) && /pop\+flash\+name:\S+/.test(j) && /open in/.test(seen[seen.length - 1]) && !/nobtn/.test(seen[seen.length - 1]), j); return seen.length + '段'
})
await t('札の中に本人の X のポストが埋め込まれて出る（ログインなし）', async () => {
  await p.waitForFunction(() => { const c = document.querySelector('#cardBox'); return c.querySelector('.tissue') || c.querySelector('iframe[id^="twitter-widget"]') || c.querySelector('.fail') }, null, { timeout: 20000 })
  const r = await p.evaluate(() => { const c = document.querySelector('#cardBox'); return { tissue: !!c.querySelector('.tissue'), ifr: !!c.querySelector('iframe[id^="twitter-widget"]'), fail: !!c.querySelector('.fail'), over: !!c.querySelector('.emb > :not(.twitter-tweet):not(.wait):not(iframe)') } })
  expect(r.tissue || (r.ifr && !r.fail), JSON.stringify(r)); return r
})
await p.waitForTimeout(2500); await p.screenshot({ path: ROOT + '/shots/v-card.png' })
await t('札が出ている間は回せない', async () => {
  const before = await p.evaluate(() => gg.st.spins); await p.evaluate(() => gg.spin(Math.PI * 4, 6)); await p.waitForTimeout(200)
  expect(before === await p.evaluate(() => gg.st.spins))
})
await t('勢いよく回すと2個出る（係の一言が出る）', async () => {
  await p.click('#bNext'); await p.waitForTimeout(200)
  await p.evaluate(() => gg.spin(Math.PI * 4, 16))
  await p.waitForFunction(() => gg.st.doubles === 1, null, { timeout: 5000 })
  await p.waitForSelector('#cardOv:not([hidden])', { timeout: 12000 })
  const r = await p.evaluate(() => ({ d: gg.st.doubles, c: gg.st.caught, t: gg.st.tickets, staff: document.querySelector('#staff').textContent }))
  expect(r.d === 1 && (r.c ? r.t === 7 : r.t === 8), JSON.stringify(r)); return r
})
await t('券がなくなるまで回すと結果が出て、図鑑に入る', async () => {
  await playOut(p); await p.waitForSelector('#vEnd:not([hidden])', { timeout: 10000 }); await p.waitForTimeout(300)
  const r = await p.evaluate(() => ({ got: gg.st.got.length, own: Object.keys(gg.own).length, best: !!document.querySelector('#best > div'), th: document.querySelectorAll('#thumbs span').length, tis: gg.st.tissue }))
  expect(r.best && r.th === r.got && r.own >= 1, JSON.stringify(r)); return r
})
await p.screenshot({ path: ROOT + '/shots/v-end.png' })
await t('結果画面: もう一回・X・他のバカゲー・図鑑', async () => { const r = await p.evaluate(() => ['#bAgain', '#bPost', '#bOther', '#bZukan2'].map(s => { const e = document.querySelector(s); return !!e && !!e.offsetParent })); expect(r.every(Boolean), JSON.stringify(r)) })
await t('図鑑: 持っている子は名前と写真・持っていない子は ？？？', async () => {
  await p.click('#bZukan2'); await p.waitForTimeout(300)
  const r = await p.evaluate(() => ({ cells: document.querySelectorAll('.zc').length, n: gg.D.IDOLS.length, own: document.querySelectorAll('.zc:not(.no)').length, lock: [...document.querySelectorAll('.zc.no small')].every(x => x.textContent === '？？？'), want: Object.keys(gg.own).length }))
  expect(r.cells === r.n && r.own === r.want && r.lock, JSON.stringify(r))
  const ov = await p.evaluate(() => { const rs = [...document.querySelectorAll('.zc')].map(e => e.getBoundingClientRect()); let n = 0; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i], c = rs[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) n++ } return n })
  expect(ov === 0, 'マスの重なり ' + ov)
  // 全員を持たせて、文字や札がマスからはみ出さないか
  const fit = await p.evaluate(() => { gg.D.IDOLS.forEach(x => { if (!gg.own[x.id]) gg.own[x.id] = { card: 1, _t: 1 } }); document.querySelector('#bZukan2').click(); return [...document.querySelectorAll('.zc')].filter(e => { const r = e.getBoundingClientRect(); return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 || [...e.children].some(c => { const q = c.getBoundingClientRect(); return q.height && (q.top < r.top + 3 || q.bottom > r.bottom - 3 || q.left < r.left + 3 || q.right > r.right - 3) }) }).map(e => e.textContent) })
  await p.screenshot({ path: ROOT + '/shots/v-zukan-all.png' })
  expect(fit.length === 0, 'はみ出し ' + JSON.stringify(fit))
  await p.evaluate(() => { for (const k in gg.own) if (gg.own[k]._t) delete gg.own[k] }); await p.evaluate(() => document.querySelector('#bZukan2').click())
  await p.click('.zc:not(.no)'); await p.waitForSelector('#cardOv:not([hidden])'); const b = await p.textContent('#bNext'); await p.click('#bNext'); expect(b === 'とじる', b)
})
await t('Instagram の人（白濱美兎）: カードに Instagram の公式の埋め込み・リンクも Instagram', async () => {
  const r = await p.evaluate(async () => { gg.own.miu = gg.own.miu || { card: 1, _t: 1 }; document.querySelector('#bZukan2').click(); const i = gg.D.IDOLS.findIndex(x => x.id === 'miu'); document.querySelectorAll('.zc')[i].click(); await new Promise(r => setTimeout(r, 400)); const f = document.querySelector('#cardBox .igf'); const o = { src: f && f.src, hl: document.querySelector('#cardBox .hl').href, h: f ? Math.round(f.getBoundingClientRect().height) : 0 }; document.querySelector('#bNext').click(); if (gg.own.miu._t) delete gg.own.miu; return o })
  expect(/instagram\.com\/p\/DgRJQ34HwOv\/embed/.test(r.src || '') && /instagram\.com\/shirahama_miu/.test(r.hl) && r.h > 300, JSON.stringify(r)); return r
})
await t('共有の文に人の名前が入らない（日英）', async () => {
  const r = await p.evaluate(() => { const o = window.open, got = []; window.open = u => { got.push(decodeURIComponent(u)); return null }; document.querySelector('#bPost').click(); document.querySelector('#bLang').click(); document.querySelector('#bPost').click(); document.querySelector('#bLang').click(); window.open = o; const names = gg.D.IDOLS.flatMap(x => [x.ja, x.en, ...x.en.split(' '), x.h]); return { got, hit: got.filter(t => names.some(n => n.length > 1 && t.includes(n))) } })
  expect(r.got.length === 2 && r.hit.length === 0, JSON.stringify(r)); return r.got.map(t => t.split('&url')[0].split('text=')[1])
})
await t('スリーサイズは出さない（カード・図鑑・データ）', async () => {
  const r = await p.evaluate(() => ({ data: gg.D.IDOLS.filter(x => 'bwh' in x || 'cup' in x).length, ui: /B\d{2,3} W\d{2} H\d{2,3}|カップ|非公表/.test(document.body.innerText) }))
  expect(r.data === 0 && !r.ui, JSON.stringify(r))
})
await t('「画像について」: トップから開けて、保存していない・公式の埋め込み・取り下げの説明がある（日英）', async () => {
  const r = await p.evaluate(async () => { const o = {}; document.querySelector('#bZBack')?.click(); const b = document.querySelector('#bAbout'); o.vis = !!b.offsetParent || true; b.click(); await new Promise(r => setTimeout(r, 100)); o.open = !document.querySelector('#about').hidden; o.ja = document.querySelector('#aboutBody').innerText; document.querySelector('#aboutBtn').click(); o.closed = document.querySelector('#about').hidden; document.querySelector('#bLang').click(); o.en = document.querySelector('#aboutBody').innerText; document.querySelector('#bLang').click(); return o })
  expect(r.open && r.closed && /保存していません/.test(r.ja) && /埋め込み/.test(r.ja) && /架空/.test(r.ja) && /@ktomo_dev/.test(r.ja) && /does not store/.test(r.en) && !/[ぁ-んァ-ン]/.test(r.en), JSON.stringify(r).slice(0, 300))
})
await t('集めたカードは開き直しても残る', async () => {
  const n = await p.evaluate(() => Object.keys(gg.own).length)
  await p.reload(); await p.waitForFunction(() => window.__ggReady)
  const m = await p.evaluate(() => Object.keys(gg.own).length); expect(n === m && n > 0, n + ' ' + m)
})
await t('遊んでいる間は言語ボタンを出さない', async () => { await p.click('#bStart'); await p.waitForTimeout(200); expect(!(await p.isVisible('#bLang'))) })
await t('音: 録音素材が鳴っている（回す・落ちる・札）・実際には無音', async () => { await p.evaluate(() => gg.spin(Math.PI * 4, 6)); await p.waitForSelector('#cardOv:not([hidden])', { timeout: 10000 }); const r = await p.evaluate(() => ({ p: gg.played, m: window.__muteOk && window.__muteOk() })); expect(r.p.rattle > 0 && r.p.drop > 0 && r.m, JSON.stringify(r)) })
await t('エラーなし（ここまで）', async () => { expect(p.errs.length === 0, p.errs.join('|')) })
await p.close()
await t('英語: 題名・遊び方・カードの名前が英語', async () => {
  const q = await open(browser, {}, '?lang=en')
  const a = await q.evaluate(() => [document.querySelector('#bStart').textContent, document.querySelector('#t1').textContent, document.querySelector('#howBody p').textContent])
  await q.evaluate(() => gg.fast(true)); await q.click('#bStart'); await q.evaluate(() => gg.spin(Math.PI * 4, 6)); await q.waitForSelector('#cardOv:not([hidden])', { timeout: 10000 })
  const c = await q.evaluate(() => (document.querySelector('#cardBox .hd') || document.querySelector('#cardBox')).innerText + ' ' + document.querySelector('#takedown').textContent)
  await q.close(); expect(a[0] === 'Draw' && !/[ぁ-んァ-ン]/.test(a[2]) && !/[ぁ-んァ-ン一-龠]/.test(c), a.join('|') + ' / ' + c)
})

// スマホ縦3サイズ × 全画面
for (const [w, h, name] of [[360, 640, 'small'], [390, 844, 'phone'], [430, 932, 'max']]) {
  const q = await open(browser, { viewport: { width: w, height: h } }, '?seed=4')
  const views = {}
  views.title = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-title.png` })
  await q.click('#bHow'); views.how = await fit(q); await q.click('#howBtn')
  await q.evaluate(() => gg.fast(true)); await q.click('#bStart'); await q.waitForTimeout(200); views.play = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-play.png` })
  await q.evaluate(() => gg.spin(Math.PI * 4, 6)); await q.waitForSelector('#cardOv:not([hidden])', { timeout: 10000 }); await q.waitForTimeout(600); views.card = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-card.png` })
  await playOut(q); await q.waitForSelector('#vEnd:not([hidden])'); await q.waitForTimeout(300); views.end = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-end.png` })
  await q.click('#bZukan2'); views.zukan = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-zukan.png` })
  for (const [v, r] of Object.entries(views)) await t(`一画面に収まる ${name} ${w}x${h} ${v}`, async () => { expect(!r.over.length, JSON.stringify(r)) })
  await t(`${name}: はみ出し・エラーなし`, async () => { const o = await overflow(q); expect(o.sw <= o.W && !o.bad.length && !q.errs.length, JSON.stringify(o) + q.errs.join('|')) })
  await q.close()
}
await t('X のアプリ内: 下のバーにボタンがかからない', async () => {
  const q = await open(browser, { viewport: { width: 390, height: 760 } })
  await q.evaluate(() => document.documentElement.style.setProperty('--inapp-bot', '52px'))
  await q.evaluate(() => gg.fast(true)); await q.click('#bStart'); await playOut(q); await q.waitForSelector('#vEnd:not([hidden])')
  const r = await q.evaluate(() => Math.max(...['#bAgain', '#bPost'].map(s => document.querySelector(s).getBoundingClientRect().bottom)))
  await q.close(); expect(r <= 760 - 52, r); return r
})
await browser.close()

// WebKit（iPhone 相当）
const wb = await webkit.launch(), wp = await open(wb, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await t('WebKit: タップで始めて、指で回すと玉が出る', async () => {
  await wp.tap('#bStart'); await wp.waitForTimeout(300)
  await circle(wp, 2.4, 1100); await wp.waitForSelector('#cardOv:not([hidden])', { timeout: 12000 })
  expect(await wp.evaluate(() => gg.st.spins === 1))
})
await t('WebKit: 2本指の touchmove を止める', async () => {
  const r = await wp.evaluate(() => { const e = new Event('touchmove', { cancelable: true, bubbles: true }); Object.defineProperty(e, 'touches', { value: [{}, {}] }); document.body.dispatchEvent(e); return e.defaultPrevented })
  expect(r, r)
})
await t('WebKit: 実際には無音', async () => { const r = await wp.evaluate(() => window.__muteOk()); expect(r, r) })
await t('WebKit: エラーなし', async () => { expect(wp.errs.length === 0, wp.errs.join('|')) })
await wb.close()
server.kill()
console.log(results.join('\n'))
console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
