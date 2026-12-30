// Sonido generado en vivo: viento, agua, lluvia, música y avisos. No usa archivos.
export function crearSonido() {
  let ac, sal, viento, agua, lluvia, pad, reloj, on = false, T = .4, H2O = .3, noche = false, paso = 0;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function arma() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    sal = ac.createGain(); sal.gain.value = 0; const comp = ac.createDynamicsCompressor(); sal.connect(comp); comp.connect(ac.destination);
    const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = u * .96 + (Math.random() * 2 - 1) * .04; d[i] = (Math.random() * 2 - 1) * .35 + u * 3; }
    const capa = (tipo, f, q) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(0, Math.random() * 2); return { g, fl }; };
    viento = capa('bandpass', 380, .9); agua = capa('bandpass', 1500, .7); lluvia = capa('highpass', 2600, .3);
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .11; lg.gain.value = 170; lfo.connect(lg); lg.connect(viento.fl.frequency); lfo.start();
    pad = [110, 164.8, 220].map((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 420; g.gain.value = .035 - i * .006; o.connect(fl); fl.connect(g); g.connect(sal); o.start(); return { o, g }; });
    reloj = setInterval(compas, 420);
  }
  function nota(f, dur, vol, tipo = 'sine', ataque = .02, cuando = 0) {
    if (!on) return; const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + .05);
  }
  function quena(f, dur, vol) {
    const t = ac.currentTime, o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .09); v.frequency.value = 5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .009, t + dur * .6); v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .12); g.gain.setValueAtTime(vol, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(sal); o.start(t); v.start(t); o.stop(t + dur); v.stop(t + dur); nota(f * 2, dur * .8, vol * .16, 'sine', .1);
  }
  const penta = [440, 523.3, 587.3, 659.3, 784, 880];
  function compas() {
    if (!on || document.hidden) return; paso++;
    if (T < .62) { if (paso % 2 === 0 && Math.random() < .5 - T * .4) nota(penta[Math.random() * 6 | 0] / 2, 1.5, .05, 'triangle', .008); if (paso % 16 === 0) quena(penta[1 + Math.random() * 4 | 0], 1.7, .035); if (paso % 16 === 5 && Math.random() < .7) quena(penta[Math.random() * 3 | 0], 1.3, .028); }
    if (T > .5) { const f = lim((T - .5) * 2); if (paso % 4 === 0 || (paso % 4 === 1 && T > .7)) { nota(58, .5, .26 * f, 'sine', .006); nota(88, .13, .1 * f, 'triangle', .004); } if (paso % 16 === 8) nota(233, 2.4, .03 * f, 'sawtooth', .8); }
  }
  function mezcla() {
    if (!ac) return; const t = ac.currentTime, a = (p, v) => p.setTargetAtTime(v, t, 1.2);
    a(viento.g.gain, .05 + T * .13 + (noche ? .03 : 0)); a(agua.g.gain, H2O * .055); a(lluvia.g.gain, lim((T - .6) * 2.6) * .07); const s = T > .65; a(pad[1].o.frequency, s ? 155.6 : 164.8); a(pad[2].o.frequency, s ? 207.7 : 220);
  }
  return {
    activa(v) { if (v && !ac) { try { arma(); } catch { return; } } on = v; if (ac) { ac.resume?.(); sal.gain.setTargetAtTime(v ? .85 : 0, ac.currentTime, .25); mezcla(); } },
    get on() { return on; },
    estado(o) { if (o.tension !== undefined) T = o.tension; if (o.agua !== undefined) H2O = o.agua; if (o.hora) noche = o.hora === 'noche'; mezcla(); },
    toca(k) { if (!on) return; ({ clic: () => nota(660, .09, .06, 'triangle', .004), sube: () => { nota(587, .3, .06, 'triangle'); nota(880, .45, .05, 'triangle', .01, .09); }, baja: () => { nota(311, .35, .07, 'triangle'); nota(233, .5, .07, 'triangle', .01, .1); }, pista: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, .6, .05, 'triangle', .01, i * .08)), fase: () => { quena(587, 1.1, .05); nota(73, 1.3, .22); }, voz: () => nota(190 + Math.random() * 60, .05, .02, 'triangle', .004), final: () => { quena(440, 2, .06); nota(110, 3, .14, 'triangle', .3); } })[k]?.(); }
  };
}
