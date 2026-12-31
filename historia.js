// Antes del estallido · Caso 1: El agua de Ankaruma
// Aquí está todo el guion. Para cambiar un diálogo basta con editar el texto.
// g.di(quién, texto, ánimo)  ánimo: 'bien' | 'normal' | 'mal'
// f:{eul,wil,ren,tom,fid,nel} = confianza · T = tensión · D = días

export const GENTE = {
  eul: { n: 'Eulalia Ccori', r: 'Presidenta de la comunidad', e: 'Pide que el agua vuelva antes de la siembra.' },
  wil: { n: 'Wilmer Ccori', r: 'Líder de los jóvenes', e: 'Pide que la mina se vaya. Ya no cree en promesas.' },
  ren: { n: 'Renata Salcedo', r: 'Relaciones comunitarias, Minera Altaluz', e: 'Pide que no haya bloqueo antes de conversar.' },
  tom: { n: 'Tomás Arce', r: 'Técnico de la autoridad del agua', e: 'Pide un pedido formal para ir a medir.' },
  fid: { n: 'Fidel Rosas', r: 'Alcalde', e: 'Pide firmar algo rápido.' },
  nel: { n: 'Nelly Paucar', r: 'Dueña de la bodega', e: 'Pide que nadie cierre la vía.' }
};

export const EXTRAS = {
  pol: { n: 'Capitán Iván Montes', r: 'Jefe de la comisaría' },
  sal: { n: 'Lucía Ramos', r: 'Enfermera del centro de salud' }
};

export const FRENTES = {
  calle: { n: 'La calle', d: 'Observar la marcha y avisar de riesgos' },
  comisaria: { n: 'La comisaría', d: 'Ver cómo están las personas detenidas' },
  salud: { n: 'El centro de salud', d: 'Ver si atienden bien a los heridos' },
  camaras: { n: 'Las cámaras del municipio', d: 'Mirar todo el recorrido desde arriba' },
  enlace: { n: 'Las autoridades', d: 'Policía, Fiscalía y subprefectura' }
};

export const PISTAS = {
  grietas: { n: 'El canal pierde agua', d: 'Tiene grietas y nadie lo repara hace dos años.', x: 'Nadie propuso reparar el canal.' },
  bombeo: { n: 'La mina cambió su bombeo', d: 'Saca más agua desde hace tres semanas y no avisó.', x: 'Nadie propuso regular el bombeo.' },
  lluvia: { n: 'Llovió menos', d: 'Cayó un tercio menos de lluvia que otros años.', x: 'Nadie propuso turnos de riego para una temporada seca.' },
  acta: { n: 'El acta olvidada', d: 'De ocho promesas de hace cuatro años, se cumplieron dos.', x: 'Nadie recordó en la mesa que ya hubo promesas sin cumplir.' },
  bodega: { n: 'Lo que cuesta un bloqueo', d: 'El último duró nueve días y golpeó a quien nadie consultó.', x: 'Nadie propuso mantener la vía abierta mientras se conversaba.' },
  asamblea: { n: 'Quién decide', d: 'Eulalia no puede firmar sola: decide la asamblea.', x: 'No supiste que el acta debía pasar por la asamblea.' }
};

export const LUGARES = {
  canal: { n: 'El canal', d: 'Recórrelo con Eulalia', cam: 'canal' },
  mina: { n: 'La mina', d: 'Pide ver la caseta de bombeo', cam: 'mina' },
  lluvia: { n: 'La estación de lluvias', d: 'Busca al técnico del agua', cam: 'lluvia' },
  archivo: { n: 'El local comunal', d: 'Wilmer guarda un acta antigua', cam: 'comunidad' },
  bodega: { n: 'La bodega', d: 'Está justo donde sería el bloqueo', cam: 'bodega' },
  asamblea: { n: 'La asamblea', d: 'Esta noche se reúne la comunidad', cam: 'plaza' }
};

export const COMPROMISOS = {
  bombeo: { n: 'Regular el bombeo en época de siembra y avisar cada cambio', q: 'Mina', causa: 1, abre: 'que la mina cambió su bombeo' },
  canal: { n: 'Reparar el canal: la comunidad pone faena; el municipio, materiales', q: 'Comunidad y municipio', causa: 1, abre: 'que el canal tiene grietas' },
  turnos: { n: 'Turnos de riego para una temporada con poca lluvia', q: 'Comunidad y autoridad del agua', causa: 1, abre: 'que llovió menos' },
  veedores: { n: 'Medir el agua juntos, con jóvenes de la comunidad', q: 'Todos', causa: 0, abre: 'qué quieren los jóvenes, o medir el agua juntos' },
  paso: { n: 'Vía abierta mientras se dialogue', q: 'Comunidad', causa: 0, abre: 'lo que cuesta un bloqueo' },
  comite: { n: 'Crear un comité para seguir conversando', q: 'Un representante de cada parte', causa: 0 },
  viveres: { n: 'La mina entrega víveres y pinta la escuela', q: 'Mina', causa: 0 }
};

export const FINALES = {
  cumplido: { n: 'Acuerdo cumplido', t: 'El agua volvió, y no por suerte. Cada quien hizo su parte y todos pudieron verlo.' },
  latente: { n: 'Conflicto latente', t: 'Hay calma. Nadie protesta. Pero parte del problema sigue ahí, en silencio.' },
  reactivacion: { n: 'Reactivación', t: 'Las banderas volvieron a la vía. Ahora, además, casi nadie cree en las actas.' },
  crisis: { n: 'Crisis', t: 'La vía quedó cerrada de noche. La radio habla de personas heridas. Nadie quería llegar aquí.' }
};

// opciones que ayudan: sirven para separar «lo que ayudó» de «lo que pesó en contra»
const AYUDA = { llamada: 'tod', piedras: 'ir', detenidos: 'ver', heridos: 'tod', reserva: 'ella', medir: 'jun', acta: 'pre', nelly: 'inv', asamblea: 'cla', apertura: 'reg', firma: 'det asa', segunda: 'lluvia grietas bombeo', negativa: 'dec' };
const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];

class Estallido extends Error {}

export async function historia(g) {
  const s = g.s = {
    T: 42, D: 10, c: { eul: 50, wil: 40, ren: 50, tom: 55, fid: 55, nel: 45 },
    pistas: [], visitas: [], fl: {}, pactos: [], seg: [], buenas: 0, pasados: 0, fallas: 0, log: [], porque: [], final: null, causa: ''
  };
  let mesaAbierta = false;
  const lim = v => Math.max(0, Math.min(100, v));
  const fx = f => {
    if (!f) return;
    const d = {};
    for (const k in f) {
      if (k === 'T') { s.T = Math.min(s.enMarcha ? 92 : 100, lim(s.T + f.T)); d.T = f.T; }
      else if (k === 'D') { s.D += f.D; if (f.D < 0) s.pasados -= f.D; d.D = f.D; }
      else { s.c[k] = lim(s.c[k] + f[k]); d[k] = f[k]; }
    }
    const sinDias = s.D < 0;
    if (sinDias) s.D = 0;
    g.cambio(d);
    if (sinDias) { s.causa = 'tiempo'; throw new Estallido(); }
    if (s.T >= 100) { s.causa = 'tension'; throw new Estallido(); }
  };
  const di = (q, t, a) => g.di(q, t, a);
  const nar = t => g.di(null, t);
  const pista = async p => { if (!s.pistas.includes(p)) { s.pistas.push(p); await g.pista(p); } };
  const tiene = p => s.pistas.includes(p);
  const elige = async (id, preg, ops) => {
    // las opciones que piden más días de los que quedan no aparecen
    const vis = ops.filter(o => o.si !== false && !(o.f?.D < 0 && s.D + o.f.D < 0));
    const o = vis[await g.elige(id, preg, vis)];
    if (o.m) s.log.push({ ...o.m, id, bien: (AYUDA[id] || '').split(' ').includes(o.k) });
    fx(o.f);
    return o.k;
  };

  /* La protesta. Basada en los lineamientos de la Defensoría para protestas y en su directiva de gestión integral de conflictos (RA 0061-2026/DP-PAD). */
  const protesta = async () => {
    s.enMarcha = true;
    const falla = async (v, ultima) => {
      if (!v) return;
      s.fallas++;
      if (s.fallas === 2) await nar('Empieza a repetirse una frase: «Nadie nos está cuidando».' + (ultima ? '' : ' Un error más hoy, y esto puede estallar.'));
    };
    const dura = s.T >= 62;
    await g.fase(3, 'La protesta', 'Protestar en paz es un derecho. Te toca cuidar los derechos de todos, no dirigir a nadie.');
    g.mundo({ hora: 'dia', gente: .9, bloqueo: dura ? .6 : .35, policia: 1 });
    g.cam('via');
    await di('wil', dura ? 'Ya no esperamos a que venza el plazo. Hoy cerramos la vía por unas horas.' : 'Todavía hay plazo, así que esto no es el bloqueo. Hoy solo marchamos, para que nos vean.', dura ? 'mal' : 'normal');
    const van = await g.varios('equipos', 'Tienes tres equipos de dos personas, que no deben separarse. ¿Dónde los ubicas?', Object.keys(FRENTES), 3, FRENTES);
    const va = f => van.includes(f);
    g.cam('via');
    await nar('Tres horas de cantos y carteles. Entonces una moto rompe la fila. Susto, empujones, piedras, gas lacrimógeno.');
    g.mundo({ humo: 1, hora: 'tarde' });
    fx({ T: dura ? 12 : 9 });

    if (va('calle')) {
      await nar('Tu equipo mira desde un costado, a distancia. En la primera fila hay una señora con su bebé en brazos.');
      const r = await elige('calle', '¿Qué hace tu equipo?', [
        { k: 'cui', t: 'Le hace señas, le sugiere salir por el costado y reporta el riesgo', f: { eul: 5, wil: 3, T: -6 } },
        { k: 'med', t: 'Se pone en medio para separar a la gente y a los policías', f: { wil: 4, T: 5 },
          m: { p: 2, h: 'Tu equipo se metió en medio del enfrentamiento', e: 'Una compañera salió golpeada y el equipo tuvo que retirarse.', a: 'A distancia segura se observa mejor, y se puede seguir ayudando.' } },
        { k: 'vid', t: 'Graba y publica el video al instante', f: { wil: 3, ren: -5, T: 9 },
          m: { p: 3, h: 'Publicaste un video sin verificar ni explicar', e: 'Cada lado lo usó para culpar al otro.', a: 'Una imagen ayuda cuando está verificada y se explica qué muestra.' } }
      ]);
      await falla(r === 'vid');
      if (r === 'med') await nar('Una compañera recibe un golpe. El equipo se retira. Ya nadie observa.');
      else if (r === 'cui') await nar('La señora sale por el costado. Detrás de ella salen otras cuatro familias.');
    } else { await nar('Nadie de tu equipo estaba en la calle. Ahora hay dos versiones de cómo empezó todo.'); fx({ T: 5 }); }

    if (va('camaras')) {
      await nar('En las cámaras se ve el minuto exacto: fue la moto. Nadie atacó primero. El dato baja la rabia de ambos lados.');
      fx({ T: -8, wil: 3, fid: 2 });
    }

    g.mundo({ humo: .3 });
    if (va('comisaria')) {
      g.cam('comisaria');
      await di('pol', 'Cuatro detenidos. Aquí tiene la lista.', 'normal');
      await di('eul', 'Son siete, no cuatro. Mi ahijado no contesta.', 'mal');
      const r = await elige('detenidos', 'Las cuentas no coinciden.', [
        { k: 'ver', t: 'Hablas con cada detenido, revisas el registro y preguntas si llevaron a alguien a otro lugar', f: { eul: 8, wil: 8, T: -10 },
          m: { p: 4, h: 'Verificaste dónde estaba cada persona detenida', e: 'Aparecieron los tres que faltaban. Uno tenía 16 años.', a: 'Con solo leer la lista oficial, sus familias habrían pasado la noche buscándolos.' } },
        { k: 'lis', t: 'La lista es oficial: la das por buena', f: { eul: -9, wil: -10, T: 9 },
          m: { p: 4, h: 'Diste por buena la lista de detenidos', e: 'Tres familias pasaron la noche buscando a los suyos.', a: 'Había que preguntar si alguien fue llevado a otro lugar.' } },
        { k: 'exi', t: '«Suéltelos a todos ahora mismo.»', f: { wil: 5, T: 4 },
          m: { p: 3, h: 'Exigiste liberar a todos', e: 'No podías ordenarlo. Perdiste una hora y nadie revisó cómo estaban.', a: 'Sí podías comprobar el trato, el abogado, la llamada a la familia, el agua y la comida.' } }
      ]);
      await falla(r !== 'ver');
      if (r === 'ver') {
        await nar('Los otros tres están en la comisaría del distrito vecino. Uno tiene 16 años. Pides que tengan abogado, agua, comida y una llamada a casa.');
        await di('pol', 'No los habían anotado aquí. Ya lo corregí. Gracias por insistir.', 'normal');
      } else if (r === 'exi') await di('pol', 'Eso no lo decide usted, y tampoco solo yo. Lo ve la Fiscalía.', 'normal');
      else await di('wil', '¿Y los otros tres? ¿No existen?', 'mal');
    } else {
      await di('eul', 'Faltan tres jóvenes y no figuran en ninguna lista. ¿Nadie de ustedes fue a la comisaría?', 'mal');
      await falla(true);
      fx({ eul: -6, wil: -8, T: 9 });
      s.log.push({ id: 'sincomisaria', p: 4, h: 'No enviaste a nadie a la comisaría', e: 'Tres jóvenes no figuraban en ninguna lista, y nadie pudo explicar por qué.', a: 'Un equipo allí habría revisado el registro y avisado a las familias.' });
    }

    if (va('salud')) {
      g.cam('salud');
      await di('sal', 'Nueve heridos: seis vecinos y tres policías. Ninguno grave. Pero se me acaban las vendas.', 'normal');
      const r = await elige('heridos', '¿Qué haces?', [
        { k: 'tod', t: 'Preguntas por los nueve y pides los insumos que faltan', f: { eul: 5, ren: 2, fid: 3, T: -8 },
          m: { p: 3, h: 'Preguntaste por todos los heridos, vecinos y policías', e: 'Todos fueron atendidos, y nadie pudo decir que tomabas partido.', a: 'Contar solo a un lado habría dejado a alguien sin quien pregunte por él.' } },
        { k: 'uno', t: 'Preguntas solo por los seis vecinos', f: { eul: 3, ren: -6, fid: -5, T: 5 },
          m: { p: 3, h: 'Preguntaste solo por los heridos de un lado', e: 'Se dijo que la Defensoría escoge a quién cuidar.', a: 'Los derechos son de todos: también de los policías heridos.' } },
        { k: 'nom', t: 'Das los nombres a la prensa para frenar los rumores', f: { eul: -8, T: 5 },
          m: { p: 3, h: 'Diste los nombres de los heridos a la prensa', e: 'Una madre se enteró por la radio.', a: 'Primero se avisa a las familias. A la prensa le basta un dato comprobado.' } }
      ]);
      await falla(r !== 'tod');
      if (r === 'tod') await di('sal', 'En una hora llega una caja con insumos. Y gracias por preguntar por los nueve.', 'bien');
    } else {
      g.cam('salud');
      await nar('Corre un audio: «Hay un muerto». No es cierto, pero no enviaste a nadie al centro de salud y no puedes aclararlo.');
      await falla(true);
      fx({ T: 10, eul: -4 });
      s.log.push({ id: 'sinsalud', p: 4, h: 'No enviaste a nadie al centro de salud', e: 'Un rumor sobre un fallecido creció durante horas.', a: 'Un equipo allí habría podido desmentirlo con datos.' });
    }

    if (va('enlace')) {
      g.cam('pueblo');
      const r = await elige('enlace', 'Tu tercer equipo tiene el teléfono en la mano. ¿Qué es lo primero?', [
        { k: 'pol', t: 'Por medio de tu jefatura, preguntar al mando policial por el operativo y pedir paso para la ambulancia', f: { eul: 3, nel: 6, T: -7 } },
        { k: 'sub', t: 'Pedir a la subprefectura que ponga de acuerdo a policía, salud y municipio', f: { fid: 5, nel: 3, T: -6 } },
        { k: 'fis', t: 'Informar a la Fiscalía de las agresiones reportadas', f: { wil: 5, eul: 3, T: -5 } },
        { k: 'ent', t: 'Dar una entrevista con lo que crees que pasó', f: { ren: -5, wil: -4, T: 9 },
          m: { p: 3, h: 'Declaraste sin tener los hechos confirmados', e: 'Tu versión salió en la radio, y a la hora ya no era cierta.', a: 'Una sola vocería, con datos verificados, evita sumar un rumor más.' } }
      ]);
      await falla(r === 'ent');
      await nar({ pol: 'La ambulancia pasa. Y ahora sabes qué se ordenó y quién está a cargo.', sub: 'Tres oficinas que no se hablaban comparten ahora un solo chat.', fis: 'Una fiscal viene en camino. Lo que pasó hoy quedará investigado.', ent: 'Una hora después, el capitán y Wilmer te desmienten. Los dos.' }[r]);
    } else { await nar('Policía, salud y municipio trabajan cada uno por su lado. La ambulancia da una vuelta de cuarenta minutos.'); fx({ T: 4, nel: -4 }); }

    g.mundo({ hora: 'noche', humo: 0, gente: .4, policia: .4, bloqueo: .2 });
    g.cam('via');
    const c = await elige('reporte', 'Ya es de noche. Todos te piden cifras. ¿Qué informas?', [
      { k: 'ver', t: 'Solo lo comprobado, y aclaras qué falta confirmar', f: { eul: 3, ren: 4, wil: 3, T: -7 } },
      { k: 'red', t: 'Lo que circula en redes, para responder rápido', f: { ren: -5, eul: -4, T: 9 },
        m: { p: 3, h: 'Informaste cifras sin comprobar', e: 'A la mañana siguiente tuviste que corregirlas, y ya nadie sabía a quién creerle.', a: 'Decir «esto lo sé, esto aún no» también es informar.' } },
      { k: 'nad', t: 'Nada, hasta tener todo', f: { T: 5 } }
    ]);
    await falla(c === 'red', true);
    if (s.fallas >= 3) {
      await di('wil', 'Hoy nadie nos cuidó. Mañana ya no marchamos: cerramos todo.', 'mal');
      s.causa = 'tension'; s.T = 100; g.cambio({ T: 8 }); throw new Estallido();
    }
    if (c === 'ver') await di('ren', 'Por lo menos alguien dice qué sabe y qué no.', 'normal');
    await di('eul', 'Hoy pudo ser peor. Sentémonos antes de que lo sea.', 'normal');
    fx({ T: s.T >= 50 ? -10 : Math.max(0, 34 - s.T) }); // un día así siempre deja huella
    g.mundo({ policia: 0, bloqueo: 0 });
    s.enMarcha = false;
  };

  try {
    /* ---------- 1. ALERTA ---------- */
    await g.fase(1, 'Alerta', 'Algo pasa en Ankaruma. Todavía no sabes qué.');
    g.mundo({ hora: 'amanecer', agua: .3, verde: .25, gente: 0 });
    g.cam('general');
    await nar('Trabajas en la Defensoría del Pueblo. Es la institución que defiende los derechos de las personas y supervisa que el Estado cumpla su deber.');
    await nar('Eres comisionad@ y gestionas conflictos sociales: vas al lugar, escuchas a todos, compruebas qué pasa y ayudas a dialogar. No das órdenes ni pones multas.');
    await nar('5:40 de la mañana. Tu celular vibra tres veces.');
    g.cam('canal');
    await di('eul', 'El canal amaneció casi seco. En dos semanas sembramos. La asamblea ha dado diez días. Después, cerramos la vía.', 'mal');
    g.cam('mina');
    await di('ren', 'Nosotros no hemos tocado ese canal. Si bloquean, no hay conversación.', 'normal');
    g.cam('pueblo');
    await di('fid', '¡Comisionad@! Venga hoy y que firmen algo. Yo llevo a la prensa.', 'bien');
    await nar('Tres versiones y ninguna completa. Te toca averiguar qué pasa antes de que se cumplan los diez días.');

    let k = await elige('llamada', '¿A quién llamas primero? Los demás se van a enterar.', [
      { k: 'eul', t: 'A Eulalia, la presidenta', f: { eul: 8, ren: -4 } },
      { k: 'ren', t: 'A Renata, de la mina', f: { ren: 8, eul: -5, wil: -6 } },
      { k: 'fid', t: 'Al alcalde Fidel', f: { fid: 6, eul: -3, wil: -4 } },
      { k: 'tod', t: 'A nadie en privado: el mismo mensaje para todos', f: { eul: 2, ren: 3, wil: 3, nel: 2 },
        m: { p: 1, h: 'Escribiste lo mismo a todos desde el inicio', e: 'Nadie sintió que otro tenía ventaja.', a: 'Llamar primero a uno solo habría despertado sospechas en los demás.' } }
    ]);
    if (k === 'eul') await di('ren', 'Me contaron que ya habló con la comunidad. Espero que también nos escuche.', 'normal');
    else if (k === 'ren') await di('wil', '¿Primero llamó a la mina? Ya entendimos.', 'mal');
    else if (k === 'fid') await di('wil', 'El alcalde ya está publicando que usted es su amigo.', 'mal');
    else await di('wil', 'A todos nos llegó lo mismo. Por lo menos eso.', 'normal');

    await g.guia('caras');
    g.cam('comunidad');
    await di('eul', 'Una pregunta antes de que venga. ¿Usted de qué lado está?', 'normal');
    k = await elige('lado', '¿Qué le respondes?', [
      { k: 'nin', t: '«De ninguno. Voy a escuchar a todos y a comprobar lo que me digan.»', f: { eul: 4, ren: 4, T: -3 } },
      { k: 'uds', t: '«Del lado de ustedes, por supuesto.»', f: { eul: 10, wil: 6, ren: -14 },
        m: { p: 2, h: 'Dijiste que estabas del lado de la comunidad', e: 'Ganaste cariño rápido, pero la mina empezó a verte como rival.', a: 'Decir «escucho a todos» gana menos al inicio y te permite mediar después.' } },
      { k: 'ley', t: '«Del lado de la ley. Les pido que no bloqueen.»', f: { eul: -7, wil: -8, ren: 5, T: 4 } }
    ]);
    if (k === 'nin') await di('eul', 'Eso dicen todos. Ya veremos si es cierto.', 'normal');
    else if (k === 'uds') await di('eul', 'Qué bueno. Voy a contarlo en la asamblea.', 'bien');
    else await di('eul', '¿Y la ley dice que nos quedemos sin agua?', 'mal');

    await nar('Mientras viajas, circula un audio: «La mina envenenó el canal». Nadie sabe quién lo grabó.');
    k = await elige('rumor', '¿Qué haces con el rumor?', [
      { k: 'inf', t: 'Avisas a todos: «No está comprobado. Vamos a verificar y les contaré»', f: { T: -6, ren: 3, tom: 4 } },
      { k: 'neg', t: 'Lo desmientes: «Es falso»', f: { ren: 6, wil: -10, eul: -5, T: 6 },
        m: { p: 1, h: 'Desmentiste un rumor sin haber verificado', e: 'Los jóvenes pensaron que cubrías a la mina.', a: 'Decir «aún no lo sé, voy a comprobar» cuida tu palabra.' } },
      { k: 'nad', t: 'Nada. Los rumores se apagan solos', f: { T: 10 } }
    ]);
    if (k === 'nad') await di('nel', 'Aquí en la bodega ya nadie compra agua embotellada: se acabó. La gente está asustada.', 'mal');
    else if (k === 'neg') await di('wil', '¿Y cómo sabe que es falso, si todavía no llega?', 'mal');
    else await di('tom', 'Gracias por no dar por cierto lo que nadie ha medido.', 'bien');

    await g.guia('tension');

    /* ---------- 2. SUPERVISIÓN ---------- */
    await g.fase(2, 'Supervisión', 'Seis lugares, tiempo para cuatro. Lo que no veas ahora te faltará en la mesa.');
    g.mundo({ hora: 'dia', gente: .15 });
    fx({ D: -1 });
    await g.guia('dias');
    await nar('Para que un acuerdo dure, la mesa tendrá que explicar por qué falta agua. Y casi nunca hay una sola razón.');
    const visita = {
      canal: async () => {
        g.mundo({ hora: 'dia' });
        await di('eul', 'Camine conmigo. Mi abuelo ayudó a hacer este canal.', 'normal');
        await nar('Doscientos pasos más allá, el agua se escapa por una grieta. Luego por otra. Y otra.');
        await di('eul', 'Hace dos años que no hacemos faena para repararlo. Los jóvenes trabajan lejos. Si usted lo cuenta, dirán que es culpa nuestra.', 'mal');
        await pista('grietas');
        const r = await elige('canal', '¿Qué haces con lo que viste?', [
          { k: 'jun', t: '«Lo diremos juntos en la mesa, como parte del problema. No como culpa.»', f: { eul: 10, T: -3 } },
          { k: 'fot', t: 'Publicas la foto hoy mismo, por transparencia', f: { eul: -14, wil: -6, ren: 6, T: 6 },
            m: { p: 2, h: 'Publicaste las grietas sin avisarle a Eulalia', e: 'El dato era cierto, pero ella quedó mal ante su gente.', a: 'Acordar cómo contarlo habría mantenido el dato y la confianza.' } },
          { k: 'cal', t: '«No se preocupe. De esto no digo nada.»', f: { eul: 6 } }
        ]);
        if (r === 'cal') { s.fl.callaCanal = 1; await di('eul', 'Gracias. Aunque el agua se va a seguir yendo, ¿no?', 'normal'); }
        else if (r === 'jun') await di('eul', 'Así sí. Yo misma lo explico, si me dejan hablar sin gritos.', 'bien');
        else await di('eul', 'Me enteré por el celular. Me hubiera avisado.', 'mal');
      },
      mina: async () => {
        await di('ren', 'Bienvenid@. Casco, por favor. Le muestro lo que quiera... bueno, casi todo.', 'normal');
        if (s.c.ren < 44) {
          await di('ren', 'La caseta de bombeo no está en la visita. Con lo que usted anda diciendo, mis jefes no quieren.', 'mal');
          const r = await elige('caseta', 'Sin la caseta te falta una pieza. ¿Qué haces?', [
            { k: 'esp', t: 'Explicas para qué necesitas verla y esperas un día', f: { D: -1, ren: 6 } },
            { k: 'ir', t: 'Te vas sin verla', f: { T: 2 } }
          ]);
          if (r === 'ir') { await nar('Desde la puerta oyes un motor que no para. Anotas el sonido. No sabes qué significa.'); return; }
        }
        await nar('En la caseta, un cuaderno: hace tres semanas la bomba pasó de seis a once horas diarias.');
        await di('ren', 'Se lo digo en reserva. Cambiamos el bombeo y no avisamos. Yo pedí que avisaran. Si esto sale mal, me echan la culpa a mí.', 'mal');
        await pista('bombeo');
        const r = await elige('reserva', 'Renata te ha confiado algo importante. ¿Qué haces?', [
          { k: 'ella', t: 'Te quedas un día para convencerla de que lo diga ella', f: { D: -1, ren: 10 },
            m: { p: 4, h: 'Convenciste a Renata de contar ella misma lo del bombeo', e: 'La mesa pudo hablar del tema sin cacería de culpables.', a: 'Si lo revelabas tú, la mina se cerraba. Si callabas, alguien lo iba a descubrir.' } },
          { k: 'yo', t: '«Esto tiene que saberse. Lo diré en la mesa.»', f: { ren: -12 } },
          { k: 'cal', t: '«Queda entre nosotros.»', f: { ren: 8 } }
        ]);
        s.fl.bombeo = r;
        if (r === 'ella') await di('ren', 'Hablé con la gerencia. Si lo digo yo, puedo decir también cómo lo arreglamos.', 'bien');
        else if (r === 'yo') await di('ren', 'Pensé que podía confiar en usted.', 'mal');
        else await di('ren', 'Se lo agradezco. De verdad.', 'normal');
      },
      lluvia: async () => {
        await di('tom', 'Este tubo mide la lluvia. Mire el cuaderno: un tercio menos que otros años. Con mina o sin mina, habría menos agua.', 'normal');
        await pista('lluvia');
        await di('tom', 'Puedo medir el canal y la laguna, pero no tengo camioneta. Y si voy en la de alguien, el otro dirá que me compraron.', 'normal');
        const r = await elige('medir', '¿Cómo consigues que mida?', [
          { k: 'jun', t: 'Que viajen juntos: camioneta del municipio, con un joven y alguien de la mina', f: { tom: 10, wil: 7, ren: 4, fid: 3, T: -6 },
            m: { p: 3, h: 'Lograste que midieran el agua juntos', e: 'Cuando llegó el resultado, nadie pudo decir que estaba arreglado.', a: 'Con la camioneta de una sola parte, la otra no habría creído en el dato.' } },
          { k: 'min', t: 'En la camioneta de la mina, que está libre hoy', f: { tom: 2, wil: -14, eul: -6, T: 7 },
            m: { p: 2, h: 'El técnico midió en la camioneta de la mina', e: 'El dato era correcto, pero la comunidad no le creyó.', a: 'Un dato solo sirve si ambas partes confían en cómo se obtuvo.' } },
          { k: 'esp', t: 'Que espere su turno y sus viáticos', f: { tom: -6, T: 5 } }
        ]);
        if (r !== 'esp') { s.fl.muestra = 1; await di('tom', 'Sobre el audio del veneno: tomé una muestra. Lo que medí en el campo sale normal, pero falta el laboratorio. Hasta entonces, eso es todo lo que puedo decir.', 'normal'); }
        if (r === 'jun') { s.fl.medicion = 1; await di('wil', 'Yo voy. Quiero ver los números con mis propios ojos.', 'normal'); }
        else if (r === 'min') await di('wil', '¿Lo llevó la mina? Entonces ya sabemos qué va a decir.', 'mal');
        else await di('tom', 'Mi turno es en marzo, comisionad@.', 'mal');
      },
      archivo: async () => {
        await di('wil', 'Lea. Hace cuatro años firmaron ocho promesas. Cumplieron dos.', 'mal');
        await nar('El acta dice «se gestionará», «se evaluará», «oportunamente». No hay fechas. No hay nombres.');
        await pista('acta');
        await di('wil', 'Mi primo se creyó lo de los cursos. Rechazó un trabajo por esperar. Por eso no confío en mesas.', 'mal');
        const r = await elige('acta', '¿Qué le dices a Wilmer?', [
          { k: 'pre', t: '«De las seis que faltan, ¿cuál te importa más?»', f: { wil: 14, eul: 3, T: -5 },
            m: { p: 3, h: 'Le preguntaste a Wilmer qué le importaba más', e: 'Dejó de pedir que la mina se vaya y propuso algo que sí se podía hacer.', a: 'Detrás de «que se vayan» había una promesa rota. Sin preguntar no aparece.' } },
          { k: 'pas', t: '«Eso ya pasó. Miremos hacia adelante.»', f: { wil: -12, T: 6 } },
          { k: 'den', t: '«Esto es grave. Lo voy a difundir.»', f: { wil: 7, ren: -9, fid: -7, T: 6 } }
        ]);
        if (r === 'pre') { s.fl.veedores = 1; await di('wil', 'Que nos enseñen a medir el agua. Así nadie nos cuenta cuentos.', 'bien'); }
        else if (r === 'pas') await di('wil', 'Para usted pasó. Para nosotros no.', 'mal');
        else await di('fid', '¡Esa acta la firmó el alcalde anterior, no yo!', 'mal');
      },
      bodega: async () => {
        await di('nel', '¿Va a comprar o va a preguntar? Todos pasan por aquí y nadie me pregunta nada.', 'normal');
        await di('nel', 'El último bloqueo duró nueve días. Se me malogró todo. Y don Hilario no llegó a su control médico.', 'mal');
        await pista('bodega');
        await di('nel', 'Ojo, yo también riego con ese canal. Entiendo el reclamo. Pero la vía es mi puerta.', 'normal');
        const r = await elige('nelly', '¿Qué haces con su historia?', [
          { k: 'inv', t: '«Quiero que usted esté en la mesa.»', f: { nel: 16, wil: -2, T: -3 },
            m: { p: 2, h: 'Invitaste a Nelly a la mesa', e: 'Apareció la voz de quien sufre el bloqueo y también la falta de agua.', a: 'Sin ella, la mesa habría hablado de la vía como si nadie viviera al lado.' } },
          { k: 'lle', t: '«Yo llevo su mensaje.»', f: { nel: 5 } },
          { k: 'no', t: '«La entiendo, pero usted no es parte del conflicto.»', f: { nel: -14, T: 3 } }
        ]);
        s.fl.nelly = r === 'inv';
        if (r === 'inv') await di('nel', '¿Yo? Bueno. Pero digo las cosas como son.', 'bien');
        else if (r === 'lle') await di('nel', 'Ojalá no se le olvide en el camino.', 'normal');
        else await di('nel', '¿Y cuando cierren la vía, tampoco voy a ser parte?', 'mal');
      },
      asamblea: async () => {
        g.mundo({ hora: 'noche', gente: .5 });
        await nar('Ochenta personas, una lámpara y mucho frío. Todos hablan. Eulalia anota.');
        await di('eul', 'Aquí yo no mando: yo llevo la palabra. Si firmo algo que ellos no han visto, mañana ya no soy presidenta.', 'normal');
        await pista('asamblea');
        await nar('Un señor se pone de pie: «¿Y usted qué nos ofrece?». Se hace silencio.');
        const r = await elige('asamblea', '¿Qué respondes ante todos?', [
          { k: 'cla', t: '«No puedo ordenarle nada a la mina. Sí puedo comprobar qué pasa y sentarlos a conversar. ¿Me dan dos días más?»', f: { eul: 8, wil: 5, T: -8 },
            m: { p: 3, h: 'Dijiste con claridad qué podías hacer y qué no', e: 'La asamblea te dio dos días más. Nadie esperó de ti un milagro.', a: 'Prometer el agua habría dado aplausos esa noche y rabia después.' } },
          { k: 'pro', t: '«Les prometo que el agua va a volver.»', f: { eul: 10, wil: 8, T: -12 },
            m: { p: 3, h: 'Prometiste que el agua volvería', e: 'Te aplaudieron. Después te lo cobraron, porque no dependía de ti.', a: 'Decir hasta dónde llega tu papel cuesta aplausos, pero cuida la confianza.' } },
          { k: 'reg', t: '«Primero les pido que retiren la amenaza de bloqueo.»', f: { eul: -8, wil: -10, T: 10 } }
        ]);
        if (r === 'cla') { fx({ D: 2 }); await di('eul', 'Levanten la mano. Aprobado: dos días más.', 'bien'); }
        else if (r === 'pro') { s.fl.promesa = 1; await di('wil', 'Lo grabé, ¿ah? Prometido está.', 'bien'); }
        else await di('wil', 'Es lo único que hace que nos escuchen. ¿Y usted quiere que lo soltemos?', 'mal');
        g.mundo({ hora: 'dia', gente: .2 });
      }
    };

    for (let i = 0; i < 4; i++) {
      g.cam('general');
      const l = await g.mapa('visita' + i, Object.keys(LUGARES).filter(x => !s.visitas.includes(x)), 4 - i);
      s.visitas.push(l);
      fx({ D: -1, T: 5 });
      g.cam(LUGARES[l].cam);
      await visita[l]();
      if (i === 1) {
        g.mundo({ hora: 'tarde', bloqueo: .35, gente: .35 });
        g.cam('via');
        await nar('Al volver ves piedras apiladas junto a la vía. No cierran el paso. Todavía.');
        await di('wil', `Es un aviso. Van ${NUM[s.pasados] || s.pasados} días y seguimos igual.`, 'mal');
        const r = await elige('piedras', '¿Qué haces?', [
          { k: 'ir', t: 'Te sientas con los jóvenes y les cuentas qué has comprobado', f: { wil: 9, T: -10, D: -1 },
            m: { p: 2, h: 'Te sentaste con los jóvenes junto a la vía', e: 'Gastaste un día, pero supieron que algo avanzaba.', a: 'El silencio también sube la tensión: quien no sabe nada imagina lo peor.' } },
          { k: 'pol', t: 'Pides más presencia policial en la vía', f: { wil: -12, eul: -7, ren: 4, T: 14 },
            m: { p: 2, h: 'Pediste más policías antes de conversar', e: 'La vía siguió abierta, pero la comunidad sintió que ya la trataban como culpable.', a: 'Conversar antes habría bajado la tensión sin perder el paso.' } },
          { k: 'eul', t: 'Le pides a Eulalia que hable con ellos', f: s.c.eul >= 50 ? { T: -6 } : { T: 7, eul: -4 } }
        ]);
        if (r === 'ir') await di('wil', 'Ya. Dejamos las piedras al costado. Por ahora.', 'normal');
        else if (r === 'pol') await di('eul', 'Vinieron tres camionetas. Mis hijos preguntan qué hicimos.', 'mal');
        else await di('eul', s.c.eul >= 50 ? 'Ya conversé con mi sobrino. Pero apúrese.' : 'No soy su mensajera, comisionad@.', s.c.eul >= 50 ? 'normal' : 'mal');
        g.mundo({ hora: 'dia', bloqueo: r === 'ir' ? .15 : .35, gente: .2 });
      }
    }

    /* ---------- 3. LA PROTESTA ---------- */
    await protesta();

    /* ---------- 4. MEDIACIÓN ---------- */
    await g.fase(4, 'Mediación', 'Tú no decides por ellos. Ayudas a que puedan decidir.');
    g.mundo({ hora: 'tarde', gente: .25 });
    g.cam('comunidad');
    await nar('Nadie está obligado a aceptarte como mediador@. Les preguntas a uno por uno.');
    const duda = ['eul', 'wil', 'ren'].filter(x => s.c[x] < 38);
    for (const q of ['eul', 'ren', 'wil']) if (!duda.includes(q))
      await di(q, { eul: 'Usted caminó con nosotros. La comunidad acepta.', ren: 'Aceptamos. Ha sido claro con nosotros.', wil: 'Voy a ir. Pero voy a mirar todo.' }[q], 'normal');
    for (const q of duda) {
      await di(q, { eul: 'No sé si usted nos ha escuchado de verdad.', wil: 'Yo no me siento con usted.', ren: 'La empresa no lo ve neutral.' }[q], 'mal');
      const r = await elige('duda_' + q, 'Sin su aceptación, la mesa nace coja.', [
        { k: 'solas', t: 'Le buscas a solas, reconoces tus errores y escuchas', f: { D: -1, [q]: 14, T: -4 } },
        { k: 'igual', t: 'Convocas igual. Ya vendrá', f: { [q]: -6, T: 14 },
          m: { p: 3, h: 'Convocaste la mesa sin que todos te aceptaran', e: 'Alguien llegó obligado, y se notó en cada frase.', a: 'La mediación solo funciona si las partes la aceptan.' } }
      ]);
      if (r === 'solas') await di(q, 'Bueno. Eso no me lo esperaba. Voy.', 'normal');
    }

    k = await elige('lugar', '¿Dónde se reúnen?', [
      { k: 'esc', t: 'En la escuela, a mitad de camino', f: { eul: 3, ren: 3, wil: 3 } },
      { k: 'min', t: 'En la oficina de la mina: hay proyector y café', f: { ren: 5, wil: -10, eul: -6, T: 6 } },
      { k: 'mun', t: 'En la municipalidad, con la prensa', f: { fid: 9, ren: -6, wil: -4, T: 6 } }
    ]);
    await nar('Convocar toma dos días: hay que ir puerta por puerta.');
    fx({ D: -2, T: 3 });
    k = await elige('sillas', '¿Quiénes se sientan?', [
      { k: 'dos', t: 'Solo Eulalia y Renata: menos gente, más rápido', f: { wil: -14, nel: -8, fid: -6, tom: -4, T: 8 },
        m: { p: 3, h: 'Dejaste fuera a los jóvenes y a los demás', e: 'La mesa avanzó rápido, pero quienes quedaron fuera no sintieron suyo el acuerdo.', a: 'Más sillas significan más tiempo, y también más gente que cuida lo firmado.' } },
      { k: 'cin', t: 'Eulalia, Wilmer, Renata, Tomás y el alcalde', f: { wil: 6, tom: 4, fid: 4 } },
      { k: 'seis', si: !!s.fl.nelly, t: 'Los seis, con Nelly', f: { wil: 5, tom: 4, fid: 3, nel: 10, T: -3 } }
    ]);
    const conWil = k !== 'dos', conNel = k === 'seis';
    mesaAbierta = true;
    g.mundo({ mesa: k === 'dos' ? 2 : k === 'cin' ? 5 : 6 });
    g.cam('mesa');
    await di('ren', 'Antes que nada: con amenaza de bloqueo no podemos conversar.', 'normal');
    if (conWil) await di('wil', '¡Y sin agua tampoco! ¡Que se vayan de una vez!', 'mal');
    else await di('eul', '¡Y sin agua tampoco se puede vivir!', 'mal');
    await nar('Renata cierra su carpeta. Eulalia se pone de pie. Tienes tres segundos.');
    k = await elige('apertura', '¿Qué haces?', [
      { k: 'reg', t: '«Una regla: cada uno dice qué necesita, y el otro repite lo que entendió.»', f: { eul: 5, ren: 5, wil: 4, T: -9 },
        m: { p: 2, h: 'Pediste que cada uno repitiera lo que entendió del otro', e: 'Bajaron los gritos y aparecieron las necesidades.', a: 'Mandar a callar corta el ruido, pero nadie se siente escuchado.' } },
      { k: 'des', t: 'Los dejas desahogarse', f: s.T < 45 ? { eul: 3, wil: 4, T: 2 } : { ren: -8, T: 12 } },
      { k: 'ame', t: '«Si siguen gritando, me voy.»', f: { eul: -5, ren: -3, wil: -8, T: 7 } }
    ]);
    if (k === 'reg') {
      await di('eul', 'Entendí que ella necesita seguir trabajando, y que no la dejan contar algo.', 'normal');
      await di('ren', 'Y yo, que si no siembran ahora, pierden el año.', 'normal');
    } else if (k === 'des') await nar('Diez minutos de gritos. Después, un silencio largo. A veces ayuda; a veces deja marcas.');
    else await nar('Se callan. Pero ahora te miran a ti como si fueras el problema.');

    if (s.fl.promesa) {
      await di(conWil ? 'wil' : 'eul', 'Usted prometió que el agua iba a volver. Está grabado. ¿Dónde está?', 'mal');
      fx({ eul: -10, wil: -12, T: 10 });
    }

    if (s.fl.muestra) {
      await nar('Llega el resultado del laboratorio: el agua no está envenenada. El audio era falso.');
      fx({ T: -3, ren: 2 }); s.fl.aclarado = 1;
    } else {
      await nar('Alguien pregunta por el audio del veneno. Nadie midió el agua, así que nadie puede decir sí ni no. Acuerdan tomar una muestra.');
      fx({ T: 2 });
    }
    await nar('Llega la pregunta central: ¿por qué falta agua?');
    let sabido = 0;
    if (tiene('lluvia')) {
      await di('tom', 'Llovió un tercio menos. Eso es parte de la explicación, no toda.', 'normal');
      if (s.fl.medicion && conWil) await di('wil', 'Yo estuve cuando midieron. Es verdad.', 'normal');
      sabido++;
    }
    if (tiene('grietas')) {
      if (s.fl.callaCanal) {
        k = await elige('grietas_mesa', 'Le dijiste a Eulalia que no hablarías de las grietas. Pero importan.', [
          { k: 'rec', t: 'Pides un receso y la animas a contarlo ella', f: { eul: 5 } },
          { k: 'cal', t: 'Guardas silencio', f: {} }
        ]);
        if (k === 'rec') s.fl.callaCanal = 0;
      }
      if (!s.fl.callaCanal) {
        await di('eul', 'El canal tiene grietas. No lo hemos reparado. Eso nos toca a nosotros.', 'normal');
        await di('ren', 'Gracias por decirlo. No es fácil.', 'normal');
        fx({ ren: 5, T: -4 });
        sabido++;
      }
    }
    let bombeoDicho = false;
    if (tiene('bombeo')) {
      if (s.fl.bombeo === 'ella') {
        await di('ren', 'Ahora me toca a mí. Aumentamos el bombeo hace tres semanas y no avisamos. Estuvo mal. Traigo una propuesta.', 'normal');
        await di(conWil ? 'wil' : 'eul', 'Es la primera vez que alguien de la mina dice eso en voz alta.', 'normal');
        fx({ wil: 10, eul: 8, ren: 4, T: -10 }); bombeoDicho = true;
      } else {
        k = await elige('bombeo_mesa', 'Sabes lo del bombeo. Renata te mira.', [
          { k: 'dec', t: 'Lo cuentas: «La mina cambió su bombeo hace tres semanas»', f: { wil: 9, eul: 6, ren: -20, T: 9 },
            m: { p: 4, h: 'Revelaste el bombeo delante de todos', e: 'La verdad salió, pero Renata se cerró: sintió que la expusiste.', a: 'Con un día más en la supervisión, ella pudo haberlo dicho.' } },
          { k: 'rec', t: 'Pides un receso y le das la oportunidad de decirlo', f: s.c.ren >= 48 ? { D: -1, ren: 6, wil: 5, eul: 5, T: -5 } : { D: -1, ren: -4, T: 4 } },
          { k: 'cal', t: 'Callas. La mesa va bien y no quieres romperla', f: { ren: 4 },
            m: { p: 5, h: 'Callaste lo que sabías del bombeo', e: 'La mesa siguió tranquila hasta que alguien lo descubrió. Entonces te perdieron la confianza a ti.', a: 'Había una tercera salida: ayudar a Renata a contarlo.' } }
        ]);
        if (k === 'cal') s.fl.oculta = 1;
        else if (k === 'dec') { bombeoDicho = true; await di('ren', 'Se lo dije en reserva.', 'mal'); }
        else if (s.c.ren >= 52) { bombeoDicho = true; await di('ren', 'Bien. Prefiero decirlo yo: cambiamos el bombeo y no avisamos.', 'normal'); }
        else {
          await di('ren', 'No estoy autorizada. Lo siento.', 'mal');
          k = await elige('negativa', 'Lo intentaste y ella no puede. La mesa espera.', [
            { k: 'dec', t: 'Le avisas que lo contarás tú, sin culparla a ella', f: { wil: 8, eul: 6, ren: -9, T: 5 },
              m: { p: 4, h: 'Contaste lo del bombeo después de avisarle a Renata', e: 'No le gustó, pero supo antes que nadie lo que ibas a decir.', a: 'Seguir callando habría roto la confianza de todos más adelante.' } },
            { k: 'cal', t: 'Sigues sin decirlo: te lo contó en reserva', f: { ren: 4 },
              m: { p: 5, h: 'Callaste lo que sabías del bombeo', e: 'Alguien lo descubrió meses después. Entonces te perdieron la confianza a ti.', a: 'Podías contarlo tú, avisándole antes a Renata.' } }
          ]);
          if (k === 'dec') { bombeoDicho = true; await di('ren', 'Preferiría que no. Pero gracias por decírmelo antes.', 'normal'); }
          else s.fl.oculta = 1;
        }
      }
      if (bombeoDicho) sabido++;
    }
    const faltan = ['lluvia', 'grietas', 'bombeo'].filter(p => !tiene(p));
    if (faltan.length && s.D > 0) {
      await di('tom', 'Con lo que se ha dicho no alcanza para explicar cuánta agua falta. Hay algo más.', 'normal');
      const M = (h, e) => ({ p: 3, h, e, a: 'Averiguarlo durante la supervisión habría costado menos, y la mesa habría llegado más tranquila.' });
      k = await elige('segunda', 'Puedes detener la mesa un día y averiguar una sola cosa más.', [
        { k: 'lluvia', si: faltan.includes('lluvia'), t: 'Revisar con Tomás el registro de lluvias', f: { D: -1, T: 4 }, m: M('Detuviste la mesa para revisar las lluvias', 'Se supo que llovió menos y se pudo hablar de turnos de riego.') },
        { k: 'grietas', si: faltan.includes('grietas'), t: 'Recorrer el canal con todos', f: { D: -1, T: 4, eul: -4 }, m: M('Detuviste la mesa para recorrer el canal', 'Aparecieron las grietas y se pudo hablar de repararlo.') },
        { k: 'bombeo', si: faltan.includes('bombeo') && s.c.ren >= 45, t: 'Pedir a la mina su cuaderno de bombeo', f: { D: -1, T: 4, ren: -4 }, m: M('Detuviste la mesa para ver el cuaderno de bombeo', 'Se supo que la mina sacaba más agua y se pudo hablar de regularlo.') },
        { k: 'no', t: 'Seguir con lo que hay', f: {} }
      ]);
      if (k === 'lluvia') { await pista('lluvia'); await di('tom', 'Un tercio menos de lluvia que otros años. Eso explica una parte.', 'normal'); sabido++; }
      else if (k === 'grietas') { await pista('grietas'); await di('eul', 'Sí, el canal tiene grietas. Hace dos años que no lo reparamos. Me hubiera gustado contarlo de otra manera.', 'mal'); sabido++; }
      else if (k === 'bombeo') { await pista('bombeo'); await di('ren', 'Aumentamos el bombeo hace tres semanas y no avisamos. Debimos decirlo antes.', 'mal'); bombeoDicho = true; sabido++; }
    }
    if (sabido < 3) {
      await nar(sabido === 0 ? 'Nadie puede explicar por qué falta agua. Cada uno repite su versión.' : 'Se explica una parte. Algo no cuadra, y todos lo notan.');
      fx({ T: (3 - sabido) * 4 });
    } else await nar('Tres causas, tres responsables. Por primera vez, nadie busca un solo culpable.');
    if (conNel) await di('nel', 'Mientras ustedes conversan, la vía sigue abierta, ¿no? Eso también anótenlo.', 'normal');

    /* propuestas */
    const disp = ['bombeo', 'canal', 'turnos', 'veedores', 'paso', 'comite', 'viveres'].filter(p => ({
      bombeo: bombeoDicho, canal: tiene('grietas') && !s.fl.callaCanal, turnos: tiene('lluvia'),
      veedores: s.fl.veedores || s.fl.medicion, paso: tiene('bodega'), comite: true, viveres: true
    })[p]);
    s.pactos = await g.varios('pactos', 'La sesión alcanza para tres compromisos. ¿Cuáles ayudas a construir?', disp, 3, COMPROMISOS,
      Object.keys(COMPROMISOS).filter(p => !disp.includes(p)));
    const quedan = disp.filter(p => !s.pactos.includes(p));
    if (quedan.length && s.D > 0) {
      k = await elige('cuarto', 'Queda una propuesta sobre la mesa y la gente está cansada.', [
        { k: 'no', t: 'Cierran con lo que ya está', f: {} },
        ...quedan.slice(0, 3).map(p => ({ k: p, t: 'Un día más para sumar: ' + COMPROMISOS[p].n.toLowerCase(), f: { D: -1 } }))
      ]);
      if (k !== 'no') s.pactos.push(k);
    }
    const P = p => s.pactos.includes(p);
    fx({ eul: P('bombeo') || P('canal') ? 6 : -4, wil: P('veedores') ? 10 : -3, ren: P('paso') ? 6 : 0, nel: P('paso') ? 10 : -3, fid: P('viveres') ? 4 : 0, T: -4 });
    const flojos = s.pactos.filter(p => p === 'comite' || p === 'viveres').length;
    if (flojos >= 2) s.log.push({ id: 'pactos', p: 3, h: 'Los compromisos no tocaban la causa', e: 'Un comité y unos víveres alivian el momento, pero no devuelven el agua.', a: 'Con más pistas de campo habría habido otras propuestas en la mesa.' });

    await di('fid', '¡Listo! ¡Firmemos ya, que la prensa se va a las cinco!', 'bien');
    k = await elige('firma', 'Todos te miran. ¿Qué haces con el acta?', [
      { k: 'ya', t: 'Firman ahora, antes de que alguien se arrepienta', f: { fid: 8, wil: -5, T: -4 },
        m: { p: 5, h: 'Firmaron rápido, sin fechas ni responsables', e: 'La foto salió bien. Meses después, nadie sabía a quién reclamarle.', a: 'Un día más bastaba para poner nombre, fecha y dinero a cada compromiso.' } },
      { k: 'det', t: 'Un día más: responsable, fecha y dinero para cada compromiso', f: { D: -1, fid: -4, wil: 6, eul: 4, tom: 5 },
        m: { p: 4, h: 'Pusiste responsable, fecha y dinero a cada compromiso', e: 'Cuando algo se atrasó, se sabía quién debía responder.', a: 'Con «se evaluará oportunamente», el acta nueva se habría parecido a la antigua.' } },
      { k: 'asa', si: tiene('asamblea') && s.D >= 2, t: 'Dos días: precisar cada compromiso y llevarlo a la asamblea antes de firmar', f: { D: -2, fid: -6, wil: 9, eul: 12, T: -8 },
        m: { p: 5, h: 'Llevaste el acta a la asamblea antes de firmar', e: 'La comunidad la sintió suya, y Eulalia firmó con respaldo.', a: 'Una firma sin asamblea habría dejado a Eulalia sola frente a los reclamos.' } }
    ]);
    s.fl.detalle = k !== 'ya';
    if (k === 'ya') await di('eul', 'Firmo. Pero no sé qué les voy a decir esta noche.', 'normal');
    else if (k === 'det') await di('fid', 'Con mi nombre y todo... Bueno. Queda en el presupuesto.', 'normal');
    else await di('eul', 'Se leyó completa, y se votó. Ahora sí firmo tranquila.', 'bien');
    fx({ T: -15 });

    /* ---------- 5. CUMPLIMIENTO ---------- */
    mesaAbierta = false;
    s.firmado = true;
    await g.fase(5, 'Cumplimiento', 'La foto ya pasó. Ahora se sabe si el acuerdo era de verdad.');
    g.mundo({ hora: 'dia', mesa: 0, gente: .05, bloqueo: 0, agua: .45, verde: .45 });
    g.cam('general');
    await nar('Tres meses después. Otros casos llenan tu agenda.');
    if (!s.fl.aclarado) await nar('Por fin llegó el análisis del agua: nunca hubo veneno. Nadie supo quién grabó el audio.');
    s.seg = await g.varios('seguimiento', 'Tienes tiempo para verificar dos compromisos en persona. ¿Cuáles?', s.pactos, 2, COMPROMISOS);
    if (s.fl.detalle) await nar('Lo que no visitas también avanza: cada compromiso tiene un nombre y una fecha al lado.');
    else await nar('De lo que no visitas, nadie sabe nada. El acta no dice quién debía hacerlo.');

    g.cam(P('canal') ? 'canal' : 'pueblo');
    await di('eul', P('canal') ? 'Nosotros ya hicimos dos faenas. El cemento del municipio no llega.' : 'Hay cosas del acta que no se mueven, comisionad@.', 'mal');
    k = await elige('atraso', 'Un compromiso se atrasa. ¿Qué haces?', [
      { k: 'pub', t: 'Publicas un cuadro sencillo: qué se cumplió, qué falta y a quién le toca', f: { fid: -3, eul: 5, wil: 7, T: -6 } },
      { k: 'reu', t: 'Reúnes a Fidel y Eulalia para destrabarlo juntos', f: { fid: 6, eul: 6, T: -6 } },
      { k: 'esp', t: 'Esperas. Se firmó, así que se cumplirá', f: { eul: -8, wil: -8, T: 16 },
        m: { p: 4, h: 'Esperaste a que el acuerdo se cumpliera solo', e: 'El silencio se sintió como la vez anterior.', a: 'Una reunión corta o un cuadro público bastaban para moverlo.' } }
    ]);
    if (k !== 'esp') {
      s.buenas++;
      s.log.push({ id: 'atraso', bien: true, p: 3, h: 'Volviste cuando el compromiso se atrasó', e: 'La demora se conversó antes de volverse un reclamo.', a: 'Esperar en silencio habría repetido la historia del acta antigua.' });
      await di('fid', s.fl.detalle ? 'Tiene razón, mi nombre está ahí. El cemento sale el lunes.' : 'El acta no dice cuándo... pero voy a ver qué consigo.', 'normal');
    } else await di('wil', 'Tres meses. Igualito que la otra acta.', 'mal');

    g.mundo({ hora: 'noche' });
    g.cam('mina');
    if (s.fl.oculta) {
      await di('wil', 'Un trabajador me mandó fotos del cuaderno. El bombeo subió antes de que se secara el canal. Y me dijo que usted lo sabía.', 'mal');
      fx({ wil: -30, eul: -20, nel: -8, T: 32 });
      await elige('descubierto', '¿Qué le respondes?', [
        { k: 'si', t: '«Lo sabía y me equivoqué al callarlo. Lo voy a decir públicamente.»', f: { wil: 8, eul: 6, ren: -6, T: -8 } },
        { k: 'no', t: '«Me lo dijeron en reserva. No podía contarlo.»', f: { wil: -6, T: 8 } }
      ]);
    } else {
      await di('wil', 'Me dicen que la bomba está sonando otra vez de noche. ¿Nos están mintiendo?', 'mal');
      k = await elige('noche', 'Puede ser un rumor. Puede ser verdad.', [
        { k: 'jun', t: 'Van a verlo juntos: Wilmer, Renata, Tomás y tú', f: { wil: 9, ren: 5, tom: 5, T: -10 } },
        { k: 'tel', t: 'Llamas a Renata, dice que no es cierto, y eso le repites', f: { wil: -12, T: 14 } },
        { k: 'cre', t: 'Le das la razón y emites un comunicado contra la mina', f: { wil: 5, ren: -18, T: 10 } }
      ]);
      if (k === 'jun') {
        s.buenas++;
        s.log.push({ id: 'noche', bien: true, p: 3, h: 'Fueron juntos a comprobar el rumor', e: 'Vieron con sus ojos una prueba de mantenimiento, y el rumor murió esa noche.', a: 'Repetir la versión de una parte habría roto lo que costó meses construir.' });
        await nar('Era una prueba de mantenimiento. Duró una hora. Renata la muestra en el cuaderno; Wilmer le toma foto.');
      } else await nar('Era solo una prueba de mantenimiento, pero eso ya nadie lo cree.');
    }

    /* resultado */
    const real = p => s.seg.includes(p) || s.fl.detalle;
    s.cumplidos = s.pactos.filter(real);
    const causas = s.cumplidos.filter(p => COMPROMISOS[p].causa).length;
    const v = Object.values(s.c), prom = v.reduce((a, b) => a + b, 0) / v.length;
    const min = Math.min(s.c.eul, s.c.wil, s.c.ren);
    const sinDetalle = !s.fl.detalle && s.buenas < 2, flojo = Object.keys(GENTE).filter(q => ['eul', 'wil', 'ren'].includes(q)).sort((a, b) => s.c[a] - s.c[b])[0];
    const y = (si, t) => { if (si) s.porque.push(t); };
    if (causas === 3 && s.fl.detalle && s.buenas >= 1 && prom >= 50 && min >= 38 && s.fallas < 2 && !s.fl.oculta && s.T < 60) {
      s.final = 'cumplido';
      y(1, 'La mesa habló de las tres causas de la falta de agua, y cada una tuvo su compromiso.');
      y(1, 'Cada compromiso tuvo responsable y fecha, y volviste a ver si se cumplía.');
    } else if (s.fl.oculta || s.T >= 60 || causas === 0 || sinDetalle || min < 18) {
      s.final = 'reactivacion';
      y(s.fl.oculta, 'Sabías lo del bombeo y no lo dijiste en la mesa. Cuando se descubrió, dejaron de creerte.');
      y(causas === 0, 'Ningún compromiso cumplido atendía las causas de la falta de agua.');
      y(sinDetalle, 'El acta se firmó sin responsables ni fechas, y casi nadie la empujó después.');
      y(min < 18, `${GENTE[flojo].n} dejó de creer en el proceso, y sin su parte no había acuerdo que durara.`);
      y(s.T >= 60, 'La tensión siguió muy alta después de la firma. Cualquier chispa bastaba.');
      if (s.cumplidos.length === s.pactos.length) s.texto = 'Las banderas volvieron a la vía. Lo firmado avanzaba, pero la confianza ya estaba rota.';
    } else {
      s.final = 'latente';
      const C = { turnos: ['lluvia', 'No supiste que llovió menos, así que nadie propuso turnos de riego.', 'Se supo que llovió menos, pero no se acordó cómo repartir el agua.'], canal: ['grietas', 'No supiste que el canal tenía grietas, así que nadie propuso repararlo.', 'Sabías de las grietas del canal, pero no se acordó repararlo.'], bombeo: ['bombeo', 'No supiste que la mina cambió su bombeo, así que nadie propuso regularlo.', 'Se supo lo del bombeo, pero no se acordó regularlo.'] };
      for (const p in C) if (!s.cumplidos.includes(p)) y(1, s.pactos.includes(p) ? `Se firmó, pero quedó en papel: ${COMPROMISOS[p].n.toLowerCase()}.` : C[p][tiene(C[p][0]) ? 2 : 1]);
      y(s.fallas >= 2, 'El día de la protesta hubo errores que la comunidad no olvidó.');
      y(!s.fl.detalle, 'El acta se firmó sin responsables ni fechas.');
      y(s.buenas < 1, 'Después de la firma, faltó volver a tiempo cuando algo se atrasó.');
      y(min < 38, `${GENTE[flojo].n} cumplió, pero no terminó de confiar.`);
      y(prom < 50, 'Llegaste al final con poca confianza de casi todos.');
    }
  } catch (e) {
    if (!(e instanceof Estallido)) throw e;
    s.final = 'crisis';
    s.porque.push(s.causa === 'tiempo' ? 'Se acabaron los días y todavía no había un acuerdo firmado.' : s.fallas >= 3 ? 'El día de la protesta se juntaron tres errores, y la gente sintió que nadie la cuidaba.' : 'La tensión llegó al límite antes de que hubiera un acuerdo.');
  }

  /* ---------- FINALES ---------- */
  await g.final(s.final);
  if (s.final === 'cumplido') {
    g.mundo({ hora: 'manana', agua: 1, verde: 1, gente: .3, bloqueo: 0, mesa: 0, calma: 1 });
    g.cam('chacras');
    await nar('Un año después. El agua corre por el canal reparado.');
    await di('eul', 'Sembramos todo. No fue la mina, ni fuimos nosotros, ni fue la lluvia. Fue todo junto, y así se arregló.', 'bien');
    await di('wil', s.cumplidos.includes('veedores') ? 'Yo mido el agua los martes. Si algo cambia, somos los primeros en saberlo.' : 'Ahora, cuando la mina cambia algo, nos avisa antes. Eso nunca había pasado.', 'bien');
  } else if (s.final === 'latente') {
    g.mundo({ hora: 'dia', agua: .5, verde: .5, niebla: 1, bloqueo: 0, gente: .1, mesa: 0, calma: .5 });
    g.cam('general');
    await nar('Un año después. La vía está abierta y nadie marcha.');
    if (s.fallas >= 2) await di('wil', 'Lo del agua avanzó. Lo que pasó el día de la marcha, nadie lo ha aclarado.', 'normal');
    await di('nel', 'Está tranquilo, sí. Pero tranquilo como antes de que llueva.', 'normal');
    await di('eul', 'Algo mejoró. Lo demás lo seguimos esperando.', 'normal');
  } else if (s.final === 'reactivacion') {
    g.mundo({ hora: 'tarde', agua: .2, verde: .2, bloqueo: .7, gente: .9, mesa: 0, tension: .8 });
    g.cam('via');
    await nar('Un año después, las banderas están otra vez en la vía.');
    await di('wil', s.fl.oculta ? 'Arreglaron algunas cosas, sí. ¿Y qué más nos están callando?' : 'Primero un acta. Después, otra. ¿Para qué quieren la tercera?', 'mal');
    await di('ren', 'Yo también creí que esta vez iba a funcionar.', 'mal');
  } else {
    g.mundo({ hora: 'noche', agua: .1, verde: .15, bloqueo: 1, gente: 1, mesa: 0, policia: 1, humo: .5, tension: 1 });
    g.cam('via');
    await nar(s.causa === 'tiempo' ? 'Se acabaron los días. Esa noche cerraron la vía.' : 'Algo se rompió. Esa noche cerraron la vía.');
    await di('radio', '«...hay personas heridas de ambos lados. La ruta continúa cerrada. Se pide calma...»');
    if (!s.enMarcha) {
      const van = await g.varios('equipos_crisis', 'Tienes tres equipos y toda la noche por delante. ¿Dónde los ubicas?', Object.keys(FRENTES), 3, FRENTES);
      const R = {
        calle: ['via', 'En la calle, tu equipo observa a distancia y avisa por dónde puede entrar la ambulancia.'],
        comisaria: ['comisaria', 'En la comisaría, tu equipo anota cada nombre, avisa a las familias y pide que haya abogados.'],
        salud: ['salud', 'En el centro de salud, tu equipo pregunta por todos: vecinos y policías.'],
        camaras: ['via', 'Las cámaras guardan cómo empezó. Mañana servirá para no discutir sobre inventos.'],
        enlace: ['pueblo', 'Policía, Fiscalía y subprefectura contestan, por primera vez en la noche, la misma llamada.']
      };
      for (const f of van) { g.cam(R[f][0]); await nar(R[f][1]); }
      const sin = Object.keys(FRENTES).filter(f => !van.includes(f));
      if (sin.includes('comisaria')) await nar('A la comisaría no fue nadie. Afuera, varias familias esperan una lista que no llega.');
      else if (sin.includes('salud')) await nar('Al centro de salud no fue nadie. Los rumores sobre los heridos crecen toda la noche.');
      g.cam('via');
    }
    await di('nel', 'Estoy con la luz apagada. Mi hijo está al otro lado. ¿Alguien va a hablar con ellos?', 'mal');
    const r = await g.elige('reabrir', 'Aún puedes hacer algo. ¿Por dónde empiezas?', [
      { k: 'paso', t: 'Pides solo una cosa: que dejen pasar a los heridos' },
      { k: 'esc', t: 'Llamas a cada parte y no propones nada: escuchas' },
      { k: 'mesa', t: 'Exiges instalar una mesa esta misma noche' }
    ]);
    if (r === 0) { await nar('A las tres de la mañana se abre un carril. Pasa una ambulancia. Es poco. Es un comienzo.'); g.mundo({ tension: .7, bloqueo: .6 }); }
    else if (r === 1) { await di('eul', 'Es la primera llamada de hoy en la que nadie me grita.', 'normal'); await nar('No hay acuerdo. Pero mañana contestarán el teléfono. Es un comienzo.'); }
    else await nar('Nadie va. Con gente herida, nadie quiere sillas. Tocará volver a empezar por lo más pequeño.');
  }
  await g.cierre(s);
  return s;
}

/* ---------- Textos del cierre ---------- */
export const REAL = [
  ['Alerta', 'Detecta señales a tiempo y da aviso antes de que la tensión crezca.'],
  ['Supervisión', 'Va al lugar, recoge las versiones y revisa si las entidades del Estado cumplen su deber.'],
  ['Protesta', 'Observa a distancia y visita comisarías y centros de salud. Verifica que se respeten los derechos y hace recomendaciones. No dirige a la policía.'],
  ['Mediación', 'Ayuda a que las partes conversen y busquen una salida pacífica. No decide por ellas.'],
  ['Cumplimiento', 'Verifica lo firmado en las actas, compromiso por compromiso.']
];
export const REAL_FINAL = {
  cumplido: 'En un caso así, la Defensoría seguiría verificando los compromisos hasta que el problema de fondo esté resuelto y las partes lo reconozcan.',
  latente: 'Un conflicto latente no desaparece: deja de expresarse en público, pero sus causas siguen. La Defensoría lo mantiene en su registro y continúa el monitoreo.',
  reactivacion: 'Ante una reactivación, la Defensoría revisaría qué compromisos se incumplieron, pediría explicaciones a las entidades responsables y ayudaría a retomar el diálogo.',
  crisis: 'En una crisis, lo primero son las personas: verificar la atención de los heridos y la situación de los detenidos, pedir que cese la violencia y buscar que el diálogo se reabra.'
};
export const PREGUNTAS = {
  cumplido: ['¿Qué dato cambió la conversación, y quién lo aportó?', '¿Qué tuvo que ceder cada parte? ¿Fue parejo?', '¿Qué podría volver a romper este acuerdo dentro de cinco años?'],
  latente: ['¿Que nadie proteste significa que el problema se resolvió?', '¿Qué causa quedó sin atender y por qué?', '¿Conoces algún problema «tranquilo» en tu barrio o tu centro de estudios?'],
  reactivacion: ['¿Por qué un acuerdo firmado puede empeorar las cosas?', '¿Cuándo conviene contar algo que te dijeron en reserva?', '¿Qué le pondrías a un acta para que no se la lleve el viento?'],
  crisis: ['¿En qué momento todavía se podía evitar?', '¿Quién pagó el costo sin haber decidido nada?', '¿Cómo se vuelve a conversar cuando ya hubo daño?']
};
