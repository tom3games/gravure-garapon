// グラドル福引: 画面と操作。くじの中身は core.js（GG）
window.__jsUp = true
;(function () {
  const D = window.GG_DATA, G = window.GG
  const $ = s => document.querySelector(s)
  const V = '?v=4'
  const Q = new URLSearchParams(location.search)
  const KEY = 'gg_v1'
  let save = { own: {}, lang: null, mute: false }
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.own) save = Object.assign(save, j) } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} }
  let L = Q.get('lang') === 'en' ? 'en' : Q.get('lang') === 'ja' ? 'ja' : save.lang || (/^ja/i.test(navigator.language || 'ja') ? 'ja' : 'en')
  const U = () => D.UI[L]
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k])
  // スリーサイズの1行（Wikipedia の表の値。無い人は「非公表」）
  const sizeText = (x, short) => {
    const u = U(), c = x.cup ? fill(u.cupF, { c: x.cup }) : ''
    if (x.bwh) { const [b, w, h] = x.bwh.split('/'); if (short) return `B${b} W${w} H${h}` + (c ? '\n' + c : ''); return `B${b} W${w} H${h}` + (L === 'en' ? ' cm' : '') + (c ? (L === 'ja' ? '（' + c + '）' : ' (' + c + ')') : '') }
    return c || (short ? u.noSizeS : u.noSize)
  }
  const fast = () => !!window.__ggFast
  const wait = ms => new Promise(r => setTimeout(r, fast() ? ms * 0.05 : ms))
  const IDOL = Object.fromEntries(D.IDOLS.map(x => [x.id, x]))
  const PR = Object.fromEntries(D.PRINTS.map(x => [x.k, x]))
  const pick = a => a[Math.floor(Math.random() * a.length)]

  // ---- 音 ----
  Snd.muted = !!save.mute
  Snd.def({
    rattle: ['snd/dice-shake-1.mp3', 'snd/dice-shake-2.mp3', 'snd/dice-shake-3.mp3'], drop: ['snd/die-throw-1.mp3', 'snd/die-throw-2.mp3', 'snd/dice-throw-1.mp3'],
    card: ['snd/card-slide-1.mp3', 'snd/card-slide-2.mp3'], open: 'snd/cards-pack-open-1.mp3', place: 'snd/card-place-1.mp3',
    bell: 'snd/bell_02.mp3', chime: ['snd/bell_ding1.mp3', 'snd/bell_ding3.mp3'], clap: 'snd/applause.mp3',
    j0: 'snd/jingles_SAX00.mp3', j3: 'snd/jingles_SAX03.mp3', jp: 'snd/jingles_PIZZA07.mp3',
  })
  const played = {}
  function sfx(n, o) { played[n] = (played[n] || 0) + 1; try { return Snd.play(n, o) } catch (e) { return null } }
  function ring(n, vol) { for (let i = 0; i < n; i++) sfx('bell', { delay: i * 0.09 + Math.random() * 0.025, vol: vol || 0.55, rate: 0.96 + Math.random() * 0.1 }) }
  const ambOn = () => { try { Snd.init(); Snd.loop('amb', 'snd/crowd.mp3', 0.1, 0.8) } catch (e) {} }
  function muteIco() { $('#bMute').style.opacity = Snd.muted ? 0.45 : 1; $('#bMute').setAttribute('aria-pressed', Snd.muted ? 'true' : 'false') }
  $('#bMute').onclick = () => { Snd.init(); Snd.setMute(!Snd.muted); save.mute = Snd.muted; store(); muteIco() }

  // ---- 文言 ----
  function applyLang() {
    const u = U(); document.documentElement.lang = L
    $('#t1').textContent = u.t1; $('#t2').textContent = u.t2; $('#tSub').textContent = u.sub; $('#tSeries').textContent = u.tissueAd
    $('#bStart').textContent = u.start; $('#bZukan').textContent = u.zukan; $('#bHow').textContent = u.howto; $('#bZukan2').textContent = u.zukan
    $('#howT').textContent = u.howto; $('#howBtn').textContent = u.close; $('#howNote').textContent = u.note; $('#takedown').textContent = u.takedown
    $('#howBody').innerHTML = ''; for (const s of u.how) { const p = document.createElement('p'); p.textContent = s; $('#howBody').appendChild(p) }
    $('#credits').textContent = (L === 'ja' ? '音: ' : 'Sounds: ') + 'Kenney, PWL, rubberduck, StarNinjas, eXpl0it3r (CC0)'
    $('#staff').dataset.who = L === 'ja' ? '係のおばちゃん' : 'Lottery staff'
    $('#tkL').textContent = u.tickets; $('#eT').textContent = u.endTitle; $('#bAgain').textContent = u.again; $('#bOther').textContent = u.other
    $('#zT').textContent = u.zukan; $('#bZBack').textContent = u.back; $('#loadT').textContent = u.load
    $('#bLang').textContent = L === 'ja' ? 'EN' : 'JA'
    document.title = L === 'ja' ? 'グラドル福引 | ガラポンを指で回すグラドルガチャ' : 'Gravure Idol Lottery'
  }
  $('#bLang').onclick = () => { L = L === 'ja' ? 'en' : 'ja'; save.lang = L; store(); applyLang(); if (!$('#vZukan').hidden) renderZukan(); if (!$('#vEnd').hidden) renderEnd() }

  // ---- 画面の切り替え ----
  function show(v) { for (const id of ['vTitle', 'vPlay', 'vEnd', 'vZukan']) $('#' + id).hidden = id !== v; $('#bLang').hidden = v === 'vPlay'; if (v === 'vPlay') requestAnimationFrame(resize) }
  $('#bHow').onclick = () => { sfx('place', { vol: 0.5 }); $('#how').hidden = false }
  $('#howBtn').onclick = () => { $('#how').hidden = true }

  // ---- 係のひとこと ----
  function say(k) { const a = (L === 'ja' ? D.STAFF : D.STAFF_EN)[k]; const s = $('#staff'); s.textContent = pick(a); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop') }
  function tickets() {
    const tk = $('#tk'); tk.querySelectorAll('i').forEach(x => x.remove())
    for (let i = 0; i < D.TICKETS; i++) { const e = document.createElement('i'); if (i >= st.tickets) e.className = 'used'; tk.appendChild(e) }
  }

  // ---- ガラポン（canvas） ----
  const cv = $('#cv'), cx2 = cv.getContext('2d')
  let W = 0, H = 0, DPR = 1, M = null   // M: 寸法（中心・半径・台・受け皿）
  function resize() {
    const r = cv.getBoundingClientRect(); if (!r.width) return
    DPR = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR)
    const R = Math.min(W * 0.43, H * 0.3)
    const cy = Math.min(H * 0.43, H - R * 1.85), base = cy + R * 1.62
    M = { cx: W * 0.5, cy, R, base, trayL: W * 0.5 - R * 0.55, trayR: W * 0.5 + R * 0.55, trayY: base - R * 0.06 }
  }
  window.addEventListener('resize', resize)
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(resize)).observe($('#stageWrap'))

  const D8 = Math.PI / 4, OUT0 = Math.PI / 8   // 出口は頂点0
  const S = { ang: -Math.PI / 2 - OUT0 + 0.9, w: 0, cum: 0, drag: false, lastA: 0, lastT: 0, rat: 0, ratT: 0, mode: 'idle', balls: [], hinted: false }
  const wrapPi = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI }
  function oct(ctx, r, a) { ctx.beginPath(); for (let k = 0; k < 8; k++) { const t = a + OUT0 + k * D8; const x = Math.cos(t) * r, y = Math.sin(t) * r; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y) } ctx.closePath() }
  function draw() {
    if (!M) return
    const c = cx2, { cx, cy, R, base } = M
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, W, H)
    // 台（脚と板）
    c.fillStyle = '#5b3416'
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * R * 0.16, cy - R * 0.08); c.lineTo(cx + s * R * 1.02, base); c.lineTo(cx + s * R * 0.84, base); c.lineTo(cx + s * R * 0.02, cy + R * 0.1); c.closePath(); c.fill() }
    const bg = c.createLinearGradient(0, base - 6, 0, base + R * 0.16); bg.addColorStop(0, '#8a5326'); bg.addColorStop(1, '#4d2a10')
    c.fillStyle = bg; c.fillRect(cx - R * 1.2, base - 4, R * 2.4, R * 0.15)
    c.fillStyle = 'rgba(60,30,10,.22)'; c.beginPath(); c.ellipse(cx, base + R * 0.17, R * 1.3, R * 0.07, 0, 0, Math.PI * 2); c.fill()
    // 受け皿（前に置いた木の箱。赤い布）
    const { trayL, trayR, trayY } = M, th = R * 0.2
    c.fillStyle = '#7a4520'; c.fillRect(trayL - 6, trayY - th, trayR - trayL + 12, th + 8)
    c.fillStyle = '#a5141f'; c.fillRect(trayL, trayY - th + 6, trayR - trayL, th - 4)
    // 本体
    c.save(); c.translate(cx, cy)
    c.fillStyle = 'rgba(40,20,5,.28)'; oct(c, R * 1.01, S.ang); c.save(); c.translate(6, 9); c.fill(); c.restore()
    const g = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 1.05); g.addColorStop(0, '#e2b06f'); g.addColorStop(0.6, '#b97a3d'); g.addColorStop(1, '#7b4618')
    oct(c, R, S.ang); c.fillStyle = g; c.fill()
    c.lineWidth = R * 0.09; c.strokeStyle = '#6a3a14'; c.stroke()
    c.lineWidth = 2; c.strokeStyle = 'rgba(255,230,180,.35)'; oct(c, R * 0.9, S.ang); c.stroke()
    // 木目（回っているのが見えるように板の向きで描く）
    c.save(); oct(c, R * 0.88, S.ang); c.clip(); c.rotate(S.ang)
    c.strokeStyle = 'rgba(90,45,10,.22)'; c.lineWidth = 1.4
    for (let i = -5; i <= 5; i++) { c.beginPath(); for (let x = -R; x <= R; x += 8) { const y = i * R * 0.17 + Math.sin(x / R * 3 + i) * R * 0.03; x === -R ? c.moveTo(x, y) : c.lineTo(x, y) } c.stroke() }
    c.restore()
    // 頂点の金具
    for (let k = 0; k < 8; k++) { const t = S.ang + OUT0 + k * D8; c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(Math.cos(t) * R * 0.95, Math.sin(t) * R * 0.95, R * 0.045, 0, Math.PI * 2); c.fill() }
    // 出口
    { const t = S.ang + OUT0, x = Math.cos(t) * R * 0.8, y = Math.sin(t) * R * 0.8; c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = '#2a1405'; c.beginPath(); c.ellipse(0, 0, R * 0.09, R * 0.06, 0, 0, Math.PI * 2); c.fill(); c.restore() }
    // 軸とハンドル
    const ha = S.ang + OUT0 + Math.PI, hx = Math.cos(ha) * R * 0.68, hy = Math.sin(ha) * R * 0.68
    c.lineCap = 'round'; c.strokeStyle = '#3a3a3a'; c.lineWidth = R * 0.07; c.beginPath(); c.moveTo(0, 0); c.lineTo(hx, hy); c.stroke()
    c.strokeStyle = '#8b8b8b'; c.lineWidth = R * 0.025; c.beginPath(); c.moveTo(0, 0); c.lineTo(hx * 0.98, hy * 0.98); c.stroke()
    c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(0, 0, R * 0.11, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#7d5d1c'; c.beginPath(); c.arc(0, 0, R * 0.05, 0, Math.PI * 2); c.fill()
    const kg = c.createRadialGradient(hx - R * 0.03, hy - R * 0.04, 1, hx, hy, R * 0.12); kg.addColorStop(0, '#6a4a32'); kg.addColorStop(1, '#1e120a')
    c.fillStyle = kg; c.beginPath(); c.arc(hx, hy, R * 0.115, 0, Math.PI * 2); c.fill()
    c.restore()
    // 玉
    for (const b of S.balls) {
      const p = { ball: '#d8242f', rim: '#6e0a10' }, r = b.r // 玉は全員同じ赤（人で色を分けない・2026-12-03 本人）
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x + 2, M.trayY - 1, r, r * 0.35, 0, 0, Math.PI * 2); if (b.y > M.trayY - R * 0.5) c.fill()
      const bg2 = c.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.1, b.x, b.y, r); bg2.addColorStop(0, '#fff'); bg2.addColorStop(0.25, p.ball); bg2.addColorStop(1, p.rim)
      c.fillStyle = bg2; c.beginPath(); c.arc(b.x, b.y, r, 0, Math.PI * 2); c.fill()
    }
  }
  // 指の位置から角度。中心に近すぎる所は使わない
  function angAt(e) { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left - M.cx, y = e.clientY - r.top - M.cy; return Math.hypot(x, y) < M.R * 0.15 ? null : Math.atan2(y, x) }
  cv.addEventListener('pointerdown', e => { if (!M || S.mode !== 'spin') return; const a = angAt(e); if (a == null) return; S.drag = true; S.lastA = a; S.lastT = performance.now(); try { cv.setPointerCapture(e.pointerId) } catch (er) {} Snd.init() })
  cv.addEventListener('pointermove', e => {
    if (!S.drag || S.mode !== 'spin') return
    const a = angAt(e); if (a == null) return
    const now = performance.now(), dt = Math.max(1, now - S.lastT) / 1000
    const da = wrapPi(a - S.lastA); S.lastA = a; S.lastT = now
    S.w = S.w * 0.6 + (da / dt) * 0.4
    turn(da)
  })
  const up = () => { S.drag = false }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up)

  // 回す。出口が真下を通った時に玉が出る（大きく動いた時は細かく分けて調べる）
  function turn(da) {
    const steps = Math.max(1, Math.ceil(Math.abs(da) / 0.3))
    for (let i = 0; i < steps; i++) {
      const d = da / steps, u0 = wrapPi(S.ang + OUT0 - Math.PI / 2)
      S.ang += d; S.cum += Math.abs(d); S.rat += Math.abs(d)
      const u1 = wrapPi(S.ang + OUT0 - Math.PI / 2)
      if (S.mode === 'spin' && S.cum >= G.N.TURN && Math.abs(u0) < 1 && Math.abs(u1) < 1 && (u0 < 0) !== (u1 < 0)) { drop(Math.abs(S.w) >= G.N.FAST); break }
    }
    const now = performance.now()
    if (S.rat > 0.9 && now - S.ratT > 170) { S.rat = 0; S.ratT = now; const sp = Math.min(1, Math.abs(S.w) / 12); sfx('rattle', { vol: 0.25 + sp * 0.6, rate: 0.9 + sp * 0.25 }) }
    if (!S.hinted && S.cum > 1.2) { S.hinted = true; $('#finger').hidden = true; $('#hint').hidden = true }
    if (S.mode === 'spin' && S.cum > 2 && S.cum < G.N.TURN && Math.random() < 0.01) say('spin')
  }

  // ---- 玉が出る ----
  let st = null, queue = [], lastDraw = null
  function drop(isFast) {
    const out = G.draw(st, isFast); if (!out) return
    lastDraw = out; S.mode = 'drop'; S.cum = 0
    const { cx, cy, R } = M
    const all = out.double ? out.balls.concat(out.caught ? [out.lost] : []) : out.balls
    S.balls = all.map((b, i) => ({ k: b.k, x: cx + (i ? R * 0.12 : 0), y: cy + R * 0.85, vx: (Math.random() - 0.5) * R * 1.2 + (i ? R * 0.9 : 0), vy: -R * 0.3, r: R * 0.085, rest: 0, gone: false, b }))
    sfx('drop', { vol: 0.8 }); tickets()
  }
  function physics(dt) {
    const { R, trayL, trayR, trayY } = M, gr = R * 9
    let resting = 0
    for (const b of S.balls) {
      b.vy += gr * dt; b.x += b.vx * dt; b.y += b.vy * dt
      const floor = trayY - R * 0.03 - b.r
      if (b.y > floor) { b.y = floor; if (Math.abs(b.vy) > R * 0.8) sfx('drop', { vol: Math.min(0.6, Math.abs(b.vy) / (R * 8)), rate: 1.2 }); b.vy = -b.vy * 0.32; b.vx *= 0.86 }
      if (b.x < trayL + b.r) { b.x = trayL + b.r; b.vx = Math.abs(b.vx) * 0.5 }
      if (b.x > trayR - b.r) { b.x = trayR - b.r; b.vx = -Math.abs(b.vx) * 0.5 }
      if (b.y >= floor - 0.5) b.vx *= Math.pow(0.15, dt)
      if (Math.abs(b.vy) < R * 0.25 && Math.abs(b.vx) < R * 0.15 && b.y >= floor - 1) resting++
    }
    if (S.balls.length && resting === S.balls.length) { S.restT = (S.restT || 0) + dt; if (S.restT > 0.25 && S.mode === 'drop') { S.mode = 'reveal'; S.restT = 0; reveal() } } else S.restT = 0
  }
  async function reveal() {
    const out = lastDraw
    if (out.double) {
      say('double'); await wait(1100)
      if (out.caught) { say('caught'); S.balls.pop(); await wait(300); tickets() } else say('pass')
      await wait(1000)
    }
    queue = out.balls.slice()
    nextCard()
  }
  function nextCard() {
    const b = queue.shift()
    if (!b) { S.balls = []; if (st.tickets <= 0) return endSeq(); S.mode = 'spin'; say('hi'); return }
    say('card')
    const isNew = G.add(save.own, b); store()
    sfx('card', { vol: 0.8 })
    atari(() => openCard(b, isNew, false))
  }

  // ---- カード ----
  // 中身は本人の X の公式ポストの埋め込み（widgets.js）。刷りの色や光は外枠にだけ付け、ポストの上には何も重ねない
  let twP = null
  function twttr() {
    if (twP) return twP
    twP = new Promise(res => { const sc = document.createElement('script'); sc.src = 'https://platform.twitter.com/widgets.js'; sc.async = true; sc.charset = 'utf-8'; sc.onload = () => res(window.twttr || null); sc.onerror = () => { twP = null; res(null) }; document.head.appendChild(sc) })
    return twP
  }
  const postUrl = x => x.ig ? `https://www.instagram.com/p/${x.ig}/` : `https://x.com/${x.h}/status/${x.post}`
  const viewT = x => x.ig ? U().viewIg : U().viewPost
  function embed(box, x) {
    const u = U(); box.innerHTML = ''; const w = document.createElement('div'); w.className = 'wait'; w.textContent = u.loadingPost; box.appendChild(w)
    let done = false
    const fail = () => { if (done) return; done = true; box.innerHTML = ''; const a = document.createElement('a'); a.className = 'fail'; a.href = postUrl(x); a.target = '_blank'; a.rel = 'noopener'; a.textContent = u.failPost + ' / ' + viewT(x); box.appendChild(a) }
    const tm = setTimeout(fail, fast() ? 15000 : 12000)
    // Instagram の公式の埋め込み（ログインなしで出るのを確認済み・2026-12-03）
    if (x.ig) {
      const f = document.createElement('iframe'); f.className = 'igf'; f.src = `https://www.instagram.com/p/${x.ig}/embed/`; f.title = 'Instagram'; f.setAttribute('scrolling', 'no'); f.setAttribute('allowtransparency', 'true'); f.loading = 'eager'
      f.onload = () => { clearTimeout(tm); if (done) return; done = true; w.remove(); box.dataset.ok = '1' }
      box.appendChild(f); return
    }
    twttr().then(t => {
      if (!t || !t.widgets) { clearTimeout(tm); return fail() }
      t.widgets.createTweet(x.post, box, { lang: L, conversation: 'none', dnt: true, align: 'center' }).then(el => { clearTimeout(tm); if (done) return; if (!el) return fail(); done = true; w.remove(); box.dataset.ok = '1' }).catch(() => { clearTimeout(tm); fail() })
    })
  }
  function cardEl(b, isNew, mini) {
    const u = U()
    const x = IDOL[b.id], el = document.createElement('div'); el.className = 'card' + (mini ? ' mini' : ''); el.style.background = x.c
    el.innerHTML = `<div class="hd"><b></b><a class="hl" target="_blank" rel="noopener"></a><span class="sz"></span></div><div class="emb"></div>`
    el.querySelector('.hd b').textContent = L === 'ja' ? x.ja : x.en
    el.querySelector('.sz').textContent = sizeText(x)
    const hl = el.querySelector('.hl'); hl.textContent = '@' + x.h + (x.by === 'book' ? '（' + u.bookBy + '）' : ''); hl.href = x.ig ? 'https://www.instagram.com/' + x.h + '/' : 'https://x.com/' + x.h
    if (isNew) { const n = document.createElement('span'); n.className = 'new'; n.textContent = u.newTag; el.querySelector('.hd').appendChild(n) }
    if (!mini) embed(el.querySelector('.emb'), x)
    else { const a = document.createElement('a'); a.className = 'see'; a.href = postUrl(x); a.target = '_blank'; a.rel = 'noopener'; a.textContent = viewT(x); el.querySelector('.emb').appendChild(a) }
    return el
  }
  let viewOnly = false
  // めくる演出（オリパ風）: 裏のカードが震えて光が溜まる → 白く光って弾ける → 名前 → 表。どの人も同じ演出（順位を付けない）
  // 光と粒はカードの外と裏だけ。ポストが出た後は外枠の光だけで、ポストの上には何も重ねない
  let revealT = []
  function burst(c) {
    const bx = $('#burst'); bx.innerHTML = ''
    for (let i = 0; i < 28; i++) { const p = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 200; p.style.setProperty('--x', Math.cos(a) * r + 'px'); p.style.setProperty('--y', Math.sin(a) * r + 'px'); p.style.setProperty('--d', (0.5 + Math.random() * 0.5).toFixed(2) + 's'); p.style.background = i % 3 ? '#fff6c8' : c; bx.appendChild(p) }
    bx.classList.remove('go'); void bx.offsetWidth; bx.classList.add('go')
  }
  // 大当たり: 係の人がハンドベルを鳴らし、赤玉が光りながら真ん中へ大きくなり、紙吹雪。どの人でも同じ
  function atari(then) {
    const T = fast() ? 0.02 : 1, a = $('#atari'), k = $('#kami')
    $('#atariT').textContent = U().atari
    k.innerHTML = ''
    const cols = ['#d8242f', '#fff', '#f3c74a', '#e85a6b', '#fff6c8']
    for (let i = 0; i < 46; i++) { const p = document.createElement('i'); p.style.left = (Math.random() * 100).toFixed(1) + '%'; p.style.background = cols[i % cols.length]; p.style.setProperty('--d', (1.1 + Math.random() * 0.9).toFixed(2) + 's'); p.style.setProperty('--w', (Math.random() * 1.6 - 0.8).toFixed(2)); p.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's'; k.appendChild(p) }
    a.hidden = false; a.classList.remove('go'); void a.offsetWidth; a.classList.add('go')
    ring(12, 0.7); sfx('chime', { vol: 0.5, delay: 0.25 })
    setTimeout(() => { a.hidden = true; a.classList.remove('go'); then() }, 1250 * T)
  }
  function openCard(b, isNew, view) {
    viewOnly = view
    revealT.forEach(clearTimeout); revealT = []
    const x = IDOL[b.id], ov = $('#cardOv'), box = $('#cardBox'), nx = $('#bNext')
    box.innerHTML = ''; const card = cardEl(b, isNew); box.appendChild(card)
    ov.style.setProperty('--c', x.c)
    nx.textContent = view ? U().close : queue.length ? U().next : st.tickets > 0 ? U().next : U().toEnd
    ov.hidden = false
    if (view) { ov.className = 'open'; return }
    const T = fast() ? 0.02 : 1
    ov.className = 'pack'; const bk = document.createElement('div'); bk.className = 'back'; bk.innerHTML = '<b>福</b>'; box.appendChild(bk)
    sfx('rattle', { vol: 0.35 })
    revealT.push(setTimeout(() => {
      ov.className = 'pop'; burst(x.c)
      const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go')
      const bn = $('#banner'); bn.textContent = L === 'ja' ? x.ja : x.en; bn.style.setProperty('--c', x.c); bn.hidden = false; bn.classList.remove('go'); void bn.offsetWidth; bn.classList.add('go')
      sfx('open', { vol: 0.9 }); ring(7, 0.6); sfx('chime', { vol: 0.55, delay: 0.15 }); sfx('j0', { vol: 0.5, delay: 0.5 })
    }, 1000 * T))
    revealT.push(setTimeout(() => { $('#banner').hidden = true; bk.remove(); ov.className = 'open in' }, 1900 * T))
  }
  $('#bNext').onclick = () => { if ($('#cardOv').hidden || !/open/.test($('#cardOv').className)) return; $('#cardOv').hidden = true; sfx('place', { vol: 0.4 }); if (viewOnly) return; nextCard() }

  // ---- 遊ぶ・結果 ----
  function start() {
    ambOn(); sfx('open', { vol: 0.6 })
    st = G.newRound(Number(Q.get('seed')) || (Date.now() % 1e9))
    S.mode = 'spin'; S.cum = 0; S.w = 0; S.balls = []
    show('vPlay'); tickets(); say('hi')
    if (!S.hinted) $('#finger').hidden = false
  }
  function endSeq() { S.mode = 'idle'; say('out'); setTimeout(() => { show('vEnd'); renderEnd(); sfx('j0', { vol: 0.5 }) }, fast() ? 20 : 900) }
  function renderEnd() {
    if (!st) return
    const u = U(), b = st.got[st.got.length - 1] || null   // 最後に引いた1枚
    $('#best').innerHTML = ''; if (b) $('#best').appendChild(cardEl(b, false))
    $('#thumbs').innerHTML = ''
    for (const g of st.got) { const s = document.createElement('span'); s.textContent = L === 'ja' ? IDOL[g.id].ja : IDOL[g.id].en.split(' ').pop(); s.style.borderColor = IDOL[g.id].c; $('#thumbs').appendChild(s) }
    $('#endTis').textContent = st.got.length ? '' : u.none
    const owned = D.IDOLS.filter(x => save.own[x.id]).length
    $('#eSum').textContent = fill(u.got, { a: D.IDOLS.length, b: owned })
  }
  $('#bStart').onclick = start
  $('#bAgain').onclick = start
  $('#bPost').onclick = () => {
    const b = st && st.got[st.got.length - 1], u = U()
    const t = b ? fill(u.share, { r: L === 'ja' ? IDOL[b.id].ja + 'さん' : IDOL[b.id].en }) : U().t1 + U().t2
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent('https://tom3games.github.io/gravure-garapon/'), '_blank', 'noopener')
  }

  // ---- 図鑑 ----
  function renderZukan() {
    const g = $('#zGrid'); g.innerHTML = ''
    for (const x of D.IDOLS) {
      const o = save.own[x.id], k = o && o.card ? 'got' : null
      const c = document.createElement('button'); c.className = 'zc ' + (k || 'no'); if (k) { c.style.borderColor = x.c }
      c.innerHTML = `<s></s><i></i><small></small>`; c.querySelector('s').textContent = k ? '×' + o.card : ''; if (k) c.querySelector('s').style.background = x.c
      c.querySelector('i').textContent = L === 'ja' ? x.ja : x.en; c.querySelector('small').textContent = k ? sizeText(x, 1) : U().locked
      if (k) c.onclick = () => openCard({ id: x.id, k }, false, true)
      g.appendChild(c)
    }
    $('#zCount').innerHTML = ''; const a = document.createElement('div'); a.textContent = fill(U().got, { a: D.IDOLS.length, b: D.IDOLS.filter(x => save.own[x.id]).length }); $('#zCount').append(a)
  }
  let zFrom = 'vTitle'
  $('#bZukan').onclick = () => { zFrom = 'vTitle'; sfx('place', { vol: 0.5 }); show('vZukan'); renderZukan() }
  $('#bZukan2').onclick = () => { zFrom = 'vEnd'; sfx('place', { vol: 0.5 }); show('vZukan'); renderZukan() }
  $('#bZBack').onclick = () => show(zFrom)

  // ---- 毎コマ ----
  let lt = performance.now()
  function frame(now) {
    const dt = Math.min(0.05, (now - lt) / 1000); lt = now
    if (!$('#vPlay').hidden) {
      if (!M) resize()
      if (!S.drag && M) { if (Math.abs(S.w) > 0.05) turn(S.w * dt); S.w *= Math.exp(-2.4 * dt) }
      if (M && S.balls.length) physics(dt)
      // 指の案内: ハンドルのつまみの上をぐるっと回る
      if (!S.hinted && M && S.mode === 'spin') { if (!S.drag) S.ang += 1.4 * dt; const ha = S.ang + OUT0 + Math.PI, f = $('#finger'); f.style.left = (M.cx + Math.cos(ha) * M.R * 0.68 + 12) + 'px'; f.style.top = (M.cy + Math.sin(ha) * M.R * 0.68 + 16) + 'px' }   // 案内中はつまみに指を乗せて、見本としてゆっくり回す（玉は出ない）
      draw()
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  // ---- 検査用の窓口 ----
  window.gg = {
    get st() { return st }, twttr, get S() { return S }, get M() { return M }, get own() { return save.own }, played, D, G,
    fast(on) { window.__ggFast = !!on },
    spin(rad, w) { S.w = w == null ? 6 : w; turn(rad) },   // 指で回したのと同じ道を通す
    reset() { save.own = {}; store() },
  }

  // ---- 読み込み ----
  applyLang(); muteIco()
  const hide = () => { const l = $('#loading'); if (!l || l.dataset.off) return; l.dataset.off = 1; l.style.opacity = 0; setTimeout(() => { l.style.display = 'none' }, 360) }
  $('#loadBar i').style.width = '100%'
  ;(document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(() => { hide(); window.__ggReady = true })
  window.addEventListener('pointerdown', () => twttr(), { once: true })   // 埋め込みの部品は最初に触った時に読み始める
  show('vTitle')
})()
