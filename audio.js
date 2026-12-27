// Ses ve müzik: hepsi kodla üretilir, hazır kayıt kullanılmaz.
const Snd = (() => {
  let ac, mg, sg, timer, step = 0, next = 0, root = 0, on = { sfx: true, mus: true };
  const boot = () => { try {
    if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); const lim = ac.createDynamicsCompressor(); lim.connect(ac.destination); mg = ac.createGain(); mg.gain.value = .5; mg.connect(lim); sg = ac.createGain(); sg.connect(lim); }
    if (ac.state === 'suspended') ac.resume(); return true; } catch { return false; } };
  function note(f, t, d, type, v, out, to, lp) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); if (lp) { const l = ac.createBiquadFilter(); l.frequency.value = lp; o.connect(l).connect(g); } else o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .03); }
  let nb; function noise(t, d, v, hp, out) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d); }
  const hz = n => 440 * 2 ** ((n + root - 69) / 12);
  // Fmaj7 - Dm7 - Gm7 - C7 üzerine hafif bir market müziği; 8 ölçülük ezgi
  const CH = [[53, 57, 60, 64], [50, 57, 60, 65], [55, 58, 62, 65], [48, 58, 64, 67]];
  const ME = '9..C..E.C..9....|9..A..C.A..5....|A..C..D.F..D.C..|C..A..9.7.......|9..C..E.H..E....|F..E..C.A..C....|A.C.D.F.D.C.A...|7..9..5.........'.split('|').map(b => [...b]);
  const NT = { 5: 65, 7: 67, 9: 69, A: 70, C: 72, D: 74, E: 76, F: 77, H: 79 };
  function sched() { if (!ac || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .06; const s16 = .135;
    while (next < ac.currentTime + .35) { const bar = Math.floor(step / 16) % 16, i = step % 16, c = CH[bar % 4], sw = i % 2 ? .02 : 0, t = next + sw;
      if ([0, 6, 8, 14].includes(i)) note(hz(i === 8 || i === 14 ? c[0] - 5 : c[0] - 12), t, .3, 'triangle', .34, mg, 0, 500);
      if ([3, 6, 10, 13].includes(i)) c.slice(1).forEach(n => note(hz(n), t, .16, 'triangle', .055, mg));
      if (i % 2 === 0) noise(t, .035, i % 4 ? .035 : .055, 7000, mg); if (i === 4 || i === 12) noise(t, .07, .06, 2500, mg);
      const m = bar < 12 && ME[bar % 8][i]; if (NT[m]) { note(hz(NT[m]), t, .42, 'sine', .15, mg); note(hz(NT[m]) * 4, t, .09, 'sine', .035, mg); }
      step++; next += s16; } }
  const music = () => { clearInterval(timer); if (on.mus && ac) { timer = setInterval(sched, 100); } };
  const T = (f, t = 0, d = .12, type = 'triangle', v = .2, to) => on.sfx && boot() && note(f, ac.currentTime + t, d, type, v, sg, to);
  const N = (t, d, v, hp) => on.sfx && boot() && noise(ac.currentTime + t, d, v, hp, sg);
  return { on, wake() { if (boot() && !timer) music(); }, set(s, m) { on.sfx = s; on.mus = m; if (!m) { clearInterval(timer); timer = 0; } else music(); }, theme(i) { root = [0, -3, 2, 4, -5, 5, 1, 3, -2, 7][i]; }, sleep() { if (ac) ac.suspend(); }, resume() { if (ac) ac.resume(); },
    pick() { T(560, 0, .06); T(840, .02, .05, 'sine', .1); }, put() { T(210, 0, .1, 'sine', .4, 110); N(0, .04, .12, 1500); }, bad() { T(160, 0, .16, 'square', .07); }, tap() { T(700, 0, .05, 'sine', .2, 480); },
    match(c) { const b = 440 * 2 ** (Math.min(c, 9) * 2 / 12); [1, 1.26, 1.5, 2].forEach((m, i) => { T(b * m, i * .055, .28); T(b * m * 2, i * .055, .14, 'sine', .08); }); N(.03, .2, .08, 5000); },
    power() { [392, 523, 659, 784, 1047].forEach((f, i) => { T(f, i * .05, .22, 'square', .07); T(f * 2, i * .05 + .02, .25, 'sine', .1); }); N(0, .3, .08, 4000); }, unbox() { T(300, 0, .12, 'triangle', .2, 700); T(1100, .1, .2); T(1650, .16, .25); N(0, .1, .18, 900); }, ice() { [2100, 2700, 1900].forEach((f, i) => T(f, i * .03, .1, 'sine', .12)); N(0, .15, .15, 4000); }, shut() { for (let i = 0; i < 7; i++) N(i * .06, .05, .16, 1200); T(180, .4, .16, 'sine', .3, 90); },
    bell() { [1568, 2093].forEach((f, i) => T(f, i * .09, .5, 'sine', .14)); }, star(i) { T(660 * 1.25 ** i, 0, .35, 'triangle', .26); N(0, .1, .12, 3000); }, win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { T(f, i * .09, .4); T(f / 2, i * .09, .3, 'sine', .15); }); }, lose() { [392, 330, 262, 196].forEach((f, i) => T(f, i * .17, .34)); },
    coin(i = 0) { T(988, i * .05, .07, 'square', .05); T(1319, i * .05 + .05, .16, 'square', .05); }, tick() { T(900, 0, .04, 'square', .05); }, wipe() { N(0, .4, .08, 900); } };
})();
