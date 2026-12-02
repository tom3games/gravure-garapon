// グラドル福引: くじの中身（画面に依らない。node でも動く・globalThis.GG）
;(function (root) {
  const D = root.GG_DATA
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  // 回し方: TURN ラジアン以上回して、出口が真下を通ると玉が出る。その瞬間の速さが FAST を超えると2個出る
  const N = { TURN: Math.PI * 3, FAST: 11, CATCH: 0.5 }
  const RANK = Object.fromEntries(D.PRINTS.map((p, i) => [p.k, i]))
  function newRound(seed) { return { r: rng(seed || 1), tickets: D.TICKETS, got: [], tissue: 0, spins: 0, doubles: 0, caught: 0 } }
  function ball(st) {
    let x = st.r() * 100, p = D.PRINTS.find(q => (x -= q.p) < 0) || D.PRINTS[0]
    if (p.k === 'tissue') return { k: 'tissue' }
    return { k: p.k, id: D.IDOLS[Math.floor(st.r() * D.IDOLS.length)].id }
  }
  // 券を1枚使って玉を出す。fast なら2個出て、半分の確率で係に見つかる（2個目は戻し・券をもう1枚取られる）
  function draw(st, fast) {
    if (st.tickets <= 0) return null
    st.tickets--; st.spins++
    const out = { balls: [ball(st)], double: false, caught: false }
    if (fast) {
      out.double = true; st.doubles++
      const b2 = ball(st)
      if (st.r() < N.CATCH) { out.caught = true; st.caught++; out.lost = b2; if (st.tickets > 0) { st.tickets--; out.taken = true } }
      else out.balls.push(b2)
    }
    for (const b of out.balls) { if (b.k === 'tissue') st.tissue++; else st.got.push(b) }
    return out
  }
  // 持っているカード { id: { n: 2, holo: 1 } }。いちばん良い刷り
  function add(own, b) { if (b.k === 'tissue') return false; const o = own[b.id] || (own[b.id] = {}); const isNew = !o[b.k]; o[b.k] = (o[b.k] || 0) + 1; return isNew }
  function best(o) { let k = null; for (const p of D.PRINTS) if (o && o[p.k]) k = p.k; return k }
  function bestOf(list) { return list.slice().sort((a, b) => RANK[b.k] - RANK[a.k])[0] || null }
  root.GG = { N, RANK, rng, newRound, draw, add, best, bestOf }
})(typeof window !== 'undefined' ? window : globalThis)
