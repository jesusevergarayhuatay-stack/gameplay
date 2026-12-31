// Sonido generado en vivo: música, viento, agua, lluvia y avisos. No usa archivos.
// La música cambia con la etapa (RITMOS) y se endurece con la tensión.
const RITMOS = { // pulso por minuto · qué instrumentos suenan
  0: { bpm: 92, punteo: 1, bombo: .5, melodia: 1, semilla: 0 },
  1: { bpm: 96, punteo: 1, bombo: .55, melodia: .6, semilla: .5 },
  2: { bpm: 108, punteo: 1, bombo: .8, melodia: 1, semilla: 1 },
  3: { bpm: 118, punteo: .5, bombo: 1.25, melodia: 0, semilla: 1, marcha: 1 },
  4: { bpm: 90, punteo: .8, bombo: .4, melodia: .35, semilla: .35 },
  5: { bpm: 102, punteo: 1, bombo: .7, melodia: 1, semilla: .8 }
};
const LA = 220, st = n => LA * Math.pow(2, n / 12);
const ACORDES = { Am: [0, 3, 7, 12], C: [3, 7, 10, 15], G: [-2, 2, 5, 10], Em: [-5, -2, 2, 7] };
const VUELTA = ['Am', 'Am', 'C', 'G', 'C', 'G', 'Em', 'Am'];
// melodía: [paso dentro de la vuelta de 64, semitono, duración en pasos]
const CANTO = [
  [[0, 12, 3], [3, 15, 1], [4, 17, 4], [8, 19, 3], [11, 17, 1], [12, 15, 4], [16, 15, 2], [18, 17, 2], [20, 15, 2], [22, 12, 2], [24, 10, 6], [32, 15, 3], [35, 17, 1], [36, 19, 4], [40, 17, 2], [42, 15, 2], [44, 10, 4], [48, 7, 2], [50, 10, 2], [52, 12, 2], [54, 10, 2], [56, 12, 7]],
  [[0, 19, 2], [2, 17, 2], [4, 15, 4], [10, 12, 2], [12, 15, 4], [16, 19, 4], [20, 22, 3], [24, 17, 7], [36, 15, 2], [38, 12, 2], [40, 10, 4], [44, 7, 4], [48, 10, 3], [52, 7, 3], [56, 12, 7]]
];

export function crearSonido({ mira = .3 } = {}) {
  let ac, sal, mus, viento, agua, lluvia, ruido, modo = 2, T = .4, H2O = .3, noche = false, etapa = 0, paso = 0, prox = 0;
  const cuerdas = new Map(), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  function arma() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    sal = ac.createGain(); sal.gain.value = 0; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; sal.connect(comp); comp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 1; mus.connect(sal);
    const eco = ac.createDelay(1), vuelve = ac.createGain(), ecoS = ac.createGain(); eco.delayTime.value = .23; vuelve.gain.value = .28; ecoS.gain.value = .22; mus.connect(eco); eco.connect(vuelve); vuelve.connect(eco); eco.connect(ecoS); ecoS.connect(sal);
    ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruido.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = u * .96 + (Math.random() * 2 - 1) * .04; d[i] = (Math.random() * 2 - 1) * .35 + u * 3; }
    const capa = (tipo, f, q) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(0, Math.random() * 2); return { g, fl }; };
    viento = capa('bandpass', 380, .9); agua = capa('bandpass', 1500, .7); lluvia = capa('highpass', 2600, .3);
    prox = ac.currentTime + .1; setInterval(agenda, 90); agenda();
  }
  function nota(f, dur, vol, tipo = 'sine', ataque = .02, cuando = 0, a = sal) {
    const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(a); o.start(t); o.stop(t + dur + .05);
  }
  /* cuerda pulsada, con timbre de charango */
  function cuerda(f) {
    const k = Math.round(f); if (cuerdas.has(k)) return cuerdas.get(k);
    const n = Math.round(ac.sampleRate / f), b = ac.createBuffer(1, Math.round(ac.sampleRate * .9), ac.sampleRate), d = b.getChannelData(0), a = Array.from({ length: n }, () => Math.random() * 2 - 1);
    for (let i = 0, p = 0; i < d.length; i++) { const q = (p + 1) % n; d[i] = a[p] * Math.min(1, (d.length - i) / 2000); a[p] = (a[p] * .52 + a[q] * .48) * .994; p = q; }
    cuerdas.set(k, b); return b;
  }
  function pulsa(f, vol, t) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = cuerda(f); s.playbackRate.value = f * (Math.round(ac.sampleRate / f) + .48) / ac.sampleRate; /* afina */ g.gain.value = vol; s.connect(g); g.connect(mus); s.start(t); }
  function bombo(t, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(125, t); o.frequency.exponentialRampToValueAtTime(52, t + .11); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .34); o.connect(g); g.connect(mus); o.start(t); o.stop(t + .36); golpe(t, vol * .22, 900, .03); }
  function golpe(t, vol, corte, dur) { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; fl.type = 'highpass'; fl.frequency.value = corte; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(mus); s.start(t, Math.random() * 2, dur + .02); }
  function quena(f, dur, vol, t) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(), g2 = ac.createGain(); o.frequency.setValueAtTime(f * .975, t); o.frequency.linearRampToValueAtTime(f, t + .06); o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = .13; v.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .008, t + Math.max(.1, dur * .7)); v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(mus); for (const x of [o, o2, v]) { x.start(t); x.stop(t + dur + .02); } golpe(t, vol * .5, 2400, .05);
  }
  /* un paso = una semicorchea; el golpe largo-corto-corto es el del huayno */
  function toca(t) {
    const R = RITMOS[etapa] || RITMOS[0], p = paso % 64, c = p % 8, m = p % 4, vuelta = Math.floor(paso / 64), dura = lim((T - .5) * 2.4), ac4 = ACORDES[VUELTA[Math.floor(p / 8)]], corto = 60 / R.bpm / 4;
    if (m === 0) bombo(t, (c === 0 ? .42 : .27) * R.bombo * (1 + dura * .5));
    if (m === 3 && dura > .35) bombo(t, .2 * dura * R.bombo);
    if (m !== 1) golpe(t, (m === 0 ? .05 : .028) * R.semilla, 5200, .05);
    if (R.marcha && c === 4) golpe(t, .13, 1500, .09);
    if (m !== 1 && R.punteo) { const v = (m === 0 ? .2 : .12) * R.punteo * (1 - dura * .35); if (m === 0) ac4.forEach((n, i) => pulsa(st(n + 12), v * .62, t + i * .011)); else { pulsa(st(ac4[(m + vuelta) % 4] + 12), v, t); pulsa(st(ac4[(m + 1) % 4] + 12), v * .6, t + .012); } }
    if (c === 0) pulsa(st(ac4[0] - 12), .34, t); else if (c === 4) pulsa(st(ac4[2] - 12), .24, t);
    if (dura > .5 && p % 32 === 0) quena(st(-12), corto * 26, .035 * dura, t);
    if (T < .72 && R.melodia && vuelta % 2 === 1) for (const [q, n, l] of CANTO[(vuelta >> 1) % 2]) if (q === p) quena(st(n), l * corto * .95, .075 * R.melodia, t);
    paso++; prox += corto * (m === 0 || m === 1 ? 1.04 : .96);
  }
  function agenda() {
    if (modo !== 0 || !ac) return; if (prox < ac.currentTime) prox = ac.currentTime + .05;
    if (typeof document !== 'undefined' && document.hidden) return;
    while (prox < ac.currentTime + mira) toca(prox);
  }
  function mezcla() {
    if (!ac) return; const t = ac.currentTime, a = (p, v) => p.setTargetAtTime(v, t, 1);
    a(viento.g.gain, .03 + T * .08 + (noche ? .03 : 0)); a(agua.g.gain, H2O * .04); a(lluvia.g.gain, lim((T - .6) * 2.6) * .06);
  }
  const pon = v => { if (v < 2 && !ac) { try { arma(); } catch { return; } } modo = v; if (ac) { ac.resume?.(); const t = ac.currentTime; sal.gain.setTargetAtTime(v < 2 ? .9 : 0, t, .2); mus.gain.setTargetAtTime(v === 0 ? 1 : 0, t, .2); mezcla(); agenda(); } };
  return {
    modo(v) { if (v !== undefined) pon(v); return modo; }, // 0 todo · 1 sin música · 2 apagado
    get on() { return modo < 2; },
    etapa(n) { etapa = n; paso = 0; },
    estado(o) { if (o.tension !== undefined) T = o.tension; if (o.agua !== undefined) H2O = o.agua; if (o.hora) noche = o.hora === 'noche'; mezcla(); },
    toca(k) { if (modo > 1 || !ac) return; ({ clic: () => nota(660, .09, .06, 'triangle', .004), sube: () => { nota(587, .3, .07, 'triangle'); nota(880, .45, .06, 'triangle', .01, .09); }, baja: () => { nota(311, .35, .08, 'triangle'); nota(233, .5, .08, 'triangle', .01, .1); }, pista: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, .6, .06, 'triangle', .01, i * .08)), fase: () => { nota(73, 1.3, .25); nota(440, .8, .05, 'triangle', .02); nota(659, 1, .05, 'triangle', .02, .14); }, voz: () => nota(190 + Math.random() * 60, .05, .018, 'triangle', .004), final: () => [220, 330, 440, 659].forEach((f, i) => nota(f, 2.4, .07, 'triangle', .02, i * .16)) })[k]?.(); }
  };
}
