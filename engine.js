// Dükkan Macerası oyun kuralları: ekrandan bağımsız, düz JSON durum üzerinde çalışır.
const Engine = (() => {
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clone = s => JSON.parse(JSON.stringify(s));
  const front = c => c.layers[0];
  const empties = s => s.cells.reduce((n, c) => n + (c.lock ? 0 : front(c).filter(x => !x).length), 0);
  // Jokerler sayılmaz: gerçek ürünler bitince bölüm biter
  const J = 'joker', count = s => s.cells.reduce((n, c) => n + c.layers.flat().filter(x => x && x.t !== J).length, 0);
  // Rafın göz sayısı: 3, dörtlü bölümlerde 4. Dörtlü bölümde raflar tek sütundur, komşu = üstteki ve alttaki raf.
  const size = s => s.n || 3, range = n => Array.from({ length: n }, (_, i) => i), none = s => Array(size(s)).fill(null);
  const near = (a, b, s) => a >= 0 && (s && s.n === 4 ? Math.abs(a - b) === 1 : Math.abs(a - b) === 2 || (a ^ 1) === b);
  // Bölüm ne zaman biter: raflar boşalınca ya da sipariş tamamlanınca (müşteri görevini ekran sayar)
  const met = s => !!(s.goal && s.goal.need && Object.values(s.goal.need).every(n => n <= 0)), done = s => !count(s) || met(s);
  const need = (s, t) => { if (s.goal && s.goal.need && s.goal.need[t] > 0) s.goal.need[t]--; };
  // Joker kullanılınca eksik kalan ürün(ler) en zor yerden (kilitli, kutulu, derin) kendiliğinden toplanır
  function pull(s, t, n) {
    const got = [], all = [];
    s.cells.forEach(c => c.layers.forEach((L, d) => L.forEach((x, i) => { if (x && x.t === t) all.push([(c.lock ? 20 : 0) + d * 2 + (x.box || x.ice ? 1 : 0), c, L, i]); })));
    all.sort((a, b) => b[0] - a[0]).slice(0, n).forEach(([, , L, i]) => { got.push(L[i]); L[i] = null; });
    s.cells.forEach(c => { c.layers = c.layers.filter((L, i) => i === 0 || L.some(Boolean)); }); return got;
  }

  // Bomba joker: yanındaki raflardaki buz, kutu ve kepenkleri kırar. Yanında engel yoksa en yakındaki rafa bakar.
  function blast(s, ci) {
    const bad = c => c.lock || front(c).some(x => x && (x.ice || x.box)), ev = [], all = s.cells.map((c, i) => i).filter(i => bad(s.cells[i])).sort((a, b) => Math.abs(a - ci) - Math.abs(b - ci));
    let hit = all.filter(i => i === ci || near(ci, i, s)); if (!hit.length) hit = all.slice(0, 1);
    hit.forEach(i => { const c = s.cells[i]; if (c.lock) { c.lock = 0; ev.push({ k: 'unlock', c: i }); } else front(c).forEach(x => { if (x && x.box) { x.box = 0; ev.push({ k: 'open', item: x }); } if (x && x.ice) { x.ice = 0; ev.push({ k: 'thaw', item: x }); } }); });
    return ev;
  }

  // Üçlüleri topla, boşalan rafta arkadaki sırayı öne al. Olay listesi döner.
  function settle(s) {
    const ev = []; let again = true;
    while (again) {
      again = false;
      s.cells.forEach((c, ci) => {
        if (c.lock) return;
        const f = front(c);
        const real = f.filter(x => x && x.t !== J);
        // çift joker iki ürün yerine geçer; diğer jokerler bir ürün sayılır
        if (real.length && real.every(x => x.t === real[0].t) && f.reduce((n, x) => n + (x ? x.j === 'cift' ? 2 : 1 : 0), 0) >= size(s)) {
          const at = range(f.length).filter(i => f[i]), js = f.filter(x => x && x.t === J).map(x => x.j || ''), m = { k: 'match', c: ci, at, js, items: at.map(i => f[i]), extra: [] }; ev.push(m);
          c.layers[0] = none(s); s.matches++; need(s, real[0].t); m.hot = real.filter(x => x.hot > 0).length; if (real.length < size(s)) m.extra = pull(s, real[0].t, size(s) - real.length); if (js.includes('bomba')) ev.push({ k: 'boom', c: ci }, ...blast(s, ci));
          s.cells.forEach((o, oi) => { if (o.lock) { o.lock--; if (!o.lock) ev.push({ k: 'unlock', c: oi }); } else { if (o.dark && (near(ci, oi, s) || oi === ci)) { o.dark = 0; ev.push({ k: 'lit', c: oi }); } front(o).forEach(x => { if (x && x.box && near(ci, oi, s)) { x.box = 0; ev.push({ k: 'open', item: x }); } if (x && x.ice) { x.ice = s.frost && near(ci, oi, s) ? 0 : x.ice - 1; ev.push({ k: x.ice ? 'crack' : 'thaw', item: x }); } }); } });
          again = true;
        }
        while (c.layers.length > 1 && front(c).every(x => !x)) { c.layers.shift(); again = true; }
      });
    }
    return ev;
  }
  function move(s, c1, i1, c2, i2) {
    const a = s.cells[c1], b = s.cells[c2];
    if (c1 === c2 || a.lock || b.lock || !front(a)[i1] || front(a)[i1].ice || front(a)[i1].box || front(b)[i2]) return null;
    front(b)[i2] = front(a)[i1]; front(a)[i1] = null; s.moves++;
    return settle(s);
  }
  // Mekân numaralarının zamanı: her hamleden sonra bir kez çalışır. Hepsi önceden ekranda gösterilir.
  function swapPair(s) { // görünen iki ürün; var olan bir ikiliyi bozmayan çiftlerden seçilir
    const v = []; s.cells.forEach((c, ci) => { if (!c.lock && !c.dark) front(c).forEach((x, i) => { if (x && !x.ice && !x.box && x.t !== J) v.push([ci, i, x]); }); });
    const same = (ci, t, not) => front(s.cells[ci]).filter(x => x && x.t === t && x !== not).length, r = rng(s.level * 31 + s.moves * 97), o = [];
    v.forEach((a, i) => v.slice(i + 1).forEach(b => { if (a[0] === b[0] || a[2].t === b[2].t) return; const g = same(b[0], a[2].t, b[2]) + same(a[0], b[2].t, a[2]) - same(a[0], a[2].t, a[2]) - same(b[0], b[2].t, b[2]); if (g >= 0) o.push([r(), a[2].id, b[2].id]); }));
    o.sort((a, b) => a[0] - b[0]); return o.length ? [o[0][1], o[0][2]] : null; }
  function wavePair(s, last) { const n = s.cells.length / 2, r = rng(s.level * 13 + s.moves * 57), o = []; for (let p = 0; p < n; p++) { const a = s.cells[p * 2], b = s.cells[p * 2 + 1]; if (p !== last && !a.lock && !b.lock && (front(a).some(Boolean) || front(b).some(Boolean))) o.push(p); } return o.length ? o[Math.floor(r() * o.length)] : -1; }
  function tick(s) {
    const ev = [];
    if (s.hot) s.cells.forEach(c => c.layers[0].forEach(x => { if (x && x.hot > 0) { x.hot--; if (!x.hot) ev.push({ k: 'cool', item: x }); } }));
    if (s.wave && --s.wave.n <= 0) { const p = s.wave.p, a = s.cells[p * 2], b = s.cells[p * 2 + 1]; if (p >= 0 && !a.lock && !b.lock) { s.cells[p * 2] = b; s.cells[p * 2 + 1] = a; ev.push({ k: 'wave', p }); } s.wave.n = s.wave.every; s.wave.p = wavePair(s, p); }
    if (s.swap && --s.swap.n === 3) s.swap.pair = swapPair(s); // tam duyurulduğu anda seçilir
    if (s.swap && s.swap.n <= 0) { const w = s.swap.pair && s.swap.pair.map(id => { for (const c of s.cells) { const i = c.lock ? -1 : front(c).findIndex(x => x && x.id === id); if (i >= 0) return [c, i]; } return null; });
      if (w && w[0] && w[1] && w[0][0] !== w[1][0]) { const [[a, i], [b, j]] = w, t = front(a)[i]; front(a)[i] = front(b)[j]; front(b)[j] = t; ev.push({ k: 'swap', items: [front(a)[i], t] }); }
      ev.push(...settle(s)); s.swap.n = s.swap.every; s.swap.pair = null; }
    return ev;
  }
  const slot = c => front(c).findIndex(x => !x);

  function playout(s0, r, cap) {
    const s = clone(s0), log = [];
    const go = (c1, i1, c2) => { const i2 = slot(s.cells[c2]); if (i2 < 0) return false; if (!move(s, c1, i1, c2, i2)) return false; log.push([c1, i1, c2, i2]); return true; };
    const dump = (ci, keep) => { // t olmayan bir ürünü başka rafa taşı
      const i = front(s.cells[ci]).findIndex(x => x && !x.ice && !x.box && x.t !== keep); if (i < 0) return false;
      const t = front(s.cells[ci])[i].t, o = [];
      s.cells.forEach((c, k) => { if (k !== ci && !c.lock && slot(c) >= 0) o.push([front(c).filter(x => x && x.t === t).length * 2 + (front(c).some(Boolean) ? .5 : 0) + r(), k]); });
      if (!o.length) return false; o.sort((a, b) => b[0] - a[0]); return go(ci, i, o[0][1]);
    };
    while (!done(s) && log.length < cap) {
      const vis = {}; s.cells.forEach(c => { if (!c.lock) front(c).forEach(x => x && !x.ice && !x.box && (vis[x.t] = (vis[x.t] || 0) + 1)); });
      const E = empties(s), opt = [];
      s.cells.forEach((c, ci) => {
        if (c.lock) return; const f = front(c), out = E - f.filter(x => !x).length;
        const stuck = f.some(x => x && (x.ice || x.box)), boxed = f.some(x => x && x.box);
        for (const t in vis) if (t !== J && vis[t] + f.filter(x => x && (x.ice || x.box) && x.t === t).length >= size(s) && !f.some(x => x && (x.ice || x.box) && x.t !== t)) {
          const have = f.filter(x => x && x.t === t).length, oth = f.filter(x => x && x.t !== t).length;
          if (oth <= out) opt.push([size(s) - have + oth + r() * 1.5 - (c.layers.length > 1 ? .5 : 0) + (boxed ? 7 : 0) - (s.goal && s.goal.need && s.goal.need[t] > 0 ? 2.5 : 0) - (s.cells.some((o, k) => near(ci, k, s) && !o.lock && front(o).some(x => x && x.box)) ? 1 : 0), ci, t]);
        }
        const n = f.filter(Boolean).length;
        if (!stuck && c.layers.length > 1 && n <= out) opt.push([n + 3 + r() * 2, ci, null]);
      });
      if (!opt.length) return null;
      opt.sort((a, b) => a[0] - b[0]); const [, ci, t] = opt[0], m0 = s.matches, d0 = s.cells[ci].layers.length;
      let ok = true, g = 0;
      while (ok && g++ < 14 && s.matches === m0 && s.cells[ci].layers.length === d0) {
        if (dump(ci, t)) continue;
        if (t === null) { ok = false; break; }
        let hit = false;
        for (let k = 0; k < s.cells.length && !hit; k++) if (k !== ci && !s.cells[k].lock) {
          const i = front(s.cells[k]).findIndex(x => x && !x.ice && !x.box && x.t === t); if (i >= 0) hit = go(k, i, ci);
        }
        ok = hit;
      }
    }
    return done(s) ? log : null;
  }
  function solve(s, tries = 40, seed = 1) {
    const r = rng(seed); let best = null;
    for (let i = 0; i < tries; i++) { const p = playout(s, r, best ? best.length - 1 : 400); if (p && p.length && (!best || p.length < best.length)) best = p; }
    return best;
  }

  // Arada bir boşa hamle yapan ortalama oyuncu: bölümü kaç hamlede bitirir? Hamle sınırı buna göre dar kaçmaz.
  function trial(s0, seed) {
    const s = clone(s0), r = rng(seed); let mv = 0, gap = 9, cb = 0, jk = 0, won = 0, plan = null;
    const eat = ev => ev.forEach(e => { if (e.k === 'match') { cb = gap <= 3 ? cb + 1 : 1; gap = 0; if (cb >= 4 && (cb - 4) % 6 === 0 && ++won <= 3) jk++; } });
    while (!done(s) && mv++ < 300) {
      let m; const o = [];
      if (r() < .16 && empties(s) > 2) s.cells.forEach((c, a) => !c.lock && front(c).forEach((x, i) => { if (x && !x.ice && !x.box) s.cells.forEach((d, b) => { if (b !== a && !d.lock) front(d).forEach((y, j) => { if (!y) o.push([a, i, b, j]); }); }); }));
      if (o.length) { m = o[Math.floor(r() * o.length)]; plan = null; } else { if (!plan || !plan.length) { plan = solve(s, 1, mv * 77 + seed) || solve(s, 8, mv + seed); if (!plan) return 400; plan = plan.slice(0, 5); } m = plan.shift(); }
      const ev = move(s, ...m); if (!ev) { if (plan) { plan = null; continue; } return 400; } gap++; eat(ev); if (!done(s)) { const t = tick(s); if (t.length) { plan = null; eat(t); } } if (jk && !done(s) && addJoker(s, r)) { jk--; plan = null; eat(settle(s)); }
    }
    return done(s) ? s.moves : 400;
  }

  // Mekânın numarası. 61'den sonra iki numara birden gelir; 100'den sonra Usta Turu başlar.
  const OWN = [[], ['hot'], ['wave'], ['frost'], ['dark'], ['swap']], DUO = [['hot', 'dark'], ['hot', 'wave'], ['wave', 'swap'], ['frost', 'dark'], ['dark', 'swap'], ['swap', 'frost'], ['hot', 'swap'], ['wave', 'swap'], ['wave', 'dark'], ['hot', 'dark']];
  function twists(l) { const z = Math.floor((l - 1) / 10) % 10, i = (l - 1) % 10; return l > 60 ? DUO[z] : i === 5 ? [] : OWN[z]; }
  // Görev türü: '' rafları boşalt, 'ord' sipariş topla, 'cus' müşteri sevindir, 'big' mekânın büyük siparişi
  function quest(l) { const i = (l - 1) % 10; return l === 9 ? 'ord' : l < 10 ? '' : i === 9 ? 'big' : i === 2 || i === 8 ? 'ord' : i === 6 ? 'cus' : ''; }
  // Dörtlü bölümler: 14'ten sonra her mekânın 4. ve 8. bölümü
  const quad = l => l > 13 && (l % 10 === 4 || l % 10 === 8);
  // Bir bölümde ya hamle sınırı ya süre vardır, ikisi birden olmaz.
  function config(l) {
    // Hamle payı bölüm 3'te geniş başlar, 50'ye kadar her bölüm biraz daralır.
    const k = Math.min(1, Math.max(0, l - 3) / 50), g2 = Math.min(1, Math.max(0, l - 60) / 40), pay = 1.5 - .17 * k - .07 * g2 - (l > 75 ? .04 : 0); // 61-100 arası hafifçe zorlaşır
    //          raf, üçlü, çeşit, kutu, kepenk, buz
    const T = { 1: [4, 3, 3, 0, 0, 0], 2: [6, 6, 5, 0, 0, 0], 3: [6, 8, 6, 0, 0, 0], 4: [6, 10, 7, 1, 0, 0], 5: [8, 12, 7, 2, 0, 0], 6: [8, 13, 8, 1, 1, 0], 7: [8, 13, 8, 1, 0, 0], 8: [8, 14, 8, 2, 1, 0] }[l];
    if (T) return { cells: T[0], triples: T[1], kinds: T[2], box: T[3], locks: T[4], ice: T[5], mode: l < 3 ? '' : l === 7 ? 'time' : 'moves', slack: pay };
    const w = l % 5 === 0 ? 1 : l % 5 === 1 ? -1 : 0, g = Math.min(1, (l - 8) / 45), t = l % 4 === 3 && w <= 0; // her 5. bölüm zor, ardından nefes
    // İki numaralı bölümlerde (61+) kutu, kepenk ve buz azalır: aynı anda ekranda az şey olsun.
    const duo = l > 60 ? 1 : 0, slack = pay - .04 * w;
    if (quad(l)) return { n: 4, cells: 6, triples: Math.round(8 + g * 2 + g2), kinds: Math.round(5 + g + g2), box: 1, locks: g > .5 ? 1 : 0, ice: 1, mode: 'moves', slack, hard: false };
    const cells = l < 21 ? 8 : 10;
    return { cells, triples: Math.round(cells * (1.6 + g * .3 + w * .1 + g2 * .1)), kinds: Math.round(cells * .8 + g * 2.5 + w * .6 + g2), box: Math.max(1, Math.round(1.5 + g * 1.5 + w * .6 - duo)), locks: Math.max(0, Math.round(1 + g * .9 + w * .5)), ice: Math.max(l === 9 ? 2 : 0, Math.round(1.2 + g * 1.3 + w * .5 - duo)), mode: t && quest(l) !== 'big' ? 'time' : 'moves', slack, hard: w > 0 };
  }
  // görevli ve numaralı bölümlerde oyuncunun ek hamle payı (oyuncu simülasyonuyla ayarlandı)
  const extra = (goal, tw, par) => Math.round((goal === 'ord' || goal === 'big' ? par * .32 + 3 : 0) + (tw.includes('dark') ? par * .06 : 0) + (tw.includes('swap') ? par * .1 : 0) + (tw.includes('wave') ? 1 : 0));
  function build(l, pool, own = []) {
    const q = config(l), tw = twists(l), goal = quest(l), order = goal === 'ord' || goal === 'big';
    if (order) q.kinds = Math.max(6, Math.round(q.kinds * .72)); if (tw.includes('frost')) q.ice += 2; const N = q.n || 3;
    if (l === 1) { let id = 0; const [a, b, c] = pool, I = t => t && { id: id++, t };
      return { level: 1, cells: [[a, a, 0], [b, b, a], [c, c, b], [0, 0, c]].map(f => ({ lock: 0, layers: [f.map(t => I(t) || null)] })), matches: 0, moves: 0, cap: null, time: null, total: 3, par: 3 }; }
    for (let at = 0; at < 400; at++) {
      const r = rng(l * 7919 + at * 104729), mine = N === 4 ? shuffle(own.slice(), r).slice(0, 3) : own, kinds = mine.concat(shuffle(pool.filter(x => !mine.includes(x)), r)).slice(0, Math.max(q.kinds, mine.length + 2)), bag = [];
      for (let i = 0; i < q.triples; i++) for (let k = 0; k < N; k++) bag.push({ t: kinds[i % kinds.length] });
      shuffle(bag, r); bag.forEach((x, i) => { x.id = i; });
      const e = Math.max(3, Math.round(q.cells * (at > 150 ? .75 : l < 12 ? .55 : .5))), F = Math.min(bag.length, q.cells * N - e);
      const cells = Array.from({ length: q.cells }, () => ({ lock: 0, layers: [Array(N).fill(null)] }));
      const pos = []; cells.forEach((c, ci) => range(N).forEach(i => pos.push([ci, i])));
      shuffle(pos, r).slice(0, F).forEach(([ci, i]) => cells[ci].layers[0][i] = bag.pop());
      while (bag.length) { const m = Math.min(...cells.map(c => c.layers.length)), o = cells.filter(c => c.layers.length === m), c = o[Math.floor(r() * o.length)];
        const n = Math.min(bag.length, r() < .55 ? N : N - 1), L = Array(N).fill(null); shuffle(range(N), r).slice(0, n).forEach(i => L[i] = bag.pop()); c.layers.push(L); }
      if (cells.some(c => c.layers.some(L => L.every(x => x && x.t === (L[0] || {}).t)))) continue;
      cells.forEach(c => { while (c.layers.length > 1 && c.layers[0].every(x => !x)) c.layers.shift(); });
      shuffle(cells.filter(c => c.layers[0].every(Boolean)), r).slice(0, q.locks).forEach((c, i) => c.lock = 2 + i);
      // Buzlu ürün: üstündeki sayı kadar üçlü toplanana dek yerinden oynamaz
      const op = cells.filter(c => !c.lock).flatMap(c => c.layers[0].filter(Boolean)); shuffle(op, r).slice(0, q.ice).forEach((x, i) => x.ice = tw.includes('frost') ? 2 + i % 3 : 1 + i % 3);
      // Sürpriz kutu: komşu rafta üçlü yapılınca açılır
      const bx = cells.filter(c => !c.lock).flatMap(c => c.layers.slice(0, 3).flat().filter(x => x && !x.ice)); shuffle(bx, r).slice(0, q.box).forEach(x => x.box = 1);
      const s = { level: l, n: N, cells, matches: 0, moves: 0, cap: null, time: null, total: q.triples, hard: !!q.hard };
      if (order) { const by = {}; cells.forEach(c => c.layers.forEach((L, d) => L.forEach(x => { if (x) { const b = by[x.t] = by[x.t] || [0, 0]; b[0]++; b[1] = Math.max(b[1], c.lock ? d + 2 : d); } })));
        // yakındaki ürünlerden istenir: en dibe gömülü ürün siparişe girmez
        const c = shuffle(Object.keys(by), r).sort((a, b) => by[a][1] - by[b][1]), n = goal === 'big' ? 5 : 3 + (l > 30 ? 1 : 0), needs = {}; c.slice(0, n).forEach((t, i) => needs[t] = Math.min(by[t][0] / N, goal === 'big' || i < 2 ? 2 : 1)); s.goal = { k: goal, need: needs }; }
      if (goal === 'cus') s.goal = { k: 'cus', n: Math.min(10, 6 + Math.floor(l / 15)) };
      if (tw.includes('frost')) s.frost = 1;
      if (tw.includes('hot')) { s.hot = 1; const o = cells.filter(c => !c.lock).flatMap(c => c.layers[0].filter(x => x && !x.ice && !x.box)); shuffle(o, r).slice(0, 3).forEach((x, i) => x.hot = 10 + i * 3); }
      if (tw.includes('dark')) shuffle(cells.filter(c => !c.lock && c.layers[0].some(Boolean)), r).slice(0, N === 4 ? 1 : 2).forEach(c => c.dark = 1);
      const sol = solve(s, 50, at + 1); if (!sol) continue;
      // tek bir şanslı yola bağlı bölümleri ele: farklı oynayışların çoğu da bitebilmeli
      let ok = 0; for (let k = 0; k < 10; k++) if (playout(s, rng(k * 31 + at), 400)) ok++; if (ok < 7 && at < 300) continue;
      if (tw.includes('wave')) { s.wave = { every: 6, n: 6, p: -1 }; s.wave.p = wavePair(s, -1); }
      if (tw.includes('swap')) { s.swap = { every: 7, n: 7, pair: null }; }
      s.par = sol.length;
      if (q.mode === 'moves') s.cap = Math.ceil(s.par * q.slack) + 1 + extra(goal, tw, s.par);
      if (s.cap && l > 10) { const m = Array.from({ length: 9 }, (_, i) => trial(s, i * 613 + l)).sort((a, b) => a - b)[l > 60 && l < 101 ? 3 : 4]; if (m < 400) s.cap = Math.min(s.cap + 14, Math.max(s.cap, m)); }
      if (q.mode === 'time') s.time = Math.round((s.par + extra(goal, tw, s.par)) * (3.5 - .6 * Math.min(1, l / 40)) + 22);
      return s;
    }
    throw new Error('Bölüm kurulamadı ' + l);
  }
  // Karıştır: yerler aynı kalır, ürünler değişir; dolu bir rafa hazır üçlü konur ki her zaman yer açılsın.
  function reshuffle(s, seed) {
    const r = rng(seed); let last = null;
    for (let k = 0; k < 40; k++) {
      const n = clone(s), P = [], I = [];
      n.cells.forEach((c, ci) => c.layers.forEach((L, li) => L.forEach((x, i) => { if (x) { P.push([ci, li, i]); I.push(x); } })));
      shuffle(I, r); P.forEach(([c, L, i], j) => n.cells[c].layers[L][i] = I[j]);
      const f = n.cells.filter(c => !c.lock && c.layers[0].every(Boolean));
      if (f.length && empties(n) < 4) {
        const c = f[Math.floor(r() * f.length)], t = (c.layers[0].find(x => x.t !== J) || {}).t; let need = range(size(n)).filter(i => c.layers[0][i].t !== t);
        n.cells.forEach(d => d !== c && d.layers.forEach(L => L.forEach((x, i) => { if (need.length && x && x.t === t) { const j = need.pop(); L[i] = c.layers[0][j]; c.layers[0][j] = x; } })));
      }
      last = n; const u = clone(n); settle(u); if (done(u) || solve(u, 12, k + 1)) return n;
    }
    return last;
  }
  // Mıknatıs: en çok görünen ürünün üçlüsünü toplar.
  function magnet(s) {
    const v = {}; s.cells.forEach(c => { if (!c.lock) front(c).forEach(x => { if (x && !x.box && x.t !== J) v[x.t] = (v[x.t] || 0) + 1; }); });
    const t = Object.keys(v).sort((a, b) => v[b] - v[a])[0]; if (!t) return null;
    const got = [];
    for (let d = 0; d < 9 && got.length < size(s); d++) for (const pass of [0, 1]) s.cells.forEach(c => { if (!!c.lock === !!pass && c.layers[d]) c.layers[d].forEach((x, i) => { if (x && x.t === t && got.length < size(s)) { got.push(x); c.layers[d][i] = null; } }); });
    s.matches++; need(s, t); const ev = [{ k: 'match', c: -1, items: got, hot: got.filter(x => x.hot > 0).length }];
    s.cells.forEach((o, oi) => { if (o.lock) { o.lock--; if (!o.lock) ev.push({ k: 'unlock', c: oi }); } o.layers = o.layers.filter((L, i) => i === 0 || L.some(Boolean)); });
    return ev.concat(settle(s));
  }
  // Pençe: görünen en zor engeli kaldırır (önce buz, sonra kutu, sonra kilitten 1 düşer). Engel yoksa null.
  function smash(s) {
    const v = s.cells.flatMap(c => c.lock ? [] : front(c).filter(Boolean)), ice = v.filter(x => x.ice).sort((a, b) => b.ice - a.ice)[0], bx = v.find(x => x.box), lk = s.cells.findIndex(c => c.lock);
    if (ice) { ice.ice = 0; return [{ k: 'thaw', item: ice }, ...settle(s)]; }
    if (bx) { bx.box = 0; return [{ k: 'open', item: bx }, ...settle(s)]; }
    if (lk >= 0) { const c = s.cells[lk]; c.lock--; return [...(c.lock ? [] : [{ k: 'unlock', c: lk }]), ...settle(s)]; }
    return null;
  }
  // Jokeri boş bir yere koyar; yer yoksa false döner, sonraki hamlede yeniden denenir.
  function addJoker(s, rnd = Math.random, j = '') {
    if (empties(s) < 2) return false; const o = [];
    s.cells.forEach((c, ci) => { if (!c.lock) { const f = front(c), a = f.filter(x => x && x.t !== J); f.forEach((x, i) => { if (!x) o.push([(a.length === f.filter(Boolean).length && a.length === size(s) - (j === 'cift' ? 2 : 1) && a.every(x => x.t === a[0].t && !x.ice && !x.box) ? 9 : 0) + (c.layers.length > 1 && a.length < 1 ? 5 : 0) + rnd(), ci, i]); }); } });
    o.sort((a, b) => a[0] - b[0]); const id = 9000 + (s.jid = (s.jid || 0) + 1); front(s.cells[o[0][1]])[o[0][2]] = j ? { id, t: J, j } : { id, t: J }; return id;
  }
  return { J, quad, met, done, tick, twists, quest, build, addJoker, smash, move, settle, solve, reshuffle, magnet, empties, count, config, clone };
})();
if (typeof module !== 'undefined') module.exports = Engine;
