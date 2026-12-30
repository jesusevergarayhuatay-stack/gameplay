// Une la historia (historia.js), la maqueta (mundo.js) y el sonido (sonido.js) con la pantalla.
import { historia, GENTE, EXTRAS, PISTAS, LUGARES, COMPROMISOS, FINALES, REAL, REAL_FINAL, PREGUNTAS } from './historia.js';
import { crearMundo } from './mundo.js';
import { crearSonido } from './sonido.js';

const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const guarda = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const lee = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const espera = ms => new Promise(r => setTimeout(r, ms));
const COLOR = { cumplido: '#0c7f7c', latente: '#5b5f8c', reactivacion: '#b8480f', crisis: '#8f1238' };
const CASO = 'antes-del-estallido.partida2', VISTOS = 'antes-del-estallido.finales';

let mundo, retr = {}, gen = 'a', clase = false, turno = 0, dec = [], cola = [], fases = {}, estado = null, tic = 0, hasta = 0;
const son = crearSonido();
const g2 = t => t.replace(/or@/g, gen === 'a' ? 'ora' : 'or').replace(/@/g, gen);

/* ---------- encuadre: el panel no tapa la escena ---------- */
let conPanel = false, enCierre = false, enPortada = true;
function encuadra() {
  const alto = innerHeight > innerWidth && innerWidth <= 820;
  if (enPortada) mundo.marco(alto ? 0 : -.17, alto ? .2 : -.02);
  else if (enCierre) mundo.marco(alto ? 0 : -.26, alto ? .27 : 0);
  else if (conPanel) mundo.marco(alto ? 0 : lug === 'mapa' ? -.2 : -.19, alto ? lug === 'mapa' ? .1 : .13 : 0);
  else mundo.marco(0, 0);
}
addEventListener('resize', () => mundo && encuadra());

/* ---------- barra ---------- */
function armaBarra() {
  $('dias').innerHTML = '<i class="v"></i>'.repeat(10);
  $('caras').innerHTML = Object.keys(GENTE).map(k => `<button class="cara" id="c-${k}" style="--v:50" aria-label="${GENTE[k].n}"><img alt="" src="${retr[k].normal}"></button>`).join('');
  for (const k in GENTE) $('c-' + k).onclick = () => aviso(GENTE[k].n, `${GENTE[k].r}. ${confianza(estado.c[k])}`);
}
const confianza = v => v >= 70 ? 'Confía en ti.' : v >= 50 ? 'Te escucha.' : v >= 35 ? 'Duda de ti.' : 'Ya no te cree.';
function pintaBarra(d = {}) {
  const s = estado; if (!s) return;
  $('nd').textContent = s.D; [...$('dias').children].forEach((e, i) => e.classList.toggle('v', i < s.D));
  const T = s.T, pal = T < 30 ? 'Calma' : T < 52 ? 'Inquietud' : T < 76 ? 'Tensión alta' : 'Al límite';
  $('nt').textContent = pal; const b = $('ten').firstElementChild; b.style.width = Math.max(3, T) + '%'; b.style.background = T < 30 ? '#5fd6c9' : T < 52 ? '#ffd23f' : T < 76 ? '#ff9248' : '#ff4b6e'; $('ten').setAttribute('aria-valuenow', T); $('ten').setAttribute('aria-valuetext', pal);
  for (const k in GENTE) {
    const e = $('c-' + k), v = s.c[k]; e.style.setProperty('--v', v); e.style.setProperty('--c', v >= 50 ? '#5fd6c9' : v >= 35 ? '#ffd23f' : '#ff4b6e');
    e.firstElementChild.src = retr[k][v >= 66 ? 'bien' : v < 35 ? 'mal' : 'normal'];
    if (d[k]) { e.querySelector('em')?.remove(); const m = document.createElement('em'), n = Math.abs(d[k]) >= 10 ? 2 : 1; m.textContent = (d[k] > 0 ? '+' : '−').repeat(n); if (d[k] < 0) m.className = 'm'; e.append(m); setTimeout(() => m.remove(), 2000); }
  }
}
let avT = 0;
function aviso(a, b, ms = 3200) { const e = $('aviso'); e.hidden = true; e.replaceChildren(); const s = document.createElement('strong'); s.textContent = a; e.append(s, b); void e.offsetWidth; e.hidden = false; clearTimeout(avT); avT = setTimeout(() => e.hidden = true, ms); }

/* ---------- conversación ---------- */
let avanza = null;
const nunca = new Promise(() => { });
function panel(v) { $('panel').hidden = !v; if (conPanel !== v) { conPanel = v; encuadra(); } }
function pintaDicho(q, texto, animo, modo) {
  const e = $('dicho'), [img, n, r, p] = e.children; e.className = modo || (q ? '' : 'nar');
  if (q) { const G = GENTE[q] || EXTRAS[q] || { n: 'Radio Ankaruma', r: 'Boletín de madrugada' }; n.textContent = G.n; r.textContent = G.r; img.src = retr[q]?.[animo || 'normal'] || RADIO; }
  document.querySelectorAll('.cara').forEach(c => c.classList.toggle('on', c.id === 'c-' + q)); return p;
}
const RADIO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#24163a" d="M0 0h100v100H0z"/><path stroke="#fff" stroke-width="3" d="M30 34 70 14"/><rect x="14" y="34" width="72" height="48" rx="8" fill="#c2185b"/><circle cx="36" cy="58" r="15" fill="#24163a"/><circle cx="36" cy="58" r="8" fill="#ffd23f"/><path fill="#fff" d="M60 44h18v8H60z"/><circle cx="64" cy="66" r="4" fill="#fff"/><circle cx="75" cy="66" r="4" fill="#fff"/></svg>');
function dice(q, texto, animo) {
  texto = g2(texto); panel(true); $('lista').replaceChildren(); $('reloj').className = ''; mundo.habla(q, animo);
  const p = pintaDicho(q, texto, animo), mio = turno; $('sigue').classList.remove('v'); $('dicho').disabled = false;
  return new Promise(res => {
    let i = 0, listo = false; p.replaceChildren(); const vis = document.createElement('span'), inv = document.createElement('span'); inv.style.opacity = 0; p.append(vis, inv); inv.textContent = texto;
    const fin = () => { clearInterval(tic); listo = true; vis.textContent = texto; inv.textContent = ''; $('sigue').classList.add('v'); };
    clearInterval(tic); if (quieto) fin(); else tic = setInterval(() => { i += 2; if (i >= texto.length) return fin(); vis.textContent = texto.slice(0, i); inv.textContent = texto.slice(i); if (q && i % 8 === 0) son.toca('voz'); }, 32);
    avanza = () => { if (mio !== turno) return; if (!listo) return fin(); avanza = null; son.toca('clic'); res(); };
  });
}
$('dicho').onclick = () => avanza?.();
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || !$('portada').hidden || enCierre) return;
  if ((e.key === ' ' || e.key === 'Enter') && avanza && !e.target.closest?.('#ops,#caras')) { e.preventDefault(); if (!e.repeat) avanza(); }
  const n = /^[1-9]$/.test(e.key) ? +e.key - 1 : 'abcdefg'.indexOf(e.key.toLowerCase()); if (n >= 0 && !e.ctrlKey && !e.metaKey) $('lista').children[n]?.click();
});

const costo = f => f?.D < 0 ? (f.D === -1 ? '1 día' : -f.D + ' días') : '';
function reloj() { const r = $('reloj'); if (!clase) return; r.className = 'v'; let s = 40; $('seg').textContent = s; const b = r.querySelector('i'); b.getAnimations?.().forEach(a => a.cancel()); b.animate?.([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 40000, fill: 'forwards' }); const mio = r.t = setInterval(() => { if (r.className !== 'v' || r.t !== mio) return clearInterval(mio); s--; $('seg').textContent = s > 0 ? s : 'decidan'; if (s <= 0) clearInterval(mio); }, 1000); }
function muestraOps(preg, ops, pulsa) {
  panel(true); clearInterval(tic); avanza = null; const p = pintaDicho(null, '', '', 'nar pre'); p.textContent = g2(preg); $('sigue').classList.remove('v'); $('dicho').disabled = true;
  $('lista').replaceChildren(...ops.map((o, i) => { const b = document.createElement('button'); b.className = 'op'; b.id = 'op-' + i; const u = document.createElement('u'), s = document.createElement('span'); u.textContent = 'ABCDEFG'[i]; s.textContent = g2(o.t); if (o.d) { const m = document.createElement('small'); m.textContent = o.d; s.append(m); } b.append(u, s); const c = costo(o.f); if (c) { const d = document.createElement('b'); d.className = 'dia'; d.textContent = c; b.append(d); } b.onclick = () => pulsa(i, b); return b; }));
  reloj();
}
const anota = v => { dec.push(v); guarda(CASO, { gen, clase, dec, fases }); return v; };

/* ---------- lo que la historia le pide a la pantalla ---------- */
function director() {
  const mio = turno, vivo = f => async (...a) => { if (mio !== turno) return nunca; const r = await f(...a); return mio === turno ? r : nunca; };
  const rep = () => cola.length > 0 || hasta > 0;
  const g = {
    fase: vivo(async (n, t, sub) => {
      fases[n] = dec.length; if (n === hasta) hasta = 0; if (rep()) return; panel(false); mundo.habla(null); son.toca('fase');
      estado = g.s; pintaBarra(); $('fase').children[0].textContent = t; $('fase').children[1].textContent = sub; $('fase').hidden = false;
      await Promise.race([espera(quieto ? 3500 : 3000), new Promise(r => $('fase').onclick = r)]); $('fase').hidden = true;
    }),
    di: vivo(async (q, t, a) => { if (!rep()) await dice(q, t, a); }),
    pista: vivo(async p => { pintaPistas(); if (rep()) return; son.toca('pista'); aviso('Nueva pista: ' + PISTAS[p].n, PISTAS[p].d, 5200); }),
    cambio(d) { if (mio !== turno) return; estado = g.s; pintaBarra(rep() ? {} : d); aplica({ tension: g.s.T / 100 }); if (rep()) return; const sube = Object.entries(d).reduce((a, [k, v]) => a + (k === 'T' ? -v : k === 'D' ? 0 : v), 0); if (sube) son.toca(sube > 0 ? 'sube' : 'baja'); if (d.D > 0) aviso('Ganaste tiempo', `La comunidad te da ${d.D} días más.`); },
    mundo(o) { if (mio === turno) aplica(o); },
    cam(l) { if (mio === turno) { mundo.ir(l); lug = l; } },
    elige: vivo(async (id, preg, ops) => {
      if (rep()) return anota(cola.shift());
      return new Promise(r => muestraOps(preg, ops, i => { son.toca('clic'); $('lista').replaceChildren(); $('reloj').className = ''; r(anota(i)); }));
    }),
    mapa: vivo(async (id, lugares, quedan) => {
      if (rep()) return anota(cola.shift());
      g.cam('mapa'); $('lista').className = 'dos'; encuadra(); if (quedan < 4) await espera(500);
      return new Promise(r => {
        const va = i => { $('lista').className = ''; son.toca('clic'); pines = []; $('pines').replaceChildren(); $('lista').replaceChildren(); $('reloj').className = ''; r(anota(lugares[i])); };
        muestraOps(quedan === 1 ? 'Te queda tiempo para un lugar más.' : `¿A dónde vas? Puedes visitar ${quedan} lugares más.`, lugares.map(l => ({ t: LUGARES[l].n, d: LUGARES[l].d })), va);
        pines = lugares.map((l, i) => { const b = document.createElement('button'); b.className = 'pin'; b.setAttribute('aria-label', LUGARES[l].n); const n = document.createElement('b'); n.textContent = 'ABCDEF'[i]; b.append(n); b.onclick = () => va(i); $('pines').append(b); return { l, b }; });
        [...$('lista').querySelectorAll('u')].forEach(u => u.style.display = 'block'); sigue();
      });
    }),
    varios: vivo(async (id, preg, lista, max, info) => {
      if (rep()) return anota(cola.shift());
      const n = Math.min(max, lista.length);
      if (lista.length <= n) { return anota(lista); }
      return new Promise(r => {
        const sel = []; muestraOps(preg, lista.map(p => ({ t: info[p].n, d: info[p].d || 'A cargo: ' + info[p].q })), (i, b) => { const p = lista[i], k = sel.indexOf(p); if (k >= 0) sel.splice(k, 1); else if (sel.length < n) sel.push(p); b.classList.toggle('sel', sel.includes(p)); b.setAttribute('aria-pressed', sel.includes(p)); son.toca('clic'); pon(); });
        const c = document.createElement('button'); c.className = 'op'; c.id = 'confirma'; $('lista').append(c);
        const pon = () => { c.disabled = sel.length < n; c.textContent = sel.length < n ? `Elige ${n - sel.length} más` : 'Confirmar'; }; pon();
        c.onclick = () => { son.toca('clic'); $('lista').replaceChildren(); $('reloj').className = ''; r(anota([...sel])); };
      });
    }),
    final: vivo(async f => {
      const v = new Set(lee(VISTOS) || []); v.add(f); guarda(VISTOS, [...v]); if (rep()) return; panel(false); son.toca('final');
      $('fase').children[0].textContent = FINALES[f].n; $('fase').children[1].textContent = f === 'crisis' ? 'Esa noche…' : 'Un año después…'; $('fase').hidden = false; await Promise.race([espera(2600), new Promise(r => $('fase').onclick = r)]); $('fase').hidden = true;
    }),
    cierre: vivo(async s => { guarda(CASO, null); cierra(s); })
  };
  return g;
}
let lug = 'portada', pines = [];
function aplica(o) { mundo.pon(o); son.estado(o); }
function sigue() { if (!pines.length) return; for (const p of pines) { const q = mundo.pantalla(p.l); p.b.style.transform = `translate(${q.x}px,${q.y}px)`; const r = $('panel').getBoundingClientRect(); p.b.style.visibility = q.x < 20 || q.x > innerWidth - 20 || (q.x < r.right + 20 && q.x > r.left - 20 && q.y > r.top - 4) ? 'hidden' : ''; } requestAnimationFrame(sigue); }
function pintaPistas() { const n = estado ? estado.pistas.length : 0; $('np').hidden = !n; $('np').textContent = n; }

/* ---------- cierre ---------- */
const nodo = (t, c, ...h) => { const e = document.createElement(t); if (c) e.className = c; e.append(...h); return e; };
function cierra(s) {
  panel(false); mundo.habla(null); $('barra').hidden = true; enCierre = true; encuadra();
  const f = s.final, F = FINALES[f], c = $('cierre'), vistos = lee(VISTOS) || [f]; c.style.setProperty('--f', COLOR[f]); c.replaceChildren(); c.scrollTop = 0;
  c.append(nodo('header', '', nodo('h1', '', F.n), nodo('p', '', F.t)));
  const sec = (t, ...h) => { const e = nodo('section', '', nodo('h2', '', t), ...h); c.append(e); };
  const top = [...s.log].sort((a, b) => b.p - a.p).slice(0, 4), decs = s.log.filter(x => top.includes(x));
  sec('Las decisiones que cambiaron el resultado', ...(decs.length ? decs.map(d => nodo('div', 'dec', nodo('strong', '', d.h), nodo('p', '', d.e), nodo('p', '', d.a))) : [nodo('p', '', 'No hubo un solo momento. La tensión subió de a pocos, decisión tras decisión.')]));
  if (s.firmado && s.cumplidos) sec('Qué pasó con lo firmado', ...s.pactos.map(p => { const ok = s.cumplidos.includes(p); return nodo('div', 'pac' + (ok ? '' : ' no'), nodo('span', '', COMPROMISOS[p].n), nodo('b', '', ok ? 'Se cumplió' : 'Quedó en papel')); }));
  const falta = Object.keys(PISTAS).filter(p => !s.pistas.includes(p));
  if (falta.length) sec('Lo que no llegaste a averiguar', ...falta.map(p => nodo('div', 'dec', nodo('strong', '', PISTAS[p].n), nodo('p', '', PISTAS[p].d))));
  const dl = nodo('dl', 'real'); dl.style.margin = '0 0 14px'; for (const [a, b] of REAL) dl.append(nodo('dt', '', a), nodo('dd', '', b));
  sec('Qué haría la Defensoría en la vida real', dl, nodo('p', '', REAL_FINAL[f]), nodo('p', 'fin', 'La ley le encarga prevenir y monitorear conflictos sociales, y mediar para una salida pacífica (Ley 26520, artículo 9, modificada por la Ley 32028). Su trabajo durante las protestas sigue lineamientos propios (Resolución Administrativa 0002-2025/DP-PAD). Este juego es un prototipo educativo y no es un producto oficial de la Defensoría del Pueblo.'));
  sec('Para conversar en clase', nodo('ol', '', ...PREGUNTAS[f].map(p => nodo('li', '', p))));
  const fin = nodo('div', 'finales', ...Object.keys(FINALES).map(k => { const d = nodo('div', vistos.includes(k) ? 'v' : '', vistos.includes(k) ? FINALES[k].n : 'Por descubrir'); d.style.setProperty('--f', COLOR[k]); return d; }));
  sec('Tus finales', fin);
  const pie = nodo('div', 'pie'), bt = (t, cl, f) => { const b = nodo('button', 'boton ' + cl, t); b.onclick = f; pie.append(b); return b; };
  bt('Jugar otra vez', '', () => juega([]));
  const copiaF = { ...fases }, copiaD = [...dec];
  if (copiaF[4] !== undefined) bt('Volver a la mediación con las mismas pistas', 'c', () => juega(copiaD.slice(0, copiaF[4]), 4));
  if (copiaF[3] !== undefined) bt('Volver al día de la protesta', 'c', () => juega(copiaD.slice(0, copiaF[3]), 3));
  if (copiaF[2] !== undefined) bt('Volver a la supervisión', 'c', () => juega(copiaD.slice(0, copiaF[2]), 2));
  const cp = bt('Copiar resumen y preguntas', 'c', async () => { const t = `Antes del estallido · ${F.n}\n\nDecisiones que cambiaron el resultado:\n${decs.map(d => `- ${d.h}. ${d.e}`).join('\n')}\n\nPara conversar:\n${PREGUNTAS[f].map((p, i) => `${i + 1}. ${p}`).join('\n')}`; try { await navigator.clipboard.writeText(t); cp.textContent = 'Copiado'; } catch { cp.textContent = 'No se pudo copiar'; } });
  c.append(pie); c.hidden = false;
}

/* ---------- arranque ---------- */
function juega(previas, fase = 0) {
  turno++; hasta = fase; clearInterval(tic); avanza = null; dec = []; fases = {}; cola = [...previas]; pines = []; $('lista').className = ''; $('pines').replaceChildren(); $('lista').replaceChildren(); $('cierre').hidden = true; $('fase').hidden = true; $('aviso').hidden = true; enCierre = enPortada = false; estado = null;
  document.body.classList.toggle('clase', clase); $('portada').hidden = true; $('barra').hidden = false; panel(false); encuadra(); mundo.limpia(); $('np').hidden = true;
  historia(director()).catch(e => { console.error(e); aviso('Algo falló', 'Abre Ajustes y elige «Empezar de nuevo».', 9000); });
}
const lee1 = () => { gen = $('genA').checked ? 'a' : 'o'; clase = $('modoC').checked; };
$('empezar').onclick = () => { lee1(); son.activa(true); juega([]); };
$('continuar').onclick = () => { const p = lee(CASO); gen = p.gen; clase = p.clase; son.activa(true); juega(p.dec); };
document.querySelectorAll('[data-cierra]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('bLibreta').onclick = () => { const p = estado?.pistas || []; $('libreta').querySelector('ul').replaceChildren(...(p.length ? p.map(k => nodo('li', '', nodo('strong', '', PISTAS[k].n), PISTAS[k].d)) : [nodo('li', '', 'Todavía nada comprobado. Solo versiones.')])); $('libreta').showModal(); };
const pintaAj = () => { $('aSon').lastElementChild.textContent = son.on ? 'Activado' : 'Apagado'; $('aCal').lastElementChild.textContent = ['Ligeros', 'Medios', 'Altos'][mundo.calidad()]; $('aModo').lastElementChild.textContent = clase ? 'En clase' : 'Solo'; };
$('bAjustes').onclick = () => { pintaAj(); $('ajustes').showModal(); };
$('aSon').onclick = () => { son.activa(!son.on); pintaAj(); };
$('aCal').onclick = () => { mundo.calidad((mundo.calidad() + 1) % 3); pintaAj(); };
$('aModo').onclick = () => { clase = !clase; document.body.classList.toggle('clase', clase); if (!clase) $('reloj').className = ''; pintaAj(); };
$('aRei').onclick = () => { $('ajustes').close(); juega([]); };

requestAnimationFrame(() => setTimeout(() => {
  try {
    mundo = crearMundo($('lienzo')); retr = mundo.retratos(); armaBarra(); mundo.ir('portada'); mundo.iniciar(); encuadra();
    const b = $('empezar'); b.disabled = false; b.textContent = 'Empezar'; if (lee(CASO)?.dec?.length) $('continuar').hidden = false;
  } catch (e) { console.error(e); $('empezar').textContent = 'No se pudo abrir'; $('nota').textContent = 'Este navegador no muestra gráficos 3D. Prueba con otro navegador o actualízalo.'; }
}, 30));
window.__juego = { get m() { return mundo; }, get e() { return estado; } };
