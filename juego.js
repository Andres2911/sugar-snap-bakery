/* SUGAR-SNAP BAKERY · Interfaz, tablero, recompensas, audio e idiomas.
   El tablero se construye una vez por nivel y después sólo se actualiza lo que cambia,
   para que los toques y las animaciones sean fluidos también en tablets. */
(function () {
  'use strict';

  var M = window.Motor, NIVELES = window.NIVELES, REGIONES = window.REGIONES, EN = window.NIVELES_EN, TX = window.TEXTOS;
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };

  // ───────────────────────── Datos de presentación ─────────────────────────
  var COLOR = { // sabores vivos: cada uno se distingue también por su icono
    C: { base: '#ff9d0a', luz: '#ffd35c', sombra: '#d65f00' },
    M: { base: '#12d9c3', luz: '#9dfff0', sombra: '#04988c' },
    G: { base: '#7bd81f', luz: '#cdf98a', sombra: '#478f05' },
    U: { base: '#a54dff', luz: '#ddb5ff', sombra: '#6a17c9' },
    V: { base: '#e2d2ff', luz: '#ffffff', sombra: '#a98be0' },
    F: { base: '#ff3b81', luz: '#ffa3c6', sombra: '#c30a50' },
    L: { base: '#ffe21a', luz: '#fff9ae', sombra: '#c9a200' },
    B: { base: '#2b83ff', luz: '#9cc8ff', sombra: '#0b4cc0' }
  };
  // Pedido con prisa: el dulce que conviene servir primero (sale de la solución más corta de cada nivel)
  var PRISA = { 8: 'TG', 10: 'T2', 11: 'TG', 12: 'TU', 13: 'T2', 14: 'T2', 15: 'T2', 16: 'T2', 17: 'T2', 18: 'T1', 19: 'T1', 20: 'T2', 21: 'T2', 22: 'T2', 23: 'T1', 24: 'T2', 25: 'T1', 26: 'T2', 27: 'T3', 28: 'T2', 29: 'T2', 30: 'T3', 31: 'T2', 32: 'T2', 33: 'T1', 34: 'T2', 35: 'T2', 36: 'T2', 37: 'T2', 38: 'T1', 39: 'T2', 40: 'T2', 41: 'T2', 42: 'T2', 43: 'T1', 44: 'T2', 45: 'T1', 46: 'T1', 47: 'T2', 48: 'T2', 49: 'T3', 50: 'T2', 51: 'T2', 52: 'T3', 53: 'T3', 54: 'T3', 55: 'T1', 56: 'T3', 57: 'T2', 58: 'T1', 59: 'T3', 60: 'T1', 61: 'T2', 62: 'T2', 63: 'T1', 64: 'T3', 65: 'T2', 66: 'T1', 67: 'T1', 68: 'T1', 69: 'T3', 70: 'T1', 71: 'T2', 72: 'T1', 73: 'T2', 74: 'T2', 75: 'T1', 76: 'T1', 77: 'T3', 78: 'T3', 79: 'T3', 80: 'T2', 81: 'T2', 82: 'T3', 83: 'T1', 84: 'T1', 85: 'T2', 86: 'T3', 87: 'T3', 88: 'T2', 89: 'T2', 90: 'T1', 91: 'T2', 92: 'T2', 93: 'T1', 94: 'T2', 95: 'T1', 96: 'T2', 97: 'T2', 98: 'T1', 99: 'T1', 100: 'T3', 101: 'T1', 102: 'T1', 103: 'T1', 104: 'T1', 105: 'T2', 106: 'T1', 107: 'T3', 108: 'T2', 109: 'T1', 110: 'T2', 111: 'T1', 112: 'T1', 113: 'T2', 114: 'T3', 115: 'T2', 116: 'T3', 117: 'T1', 118: 'T1', 119: 'T1', 120: 'T1' };
  var RETRATO = { grumble: 'assets/grumble.webp', miga: 'assets/miga.webp', zippy: 'assets/zippy.webp', zappy: 'assets/zappy.webp' };
  // Posición de cada nivel sobre el mapa ilustrado (porcentaje del ancho/alto de la imagen)
  var NODOS = [[11.1, 88.1], [18.6, 79.5], [27.65, 75.1], [37.5, 76.2], [47.75, 75.7], [51.6, 62.7],
    [56.75, 50.8], [63.85, 46.3], [71.25, 48.1], [78.75, 51.25], [85.85, 47.9], [83.1, 39.2]];
  var UNIDAD = { frasco: 24, cuenco: 16, matraz: 22, capsula: 22, alambique: 22 };
  var ANCHO = { frasco: 50, cuenco: 80, matraz: 60, capsula: 50, alambique: 66 };
  var ICONO = {
    C: 'M-1,-8 C4,-4 6,-1 5,3 C4.5,6.5 -4.5,6.5 -5,3 C-5.5,0 -3.5,-1.5 -3,-4 C-1.5,-2.5 -1,-2 -0.5,-1 C0.5,-3.5 0,-6 -1,-8Z M0,6 C-2.5,6 -3,3.5 -1.5,1.5 C-1,2.5 0,3 0.5,2 C1.5,3.5 2.5,6 0,6Z',
    M: 'M0,-7 C3,-2 5,1 5,3 A5,5 0 0 1 -5,3 C-5,1 -3,-2 0,-7Z',
    G: 'M-5.5,5.5 C-6.5,-3 0,-7.5 6.5,-6.5 C6.5,0 2,6.5 -5.5,5.5Z',
    U: 'M0,-5 A5,5 0 1 1 -0.01,-5Z M-8,2.5 C-4,-1 4,-4 8,-2.5 L8,-1.5 C4,-3 -4,0 -8,3.5Z',
    V: 'M-6,3 A3,3 0 0 1 -5,-2 A4,4 0 0 1 2,-4 A3.5,3.5 0 0 1 6,1 A2.5,2.5 0 0 1 5,4 L-5,4 A2,2 0 0 1 -6,3Z',
    F: 'M0,-3 C3,-6.5 7.5,-4 5.5,1 C4.5,4 1.5,6.5 0,7.5 C-1.5,6.5 -4.5,4 -5.5,1 C-7.5,-4 -3,-6.5 0,-3Z M-1.6,0.2 A0.9,0.9 0 1 0 -1.59,0.2Z M1.8,-0.6 A0.9,0.9 0 1 0 1.81,-0.6Z M0.2,3.2 A0.9,0.9 0 1 0 0.21,3.2Z M-3.6,-6.8 L0,-4.2 L3.6,-6.8 L1.2,-7.4 L0,-9.2 L-1.2,-7.4Z',
    L: 'M0,-6.5 A6.5,6.5 0 1 1 -0.01,-6.5Z M0,-4.6 L3.2,-2.2 L0,0 Z M3.8,-0.6 L3.8,2.8 L0.6,1Z M2.2,4 L-1.6,4.2 L0,1.2Z M-3.6,2.4 L-3.6,-1.2 L-0.6,0.6Z M-2.4,-3.8 L1.2,-4.6 L-0.2,-0.8Z',
    B: 'M0,-4.5 A5.5,5.5 0 1 1 -0.01,-4.5Z M-2.4,-4.2 L0,-1.6 L2.4,-4.2 L0.9,-4 L0,-5.6 L-0.9,-4Z'
  };
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Modo ligero: en teléfonos (o si el aparato va justo) se dibuja lo mismo con mucho menos trabajo gráfico
  var ligero = false;
  function activarLigero() { if (ligero) return; ligero = true; document.documentElement.classList.add('ligero'); if (MAGIA) MAGIA.medir(); }
  // Mide un par de segundos de juego; si faltan fotogramas de forma sostenida, activa el modo ligero
  var lentas = 0;
  function vigilarFluidez() {
    if (ligero || reducido || document.hidden) return;
    var n = 0, t0 = 0;
    requestAnimationFrame(function paso(t) {
      if (!t0) t0 = t;
      if (document.hidden || enPausa) return;
      if (t - t0 < 1500) { n++; requestAnimationFrame(paso); return; }
      if (n / ((t - t0) / 1000) < 45) { if (++lentas >= 2) activarLigero(); } else lentas = 0;
    });
  }

  // ───────────────────────── Progreso (sólo en este navegador) ─────────────────────────
  var CLAVE = 'sugar-snap-bakery-v2';
  var BASE = function () {
    return { v: 2, niveles: {}, vistos: {}, guias: {}, notas: {}, prologo: false, idioma: null,
      musica: true, efectos: true, voces: true, extra: 0, eco: 2, fiestas: 0, vitrina: {}, mesa: 'madera', mesas: { madera: true },
      logros: {}, cont: { vapor: 0, fundidos: 0, sinPistas: 0, combos: 0 }, cofre: { ultimo: '', racha: 0 },
      vidas: { n: 5, desde: 0 }, rango: 0, avatar: 0,
      infinito: { nivel: 1, mejor: 0, pts: 0, sal: 0, actual: null }, diario: { fecha: '', hecho: '', racha: 0, pts: 0, nivel: null },
      obra: 0, obraVista: false, ayudas: { varita: 2, reloj: 1 }, racha: 0, vibra: true, mis: { fecha: '', ids: [], p: {}, ok: {}, todo: false } };
  };
  var PLAT = window.Plataforma || null;
  var prog = BASE();
  try {
    var g0 = JSON.parse(PLAT ? PLAT.datos : localStorage.getItem(CLAVE));
    if (g0 && g0.v === 2) prog = Object.assign(BASE(), { eco: g0.eco || 0 }, g0);
    else {
      // Migración desde la versión anterior (Alquimia): se conservan niveles, guías y notas
      var viejo = PLAT ? null : JSON.parse(localStorage.getItem('alquimia-fragmentos-v1'));
      if (viejo && viejo.niveles) {
        ['niveles', 'vistos', 'guias', 'notas', 'prologo'].forEach(function (k) { if (viejo[k] !== undefined) prog[k] = viejo[k]; });
        if (viejo.sonido === 0 || viejo.sonido === false) { prog.musica = prog.efectos = prog.voces = false; }
        if (viejo.sonido === 1) prog.musica = false;
        Object.keys(prog.niveles).forEach(function (id) {
          if (prog.niveles[id].res) { var p = dulceDeNivel(+id); if (p) prog.vitrina[p[0]] = true; }
        });
      }
    }
  } catch (e) { /* sin almacenamiento */ }
  function guardar() {
    if (PLAT) { PLAT.guardar(JSON.stringify(PLAT.enPlayables ? Object.assign({}, prog, { idioma: null }) : prog)); return; } // en YouTube el idioma no va en la nube
    try { localStorage.setItem(CLAVE, JSON.stringify(prog)); } catch (e) { /* sin almacenamiento */ }
  }
  function resuelto(id) { return !!(prog.niveles[id] && prog.niveles[id].res); }
  function desbloqueado(id) { return id === 1 || resuelto(id - 1); }
  function fragmentos() { return NIVELES.filter(function (n) { return n.jefe && n.region <= 4 && resuelto(n.id); }).length; }
  function dulceDeNivel(id) { return TX.VITRINA.filter(function (p) { return p[3] === id; })[0]; }
  function nVitrina() { return Object.keys(prog.vitrina).length; }

  // ───────────────────────── Títulos: suben con las reformas de la pastelería ─────────────────────────
  // [nombre ES, nombre EN, reformas necesarias, premio]
  var RANGOS = [
    ['Aprendiz', 'Apprentice', 0, null],
    ['Pinche de cocina', 'Kitchen Helper', 3, null],
    ['Repostero', 'Pastry Cook', 6, { vidaMax: 1 }],
    ['Maestro pastelero', 'Master Baker', 10, { recarga: 10 }],
    ['Gran alquimista', 'Grand Alchemist', 15, { vidaMax: 1 }],
    ['Leyenda de Auralia', 'Legend of Auralia', 20, { recarga: 8 }],
    ['Guardián del Sabor', 'Flavor Guardian', 25, { recarga: 6 }],
    ['Alquimista Eterno', 'Eternal Alchemist', 29, { vidaMax: 1 }]
  ];
  function rangoDe(obra) { var r = 0; RANGOS.forEach(function (x, i) { if (obra >= x[2]) r = i; }); return r; }
  function nombreRango(i) { return RANGOS[i][IDIOMA === 'en' ? 1 : 0]; }
  function premioTexto(p) { return !p ? '' : p.vidaMax ? T('premio_vida') : T('premio_recarga', { n: p.recarga }); }
  // Aplica los títulos nuevos; devuelve la lista de los conseguidos ahora (nunca se baja de título)
  function subirRango() {
    var nuevo = rangoDe(prog.obra), conseguidos = [];
    while (prog.rango < nuevo) {
      prog.rango++;
      if ((RANGOS[prog.rango][3] || {}).vidaMax) prog.vidas.n = Math.min(maxVidas(), prog.vidas.n + 1);
      conseguidos.push(prog.rango);
    }
    if (conseguidos.length) guardar();
    return conseguidos;
  }

  // ───────────────────────── Vidas ─────────────────────────
  // Se pierde una al perder (o al reiniciar/salir con la partida empezada); se recupera una cada 15 minutos
  function maxVidas() { var m = 5; for (var i = 1; i <= prog.rango; i++) if (RANGOS[i][3] && RANGOS[i][3].vidaMax) m += RANGOS[i][3].vidaMax; return m; }
  function minutosRecarga() { var m = 15; for (var i = 1; i <= prog.rango; i++) if (RANGOS[i][3] && RANGOS[i][3].recarga) m = RANGOS[i][3].recarga; return m; }
  function vidas() {
    var v = prog.vidas, max = maxVidas(), paso = minutosRecarga() * 60000, ahora = Date.now();
    if (v.n >= max) { v.desde = ahora; return v.n; }
    if (!v.desde) v.desde = ahora;
    var ganadas = Math.floor((ahora - v.desde) / paso);
    if (ganadas > 0) { v.n = Math.min(max, v.n + ganadas); v.desde = v.n >= max ? ahora : v.desde + ganadas * paso; guardar(); }
    return v.n;
  }
  function proximaVida() { var paso = minutosRecarga() * 60000; return Math.max(0, prog.vidas.desde + paso - Date.now()); }
  function reloj(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }
  function gastarVida() {
    var max = maxVidas(); vidas();
    if (prog.vidas.n >= max) prog.vidas.desde = Date.now();
    prog.vidas.n = Math.max(0, prog.vidas.n - 1); guardar(); pintarVidas();
  }
  // Iconos de la interfaz (SVG propios: se ven igual en todos los móviles)
  var BALANZA_D = 'M12 4.5v13 M8 19.5h8 M4.5 7.5h15 M12 4.5a1.4 1.4 0 1 0 .01 0';
  var PLATOS_D = 'M2.5 13.5a3.5 2 0 0 0 7 0Z M14.5 13.5a3.5 2 0 0 0 7 0Z M4 13.5l2-6 2 6 M16 13.5l2-6 2 6';
  var IC = {
    trofeo: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 0 1-10 0z" fill="#ffd34d" stroke="#9a5e0c" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5a3.5 3.5 0 0 1-3.5 3.5" fill="none" stroke="#9a5e0c" stroke-width="1.8"/><path d="M12 13v4M8 21h8l-1-4H9z" fill="#ff2e7e" stroke="#9a5e0c" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    candado: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10.5" rx="2.6" fill="#ffd34d" stroke="#7a4a12" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#7a4a12" stroke-width="2.2"/><circle cx="12" cy="15.4" r="1.6" fill="#7a4a12"/></svg>',
    hecho: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#6cc24a" stroke="#3f7f22" stroke-width="1.8"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    magdalena: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14l-2 9H7z" fill="#f5a524" stroke="#7a4a12" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 12.5l.5 8M14.5 12.5l-.5 8M12 12.5v8" stroke="#7a4a12" stroke-width="1.1" opacity=".55"/><path d="M4.6 12.4c-1.4-3 1-5.4 3.4-4.9.1-3 5.4-4.4 6.5-1 2.6-1 5 1.6 3.6 4.5-.3.7-.8 1.2-1.5 1.4z" fill="#ff8fb3" stroke="#a8284a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12.6" cy="3.7" r="1.8" fill="#e2354f" stroke="#7a1a2a" stroke-width="1.2"/></svg>',
    calendario: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff6ea" stroke="#9a5e0c" stroke-width="1.8"/><rect x="3.9" y="5.9" width="16.2" height="3.4" rx="1.6" fill="#ff2e7e"/><path d="M8 3v4M16 3v4" stroke="#9a5e0c" stroke-width="2" stroke-linecap="round"/><path d="M12 12.2l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4Z" fill="#ffd34d" stroke="#9a5e0c" stroke-width="1.1" stroke-linejoin="round"/></svg>',
    infinito: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-4-1.5-6-4.5Z" fill="none" stroke="#7b52d9" stroke-width="3" stroke-linejoin="round"/></svg>',
    balanza: '<svg class="ic-ui" viewBox="0 0 24 24" aria-hidden="true"><path d="' + 'M12 4.5v13 M8 19.5h8 M4.5 7.5h15' + '" fill="none" stroke="#2a0f52" stroke-width="2" stroke-linecap="round"/><path d="' + 'M2.5 13.5a3.5 2 0 0 0 7 0Z M14.5 13.5a3.5 2 0 0 0 7 0Z' + '" fill="#ffd34d" stroke="#2a0f52" stroke-width="1.6"/><path d="M4 13.5l2-6 2 6 M16 13.5l2-6 2 6" fill="none" stroke="#2a0f52" stroke-width="1.3"/><circle cx="12" cy="4.5" r="1.6" fill="#2a0f52"/></svg>'
  };
  IC.corazon = null; // se define abajo (CORAZON_SVG)
  // Balanza dibujada dentro del tablero (SVG): centro (x, y) y escala
  function balanzaEn(padre, x, y, esc, color) {
    var g = el('g', { transform: 'translate(' + (x - 12 * esc) + ',' + (y - 12 * esc) + ') scale(' + esc + ')', 'pointer-events': 'none' }, padre);
    el('path', { d: 'M12 4.5v13 M8 19.5h8 M4.5 7.5h15', fill: 'none', stroke: color || '#2a0f52', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M4 13.5l2-6 2 6 M16 13.5l2-6 2 6', fill: 'none', stroke: color || '#2a0f52', 'stroke-width': 1.3 }, g);
    el('path', { d: 'M2.5 13.5a3.5 2 0 0 0 7 0Z M14.5 13.5a3.5 2 0 0 0 7 0Z', fill: '#fff6ea', stroke: color || '#2a0f52', 'stroke-width': 1.6 }, g);
    el('circle', { cx: 12, cy: 4.5, r: 1.6, fill: color || '#2a0f52' }, g);
    return g;
  }
  var CORAZON_SVG = '<svg class="corazon-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 16 2 12.5 2 8.6 2 5.5 4.4 3.2 7.3 3.2c1.9 0 3.6 1 4.7 2.6 1.1-1.6 2.8-2.6 4.7-2.6 2.9 0 5.3 2.3 5.3 5.4 0 3.9-3 7.4-10 12.4Z" fill="#ff2e7e" stroke="#8f2440" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 7.5c.6-1.3 1.7-1.9 3-1.9" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".8"/></svg>';
  function pintarVidas() {
    var n = vidas(), max = maxVidas();
    document.querySelectorAll('.chapa-vidas').forEach(function (c) {
      c.innerHTML = CORAZON_SVG + '<b>' + n + '</b>' + (n < max ? '<small>' + reloj(proximaVida()) + '</small>' : '');
      c.classList.toggle('vacias', n === 0);
      c.setAttribute('aria-label', T('vidas_aria', { n: n, m: max }));
    });
  }
  setInterval(function () { if (!$('pantalla-portada').hidden || !$('pantalla-mapa').hidden || !$('modal').hidden) pintarVidas(); }, 1000);
  // Ventana cuando no quedan vidas: esperar o ganar una jugando un nivel ya superado (esos no cuestan vidas)
  function ventanaSinVidas(alRecargar) {
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button>' +
      '<div class="sin-vidas">' + CORAZON_SVG + '</div><h2>' + T(vidas() > 0 ? 'vidas_quedan_t' : 'sin_vidas_t', { n: vidas() }) + '</h2>' +
      '<p class="sub">' + T('sin_vidas', { m: minutosRecarga() }) + '</p>' +
      '<p class="cuenta-vida">' + T('proxima_vida', { t: reloj(proximaVida()) }) + '</p>' +
      '<div class="acciones"><button class="btn" id="b-ganar-vida">' + T('jugar_superado') + '</button></div>' +
      '<div class="acciones"><button class="enlace" id="b-esperar">' + T('esperar') + '</button></div>', function (m) {
      m.querySelector('#b-esperar').addEventListener('click', function () { SON.toque(); cerrarModal(); });
      m.querySelector('#b-ganar-vida').addEventListener('click', function () { SON.toque(); cerrarModal(); cargarNivel(nivelParaVida()); });
      var habia = vidas(), t = setInterval(function () {
        if ($('modal').hidden || !m.querySelector('#b-ganar-vida')) { clearInterval(t); return; }
        if (vidas() > habia) { clearInterval(t); cerrarModal(); pintarVidas(); if (alRecargar) alRecargar(); return; }
        var c = m.querySelector('.cuenta-vida'); if (c) c.textContent = T('proxima_vida', { t: reloj(proximaVida()) });
      }, 1000);
    });
  }
  // Un nivel superado al que aún le falte alguna estrella; si no hay, uno cualquiera de los últimos
  function nivelParaVida() {
    var hechos = NIVELES.filter(function (n) { return resuelto(n.id); }), faltan = hechos.filter(function (n) { var p = prog.niveles[n.id]; return !p.dom || !p.ing; });
    var l = faltan.length ? faltan : hechos.slice(-10); return l.length ? l[Math.floor(Math.random() * l.length)].id : 1;
  }
  // Pregunta antes de una acción que cuesta una vida (reiniciar o salir con la partida empezada)
  function confirmarVida(titulo, texto, si, alAceptar) {
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><div class="sin-vidas">' + CORAZON_SVG + '</div><h2>' + titulo + '</h2><p class="sub">' + texto + '</p>' +
      '<p class="cuenta-vida">' + T('vidas_quedan', { n: vidas() }) + '</p>' +
      '<div class="acciones"><button class="btn sec peq" id="b-cv-no">' + T('seguir_jugando') + '</button><button class="btn peq peligro" id="b-cv-si">' + si + '</button></div>', function (m) {
      m.querySelector('#b-cv-no').addEventListener('click', function () { SON.toque(); cerrarModal(); });
      m.querySelector('#b-cv-si').addEventListener('click', function () { SON.toque(); cerrarModal(); alAceptar(); });
    });
  }
  function cuestaVida(n) { return !n.libre && !esSorpresa(n) && (n.modo || (n.id > 12 && !resuelto(n.id))); }
  // Los 3 primeros movimientos son de tanteo: reiniciar o salir sale gratis
  function partidaEmpezada() { return J && !J.fin && J.movs > 3 && cuestaVida(J.n); }
  // Partida perdida de verdad (al rendirse, reiniciar o salir): cuesta una vida y la racha baja un paso, no a cero
  function asumirDerrota() { J.perdio = true; if (cuestaVida(J.n)) gastarVida(); if (!J.n.libre && prog.racha % 3) { prog.racha--; } guardar(); }

  // ───────────────────────── El objetivo del juego, siempre a un toque ─────────────────────────
  function ventanaObjetivo() {
    var z = zonaSiguiente(), libres = estrellasLibres(), paso = function (ic, t, d) { return '<div class="obj-paso"><span>' + ic + '</span><div><b>' + t + '</b><small>' + d + '</small></div></div>'; };
    var enObra = !$('pantalla-obra').hidden;
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('obj_t') + '</h2><p class="sub">' + T('rango_sub', { r: nombreRango(prog.rango) }) + '</p>' +
      '<div class="obj-pasos">' + paso('<img src="assets/vitrina/p01.webp" alt="">', T('obj_1'), T('obj_1d')) + paso(estrellaSVG(true), T('obj_2'), T('obj_2d')) + paso(IC_MARTILLO, T('obj_3'), T('obj_3d')) + '</div>' +
      barraMejora(z, libres, '') + '<p class="sub obj-mas">' + T('obj_mas') + '</p>' +
      '<div class="acciones"><button class="btn" id="b-obj-ir">' + T(enObra ? 'obj_seguir' : 'obj_ir') + '</button></div>', function (m) {
      setTimeout(function () { m.querySelectorAll('[data-a]').forEach(function (i) { i.style.width = i.getAttribute('data-a') + '%'; }); }, 60);
      m.querySelector('#b-obj-ir').addEventListener('click', function () { SON.toque(); cerrarModal(); if (!enObra) abrirObra(); });
    });
  }
  // La barra «Próxima mejora»: el mismo dibujo en la portada, en la victoria y en la ventana del objetivo
  function barraMejora(z, libres, clase, id) {
    var lista = libres >= z.coste, rg = regaloZona(prog.obra + 1);
    return '<div class="v-obra ' + clase + (lista ? ' lista' : '') + '"' + (id ? ' id="' + id + '"' : '') + '><span class="v-obra-ic">' + estrellaSVG(true) + '<u>' + libres + '</u></span><div><small>' + T(lista ? 'lista_mejora' : 'a_por', { n: z.coste }) + '</small><b>' + z.t + '</b><span class="barrita"><i style="width:0" data-a="' + Math.min(100, 100 * libres / z.coste) + '"></i></span></div><strong>' + faltanHTML(libres, z.coste) + '</strong>' +
      (rg && !z.fiesta ? '<span class="v-obra-regalo" title="' + rg.t + '"><img src="' + rg.img + '" alt="' + T('regalo') + ': ' + rg.t + '"></span>' : '') + '</div>';
  }
  function faltanHTML(tengo, coste) { return tengo >= coste ? IC.hecho : '<small>' + T('faltan') + '</small>' + (coste - tengo); }
  function nEstrellas(n) { return n === 1 ? T('una_estrella') : T('n_estrellas', { n: n }); }

  // ───────────────────────── Idioma ─────────────────────────
  var IDIOMA = (PLAT && PLAT.idioma) || prog.idioma || ((navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en');
  function T(clave, v) {
    var s = TX.UI[IDIOMA][clave];
    if (s === undefined) s = TX.UI.es[clave];
    if (s === undefined) return clave;
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; });
    return s;
  }
  function matNombre(k) { return TX.MATERIAS[IDIOMA][k][0]; }
  function persNombre(q) { return TX.PERSONAJES[IDIOMA][q]; }
  function regionNombre(id) { return IDIOMA === 'en' ? EN.regiones[id] : REGIONES.filter(function (r) { return r.id === id; })[0].nombre; }
  // Textos de un nivel en el idioma activo (mismas posiciones y hablantes que en español)
  function TN(n) {
    var e = IDIOMA === 'en' ? EN[n.id] : null;
    return {
      titulo: e ? e.titulo : n.titulo,
      ensena: e ? e.ensena : n.ensena,
      intro: n.intro.map(function (l, i) { return { id: l.voz || 'n' + n.id + '_intro_' + i, q: l.q, t: e ? e.intro[i] : l.t }; }),
      guia: n.guia.map(function (l, i) { return Object.assign({}, l, { t: e ? e.guia[i] : l.t }); }),
      fin: { id: n.fin.voz || 'n' + n.id + '_fin', q: n.fin.q, t: e ? e.fin : n.fin.t },
      ingenio: e ? e.ingenio : (n.ingenio || {}).txt
    };
  }
  function nombreObj(o) { return IDIOMA === 'en' && J && EN[J.n.id].nombres[o.id] ? EN[J.n.id].nombres[o.id] : o.nombre; }
  function nombreDulce(p) { return IDIOMA === 'en' ? p[2] : p[1]; }
  // Textos fijos de la página: cualquier elemento con data-t="clave"
  function aplicarTextos() {
    document.documentElement.lang = IDIOMA;
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = T(e.getAttribute('data-t')); });
    document.querySelectorAll('[data-t-aria]').forEach(function (e) { e.setAttribute('aria-label', T(e.getAttribute('data-t-aria'))); });
    document.querySelectorAll('.idioma button').forEach(function (b) { b.classList.toggle('activo', b.getAttribute('data-idioma') === IDIOMA); b.setAttribute('aria-pressed', b.getAttribute('data-idioma') === IDIOMA); });
  }
  function cambiarIdioma(id) {
    if (id === IDIOMA) return;
    IDIOMA = id; prog.idioma = id; guardar();
    aplicarTextos(); pintarEstrellas(); pintarPortada();
    if (!$('pantalla-mapa').hidden) pintarMapa();
    if (!$('pantalla-obra').hidden) pintarObra();
    if (!$('pantalla-nivel').hidden && J) { pintarCabecera(); actualizar(null, false); pintarObjetivos(); if (J.guia) mostrarPaso(); }
    SON.toque();
  }

  // ───────────────────────── Audio: música (Suno), efectos (Suno + sintetizados) y voces (ElevenLabs) ─────────────────────────
  var actx = null, maestro = null, buffers = {}, cargando = {};
  var MUESTRAS = ['vierte', 'fluye', 'valvula', 'coger', 'restaura', 'victoria', 'moneda', 'logro', 'cofre', 'toque', 'error'];
  function audio() {
    try {
      if (!actx) {
        actx = new (window.AudioContext || window.webkitAudioContext)();
        // Compresor suave en la salida: los sonidos que coinciden no se suman en un pico molesto
        var comp = actx.createDynamicsCompressor();
        comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
        maestro = actx.createGain(); maestro.gain.value = 0.85; maestro.connect(comp); comp.connect(actx.destination);
        MUESTRAS.forEach(cargarMuestra);
      }
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { return null; }
    return actx;
  }
  function cargarMuestra(n) {
    if (buffers[n] || cargando[n]) return;
    cargando[n] = true;
    fetch('assets/audio/' + n + '.mp3').then(function (r) { if (!r.ok) throw new Error(); return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, ko) { actx.decodeAudioData(b, ok, ko); }); })
      .then(function (buf) { buffers[n] = buf; }).catch(function () { /* no existe: se usa el sintetizado */ });
  }
  // Muestra grabada con una pequeña variación de tono para que no suene siempre igual
  var ultimaMuestra = {}, silencioHasta = 0;
  function muestra(n, o) {
    if (!prog.efectos || window.__mudo) return true;
    var a = audio(); if (!a || !buffers[n]) return false;
    o = o || {};
    // La misma muestra no se apila (monedas, burbujas…) y durante la fanfarria sólo suena lo importante
    var ahora = performance.now();
    if (ahora - (ultimaMuestra[n] || 0) < (o.hueco || 90)) return true;
    if (ahora < silencioHasta && !o.prioridad) return true;
    ultimaMuestra[n] = ahora;
    var src = a.createBufferSource(), g = a.createGain(), t = a.currentTime;
    src.buffer = buffers[n];
    src.playbackRate.value = (o.tono || 1) * (1 + (Math.random() - 0.5) * (o.vari === undefined ? 0.08 : o.vari));
    var vol = o.vol || 0.8, dur = Math.min(o.dur || 99, src.buffer.duration - (o.desde || 0));
    g.gain.setValueAtTime(vol, t);
    var cola = Math.min(o.cola || 0.2, dur * 0.6);
    g.gain.setValueAtTime(vol, t + Math.max(0.01, dur - cola));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(g); g.connect(maestro);
    src.start(t, o.desde || 0, dur + 0.05);
    return true;
  }
  function tono(f, dur, tipo, vol, f2, retraso) {
    if (!prog.efectos || window.__mudo) return;
    var a = audio(); if (!a) return;
    var t = a.currentTime + (retraso || 0), o = a.createOscillator(), gn = a.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn); gn.connect(maestro); o.start(t); o.stop(t + dur + 0.05);
  }
  function ruido(dur, frec, vol, q) {
    if (!prog.efectos || window.__mudo) return;
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(frec, t); f.frequency.exponentialRampToValueAtTime(frec * 1.8, t + dur); f.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(maestro); s.start(t);
  }
  var SON = {
    toque: function () { if (!muestra('toque', { vol: 0.55, dur: 0.5 })) tono(620, 0.07, 'sine', 0.08, 880); },
    coger: function () { if (!muestra('coger', { vol: 0.6, dur: 0.7, cola: 0.25 })) tono(700, 0.06, 'triangle', 0.08, 1100); },
    soltar: function () { tono(520, 0.09, 'sine', 0.07, 330); },
    vierte: function () { if (!muestra('vierte', { vol: 0.75, dur: 1.3, cola: 0.5 })) for (var i = 0; i < 3; i++) tono(240 + i * 40, 0.08, 'sine', 0.09, 150 + i * 30, i * 0.07); },
    fluye: function (seg) { if (!muestra('fluye', { vol: 0.55, dur: Math.max(0.6, Math.min(seg || 1, 2.2)), desde: 0.15 })) for (var i = 0; i < 4; i++) tono(300 + Math.random() * 300, 0.06, 'triangle', 0.06, 200, i * 0.08); },
    valvula: function () { if (!muestra('valvula', { vol: 0.5, dur: 0.5 })) { tono(900, 0.04, 'square', 0.035); tono(650, 0.05, 'square', 0.035, null, 0.05); } },
    error: function () { if (!muestra('error', { vol: 0.5, dur: 0.8, vari: 0.02 })) { tono(330, 0.12, 'sine', 0.09, 220); tono(250, 0.18, 'sine', 0.07, 170, 0.09); } },
    vapor: function () { ruido(0.55, 1800, 0.22, 0.8); },
    restaura: function () { if (!muestra('restaura', { vol: 0.75, vari: 0.04, dur: 1.6, cola: 0.7 })) [523, 659, 784, 1046].forEach(function (f, i) { tono(f, 0.2, 'triangle', 0.09, null, i * 0.07); }); },
    victoria: function () { silencioHasta = performance.now() + 2600; if (!muestra('victoria', { vol: 0.8, vari: 0, dur: 3.4, cola: 1.1, prioridad: true })) [523, 659, 784, 659, 784, 1046].forEach(function (f, i) { tono(f, 0.26, 'triangle', 0.1, null, i * 0.1); }); },
    funde: function () { ruido(0.6, 700, 0.15, 1.4); },
    abre: function () { tono(170, 0.12, 'square', 0.035, 120); tono(300, 0.12, 'triangle', 0.07, 620, 0.08); },
    regaliz: function () { tono(200, 0.4, 'sine', 0.1, 700); },
    burbuja: function () { tono(450 + Math.random() * 350, 0.06, 'sine', 0.035, 950); },
    sello: function (i) { var f = [784, 988, 1175][i || 0]; tono(f, 0.22, 'sine', 0.06); tono(f * 1.5, 0.3, 'sine', 0.035, null, 0.04); },
    moneda: function (vol) { if (!muestra('moneda', { vol: vol || 0.5, dur: 0.7, vari: 0.12, hueco: 120, prioridad: true })) { tono(1320, 0.06, 'square', 0.04); tono(1760, 0.12, 'square', 0.04, null, 0.06); } },
    logro: function () { if (!muestra('logro', { vol: 0.7, vari: 0, cola: 0.8, prioridad: true })) [784, 988, 1175, 1568].forEach(function (f, i) { tono(f, 0.18, 'triangle', 0.08, null, i * 0.08); }); },
    cofre: function () { if (!muestra('cofre', { vol: 0.85, vari: 0 })) { ruido(0.3, 400, 0.1, 1); [659, 880, 1175].forEach(function (f, i) { tono(f, 0.2, 'triangle', 0.08, null, 0.2 + i * 0.08); }); } },
    compra: function () { muestra('moneda', { vol: 0.7, vari: 0, tono: 0.9 }); [880, 1175].forEach(function (f, i) { tono(f, 0.14, 'triangle', 0.08, null, i * 0.08); }); }
  };

  // Música ambiente con fundido entre pistas
  var VOL_MUSICA = 0.3, musica = { el: null, pista: null, deseada: 'portada' }, enPausa = false;
  function fundir(el, objetivo, parar) {
    clearInterval(el._fund);
    var paso = (objetivo - el.volume) / 16;
    el._fund = setInterval(function () {
      var v = el.volume + paso;
      if ((paso >= 0 && v >= objetivo) || (paso < 0 && v <= objetivo)) { v = objetivo; clearInterval(el._fund); if (parar) el.pause(); }
      el.volume = Math.max(0, Math.min(1, v));
    }, 50);
  }
  function ponerMusica(pista) {
    musica.deseada = pista || musica.deseada;
    var quiere = prog.musica && !window.__mudo && !enPausa ? musica.deseada : null;
    if (musica.el && musica.pista === quiere) { if (musica.el.paused) musica.el.play().catch(function () {}); return; }
    if (musica.el) fundir(musica.el, 0, true);
    musica.el = null; musica.pista = null;
    if (!quiere) return;
    var el = new Audio('assets/audio/musica_' + quiere + '.mp3');
    el.loop = true; el.volume = 0;
    el.addEventListener('error', function () { if (quiere !== 'obrador') { musica.pista = null; ponerMusica(quiere === 'helado' ? 'bosque' : quiere === 'feria' ? 'portada' : 'obrador'); } });
    el.play().then(function () { fundir(el, voz ? VOL_MUSICA * 0.35 : VOL_MUSICA); }).catch(function () {});
    musica.el = el; musica.pista = quiere;
  }
  function bajarMusica(si) { if (musica.el) fundir(musica.el, si ? VOL_MUSICA * 0.35 : VOL_MUSICA); }

  // Voces de los personajes; si el archivo no existe en el idioma activo, simplemente no suena
  var voz = null;
  function decir(id) {
    callarVoz();
    if (!id || !prog.voces || window.__mudo || enPausa) return;
    var el = new Audio('assets/voces/' + IDIOMA + '/' + id + '.mp3');
    var fin = function () { if (voz === el) { voz = null; bajarMusica(false); } };
    el.addEventListener('ended', fin); el.addEventListener('error', fin);
    voz = el; bajarMusica(true);
    el.play().catch(fin);
  }
  function callarVoz() { if (voz) { voz.pause(); voz = null; bajarMusica(false); } }
  // Frases cortas (¡Genial!, ¡Uy!…): no interrumpen a quien esté hablando
  var ultimaFrase = 0;
  function frase(clave, forzar) {
    if (!prog.voces || (voz && !forzar)) return;
    var ahora = Date.now(); if (!forzar && ahora - ultimaFrase < 4000) return;
    ultimaFrase = ahora; decir('frase_' + clave);
  }
  document.addEventListener('pointerdown', function primerToque() { audio(); ponerMusica(); document.removeEventListener('pointerdown', primerToque); });

  // ───────────────────────── Pantallas ─────────────────────────
  // Ambiente de cada región (fondo assets/suave_<ambiente>.jpg) y la música que le corresponde
  var AMBIENTES = ['obrador', 'bosque', 'helado', 'ciudad', 'feria', 'mar', 'cumbres', 'selva', 'volcan', 'biblioteca', 'palacio'];
  var MUSICA_DE = { mar: 'helado', cumbres: 'portada', selva: 'bosque', volcan: 'obrador', biblioteca: 'ciudad', palacio: 'feria' };
  function romano(n) { var v = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], t = ''; v.forEach(function (p) { while (n >= p[0]) { t += p[1]; n -= p[0]; } }); return t; }
  function mostrar(id, fondo, pista) {
    ponerMusica(MUSICA_DE[pista] || pista || 'obrador');
    ['pantalla-portada', 'pantalla-mapa', 'pantalla-nivel', 'pantalla-obra'].forEach(function (p) { $(p).hidden = p !== id; });
    $('app').style.setProperty('--fondo', 'url("' + (fondo || 'assets/suave_portada.jpg') + '")');
    setTimeout(vigilarFluidez, 1200);
    MAGIA.region(id === 'pantalla-nivel' && J ? J.n.region || 1 : id === 'pantalla-portada' || id === 'pantalla-obra' ? 1 : 0);
    $('pantalla-nivel').classList.remove('tension');
  }

  // ───────────────────────── Magia: partículas de luz sobre toda la pantalla (un solo lienzo que sólo existe mientras hay efectos) ─────────────────────────
  var MAGIA = (function () {
    var cv = $('magia'), cx = cv.getContext('2d'), P = [], corre = false, W = 0, H = 0, esc = 1, ult = 0, dib = {}, amb = null, caja = null, fotos = {};
    // Ambiente de cada región: [forma, colores, deriva x, deriva y]
    var AMB = [null, ['brillo', ['#ffe07a', '#ff9dcb'], 4, -16], ['hoja', ['#9be35a', '#d7f59a'], 22, 20], ['nieve', ['#ffffff', '#bfeaff'], 8, 24], ['brillo', ['#c9a8ff', '#ffffff'], 6, -12], ['confite', ['#ff5a9e', '#ffd21f', '#41d9c5', '#8f6bff'], 10, 26],
      ['burbuja', ['#ffd6f0', '#c6f4ff'], 5, -26], ['nieve', ['#ffffff', '#ffd6ec'], 10, 22], ['hoja', ['#a6e06a', '#e0a060'], 22, 20], ['luz', ['#ffb347', '#ff6a2e'], 7, -22], ['brillo', ['#6bb8ff', '#ffffff'], 8, -14], ['brillo', ['#ffd21f', '#ffffff', '#ff8fd0'], 4, -20]];
    function medir() { var e = cv.parentNode; W = e.clientWidth; H = e.clientHeight; esc = Math.min(ligero ? 1 : 1.5, window.devicePixelRatio || 1); cv.width = Math.round(W * esc); cv.height = Math.round(H * esc); }
    function dibujo(tipo, color) {
      var k = tipo + color; if (dib[k]) return dib[k];
      var n = tipo === 'rayos' ? 256 : 64, c = document.createElement('canvas'), q = c.getContext('2d'), m = n / 2, i, g; c.width = c.height = n; q.translate(m, m);
      if (tipo === 'luz') { g = q.createRadialGradient(0, 0, 0, 0, 0, m); g.addColorStop(0, '#fff'); g.addColorStop(0.25, color); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(-m, -m, n, n); }
      else if (tipo === 'brillo') { q.fillStyle = color; q.beginPath(); for (i = 0; i < 8; i++) { var a = i * Math.PI / 4, rr = i % 2 ? 6 : 30; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } q.closePath(); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(0, 0, 6, 0, 7); q.fill(); }
      else if (tipo === 'rayos') { for (i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); g = q.createLinearGradient(0, 0, m, 0); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.beginPath(); q.moveTo(0, -3); q.lineTo(m, -15); q.lineTo(m, 15); q.lineTo(0, 3); q.fill(); q.restore(); } }
      else if (tipo === 'gota') { q.fillStyle = color; q.beginPath(); q.arc(0, 4, 20, 0, 7); q.fill(); q.beginPath(); q.moveTo(-15, -6); q.lineTo(0, -30); q.lineTo(15, -6); q.fill(); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.arc(-7, 0, 5, 0, 7); q.fill(); }
      else if (tipo === 'hoja') { q.fillStyle = color; q.beginPath(); q.moveTo(-24, 0); q.quadraticCurveTo(0, -20, 24, 0); q.quadraticCurveTo(0, 20, -24, 0); q.fill(); }
      else if (tipo === 'nieve') { q.fillStyle = color; q.beginPath(); q.arc(0, 0, 18, 0, 7); q.fill(); }
      else if (tipo === 'burbuja') { q.strokeStyle = color; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 24, 0, 7); q.stroke(); q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.arc(-9, -10, 5, 0, 7); q.fill(); }
      else if (tipo === 'humo') { g = q.createRadialGradient(0, 0, 0, 0, 0, m); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(-m, -m, n, n); }
      else { q.fillStyle = color; q.fillRect(-24, -9, 48, 18); }
      return (dib[k] = c);
    }
    function suelta(o) { if (reducido || P.length > 320) return; o.t = -(o.retraso || 0); P.push(o); arranca(); }
    function arranca() { if (corre || !P.length) return; corre = true; ult = performance.now(); cv.style.display = 'block'; if (!W || cv.parentNode.clientWidth !== W || cv.parentNode.clientHeight !== H) medir(); requestAnimationFrame(paso); }
    function paso(t) {
      if (enPausa || document.hidden) { corre = false; return; }
      var dt = Math.min(48, t - ult); ult = t;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      for (var i = P.length - 1; i >= 0; i--) {
        var o = P[i]; o.t += dt; if (o.t < 0) continue;
        var k = o.t / o.vida; if (k >= 1) { P.splice(i, 1); continue; }
        var ds = dt / 1000; o.vy = (o.vy || 0) + (o.g || 0) * ds; if (o.roce) { var f = Math.pow(o.roce, ds * 10); o.vx *= f; o.vy *= f; }
        o.x += (o.vx || 0) * ds; o.y += (o.vy || 0) * ds; o.a = (o.a || 0) + (o.giro || 0) * ds;
        var alfa = (o.alfa || 1) * (o.suave ? Math.sin(Math.PI * k) : k < 0.12 && o.tipo === 'rayos' ? k / 0.12 : 1 - k * k), tam = o.tam * (o.crece ? 0.25 + (1 - Math.pow(1 - k, 3)) * o.crece : o.suave || o.tipo === 'gota' ? 1 : 1 - 0.6 * k), x = o.x + (o.vaiven ? Math.sin(o.t / 900 + o.tam) * o.vaiven : 0);
        cx.globalAlpha = Math.max(0, alfa); cx.globalCompositeOperation = o.luz ? 'lighter' : 'source-over';
        if (o.tipo === 'aro') { cx.setTransform(esc, 0, 0, esc, x * esc, o.y * esc); cx.strokeStyle = o.color; cx.lineWidth = Math.max(0.5, (o.grosor || 7) * (1 - k)); cx.beginPath(); cx.arc(0, 0, tam, 0, 7); cx.stroke(); continue; }
        var co = Math.cos(o.a) * esc, si = Math.sin(o.a) * esc; cx.setTransform(co, si, -si, co, x * esc, o.y * esc); cx.drawImage(dibujo(o.tipo, o.color), -tam, -tam, tam * 2, tam * 2);
      }
      cx.globalAlpha = 1;
      if (P.length) requestAnimationFrame(paso); else { corre = false; cv.style.display = 'none'; }
    }
    // Ambiente de la región: unas pocas piezas que mueve la tarjeta gráfica sola, sin redibujar nada
    function foto(tipo, color) { var k = tipo + color; return fotos[k] || (fotos[k] = 'url(' + dibujo(tipo, color).toDataURL() + ')'); }
    function brota(d, a, salto) {
      if (amb !== a || !d.isConnected) return;
      var c = a[1][Math.floor(Math.random() * a[1].length)], sube = a[3] < 0, x = Math.random() * 100, y = sube ? 35 + Math.random() * 65 : Math.random() * 60, t = 7 + Math.random() * 9, dx = (Math.random() - 0.3) * a[2] * 6.5, dy = a[3] * (0.7 + Math.random() * 0.6) * 6.5, g = (Math.random() - 0.5) * 600, v = Math.random() < 0.5 ? 9 : -9;
      d.style.cssText = 'left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + (2 * t).toFixed(0) + 'px;height:' + (2 * t).toFixed(0) + 'px;background-image:' + foto(a[0], c);
      var q = function (k, op, lado) { return { opacity: op, transform: 'translate(' + (dx * k + lado).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px) rotate(' + (g * k).toFixed(0) + 'deg)' }; };
      var an = d.animate([q(0, 0, 0), q(0.25, 0.44, v), q(0.5, 0.62, 0), q(0.75, 0.44, -v), q(1, 0, 0)], { duration: 6500, delay: salto || 0, fill: 'both' });
      an.onfinish = function () { brota(d, a, 0); };
    }
    function ambientar() {
      if (caja) { caja.remove(); caja = null; }
      if (!amb) return;
      caja = document.createElement('div'); caja.className = 'aire'; caja.setAttribute('aria-hidden', 'true'); cv.parentNode.insertBefore(caja, cv);
      for (var i = 0, n = ligero ? 7 : 12; i < n; i++) { var d = document.createElement('i'); caja.appendChild(d); brota(d, amb, i * 6500 / n); }
    }
    window.addEventListener('resize', function () { W = 0; if (corre) medir(); });
    function al(a, b) { return a + Math.random() * (b - a); }
    return {
      region: function (n) { amb = n && !reducido ? AMB[n] || AMB[1] : null; ambientar(); },
      medir: function () { W = 0; if (corre) medir(); },
      sigue: arranca,
      vivas: function () { return P.length; },
      aro: function (x, y, color, tam, ms, grosor) { suelta({ tipo: 'aro', color: color, x: x, y: y, tam: tam, crece: 1, vida: ms || 520, grosor: grosor, luz: true }); },
      rayos: function (x, y, color, tam, ms) { suelta({ tipo: 'rayos', color: color, x: x, y: y, tam: tam, vida: ms || 1300, giro: 0.9, crece: 1, luz: true, alfa: 0.85 }); },
      chispas: function (x, y, colores, n, fuerza, ms) { if (ligero) n = Math.ceil(n * 0.6); for (var i = 0; i < n; i++) { var a = al(0, 6.283), q = fuerza * al(0.35, 1), c = colores[i % colores.length]; suelta({ tipo: i % 3 ? 'brillo' : 'luz', color: c, x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - fuerza * 0.18, g: fuerza * 0.9, roce: 0.86, vida: al(0.6, 1.1) * (ms || 900), tam: al(5, 12), giro: al(-5, 5), luz: true }); } },
      estela: function (x, y, color) { suelta({ tipo: 'luz', color: color, x: x + al(-3, 3), y: y + al(-3, 3), vx: al(-14, 14), vy: al(-22, 8), vida: 420, tam: al(6, 11), luz: true }); },
      goteo: function (x, y, color, n) { for (var i = 0; i < n; i++) suelta({ tipo: 'gota', color: color, x: x + al(-15, 15), y: y + al(-3, 8), vx: al(-16, 16), vy: al(-30, 20), g: 420, vida: al(520, 900), tam: al(4, 8.500), retraso: i * 38 }); },
      humo: function (x, y, color, n) { for (var i = 0; i < n; i++) suelta({ tipo: 'humo', color: color, x: x + al(-12, 12), y: y, vx: al(-14, 14), vy: al(-58, -26), vida: al(700, 1200), tam: al(12, 22), alfa: 0.6, crece: 1.3, retraso: i * 45 }); },
      fuegos: function (n) { for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { var x = al(W * 0.12, W * 0.88), y = al(H * 0.08, H * 0.45), c = [['#ff5a9e', '#ffd21f'], ['#41d9c5', '#ffffff'], ['#9d7bff', '#ff9dcb'], ['#ffb21f', '#fff6c4'], ['#5fe82b', '#ffe21a']][i % 5]; MAGIA.aro(x, y, c[0], 60, 600, 5); MAGIA.chispas(x, y, c, 20, 250, 1200); }, i * 230); })(i); }
    };
  })();
  // De coordenadas del tablero (SVG) a píxeles de la pantalla
  function enPantalla(x, y) {
    var h = performance.now(), c = enPantalla.c;
    if (!c || c.svg !== SVG || h - c.t > 250) { var m = SVG.getScreenCTM(), e = document.querySelector('.escenario').getBoundingClientRect(); c = enPantalla.c = { svg: SVG, t: h, a: m.a, x: m.e - e.left, y: m.f - e.top }; } // medir la página en cada gota la frenaba
    return { x: x * c.a + c.x, y: y * c.a + c.y, u: c.a };
  }
  // Luz de color en los bordes de la pantalla
  function destelloBorde(color, fuerza) {
    if (reducido) return;
    var d = document.createElement('div'); d.className = 'borde-luz'; d.style.color = color; document.querySelector('.escenario').appendChild(d);
    d.animate([{ opacity: 0 }, { opacity: fuerza || 0.9, offset: 0.2 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }); setTimeout(d.remove.bind(d), 920);
  }
  function golpeMesa(k) { if (!reducido && SVG) SVG.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (1 + k) + ')', offset: 0.25 }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.500,.5,1)' }); }
  // Cada toque responde al instante, también fuera del tablero
  document.querySelector('.escenario').addEventListener('pointerdown', function (e) {
    var q = document.querySelector('.escenario').getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, b = e.target.closest && e.target.closest('button, .grifo, .valvula, .vasija, .nodo');
    if (b) { MAGIA.aro(x, y, '#ffffff', 30, 380, 5); MAGIA.chispas(x, y, ['#ffe07a', '#ffffff'], 5, 120, 520); }
  }, { passive: true });
  document.addEventListener('visibilitychange', function () { MAGIA.sigue(); });
  if (window.matchMedia && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600) activarLigero();

  // ───────────────────────── Diálogos ─────────────────────────
  var dlgCola = [], dlgFin = null;
  function hablar(lineas) {
    return new Promise(function (ok) {
      if (!lineas || !lineas.length) return ok();
      dlgCola = lineas.slice(); dlgFin = ok; $('dialogo').hidden = false; siguienteLinea();
    });
  }
  function siguienteLinea() {
    var l = dlgCola.shift();
    if (!l) { callarVoz(); $('dialogo').hidden = true; var f = dlgFin; dlgFin = null; if (f) f(); return; }
    $('dlg-retrato').src = RETRATO[l.q]; $('dlg-nombre').textContent = persNombre(l.q); $('dlg-texto').textContent = l.t;
    decir(l.id);
    [$('dlg-retrato'), document.querySelector('.dlg-globo')].forEach(function (e) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
  }
  $('dialogo').addEventListener('click', function (e) {
    if (e.target.id === 'dlg-saltar') dlgCola = [];
    SON.toque(); siguienteLinea();
  });

  var avisoT = null;
  function avisar(texto, quien, ms) {
    $('aviso-img').src = RETRATO[quien || 'zippy'];
    $('aviso-txt').textContent = texto;
    $('aviso').hidden = false;
    clearTimeout(avisoT);
    avisoT = setTimeout(function () { $('aviso').hidden = true; }, ms || Math.max(2600, texto.length * 55));
  }
  function callarAviso() { clearTimeout(avisoT); $('aviso').hidden = true; }

  // Avisos breves de recompensa (logros, monedas) en la parte superior
  var colaToast = [], toastActivo = false;
  function toast(html, sonido) {
    colaToast.push([html, sonido]);
    if (!toastActivo) siguienteToast();
  }
  function siguienteToast() {
    if ($('modal').querySelector('.victoria')) { toastActivo = true; setTimeout(siguienteToast, 700); return; } // no tapar la celebración
    var t = colaToast.shift();
    if (!t) { toastActivo = false; return; }
    toastActivo = true;
    var d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t[0];
    document.querySelector('.escenario').appendChild(d);
    if (t[1]) t[1]();
    setTimeout(function () { d.classList.add('fuera'); }, 2300);
    setTimeout(function () { d.remove(); siguienteToast(); }, 2700);
  }

  // ───────────────────────── Estrellas: el único premio del juego ─────────────────────────
  function pintarEstrellas() {
    var z = zonaSiguiente(), n = estrellasLibres();
    document.querySelectorAll('.chapa-estrellas').forEach(function (c) {
      c.innerHTML = estrellaSVG(true) + '<b>' + n + '</b>'; c.classList.toggle('lista', n >= z.coste);
      c.setAttribute('aria-label', T('estrellas_aria', { a: n, b: z.coste, t: z.t }));
    });
    var pm = $('portada-meta'); if (pm) { pm.innerHTML = barraMejora(z, n, 'en-portada'); var i = pm.querySelector('[data-a]'); i.style.width = i.getAttribute('data-a') + '%'; }
  }
  // Estrellas que no vienen de un nivel del mapa (misiones, cofre, logros, modos)
  function ganarEstrellas(n, desde) {
    if (!n) return;
    prog.extra += n; guardar();
    var chapa = [].filter.call(document.querySelectorAll('.chapa-estrellas'), function (c) { return c.offsetParent; })[0];
    if (desde && chapa) estrellasVolando(desde, chapa, n, function () { pintarEstrellas(); latido(chapa); }); else pintarEstrellas();
    pintarAvisos();
  }
  function latido(c) { c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }
  // Estrellas que vuelan en arco hasta su contador, dejando una estela
  function estrellasVolando(desde, hacia, n, alLlegar, cadaUna) {
    n = Math.min(12, n);
    if (reducido || !n) { if (cadaUna) for (var k = 0; k < n; k++) cadaUna(k); if (alLlegar) alLlegar(); return; }
    var esc = document.querySelector('.escenario'), er = esc.getBoundingClientRect(), cr = hacia.getBoundingClientRect();
    for (var i = 0; i < n; i++) (function (i) {
      var o = Array.isArray(desde) ? desde[i % desde.length] : desde, dx = cr.left + Math.min(26, cr.width / 2) - o.x, dy = cr.top + cr.height / 2 - o.y, lado = (i % 2 ? 1 : -1) * (40 + Math.random() * 50);
      for (var e = 0; e < 4; e++) {
        var d = document.createElement('i'); d.className = e ? 'estela' : 'estrella-vuela'; if (!e) d.innerHTML = estrellaSVG(true);
        d.style.left = (o.x - er.left) + 'px'; d.style.top = (o.y - er.top) + 'px'; esc.appendChild(d);
        var tam = e ? 1 - e * 0.2 : 1;
        d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) translate(' + lado + 'px,-46px) scale(' + 1.25 * tam + ') rotate(' + lado + 'deg)', opacity: 1, offset: 0.38, easing: 'cubic-bezier(.6,0,.8,.6)' },
          { transform: 'translate(-50%,-50%) translate(' + dx + 'px,' + dy + 'px) scale(' + 0.75 * tam + ') rotate(360deg)', opacity: e ? 0.2 : 1 }], { duration: 820, delay: i * 190 + e * 45, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' });
        setTimeout(d.remove.bind(d), 840 + i * 190 + e * 45);
      }
      setTimeout(function () { SON.moneda(0.5 - Math.min(i, 5) * 0.05); vibrar(8); if (cadaUna) cadaUna(i); if (i === n - 1 && alLlegar) alLlegar(); }, 820 + i * 190);
    })(i);
  }

  function logroDatos(l) { return IDIOMA === 'en' ? { t: l[3], d: l[4] } : { t: l[1], d: l[2] }; }
  function progresoLogro(id) {
    var c = prog.cont;
    switch (id) {
      case 'sin_ayuda': return c.sinPistas;
      case 'vaporista': return c.vapor;
      case 'infinito10': case 'infinito50': return prog.infinito.mejor || 0;
      case 'diario7': return prog.diario.racha || 0;
      case 'combinador': return c.combos || 0;
      case 'fundidor': return c.fundidos;
      case 'perfeccionista': return NIVELES.filter(function (n) { var p = prog.niveles[n.id]; return p && p.dom && p.ing; }).length;
      case 'estudioso': return Object.keys(prog.notas).length;
      case 'constante': return prog.cofre.racha;
      case 'coleccionista': case 'goloso': return nVitrina();
      default: return 0;
    }
  }
  // Comprueba todos los logros; 'ctx' trae datos del momento (victoria, trasvase…)
  function revisarLogros(ctx) {
    ctx = ctx || {};
    var nuevos = [];
    TX.LOGROS.forEach(function (l) {
      var id = l[0]; if (prog.logros[id]) return;
      var ok = false;
      switch (id) {
        case 'primer_trasvase': ok = !!ctx.trasvase; break;
        case 'despertar': ok = !!ctx.restaurado; break;
        case 'perfecto': ok = !!ctx.tresSellos; break;
        case 'sin_vuelta': ok = !!ctx.sinDeshacer; break;
        case 'rapido': ok = !!ctx.rapido; break;
        case 'region1': ok = [1, 2, 3, 4, 5, 6].every(resuelto); break;
        case 'region2': ok = [7, 8, 9, 10, 11, 12].every(resuelto); break;
        case 'region3': ok = NIVELES.filter(function (n) { return n.region === 3; }).every(function (n) { return resuelto(n.id); }); break;
        case 'region4': ok = NIVELES.filter(function (n) { return n.region === 4; }).every(function (n) { return resuelto(n.id); }); break;
        case 'tenaz': ok = !!ctx.tenaz; break;
        case 'region5': ok = NIVELES.some(function (n) { return n.region === 5; }) && NIVELES.filter(function (n) { return n.region === 5; }).every(function (n) { return resuelto(n.id); }); break;
        case 'rango_maestro': ok = prog.rango >= 3; break;
        case 'leyenda': ok = prog.rango >= 5; break;
        case 'region11': ok = resuelto(120); break;
        case 'eterno': ok = prog.rango >= RANGOS.length - 1; break;
        default: ok = l[6] > 0 && progresoLogro(id) >= l[6];
      }
      if (ok) {
        prog.logros[id] = Date.now(); nuevos.push(l);
        prog.extra += l[5];
        if (!ctx.silencio) toast('<span class="toast-ic">' + IC.trofeo + '</span><span><b>' + T('log_toast', { t: logroDatos(l).t }) + '</b><small>' + nEstrellas(l[5]) + '</small></span>', SON.logro);
      }
    });
    if (nuevos.length) { guardar(); pintarEstrellas(); if (!ctx.silencio) frase('logro'); }
    return nuevos;
  }

  // ───────────────────────── Cofre diario ─────────────────────────
  function hoy(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function cofreListo() { return prog.cofre.ultimo !== hoy(); }
  function diaRacha() {
    var ayer = new Date(); ayer.setDate(ayer.getDate() - 1);
    return prog.cofre.ultimo === hoy(ayer) ? (prog.cofre.racha % 7) + 1 : 1;
  }
  function pintarCofre() {
    var b = $('b-cofre'); if (!b) return;
    var listo = cofreListo();
    b.classList.toggle('listo', listo);
    b.setAttribute('aria-label', T('cofre') + ': ' + (listo ? T('cofre_listo') : T('cofre_manana')));
    $('cofre-estado').textContent = listo ? T('cofre_listo') : T('cofre_manana');
  }
  function ventanaCofre() {
    var listo = cofreListo(), dia = listo ? diaRacha() : prog.cofre.racha;
    var dias = TX.COFRE.map(function (m, i) {
      var cls = i + 1 < dia || (!listo && i + 1 === dia) ? ' hecho' : (i + 1 === dia ? ' hoy' : '');
      return '<div class="dia' + cls + '"><small>' + (IDIOMA === 'en' ? 'Day ' : 'Día ') + (i + 1) + '</small>' + estrellaSVG(true) + '<b>+' + m + '</b>' + (i === 6 ? '<em>' + IC.magdalena + '</em>' : '') + '</div>';
    }).join('');
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('cofre_titulo') + '</h2>' +
      '<p class="sub">' + T('cofre_explica') + '</p>' +
      '<div class="cofre-grande' + (listo ? ' listo' : '') + '" id="cofre-dibujo">' + COFRE_SVG + '</div>' +
      '<div class="dias">' + dias + '</div>' +
      '<p class="sub" id="cofre-res"></p>' +
      '<div class="acciones">' + (listo ? '<button class="btn" id="b-abrir-cofre">' + T('cofre_abrir') + '</button>' : '<button class="btn sec peq" disabled>' + T('cofre_manana') + '</button>') + '</div>', function (m) {
      var bo = m.querySelector('#b-abrir-cofre');
      if (bo) bo.addEventListener('click', function () {
        if (!cofreListo()) return;
        var d = diaRacha(), premio = TX.COFRE[d - 1];
        prog.cofre = { ultimo: hoy(), racha: d };
        var dib = m.querySelector('#cofre-dibujo'); dib.classList.add('abierto');
        var celda = m.querySelectorAll('.dia')[d - 1]; if (celda) celda.className = 'dia hecho';
        SON.cofre(); frase('cofre', true);
        var r = dib.getBoundingClientRect();
        setTimeout(function () { ganarEstrellas(premio, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }, 350);
        var txt = T('cofre_premio', { e: nEstrellas(premio) });
        if (d === 7) {
          var regalo = TX.VITRINA.filter(function (p) { return !p[3] && !prog.vitrina[p[0]]; })[0];
          if (regalo) { prog.vitrina[regalo[0]] = true; txt += ' ' + T('cofre_dulce', { t: nombreDulce(regalo) }); }
        }
        guardar();
        m.querySelector('#cofre-res').textContent = txt;
        bo.disabled = true; bo.textContent = T('cofre_manana');
        pintarCofre();
        setTimeout(function () { revisarLogros(); }, 900);
      });
    });
  }
  var COFRE_SVG = '<svg viewBox="0 0 120 100" aria-hidden="true"><g class="tapa"><path d="M14 44 Q14 16 60 16 Q106 16 106 44Z" fill="#e3884a" stroke="#2a0f52" stroke-width="4" stroke-linejoin="round"/><path d="M24 40 Q26 24 60 24 Q94 24 96 40" fill="none" stroke="#ffd877" stroke-width="5" stroke-linecap="round"/><rect x="52" y="12" width="16" height="32" fill="#ffd34d" stroke="#2a0f52" stroke-width="3"/></g><rect x="14" y="44" width="92" height="44" rx="8" fill="#c96c35" stroke="#2a0f52" stroke-width="4"/><rect x="52" y="44" width="16" height="44" fill="#ffd34d" stroke="#2a0f52" stroke-width="3"/><circle cx="60" cy="58" r="6" fill="#ff2e7e" stroke="#2a0f52" stroke-width="3"/><g class="brillos"><circle cx="30" cy="10" r="4" fill="#ffd877"/><circle cx="90" cy="8" r="3" fill="#fff"/><circle cx="104" cy="26" r="3.5" fill="#ffd877"/><circle cx="16" cy="28" r="3" fill="#fff"/></g></svg>';

  // ───────────────────────── Ventanas ─────────────────────────
  function abrirModal(html, alMontar) {
    var m = $('modal'); m.innerHTML = '<div class="ventana" role="dialog" aria-modal="true">' + html + '</div>'; m.hidden = false;
    var c = m.querySelector('.cerrar'); if (c) c.addEventListener('click', function () { SON.toque(); cerrarModal(); });
    if (alMontar) alMontar(m);
  }
  function cerrarModal() { $('modal').hidden = true; $('modal').innerHTML = ''; if (alCerrarModal) { var f = alCerrarModal; alCerrarModal = null; f(); } }
  var alCerrarModal = null;
  $('modal').addEventListener('click', function (e) { if (e.target.id === 'modal' && $('modal').querySelector('.cerrar')) cerrarModal(); });

  function iconoMateria(m, tam) {
    return '<svg viewBox="-10 -10 20 20" width="' + tam + '" height="' + tam + '"><path fill-rule="evenodd" d="' + ICONO[m] + '" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1"/></svg>';
  }
  var ICONO_HERR = {
    reiniciar: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M37.5 27.5A14 14 0 1 1 33 13.6" fill="none" stroke="#2a0f52" stroke-width="9.5" stroke-linecap="round"/><path d="M37.5 27.5A14 14 0 1 1 33 13.6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M26.5 6.5L39.5 11.5L30.5 21.5Z" fill="#fff" stroke="#2a0f52" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    pista: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6C15.5 6 10.5 12.5 10.5 19.5c0 6 4.2 8.8 5.6 14h15.8c1.4-5.2 5.6-8 5.6-14C37.5 12.5 32.5 6 24 6Z" fill="#fff3b0" stroke="#2a0f52" stroke-width="2.6" stroke-linejoin="round"/><path d="M17 15.5c1.6-3 4-4.3 7-4.3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M20 33.5v-6l4 3 4-3v6" fill="none" stroke="#e3a83b" stroke-width="2.2" stroke-linejoin="round"/><rect x="16.5" y="33.5" width="15" height="5.5" rx="2.2" fill="#d8cfc4" stroke="#2a0f52" stroke-width="2.4"/><path d="M19 42.5h10" stroke="#2a0f52" stroke-width="3" stroke-linecap="round"/><path d="M41 9l2.5-2.5M43 18h3.5M5 18H1.5M7 9L4.5 6.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
    cuaderno: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12C19 8.5 12 8 5 9v28c7-1 14-.5 19 3 5-3.5 12-4 19-3V9c-7-1-14-.5-19 3Z" fill="#fff6ea" stroke="#2a0f52" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 12v28" stroke="#2a0f52" stroke-width="2.4"/><path d="M10 17c3.5-.6 7-.3 10 1M10 23c3.5-.6 7-.3 10 1M28 18c3-1.3 6.5-1.6 10-1M28 24c3-1.3 6.5-1.6 10-1" stroke="#ff2e7e" stroke-width="2.2" stroke-linecap="round"/><path d="M34 26l7 11-2.5 3.5-4-1.5L33 30Z" fill="#ffd877" stroke="#2a0f52" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  // Dibujos pequeños de cada control, iguales a las piezas del tablero
  var DIBUJO = {
    trasvasar: '<svg viewBox="0 0 48 40"><rect x="4" y="14" width="14" height="22" rx="4" fill="#ffd877" stroke="#2a0f52" stroke-width="2"/><rect x="30" y="14" width="14" height="22" rx="4" fill="#fff6ea" stroke="#2a0f52" stroke-width="2"/><path d="M11 10 Q24 -2 37 10" fill="none" stroke="#ff2e7e" stroke-width="3" stroke-linecap="round"/><path d="M32 6 L37 10 L31 13" fill="none" stroke="#ff2e7e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grifo: '<svg viewBox="0 0 40 40"><path d="M10 9L30 29M10 29L30 9" stroke="#2a0f52" stroke-width="8" stroke-linecap="round"/><path d="M10 9L30 29M10 29L30 9" stroke="#ffc933" stroke-width="4.200" stroke-linecap="round"/><circle cx="20" cy="19" r="11.500" fill="#ffc933" stroke="#2a0f52" stroke-width="2"/><circle cx="20" cy="19" r="8.500" fill="#12d9c3" stroke="#2a0f52" stroke-width="1.500"/><text x="20" y="24" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="14" fill="#fff" stroke="#2a0f52" stroke-width="3" paint-order="stroke">2</text></svg>',
    chimenea: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#b69ad6" stroke="#2a0f52" stroke-width="2.5"/><path d="M13 23 A3 3 0 0 1 14 18 A4 4 0 0 1 21 16 A3.5 3.5 0 0 1 26 21 A2.5 2.5 0 0 1 25 24 L15 24 A2 2 0 0 1 13 23Z" fill="#fff"/></svg>',
    valvula: '<svg viewBox="0 0 40 40"><path d="M20 20H2M20 20h18" stroke="#2a0f52" stroke-width="13"/><path d="M20 20H2" stroke="#6a57a0" stroke-width="8"/><path d="M20 20h18" stroke="#efe4ff" stroke-width="8"/><rect x="3" y="12" width="5" height="16" rx="2" fill="#ff2b3d" stroke="#2a0f52" stroke-width="1.600"/><circle cx="19" cy="20" r="11" fill="#ffc933" stroke="#2a0f52" stroke-width="2.200"/><circle cx="19" cy="20" r="6.500" fill="#451a94"/><path d="M14 17.500h9v-5l11 7.500-11 7.500v-5h-9Z" fill="#5fe82b" stroke="#2a0f52" stroke-width="2" stroke-linejoin="round"/></svg>',
    puente: '<svg viewBox="0 0 48 40"><rect x="3" y="7" width="24" height="24" rx="6" fill="#e3a83b" stroke="#2a0f52" stroke-width="2.2"/><g transform="translate(6.5 10.5) scale(.71)"><path d="M12 4.5v13 M8 19.5h8 M4.5 7.5h15" fill="none" stroke="#2a0f52" stroke-width="2" stroke-linecap="round"/><path d="M4 13.5l2-6 2 6 M16 13.5l2-6 2 6" fill="none" stroke="#2a0f52" stroke-width="1.3"/><path d="M2.5 13.5a3.5 2 0 0 0 7 0Z M14.5 13.5a3.5 2 0 0 0 7 0Z" fill="#fff6ea" stroke="#2a0f52" stroke-width="1.6"/></g><circle cx="38" cy="19" r="9" fill="#6cc24a" stroke="#2a0f52" stroke-width="2"/><path d="M34 19 L37 22 L42 16" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pide: '<svg viewBox="0 0 48 40"><rect x="2" y="11" width="44" height="18" rx="9" fill="#fff6ea" stroke="#2a0f52" stroke-width="2"/><circle cx="12" cy="20" r="5" fill="#f5a524" stroke="#c4670f" stroke-width="2"/><circle cx="24" cy="20" r="5" fill="#fff" stroke="#c4670f" stroke-width="2"/><circle cx="36" cy="20" r="5" fill="#fff" stroke="#c4670f" stroke-width="2"/></svg>'
  };
  function ventanaCuaderno() {
    var control = function (dib, titulo, txt) { return '<div class="control"><span class="dibujo">' + dib + '</span><div><b>' + titulo + '</b><small>' + txt + '</small></div></div>'; };
    var imgCtl = function (src) { return '<img src="' + src + '" alt="">'; };
    var li = IDIOMA === 'en' ? 2 : 1;
    var vistas = TX.NOTAS.filter(function (x) { return prog.notas[x[0]]; });
    var notas = vistas.length ? vistas.map(function (x) { return '<div class="nota"><b>' + x[li][0] + '</b><small>' + x[li][1] + '</small></div>'; }).join('')
      : '<p class="vacio">' + T('c_vacio') + '</p>';
    var DESDE = { F: 49, L: 61, B: 73 }; // los sabores nuevos aparecen en el cuaderno al llegar a su región
    var mats = ['C', 'M', 'G', 'U', 'V', 'F', 'L', 'B'].filter(function (k) { return !DESDE[k] || desbloqueado(DESDE[k]) || (J && JSON.stringify(J.n.vasijas).indexOf('"' + k + '"') >= 0); }).map(function (k) {
      var d = TX.MATERIAS[IDIOMA][k], c = COLOR[k];
      return '<div class="materia"><span class="gota" style="background:linear-gradient(' + c.luz + ',' + c.base + ' 60%,' + c.sombra + ')">' + iconoMateria(k, 24) +
        '</span><div><b>' + d[0] + ' · ' + d[1] + '</b><small>' + d[2] + '</small></div><em>' + T('peso', { n: M.MATERIA[k].peso }) + '</em></div>';
    }).join('');
    var enNivel = J && J.n.guia && J.n.guia.length;
    $('b-leyenda').classList.remove('con-nota');
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('c_titulo') + '</h2>' +
      '<p class="sub">' + T('c_sub') + '</p>' +
      (enNivel ? '<div class="acciones" style="margin-top:12px"><button class="btn peq" id="b-repetir-guia">' + T('c_repetir') + '</button></div>' : '') +
      '<div class="leyenda">' +
      '<h3>' + T('c_controles') + '</h3>' +
      control(DIBUJO.trasvasar, T('ctl_mover'), T('ctl_mover_d')) +
      control(DIBUJO.grifo, T('ctl_grifo'), T('ctl_grifo_d')) +
      control(DIBUJO.valvula, T('ctl_valvula'), T('ctl_valvula_d')) +
      control(DIBUJO.chimenea, T('ctl_chimenea'), T('ctl_chimenea_d')) +
      control(DIBUJO.puente, T('ctl_puente'), T('ctl_puente_d')) +
      control(DIBUJO.pide, T('ctl_pide'), T('ctl_pide_d')) +
      control(ICONO_HERR.reiniciar, T('reiniciar'), T('ctl_reiniciar_d')) +
      control(ICONO_HERR.pista, T('pista'), T('ctl_pista_d')) +
      '<h3>' + T('c_notas', { a: vistas.length, b: TX.NOTAS.length }) + '</h3>' + notas +
      '<h3>' + T('c_materias') + '</h3>' + mats +
      '<div class="regla">' + T('c_atajos') + '</div>' +
      '</div>', function (m) {
      var br = m.querySelector('#b-repetir-guia');
      if (br) br.addEventListener('click', function () {
        cerrarModal();
        if (J.ocupado) return;
        J.guia = null; reiniciar(); iniciarGuia();
      });
    });
  }

  // ───────────────────────── Ajustes ─────────────────────────
  function ventanaAjustes() {
    var interruptor = function (id, clave, on) {
      return '<div class="ajuste"><span>' + T(clave) + '</span><button class="interruptor' + (on ? ' on' : '') + '" id="' + id + '" role="switch" aria-checked="' + on + '" aria-label="' + T(clave) + '"><i></i></button></div>';
    };
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('ajustes') + '</h2>' +
      '<div class="ajustes">' +
      '<div class="ajuste"><span>' + T('aj_idioma') + '</span><div class="idioma"><button data-idioma="es">ES</button><button data-idioma="en">EN</button></div></div>' +
      interruptor('aj-musica', 'aj_musica', prog.musica) + interruptor('aj-efectos', 'aj_efectos', prog.efectos) + interruptor('aj-voces', 'aj_voces', prog.voces) + (navigator.vibrate ? interruptor('aj-vibra', 'aj_vibra', prog.vibra) : '') + muestrasMesa() +
      '</div>' +
      '<div class="zona-peligro"><button class="btn sec peq" id="aj-borrar">' + T('aj_borrar') + '</button><div id="aj-confirmar" hidden><p class="sub">' + T('aj_borrar_aviso') + '</p>' +
      '<div class="acciones"><button class="btn sec peq" id="aj-cancelar">' + T('aj_cancelar') + '</button><button class="btn peq peligro" id="aj-si">' + T('aj_borrar_seguro') + '</button></div></div></div>',
    function (m) {
      aplicarTextos();
      m.querySelectorAll('.idioma button').forEach(function (b) { b.addEventListener('click', function () { cambiarIdioma(b.getAttribute('data-idioma')); ventanaAjustes(); }); });
      m.querySelectorAll('[data-color]').forEach(function (b) { b.addEventListener('click', function () {
        prog.mesa = b.getAttribute('data-color'); guardar(); aplicarMesa(); SON.toque(); $('aj-color-n').textContent = nombreMesa();
        m.querySelectorAll('[data-color]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      }); });
      var alternar = function (id, campo) {
        m.querySelector('#' + id).addEventListener('click', function (e) {
          prog[campo] = !prog[campo]; guardar();
          e.currentTarget.classList.toggle('on', prog[campo]); e.currentTarget.setAttribute('aria-checked', prog[campo]);
          if (campo === 'musica') ponerMusica();
          if (campo === 'voces' && !prog.voces) callarVoz();
          SON.toque();
        });
      };
      alternar('aj-musica', 'musica'); alternar('aj-efectos', 'efectos'); alternar('aj-voces', 'voces'); if (navigator.vibrate) alternar('aj-vibra', 'vibra');
      m.querySelector('#aj-borrar').addEventListener('click', function () { m.querySelector('#aj-confirmar').hidden = false; m.querySelector('#aj-borrar').hidden = true; });
      m.querySelector('#aj-cancelar').addEventListener('click', function () { m.querySelector('#aj-confirmar').hidden = true; m.querySelector('#aj-borrar').hidden = false; });
      m.querySelector('#aj-si').addEventListener('click', function () {
        var idioma = prog.idioma; prog = BASE(); prog.idioma = idioma; guardar();
        cerrarModal(); pintarEstrellas(); pintarPortada(); mostrar('pantalla-portada', null, 'portada'); J = null;
        toast('<span class="toast-ic">' + IC.magdalena + '</span><span><b>' + T('aj_borrado') + '</b></span>');
      });
    });
  }

  // ───────────────────────── Logros ─────────────────────────
  function ventanaLogros() {
    var lista = TX.LOGROS.map(function (l) {
      var d = logroDatos(l), hecho = !!prog.logros[l[0]], meta = l[6], prc = meta ? Math.min(meta, progresoLogro(l[0])) : 0;
      return '<div class="logro' + (hecho ? ' hecho' : '') + '"><span class="logro-ic">' + (hecho ? IC.trofeo : IC.candado) + '</span><div><b>' + d.t + '</b><small>' + d.d + '</small>' +
        (meta && !hecho ? '<span class="barrita"><i style="width:' + Math.round(100 * prc / meta) + '%"></i></span><small class="cuenta">' + prc + '/' + meta + '</small>' : '') +
        '</div><em>' + (hecho ? T('log_hecho') : '+' + l[5] + estrellaSVG(true)) + '</em></div>';
    }).join('');
    var n = Object.keys(prog.logros).length;
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('logros') + '</h2>' +
      '<p class="sub">' + T('log_sub') + ' · ' + n + '/' + TX.LOGROS.length + '</p><div class="logros">' + lista + '</div>');
  }

  // ───────────────────────── Vitrina y tienda ─────────────────────────
  function ventanaVitrina() {
    var zonaDe = function (id) { for (var i = 1; i <= REGALOS.length; i++) if (REGALOS[i - 1] === id) return i; return 0; };
    var pieBloq = function (id) { return '<span class="nombre bloq">' + IC_MARTILLO + T('vit_falta', { n: zonaDe(id) }) + '</span>'; };
    function dibujar(m) {
      var celdas = TX.VITRINA.map(function (p) {
        var tiene = !!prog.vitrina[p[0]], rz = p[5];
        var pie = tiene ? '<span class="nombre">' + nombreDulce(p) + '</span>' : p[3] ? '<span class="nombre bloq">' + T('vit_nivel', { n: p[3] }) + '</span>' : pieBloq(p[0]);
        return '<div class="estante ' + rz + (tiene ? ' tiene' : '') + '" data-id="' + p[0] + '"><img src="assets/vitrina/' + p[0] + '.webp" alt="' + (tiene ? nombreDulce(p) : '') + '" loading="lazy">' +
          '<span class="rareza">' + T('rareza_' + rz) + '</span>' + pie + '</div>';
      }).join('');
      var mesas = TX.MESAS.map(function (x) {
        var tiene = tieneMesa(x), usa = (prog.mesa || 'madera') === x[0];
        return '<div class="mesa-opcion mesa-' + x[0] + (x[4] ? ' tono-' + x[0] : '') + (usa ? ' usa' : '') + '"><span class="muestra"></span><b>' + (IDIOMA === 'en' ? x[2] : x[1]) + '</b>' +
          (usa ? '<em>' + T('vit_en_uso') + '</em>' : tiene ? '<button class="btn sec peq" data-mesa="' + x[0] + '">' + T('vit_usar') + '</button>' : pieBloq(x[0])) + '</div>';
      }).join('');
      m.querySelector('.ventana').innerHTML = '<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button>' +
        '<div class="vit-cab"><h2>' + T('vitrina') + '</h2></div>' +
        '<p class="sub">' + T('vit_sub') + '</p><p class="coleccion">' + T('vit_coleccion', { a: nVitrina(), b: TX.VITRINA.length }) + '</p>' +
        '<div class="vitrina">' + celdas + '</div>' +
        '<h3 class="h3-mesas">' + T('vit_mesas') + '</h3><p class="sub izq">' + T('vit_mesas_sub') + '</p><div class="mesas">' + mesas + '</div>' +
        '<div class="lamina" id="lamina" hidden></div>';
      m.querySelector('.cerrar').addEventListener('click', function () { SON.toque(); cerrarModal(); });
    }
    abrirModal('', function (m) {
      dibujar(m);
      m.querySelector('.ventana').addEventListener('click', function (e) {
        var lam = m.querySelector('#lamina'), bm = e.target.closest('[data-mesa]');
        if (e.target.closest('#lamina')) { lam.hidden = true; return; }
        if (bm) { prog.mesa = bm.getAttribute('data-mesa'); guardar(); aplicarMesa(); SON.toque(); dibujar(m); return; }
        var est = e.target.closest('.estante.tiene');
        if (est) {
          var p = TX.VITRINA.filter(function (x) { return x[0] === est.getAttribute('data-id'); })[0];
          lam.innerHTML = '<div class="lamina-in"><img src="assets/vitrina/lamina_' + p[0] + '.webp" alt="' + nombreDulce(p) + '"><b>' + nombreDulce(p) + '</b><small>' + T('toca_seguir') + '</small></div>';
          lam.hidden = false; SON.toque();
        }
      });
    });
  }
  // Colores del tablero. En automático, cada región estrena uno y a mitad de región cambia a otro.
  var TONOS = { 1: ['uva', 'laguna'], 2: ['bosque', 'terracota'], 3: ['hielo', 'frambuesa'], 4: ['violeta', 'pistacho'], 5: ['magenta', 'hielo'], 6: ['laguna', 'violeta'], 7: ['frambuesa', 'noche'], 8: ['pistacho', 'magenta'], 9: ['granate', 'uva'], 10: ['terracota', 'bosque'], 11: ['noche', 'violeta'] };
  function tonoNivel(n) {
    var par = TONOS[n.region] || TONOS[1]; if (n.modo) return par[(n.k || 0) % 2];
    var ids = NIVELES.filter(function (x) { return x.region === n.region; }).map(function (x) { return x.id; });
    return par[ids.indexOf(n.id) >= ids.length / 2 ? 1 : 0];
  }
  function tieneMesa(x) { return !!(prog.mesas[x[0]] || x[3] === 0); }
  function aplicarMesa() {
    var x = TX.MESAS.filter(function (q) { return q[0] === prog.mesa; })[0] || TX.MESAS[0], p = $('pantalla-nivel');
    p.setAttribute('data-mesa', x[4] ? 'madera' : x[0]); p.setAttribute('data-tono', x[4] ? x[0] : J ? tonoNivel(J.n) : 'uva');
  }
  function muestrasMesa() {
    return '<div class="ajuste ajuste-color"><span>' + T('aj_tablero') + '<small id="aj-color-n">' + nombreMesa() + '</small></span><div class="colores" role="group" aria-label="' + T('aj_tablero') + '">' + TX.MESAS.filter(tieneMesa).map(function (x) {
      var usa = (prog.mesa || 'madera') === x[0]; return '<button class="mesa-' + x[0] + (x[4] ? ' tono-' + x[0] : '') + '" data-color="' + x[0] + '" aria-pressed="' + usa + '" aria-label="' + (IDIOMA === 'en' ? x[2] : x[1]) + '"><i class="muestra"></i></button>'; }).join('') + '</div></div>';
  }
  function nombreMesa() { var x = TX.MESAS.filter(function (q) { return q[0] === prog.mesa; })[0] || TX.MESAS[0]; return IDIOMA === 'en' ? x[2] : x[1]; }

  // ───────────────────────── Portada ─────────────────────────
  function pintarPortada() {
    pintarVidas(); pintarModos(); pintarAvisos();
    $('pantalla-portada').classList.toggle('nueva', !resuelto(1));
    var s = siguienteNivel();
    $('b-jugar-sub').textContent = s ? T('seguir_nivel', { n: s.id }) : T('todo_completo');
  }
  var bienvenidaDicha = false;

  // ───────────────────────── Mapa ─────────────────────────
  function abrirMapa() {
    J = null; callarAviso();
    mostrar('pantalla-mapa', 'assets/suave_mapa.jpg', 'obrador');
    pintarMapa(); pintarCofre(); pintarEstrellas(); pintarAvisos();
    var actual = siguienteNivel();
    requestAnimationFrame(function () {
      var sc = $('mapa-scroll'), nodo = $('mapa-lienzo').querySelector('.nodo.actual') || $('mapa-lienzo').querySelector('.nodo:last-of-type');
      if (nodo) sc.scrollLeft = Math.max(0, nodo.offsetLeft + nodo.parentNode.offsetLeft - sc.clientWidth / 2);
      if (nodo) sc.scrollTop = Math.max(0, nodo.offsetTop - sc.clientHeight / 2);
      tituloMapa();
      moverAvatar();
    });
    if (!prog.prologo) {
      prog.prologo = true; guardar();
      hablar(TX.HISTORIA[IDIOMA].prologo.map(function (l, i) { return { id: 'prologo_' + i, q: l[0], t: l[1] }; }));
    }
  }
  function siguienteNivel() {
    for (var i = 0; i < NIVELES.length; i++) if (!resuelto(NIVELES[i].id)) return NIVELES[i];
    return null;
  }
  // El mapa son tres paneles: la ilustración original (regiones I y II), su reflejo helado (III) y la ciudad de noche (IV).
  // Cada nivel tiene un panel y un punto del camino; en el reflejo el camino se recorre al revés.
  function posNodo(n) {
    var i = (n.id - 1) % 12, panel = Math.floor((n.id - 1) / 12), espejo = panel % 2 === 1;
    var p = NODOS[espejo ? 11 - i : i];
    return { panel: panel, x: espejo ? 100 - p[0] : p[0], y: p[1] };
  }
  var TONO_PANEL = [null, null, null, null,
    'hue-rotate(185deg) saturate(1.25)', 'hue-rotate(300deg) saturate(.75) brightness(1.12)', 'hue-rotate(70deg) saturate(1.15) brightness(.92)',
    'hue-rotate(-28deg) saturate(1.6) brightness(.95)', 'hue-rotate(215deg) saturate(.85) brightness(1.02)', 'hue-rotate(255deg) saturate(1.3) brightness(.8)'];
  function asegurarPaneles() {
    var lienzo = $('mapa-lienzo'), hay = lienzo.querySelectorAll('.panel-mapa').length, faltan = Math.ceil(NIVELES[NIVELES.length - 1].id / 12);
    for (var k = hay; k < faltan; k++) {
      var espejo = k % 2 === 1, tono = TONO_PANEL[k] || ('hue-rotate(' + (k * 47 % 360) + 'deg)');
      var pn = document.createElement('div'); pn.className = 'panel-mapa p' + (k + 1);
      pn.innerHTML = '<img class="capa mapa-gris" src="assets/mapa.webp" alt="" draggable="false"><img class="capa mapa-color" src="assets/mapa.webp" alt="" draggable="false"><i class="caramelo-deco" style="left:' + (espejo ? 16.75 : 83.25) + '%;top:30%"></i>';
      pn.querySelectorAll('img').forEach(function (im) {
        im.style.transform = espejo ? 'scaleX(-1)' : '';
        im.style.filter = tono + (im.classList.contains('mapa-gris') ? ' grayscale(.6)' : '');
      });
      lienzo.insertBefore(pn, $('avatar-mapa'));
    }
    if (!lienzo.querySelector('.bruma')) lienzo.querySelectorAll('.panel-mapa').forEach(function (pn, i) { if (!i) return; var b = document.createElement('i'); b.className = 'bruma'; b.setAttribute('aria-hidden', 'true'); lienzo.insertBefore(b, pn); });
  }
  function pintarMapa() {
    asegurarPaneles();
    var paneles = $('mapa-lienzo').querySelectorAll('.panel-mapa');
    paneles.forEach(function (pn) { pn.querySelectorAll('.nodo').forEach(function (e) { e.remove(); }); });
    var actual = siguienteNivel(), mascaras = [].map.call(paneles, function () { return []; });
    NIVELES.forEach(function (n) {
      var p = posNodo(n), b = document.createElement('button'), pr = prog.niveles[n.id] || {};
      b.className = 'nodo' + (n.jefe ? ' jefe' : '') + (desbloqueado(n.id) ? '' : ' bloq') + (actual && actual.id === n.id ? ' actual' : '') + (pr.res ? ' hecho' : '');
      b.style.left = p.x + '%'; b.style.top = p.y + '%';
      b.textContent = n.id;
      b.setAttribute('data-region', n.region); b.setAttribute('data-id', n.id);
      b.setAttribute('aria-label', T('nivel_aria', { n: n.id, t: TN(n).titulo }) + (desbloqueado(n.id) ? '' : ' ' + T('bloqueado')));
      var mc = document.createElement('span'); mc.className = 'marcas';
      mc.innerHTML = '<i class="' + (pr.res ? 'si' : '') + '"></i><i class="' + (pr.dom ? 'si' : '') + '"></i><i class="' + (pr.ing ? 'si' : '') + '"></i>';
      b.appendChild(mc);
      b.addEventListener('click', function () {
        if (arrastreMapa.movido) return;
        if (!desbloqueado(n.id)) { SON.error(); return; }
        SON.toque(); cargarNivel(n.id);
      });
      paneles[p.panel].appendChild(b);
      if (pr.res) mascaras[p.panel].push('radial-gradient(circle at ' + p.x + '% ' + p.y + '%, #000 0, #000 6%, transparent 13%)');
    });
    paneles.forEach(function (pn, i) {
      var col = pn.querySelector('.mapa-color');
      if (mascaras[i].length) { var mk = mascaras[i].join(','); col.style.webkitMaskImage = mk; col.style.maskImage = mk; col.style.opacity = 1; }
      else col.style.opacity = 0;
    });
    pintarVidas();
    $('b-mapa-seguir').textContent = actual ? T('jugar_nivel', { n: actual.id }) : T('infinito');
    tituloMapa();
  }
  // Miga camina por el mapa hasta el nivel que toca
  function posAvatar(id) {
    var b = $('mapa-lienzo').querySelector('.nodo[data-id="' + id + '"]'); if (!b) return null;
    return { x: b.offsetLeft + b.parentNode.offsetLeft, y: b.offsetTop - b.offsetHeight * 0.55 };
  }
  function moverAvatar() {
    var av = $('avatar-mapa'); if (!av) return;
    var meta = siguienteNivel(), destino = meta ? meta.id : NIVELES[NIVELES.length - 1].id;
    var desde = prog.avatar && prog.avatar < destino && destino - prog.avatar <= 6 ? prog.avatar : destino;
    var p2 = posAvatar(destino); if (!p2) return;
    av.hidden = false;
    var fija = function (p) { av.style.left = p.x + 'px'; av.style.top = p.y + 'px'; };
    prog.avatar = destino; guardar();
    if (desde === destino || reducido) { fija(p2); return; }
    // Camina nodo a nodo, dando un saltito en cada paso
    var p0 = posAvatar(desde), ruta = [], fr = [];
    for (var id = desde; id <= destino; id++) { var p = posAvatar(id); if (p) ruta.push(p); }
    fija(p0);
    ruta.forEach(function (p, i) {
      var tx = (p.x - p0.x).toFixed(1), ty = (p.y - p0.y).toFixed(1);
      if (i > 0) { var q = ruta[i - 1]; fr.push({ offset: (i - 0.5) / (ruta.length - 1), transform: 'translate(' + ((p.x + q.x) / 2 - p0.x).toFixed(1) + 'px,' + ((p.y + q.y) / 2 - p0.y - 26).toFixed(1) + 'px)' }); }
      fr.push({ offset: i / (ruta.length - 1), transform: 'translate(' + tx + 'px,' + ty + 'px)' });
    });
    av.classList.add('andando'); av.classList.toggle('mira-izq', p2.x < p0.x);
    setTimeout(function () {
      av.animate(fr, { duration: 650 * (ruta.length - 1), easing: 'ease-in-out' }).onfinish = function () { fija(p2); av.classList.remove('andando', 'mira-izq'); };
      for (var i = 1; i < ruta.length; i++) setTimeout(function () { SON.burbuja(); }, 650 * i - 120);
    }, 500);
  }
  // Título grande: la región que ocupa el centro de la pantalla
  var regionTitulo = null;
  function tituloMapa() {
    var sc = $('mapa-scroll'); if (!sc || $('pantalla-mapa').hidden) return;
    var centro = sc.scrollLeft + sc.clientWidth / 2, mejor = null, dist = 1e9;
    $('mapa-lienzo').querySelectorAll('.nodo').forEach(function (b) {
      var x = b.offsetLeft + b.parentNode.offsetLeft, d = Math.abs(x - centro);
      if (d < dist) { dist = d; mejor = b; }
    });
    var r = mejor ? Number(mejor.getAttribute('data-region')) : 1;
    if (r === regionTitulo && $('mapa-titulo').textContent) return;
    regionTitulo = r;
    var t = $('mapa-titulo');
    t.innerHTML = '<small>' + T('mapa_region', { n: romano(r) }) + '</small><b>' + regionNombre(r) + '</b>';
    t.setAttribute('data-region', r);
    if (!reducido) t.animate([{ transform: 'translateY(-8px) scale(.96)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
  }
  // Arrastrar el mapa con el ratón y mover la rueda en vertical también lo desplaza
  var arrastreMapa = { activo: false, movido: false, x: 0, sl: 0 };
  (function () {
    var sc = $('mapa-scroll');
    var pide = 0; sc.addEventListener('scroll', function () { if (!pide) pide = setTimeout(function () { pide = 0; tituloMapa(); }, 120); }, { passive: true });
    sc.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    sc.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      arrastreMapa = { activo: true, movido: false, x: e.clientX, sl: sc.scrollLeft };
    });
    window.addEventListener('pointermove', function (e) {
      if (!arrastreMapa.activo) return;
      var dx = e.clientX - arrastreMapa.x;
      if (Math.abs(dx) > 5) { arrastreMapa.movido = true; sc.classList.add('arrastrando'); }
      if (arrastreMapa.movido) sc.scrollLeft = arrastreMapa.sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!arrastreMapa.activo) return;
      arrastreMapa.activo = false; sc.classList.remove('arrastrando');
      setTimeout(function () { arrastreMapa.movido = false; }, 0);
    });
  })();

  // ───────────────────────── Análisis en segundo plano (pistas instantáneas) ─────────────────────────
  var trabajador = null, sinTrabajador = false, distancias = {};
  function analizarNivel(n) {
    // El Obrador sin fin y el reto del día reutilizan números de nivel con tableros distintos: se analizan de nuevo
    if (n.modo) delete distancias[n.id];
    if (n.id in distancias) { J.dist = distancias[n.id]; return; }
    var id = n.id;
    function respaldo() {
      sinTrabajador = true;
      setTimeout(function () {
        if (id in distancias) return;
        var an = M.analizar(n); distancias[id] = an.completo ? an.dist : null; // incompleto: no se puede afirmar que algo sea un callejón
        if (J && J.n.id === id) { J.dist = distancias[id]; revisarCallejon(); }
      }, 80);
    }
    if (sinTrabajador || typeof Worker === 'undefined') return respaldo();
    try {
      if (!trabajador) {
        trabajador = new Worker('analisis.js');
        trabajador.onmessage = function (e) {
          if (e.data.pista) { respuestaPista(e.data.pista, e.data.acc); return; }
          Object.keys(distancias).slice(0, -2).forEach(function (k) { if (!J || String(J.n.id) !== k) delete distancias[k]; }); // sólo los últimos: ocupan mucha memoria
          distancias[e.data.id] = e.data.completo ? e.data.dist : null;
          if (J && J.n.id === e.data.id) {
            J.dist = distancias[e.data.id]; revisarCallejon();
            if (J.dist && J.esperandoPista) respuestaPista(J.esperandoPista, siguienteAccion());
          }
        };
        trabajador.onerror = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); trabajador = null; respaldo(); };
      }
      trabajador.postMessage(n.modo ? { nivel: n } : id);
    } catch (e) { trabajador = null; respaldo(); }
  }

  // ───────────────────────── Nivel: estado ─────────────────────────
  var J = null; // partida en curso

  function cargarNivel(id) {
    var n = typeof id === 'object' ? id : NIVELES.filter(function (x) { return x.id === id; })[0];
    if (cuestaVida(n) && vidas() <= 0) { ventanaSinVidas(function () { cargarNivel(id); }); return; }
    if (!$('dialogo').hidden) { callarVoz(); $('dialogo').hidden = true; dlgFin = null; dlgCola = []; } // ni un diálogo de otra pantalla
    $('guia').hidden = true; enfocar([]); // una guía a medias de otro nivel no debe quedarse en pantalla
    var s0 = M.estadoInicial(n);
    var par = n.minimo || (M.resolver(n, s0) || []).length;
    J = { n: n, s: s0, s0: s0, hist: [], movs: 0, sel: null, ocupado: false, pendiente: null, pistas: 0, tramoPista: null,
      valv: {}, trasvases: 0, tocados: {}, par: par, limite: par + (par >= 4 ? 1 : 0), fin: false, dist: null, callejonAvisado: null,
      reinicios: 0, inicio: Date.now(), ultimaAccion: Date.now(), ayudaDada: false, conGuia: false, errores: 0, perdio: false, cadena: 0, mejorCadena: 0, varita: 0,
      energia: prog.racha ? 20 : 0, prisa: n.modo ? n.prisa : n.id >= 8 ? PRISA[n.id] : null, prisaVista: false, prisaOk: false };
    J.max = n.libre ? null : (n.maxMovs || par + Math.max(2, Math.ceil(par * 0.6)));
    J.maxBase = J.max;
    (n.grifos || []).forEach(function (g) { J.valv[g.id] = 0; });
    var ambiente = n.ambiente || AMBIENTES[(n.region - 1) % AMBIENTES.length], suave = 'assets/suave_' + (ambiente === 'obrador' ? 'taller' : ambiente) + '.jpg';
    mostrar('pantalla-nivel', suave, ambiente);
    $('pantalla-nivel').setAttribute('data-region', n.region);
    $('pantalla-nivel').style.setProperty('--fondo-nivel', 'url("' + suave + '")');
    aplicarMesa();
    $('b-pista').classList.remove('pulso'); $('b-varita').classList.remove('pulso');
    callarAviso();
    taparCapas(); construirTablero();
    pintarCabecera(); construirObjetivos(); pintarEnergia();
    actualizar(null, false);
    encuadrar();
    analizarNivel(n);
    var primera = !prog.vistos[id];
    prog.vistos[id] = true; guardar();
    pintarVarita();
    // Los tres primeros niveles entran directos: se aprende con las manos
    hablar(primera && n.id > 3 ? TN(n).intro : []).then(function () {
      if (!J || J.n !== n) return;
      if (n.guia && n.guia.length && !prog.guias[id]) iniciarGuia();
      else if (!prog.notas.sorpresa && Object.keys(J.oc).some(function (k) { return J.oc[k].some(function (x) { return x >= 0; }); })) { prog.notas.sorpresa = Date.now(); guardar(); avisar(T('sorpresa_d'), 'zappy', 8000); }
      else if (J.prisa && !prog.notas.prisa) { prog.notas.prisa = Date.now(); guardar(); avisar(T('prisa_d'), 'zippy', 6000); frase('prisa', true); }
      else if (primera && !$('consejo').offsetHeight) avisar(TN(n).ensena, 'grumble', 5000);
    });
  }
  function pintarCabecera() {
    var n = J.n, tx = TN(n);
    $('lazo').innerHTML = (n.modo === 'infinito' ? '∞ ' + n.k : n.modo === 'diario' ? T('hoy') : T(n.jefe ? 'desafio' : 'nivel') + ' ' + n.id) + '<small>' + tx.titulo + '</small>';
    $('consejo').textContent = tx.ensena;
    aplicarTextos();
  }
  var MOLINILLO_SVG = '<svg viewBox="-12 -12 24 24" aria-hidden="true">' + [0, 90, 180, 270].map(function (r, i) { return '<path d="M0,0 Q1.5,-10 9,-8 Q6,-2 0,0Z" fill="' + (i % 2 ? '#fff6ea' : '#ff2e7e') + '" stroke="#2a0f52" stroke-width="1.4" transform="rotate(' + r + ')"/>'; }).join('') + '<circle r="2.6" fill="#ffd877" stroke="#2a0f52" stroke-width="1.2"/></svg>';
  // La estrella del reto especial: ¿sigue siendo posible? («vacía» sólo se sabe al terminar)
  function retoEnPie(final) {
    var ig = J.n.ingenio || { tipo: 'sinPistas' };
    if (ig.tipo === 'sinTrasvasar') return J.trasvases === 0;
    if (ig.tipo === 'vacia') return !final || J.s.v[ig.id].length === 0;
    if (ig.tipo === 'intacto') return !J.tocados[ig.id];
    return J.pistas === 0;
  }
  // Las 3 estrellas tal como quedarían al ganar ahora: 'ya' (de otra partida), 'si' (en juego) o 'no' (perdida en esta partida)
  function estrellasEnJuego() {
    var ya = J.n.modo ? {} : prog.niveles[J.n.id] || {}, tiempo = J.movs < J.limite || (J.movs === J.limite && M.ganado(J.n, J.s));
    return [ya.res ? 'ya' : 'si', ya.dom ? 'ya' : tiempo ? 'si' : 'no', ya.ing ? 'ya' : retoEnPie() ? 'si' : 'no'];
  }
  function pintarEstrellasNivel() {
    var c = $('t-dominio'), e = estrellasEnJuego(), antes = J.estAntes, quedan = J.limite - J.movs, justo = e[1] === 'si' && J.movs > 0 && quedan <= 2 && quedan > 0;
    if (J.fin && antes) return;
    c.querySelector('i').innerHTML = e.map(function (x, i) { return '<span class="' + (x === 'no' ? 'no' : '') + (i === 1 && justo ? ' ojo' : '') + '">' + estrellaSVG(x !== 'no') + '</span>'; }).join('');
    c.querySelector('b').textContent = justo ? T(quedan === 1 ? 'un_mov' : 'n_movs', { n: quedan }) : T('estrellas_t');
    c.classList.toggle('justo', justo);
    c.setAttribute('aria-label', T('est_nivel_t') + ': ' + e.filter(function (x) { return x !== 'no'; }).length + '/3');
    J.estAntes = e;
    var caidas = antes ? [1, 2].filter(function (i) { return antes[i] === 'si' && e[i] === 'no'; }) : [];
    if (!caidas.length) return;
    if (!reducido) caidas.forEach(function (i) { c.querySelectorAll('i span')[i].classList.add('cae'); });
    if (!prog.notas.estrella && !J.guia) { prog.notas.estrella = Date.now(); guardar(); avisar(T('est_cae'), 'zippy', 4200); }
  }
  // Qué hay que hacer para cada una de las 3 estrellas del nivel (se abre al tocar la estrella del marcador)
  function ventanaEstrellasNivel() {
    if (!J || J.guia || J.ocupado || !$('modal').hidden) return; SON.toque();
    var e = estrellasEnJuego(), quedan = J.limite - J.movs, fila = function (i, t, d) { return '<div class="obj-paso est-' + e[i] + '"><span>' + estrellaSVG(e[i] !== 'no') + '</span><div><b>' + t + '</b><small>' + (e[i] === 'ya' ? T('est_ya') : e[i] === 'no' ? T('est_no') : d) + '</small></div>' + (e[i] === 'ya' ? IC.hecho : '') + '</div>'; };
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('est_nivel_t') + '</h2><div class="obj-pasos">' + fila(0, T('est_1'), T('est_1d')) + fila(1, T('est_2', { n: J.limite }), T(quedan === 1 ? 'est_2d1' : 'est_2d', { n: quedan })) + fila(2, TN(J.n).ingenio || T('s_ingenio'), T('est_3d')) + '</div><p class="sub obj-mas">' + T(J.n.modo ? 'est_pie_modo' : 'est_pie') + '</p>' +
      '<div class="acciones"><button class="btn" id="b-en-ok">' + T('seguir_jugando') + '</button></div>', function (m) { m.querySelector('#b-en-ok').addEventListener('click', function () { SON.toque(); cerrarModal(); }); });
  }
  // El mostrador: un cliente por dulce, con su pedido en el bocadillo. Los vecinos cambian de un nivel a otro
  var VECINOS = [['miga', 0], ['zippy', 0], ['zappy', 0], ['miga', 290], ['zippy', 75], ['zappy', 100], ['miga', 160], ['zippy', 180], ['zappy', 215], ['miga', 230]];
  function construirObjetivos() {
    var c = $('objetivos'), obs = J.n.objetivos || []; c.innerHTML = '';
    c.className = 'n' + obs.length;
    obs.forEach(function (o, i) {
      var b = document.createElement('button'), ve = VECINOS[(J.n.id * 3 + i) % VECINOS.length];
      b.className = 'ficha cliente' + (o.id === J.prisa ? ' prisa' : ''); b.setAttribute('data-obj', o.id); b.setAttribute('data-quien', ve[0]);
      b.innerHTML = '<span class="bocadillo"><span class="ficha-img">' + (o.tipo === 'turbina' ? MOLINILLO_SVG : '<img src="assets/' + o.img + '.webp" alt="">') + '</span>' +
        (o.id === J.prisa ? '<svg class="corona" viewBox="0 0 24 18" role="img" aria-label="' + T('prisa') + '"><path d="M2 16L1 4l6 4 5-7 5 7 6-4-1 12Z" fill="#ffd21f" stroke="#2a0f52" stroke-width="2" stroke-linejoin="round"/></svg>' : '') + '<span class="ficha-num"></span><span class="ficha-mat" style="background:' + fondoSabores(o) + '">' + (o.pide ? '' : iconoMateria(o.materia, 11)) + '</span></span>' +
        '<span class="bicho" style="animation-delay:-' + (i * 0.7) + 's"><img src="' + RETRATO[ve[0]] + '" alt="" style="' + (ve[1] ? 'filter:hue-rotate(' + ve[1] + 'deg)' : '') + '"></span>';
      b.addEventListener('click', function () { SON.toque(); saltaCliente(o.id); anillo(o.id, '#ffffff', false); explicaObjetivo(o); });
      c.appendChild(b);
      if (!reducido) b.animate([{ transform: 'translateX(' + (i % 2 ? 60 : -60) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 120 + i * 110, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
    });
  }
  function cliente(id) { return $('objetivos').querySelector('[data-obj="' + id + '"]'); }
  function saltaCliente(id, alto) {
    var c = cliente(id), b = c && c.querySelector('.bicho'); if (!b || reducido) return;
    var h = alto ? 26 : 12;
    b.animate([{ transform: 'scale(1.08,.9)' }, { transform: 'translateY(-' + h + 'px) scale(.96,1.06)', offset: 0.35 }, { transform: 'scale(1.06,.93)', offset: 0.7 }, { transform: 'none' }], { duration: alto ? 520 : 380, iterations: alto ? 2 : 1, easing: 'ease-out' });
  }
  function animoClientes(cls) { var m = $('mostrador'); m.classList.remove('nervioso', 'triste', 'fiesta'); if (cls) m.classList.add(cls); }
  // El dulce terminado vuela del tablero a las manos de su cliente
  function volarDulce(o) {
    var c = cliente(o.id); if (!c || reducido || o.tipo === 'turbina') { saltaCliente(o.id, true); return; }
    var esc = document.querySelector('.escenario'), er = esc.getBoundingClientRect(), pt = SVG.createSVGPoint(); pt.x = o.x; pt.y = o.y;
    var p = pt.matrixTransform(SVG.getScreenCTM()), q = c.querySelector('.ficha-img').getBoundingClientRect(), im = document.createElement('img');
    im.src = 'assets/' + o.img + '.webp'; im.className = 'dulce-vuela'; im.style.left = (p.x - er.left) + 'px'; im.style.top = (p.y - er.top) + 'px'; esc.appendChild(im);
    var dx = q.left + q.width / 2 - p.x, dy = q.top + q.height / 2 - p.y;
    im.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(calc(-50% + ' + dx * 0.4 + 'px), calc(-50% + ' + (dy * 0.55 - 40) + 'px)) scale(1.35) rotate(-12deg)', offset: 0.45 }, { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.55) rotate(10deg)' }], { duration: 720, easing: 'cubic-bezier(.45,.05,.4,1)' }).onfinish = function () { im.remove(); saltaCliente(o.id, true); };
  }
  function vibrar(p) { if (prog.vibra && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* sin vibración */ } } }

  // Pedidos combinados: lista de sabores, colores y textos
  function sabores(o) { var l = []; if (o.pide) Object.keys(o.pide).forEach(function (k) { for (var i = 0; i < o.pide[k]; i++) l.push(k); }); else for (var j = 0; j < o.necesita; j++) l.push(o.materia); return l; }
  function fondoSabores(o) {
    if (!o.pide) return COLOR[o.materia].base;
    var ks = Object.keys(o.pide), paso = 360 / ks.length;
    return 'conic-gradient(' + ks.map(function (k, i) { return COLOR[k].base + ' ' + (i * paso) + 'deg ' + ((i + 1) * paso) + 'deg'; }).join(',') + ')';
  }
  function listaSabores(o, faltan) {
    var ks = o.pide ? Object.keys(o.pide) : [o.materia], partes = [];
    ks.forEach(function (k) {
      var n = o.pide ? o.pide[k] - (faltan ? J.s.tiene[o.id][k] : 0) : o.necesita - (faltan ? J.s.tiene[o.id] : 0);
      if (n > 0) partes.push(n + ' ' + (IDIOMA === 'en' ? '' : 'de ') + matNombre(k));
    });
    return partes.length > 1 ? partes.slice(0, -1).join(', ') + ' ' + T('y') + ' ' + partes[partes.length - 1] : partes.join('');
  }
  function pintarObjetivos() {
    (J.n.objetivos || []).forEach(function (o) {
      var b = $('objetivos').querySelector('[data-obj="' + o.id + '"]'); if (!b) return;
      var hecho = !!J.s.hecho[o.id], num = b.querySelector('.ficha-num'), txt = hecho ? '✓' : M.recibido(o, J.s) + '/' + o.necesita;
      if (num.textContent && num.textContent !== txt && !reducido) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      num.textContent = txt;
      b.classList.toggle('hecho', hecho);
      b.setAttribute('aria-label', T('objetivo_aria', { o: nombreObj(o), a: M.recibido(o, J.s), b: o.necesita, m: o.pide ? listaSabores(o) : matNombre(o.materia) }));
    });
  }
  function explicaObjetivo(o) {
    var s = J.s;
    avisar(s.hecho[o.id] ? T('objetivo_vivo', { o: nombreObj(o) }) : o.pide ? T('objetivo_combo', { o: nombreObj(o), l: listaSabores(o, true) }) : T('objetivo_pide', { o: nombreObj(o), n: o.necesita - s.tiene[o.id], m: matNombre(o.materia) }), 'zappy');
  }

  // ───────────────────────── Geometría ─────────────────────────
  function geom(v) {
    var u = UNIDAD[v.forma], w = ANCHO[v.forma];
    var cuello = v.forma === 'matraz' ? 30 : 0;
    var h = v.cap * u + 14 + cuello;
    return { u: u, w: w, h: h, top: v.y - h, izq: v.x - w / 2, der: v.x + w / 2, cuello: cuello };
  }
  function vasija(id) { return M.index(J.n).vas[id]; }
  function objetivo(id) { return M.index(J.n).obj[id]; }
  function radio(o) { return o.tipo === 'turbina' ? 34 : (o.grande ? 46 : 38); }
  function salidaGrifo(g) {
    var v = vasija(g.de), G = geom(v), lado = g.sale === 'izq' ? -1 : 1;
    if (g.lado === 'arriba') { var cx = v.x + lado * (G.w / 2 - 12); return { base: [cx, G.top + 2], p: [cx, G.top - 12] }; }
    return { base: [v.x + lado * (G.w / 2 - 2), v.y - 10], p: [v.x + lado * (G.w / 2 + 6), v.y - 10] };
  }
  function entrada(idDestino) {
    var v = vasija(idDestino);
    if (v) return [v.x, geom(v).top - 2];
    var o = objetivo(idDestino), r = radio(o);
    return o.materia === 'V' ? [o.x, o.y + r] : [o.x, o.y - r];
  }
  var cacheRutas = {};
  function puntosRuta(g, i) {
    var k = J.n.id + '|' + g.id + '|' + i;
    if (cacheRutas[k]) return cacheRutas[k];
    var r = g.rutas[i], pts = [salidaGrifo(g).p];
    if (g.valvula) pts.push(g.valvula);
    (r.via || []).forEach(function (p) { pts.push(p); });
    pts.push(entrada(r.a));
    var out = [pts[0]];
    for (var q = 1; q < pts.length; q++) {
      var a = out[out.length - 1], b = pts[q];
      if (a[0] !== b[0] && a[1] !== b[1]) out.push([b[0], a[1]]);
      out.push(b);
    }
    return (cacheRutas[k] = out);
  }
  function largo(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
  function puntoEn(pts, t) {
    var obj = largo(pts) * t;
    for (var i = 1; i < pts.length; i++) {
      var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (obj <= d || i === pts.length - 1) {
        var f = d ? Math.min(1, obj / d) : 0;
        return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f,
          ang: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) };
      }
      obj -= d;
    }
  }
  function camino(pts) { return 'M' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' L'); }
  // Punto del recorrido a 'd' unidades del principio
  function alPaso(pts, d) { var L = largo(pts); return puntoEn(pts, L ? Math.max(0, Math.min(1, d / L)) : 0); }
  // La válvula se dibuja justo donde se separan los tubos: así su flecha señala de verdad el que se abre
  function juntura(g) {
    var k = 'j|' + J.n.id + '|' + g.id; if (cacheRutas[k]) return cacheRutas[k];
    var P = g.rutas.map(function (_, i) { return puntosRuta(g, i); }), t = 0;
    var junto = function (d) { var a = alPaso(P[0], d); return P.every(function (p) { var b = alPaso(p, d); return Math.hypot(a.x - b.x, a.y - b.y) < 0.6; }); };
    while (t < 900 && junto(t + 1)) t++;
    var c = alPaso(P[0], t);
    return (cacheRutas[k] = { x: Math.round(c.x), y: Math.round(c.y), t: t, dir: P.map(function (p) { var b = alPaso(p, t + 14); return Math.atan2(b.y - c.y, b.x - c.x); }) });
  }
  // Mando del grifo: va encima del caño (o en la boca de la chimenea)
  function mando(g) {
    var p = salidaGrifo(g).p;
    return g.lado === 'arriba' ? { x: p[0], y: p[1] - 3 } : { x: p[0] + (g.sale === 'izq' ? -1 : 1) * (g.valvula && Math.hypot(juntura(g).x - p[0], juntura(g).y - p[1]) < 40 ? 0 : 7), y: p[1] - 24 };
  }
  function posCompuerta(c) { return puntoEn(puntosRuta(M.index(J.n).grifo[c.ruta[0]], c.ruta[1]), c.en); }

  // ───────────────────────── SVG ─────────────────────────
  function el(tag, at, padre) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) if (at[k] !== undefined && at[k] !== null) e.setAttribute(k, at[k]);
    if (padre) padre.appendChild(e);
    return e;
  }
  function vaciar(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function definiciones(svg) {
    var d = el('defs', {}, svg);
    Object.keys(COLOR).forEach(function (k) {
      var lg = el('linearGradient', { id: 'gm-' + k, x1: 0, x2: 1, y1: 0, y2: 0 }, d);
      el('stop', { offset: 0, 'stop-color': COLOR[k].sombra }, lg);
      el('stop', { offset: 0.35, 'stop-color': COLOR[k].base }, lg);
      el('stop', { offset: 0.6, 'stop-color': COLOR[k].luz }, lg);
      el('stop', { offset: 1, 'stop-color': COLOR[k].base }, lg);
    });
    var vd = el('linearGradient', { id: 'vidrio', x1: 0, x2: 1 }, d);
    [[0, 0.4], [0.14, 0.1], [0.5, 0], [0.84, 0.03], [1, 0.26]].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[0] > 0.3 && p[0] < 0.9 ? '#e6fbff' : '#fff', 'stop-opacity': p[1] }, vd); });
    var la = el('linearGradient', { id: 'laton', x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    el('stop', { offset: 0, 'stop-color': '#ffe08a' }, la); el('stop', { offset: 0.5, 'stop-color': '#e3a83b' }, la); el('stop', { offset: 1, 'stop-color': '#a8691c' }, la);
    var co = el('linearGradient', { id: 'cobre', x1: 0, x2: 1 }, d);
    el('stop', { offset: 0, 'stop-color': '#9c4f2a' }, co); el('stop', { offset: 0.4, 'stop-color': '#e2895a' }, co); el('stop', { offset: 0.65, 'stop-color': '#f6b98d' }, co); el('stop', { offset: 1, 'stop-color': '#b45f34' }, co);
    var so = el('linearGradient', { id: 'sorpresa', x1: 0, x2: 1 }, d);
    [[0, '#0f0a2a'], [0.4, '#2a2358'], [0.62, '#3d3674'], [1, '#171038']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, so); });
    var me = el('linearGradient', { id: 'metal', x1: 0, x2: 1 }, d);
    [[0, '#7d8695'], [0.25, '#dfe5ee'], [0.45, '#ffffff'], [0.7, '#b9c2cf'], [1, '#7a8392']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, me); });
    var ma = el('linearGradient', { id: 'madera', x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    [[0, '#d99a62'], [0.5, '#b8743f'], [1, '#8a5230']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, ma); });
    var vf = el('linearGradient', { id: 'vidrioFondo', x1: 0, x2: 1 }, d);
    [[0, 0.32], [0.3, 0.12], [0.7, 0.1], [1, 0.26]].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': '#fff8ef', 'stop-opacity': p[1] }, vf); });
    // Oro brillante (como los marcos de los iconos de RECURSOS)
    var oh = el('linearGradient', { id: 'oroH', x1: 0, x2: 1 }, d);
    [[0, '#a8620c'], [0.22, '#f0b230'], [0.42, '#fff3b8'], [0.58, '#ffd34d'], [0.85, '#d18a17'], [1, '#8f520a']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, oh); });
    var ov = el('linearGradient', { id: 'oroV', x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    [[0, '#fff6c4'], [0.35, '#ffd34d'], [0.7, '#e39a1c'], [1, '#9c5e0a']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, ov); });
    var ob = el('radialGradient', { id: 'oroBola', cx: 0.38, cy: 0.32, r: 0.75 }, d);
    [[0, '#fffbe0'], [0.3, '#ffd85a'], [0.75, '#d9901a'], [1, '#8f520a']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, ob); });
    // Caramelo glaseado para los grifos (rosa) y las chimeneas (lila)
    var cr = el('radialGradient', { id: 'caramelo', cx: 0.36, cy: 0.3, r: 0.8 }, d);
    [[0, '#ffd0dc'], [0.35, '#ff7d9c'], [0.75, '#e2476b'], [1, '#a8284a']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, cr); });
    var go = el('linearGradient', { id: 'abierto', x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    [[0, '#d6ff8a'], [0.45, '#5fe82b'], [1, '#1fa31a']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, go); });
    var li = el('radialGradient', { id: 'lila', cx: 0.36, cy: 0.3, r: 0.8 }, d);
    [[0, '#f3e8ff'], [0.35, '#c9aef0'], [0.75, '#9472c9'], [1, '#5f3f94']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, li); });
    // Fuego: tres capas de llama y el resplandor de las brasas
    var le = el('linearGradient', { id: 'llamaExt', x1: 0, x2: 0, y1: 1, y2: 0 }, d);
    [[0, '#d8281a'], [0.45, '#ff5a1f'], [1, '#ff9a2e']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, le); });
    var lm = el('linearGradient', { id: 'llamaMed', x1: 0, x2: 0, y1: 1, y2: 0 }, d);
    [[0, '#ff7a1a'], [0.6, '#ffb52e'], [1, '#ffd85e'] ].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, lm); });
    var ln = el('linearGradient', { id: 'llamaNucleo', x1: 0, x2: 0, y1: 1, y2: 0 }, d);
    [[0, '#fff3b0'], [1, '#ffffff']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, ln); });
    var br = el('radialGradient', { id: 'resplandor' }, d);
    [[0, '#ffd166', 0.85], [0.45, '#ff8a3d', 0.45], [1, '#ff5a1f', 0]].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1], 'stop-opacity': p[2] }, br); });
    var bs = el('radialGradient', { id: 'brasa', cx: 0.5, cy: 0.35 }, d);
    [[0, '#fff1a8'], [0.4, '#ff9a2e'], [1, '#b8320f']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, bs); });
    var hi = el('linearGradient', { id: 'hierro', x1: 0, x2: 0, y1: 0, y2: 1 }, d);
    [[0, '#8a6a5a'], [0.4, '#5a3d30'], [1, '#2e1b14']].forEach(function (p) { el('stop', { offset: p[0], 'stop-color': p[1] }, hi); });
    var hal = el('radialGradient', { id: 'halo' }, d);
    el('stop', { offset: 0, 'stop-color': '#fff7c2', 'stop-opacity': 0.95 }, hal);
    el('stop', { offset: 0.6, 'stop-color': '#ffd36b', 'stop-opacity': 0.35 }, hal);
    el('stop', { offset: 1, 'stop-color': '#ffd36b', 'stop-opacity': 0 }, hal);
    return d;
  }
  function formaVasija(v, G, inset) {
    var i = inset || 0, l = G.izq + i, r = G.der - i, t = G.top + i, b = v.y - i, cx = v.x;
    switch (v.forma) {
      case 'cuenco': // boca ancha y fondo redondeado
        return 'M' + l + ',' + t + ' L' + r + ',' + t + ' C' + r + ',' + (b - 4) + ' ' + (r - 16) + ',' + b + ' ' + cx + ',' + b + ' C' + (l + 16) + ',' + b + ' ' + l + ',' + (b - 4) + ' ' + l + ',' + t + 'Z';
      case 'matraz': // cuello estrecho y cuerpo de bola, como un matraz de laboratorio
        var y0 = G.top + G.cuello, cl = cx - 11 + i, cr = cx + 11 - i, hb = b - y0;
        return 'M' + cl + ',' + t + ' L' + cr + ',' + t + ' L' + cr + ',' + y0 + ' C' + (r + 3) + ',' + (y0 + hb * 0.1) + ' ' + (r + 3) + ',' + b + ' ' + cx + ',' + b +
          ' C' + (l - 3) + ',' + b + ' ' + (l - 3) + ',' + (y0 + hb * 0.1) + ' ' + cl + ',' + y0 + 'Z';
      case 'capsula': var rc = Math.max(3, 9 - i);
        return 'M' + (l + rc) + ',' + t + ' L' + (r - rc) + ',' + t + ' Q' + r + ',' + t + ' ' + r + ',' + (t + rc) + ' L' + r + ',' + (b - rc) + ' Q' + r + ',' + b + ' ' + (r - rc) + ',' + b +
          ' L' + (l + rc) + ',' + b + ' Q' + l + ',' + b + ' ' + l + ',' + (b - rc) + ' L' + l + ',' + (t + rc) + ' Q' + l + ',' + t + ' ' + (l + rc) + ',' + t + 'Z';
      default:
        var rad = v.forma === 'alambique' ? 15 : 9;
        return 'M' + l + ',' + t + ' L' + r + ',' + t + ' L' + r + ',' + (b - rad) + ' Q' + r + ',' + b + ' ' + (r - rad) + ',' + b + ' L' + (l + rad) + ',' + b + ' Q' + l + ',' + b + ' ' + l + ',' + (b - rad) + 'Z';
    }
  }

  var SVG = null, capas = {}, R = null, duracionLlenado = null;

  // Construye todas las piezas del nivel una sola vez y guarda referencias para actualizarlas
  function construirTablero() {
    var mesa = $('mesa'); mesa.innerHTML = '';
    cacheRutas = {};
    SVG = el('svg', { viewBox: '0 0 360 600', preserveAspectRatio: 'xMidYMid meet', role: 'group', 'aria-label': T('tablero') }, mesa);
    var defs = definiciones(SVG);
    ['cables', 'tubos', 'objetivos', 'compuertas', 'vasijas', 'grifos', 'fx'].forEach(function (k) { capas[k] = el('g', { class: 'capa-' + k }, SVG); });
    R = { vas: {}, rutas: {}, comp: {}, obj: {}, valv: {}, grifo: {}, cables: [] };
    var n = J.n;
    n.vasijas.forEach(function (v) {
      var cp = el('clipPath', { id: 'clip-' + v.id }, defs);
      el('path', { d: formaVasija(v, geom(v), 3) }, cp);
    });

    // Cables causa → efecto
    (n.compuertas || []).forEach(function (c) {
      var pc = posCompuerta(c), origen = null, color = '#c98a2b';
      n.vasijas.forEach(function (v) { if (v.bascula && v.bascula.abre.indexOf(c.id) >= 0) origen = [v.x, v.y + 6]; });
      (n.objetivos || []).forEach(function (o) { if (o.alCompletar && (o.alCompletar.abre || []).indexOf(c.id) >= 0) { origen = [o.x, o.y]; color = '#ff2e7e'; } });
      if (!origen) return;
      var p = el('path', { class: 'cable', d: 'M' + origen[0] + ',' + origen[1] + ' Q' + ((origen[0] + pc.x) / 2) + ',' + (Math.min(origen[1], pc.y) - 30) + ' ' + pc.x + ',' + pc.y,
        fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }, capas.cables);
      R.cables.push({ el: p, comp: c.id });
    });

    // Tubos (con zona táctil ancha para elegir ruta tocándolos)
    (n.grifos || []).forEach(function (g) {
      R.rutas[g.id] = g.rutas.map(function (r, i) {
        var pts = puntosRuta(g, i), d = camino(pts), ju = g.valvula ? juntura(g) : null;
        var gr = el('g', { class: 'tubo' }, capas.tubos), vap = g.lado === 'arriba';
        var lineal = { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
        el('path', Object.assign({ d: d, stroke: '#12033a', 'stroke-opacity': 0.28, 'stroke-width': 16, transform: 'translate(2,5)' }, lineal), gr);
        el('path', Object.assign({ class: 't-borde', d: d, 'stroke-width': 17 }, lineal), gr);
        el('path', Object.assign({ class: 't-cuerpo' + (r.cristal ? ' cristal' : vap ? ' vapor' : ''), d: d, 'stroke-width': 12.4 }, lineal), gr);
        el('path', Object.assign({ class: 'canal', d: d, 'stroke-width': 8 }, lineal), gr);
        el('path', Object.assign({ class: 't-luz', d: d, stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': r.cristal ? '5 7' : null, transform: 'translate(-2.8,-2.8)' }, lineal), gr);
        // Anillas de oro a lo largo de los tramos largos
        for (var q2 = 1; q2 < pts.length; q2++) {
          var a0 = pts[q2 - 1], a1 = pts[q2], lg = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
          if (lg < 70) continue;
          var hor = a0[1] === a1[1], mx = (a0[0] + a1[0]) / 2, my = (a0[1] + a1[1]) / 2;
          el('rect', { x: hor ? mx - 3 : mx - 9.5, y: hor ? my - 9.5 : my - 3, width: hor ? 6 : 19, height: hor ? 19 : 6, rx: 2.5, fill: hor ? 'url(#oroV)' : 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 1.8 }, gr);
        }
        for (var q = 1; q < pts.length - 1; q++) {
          if (ju && Math.hypot(pts[q][0] - ju.x, pts[q][1] - ju.y) < 3) continue;
          var jn = el('g', { transform: 'translate(' + pts[q][0] + ',' + pts[q][1] + ')' }, gr);
          el('circle', { r: 8.6, fill: 'url(#oroBola)', stroke: '#2a0f52', 'stroke-width': 2.2 }, jn);
          el('ellipse', { rx: 3, ry: 2, cx: -2.6, cy: -3, fill: '#fff', opacity: 0.85, transform: 'rotate(-30 -2.6 -3)' }, jn);
        }
        // Flechas que indican hacia dónde corre el fluido
        var fl = el('g', { class: 'sentido', 'pointer-events': 'none' }, gr), LT = largo(pts), nf = 0;
        for (var dd = ju ? ju.t + 30 : 26; dd < LT - 13; dd += 15) {
          var pf = alPaso(pts, dd);
          if (pts.some(function (z) { return Math.hypot(z[0] - pf.x, z[1] - pf.y) < 11; })) continue;
          if ((r.compuertas || []).some(function (cid) { return Math.abs(M.index(J.n).comp[cid].en * LT - dd) < 19; })) continue;
          el('path', { d: 'M-2.6,-3.4 L1.6,0 L-2.6,3.4', style: 'animation-delay:' + (nf++ * 0.11 - 3).toFixed(2) + 's' }, el('g', { transform: 'translate(' + pf.x.toFixed(1) + ',' + pf.y.toFixed(1) + ') rotate(' + (pf.ang * 180 / Math.PI).toFixed(0) + ')' }, fl));
        }
        var fin = pts[pts.length - 1], dest = objetivo(r.a);
        // Boquilla de oro en forma de embudo
        el('path', { d: 'M' + (fin[0] - 9) + ',' + (fin[1] - 9) + ' L' + (fin[0] + 9) + ',' + (fin[1] - 9) + ' L' + (fin[0] + 5) + ',' + fin[1] + ' L' + (fin[0] - 5) + ',' + fin[1] + 'Z',
          fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 2.2, 'stroke-linejoin': 'round', transform: dest && dest.materia === 'V' ? 'rotate(180 ' + fin[0] + ' ' + (fin[1] - 4.5) + ')' : null }, gr);
        if (g.valvula) {
          var toque = el('path', { class: 'tubo-toque', d: d, fill: 'none', stroke: 'transparent', 'stroke-width': 24, 'stroke-linecap': 'round' }, gr);
          toque.addEventListener('click', function () { if (J.valv[g.id] === i) destelloRuta(g.id); else elegirRuta(g.id, i); });
        }
        return gr;
      });
    });

    (n.objetivos || []).forEach(construirObjetivo);
    (n.compuertas || []).forEach(construirCompuerta);
    n.vasijas.forEach(construirVasija);
    (n.grifos || []).forEach(construirGrifo);
    // Entrada del tablero: las piezas aparecen una tras otra, con un pequeño rebote
    if (!reducido) {
      SVG.classList.add('entrada');
      var orden = 0;
      SVG.querySelectorAll('.capa-vasijas > .vasija, .capa-objetivos > .objetivo').forEach(function (e) { e.style.animationDelay = (orden++ * 55) + 'ms'; });
      var sv0 = SVG; setTimeout(function () { sv0.classList.remove('entrada'); sv0.querySelectorAll('.vasija, .objetivo').forEach(function (e) { e.style.animationDelay = ''; }); }, 1500);
    }
  }

  function construirVasija(v) {
    var G = geom(v);
    var gr = el('g', { class: 'vasija', 'data-id': v.id, tabindex: 0, role: 'button' }, capas.vasijas);
    el('rect', { x: G.izq - 12, y: G.top - 18, width: G.w + 24, height: G.h + 28, fill: 'transparent' }, gr);
    el('ellipse', { class: 'sombra-vasija', cx: v.x, cy: v.y + (v.bascula ? 13 : 5), rx: G.w * 0.6, ry: 6, fill: '#3d1f10', opacity: 0.16 }, gr);
    if (v.forma === 'matraz') { // trípode de hierro: se queda en la mesa cuando se levanta el matraz
      el('path', { d: 'M' + (v.x - 17) + ',' + (v.y - 5) + ' L' + (v.x - 27) + ',' + (v.y + 8) + ' M' + (v.x + 17) + ',' + (v.y - 5) + ' L' + (v.x + 27) + ',' + (v.y + 8) + ' M' + v.x + ',' + (v.y - 2) + ' L' + v.x + ',' + (v.y + 8),
        stroke: '#2a0f52', 'stroke-width': 4.2, 'stroke-linecap': 'round' }, gr);
      el('rect', { x: v.x - 24, y: v.y - 7, width: 48, height: 6, rx: 3, fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 1.8 }, gr);
    } else if (v.forma === 'frasco' && !v.bascula) { // peana de madera con filo de oro
      el('rect', { x: G.izq - 8, y: v.y - 1, width: G.w + 16, height: 9, rx: 4.5, fill: 'url(#madera)', stroke: '#2a0f52', 'stroke-width': 2.2 }, gr);
      el('rect', { x: G.izq - 5, y: v.y - 0.5, width: G.w + 10, height: 2.4, rx: 1.2, fill: 'url(#oroH)', opacity: 0.95 }, gr);
    }
    if (v.forma === 'alambique') construirFuego(v, gr);
    var ref = { g: gr, capas: null };
    if (v.bascula) {
      el('rect', { x: v.x - 4.5, y: v.y + 9, width: 9, height: 10, fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 2 }, gr);
      el('rect', { x: G.izq - 11, y: v.y + 1, width: G.w + 22, height: 10, rx: 5, fill: 'url(#oroV)', stroke: '#2a0f52', 'stroke-width': 2.2 }, gr);
      el('rect', { x: G.izq - 6, y: v.y + 2.5, width: G.w + 12, height: 2.2, rx: 1.1, fill: '#fff', opacity: 0.7 }, gr);
      var um = v.bascula.umbral, conPips = um <= 6, anchoB = conPips ? 30 + um * 13 : 64;
      ref.badgeRect = el('rect', { class: 'insignia', x: v.x - anchoB / 2, y: v.y + 19, width: anchoB, height: 22, rx: 11, stroke: '#2a0f52', 'stroke-width': 2 }, gr);
      ref.badgeIc = balanzaEn(gr, v.x - anchoB / 2 + 12.5, v.y + 30, 0.62);
      if (conPips) {
        ref.badgePips = [];
        for (var q = 0; q < um; q++) ref.badgePips.push(el('circle', { cx: v.x - anchoB / 2 + 28 + q * 13, cy: v.y + 30, r: 4.6, stroke: '#a8691c', 'stroke-width': 1.8 }, gr));
      } else ref.badgeTxt = el('text', { x: v.x + 8, y: v.y + 35, 'text-anchor': 'middle', 'font-family': 'Lilita One, sans-serif', 'font-size': 14 }, gr);
    }
    // Todo lo que se levanta al arrastrar va dentro de 'cuerpo'; la báscula y el fuego se quedan en su sitio
    var cu = el('g', { class: 'cuerpo' }, gr);
    cu.style.transformOrigin = v.x + 'px ' + (G.top + G.h / 2) + 'px';
    ref.cuerpo = cu;
    var forma0 = formaVasija(v, G, 0), recorte = 'url(#clip-' + v.id + ')';
    el('path', { d: forma0, fill: 'none', stroke: '#1b0745', 'stroke-width': 7.5, 'stroke-linejoin': 'round' }, cu);
    el('path', { d: forma0, fill: 'url(#vidrioFondo)' }, cu);
    var liq = el('g', { 'clip-path': recorte }, cu);
    ref.liq = liq;
    // El líquido va en su propio grupo: al inclinar el recipiente, este grupo gira al revés y la superficie queda horizontal
    var niv = el('g', { class: 'nivel-liquido' }, liq);
    niv.style.transformOrigin = v.x + 'px ' + (G.top + G.h / 2) + 'px';
    ref.nivel = niv;
    ref.contenido = el('g', {}, niv);
    ref.fantasma = el('g', {}, niv);
    // Medidas: una raya discontinua por cada medida que cabe y una marca en el lateral
    var baseY = v.y - 5, rayas = el('g', { 'pointer-events': 'none' }, liq);
    for (var k = 1; k < v.cap; k++) el('line', { x1: G.izq, x2: G.der, y1: baseY - k * G.u, y2: baseY - k * G.u, stroke: '#fff', 'stroke-opacity': 0.42, 'stroke-width': 1.1, 'stroke-dasharray': '3 4' }, rayas);
    for (var k2 = 1; k2 <= v.cap; k2++) el('line', { x1: G.der - 11, x2: G.der - 3, y1: baseY - k2 * G.u, y2: baseY - k2 * G.u, stroke: '#fff', 'stroke-opacity': 0.95, 'stroke-width': 2 }, rayas);
    // Reflejos del cristal: una franja larga y curvada, otra fina, el fondo grueso y un destello
    var ref1 = G.izq + 6, alto = Math.max(10, G.h - 26);
    el('path', { d: 'M' + ref1 + ',' + (G.top + 10) + ' Q' + (ref1 - 1.5) + ',' + (G.top + 10 + alto / 2) + ' ' + (ref1 + 1) + ',' + (G.top + 10 + alto) + ' L' + (ref1 + 6) + ',' + (G.top + 10 + alto) + ' Q' + (ref1 + 3.5) + ',' + (G.top + 10 + alto / 2) + ' ' + (ref1 + 5.5) + ',' + (G.top + 10) + 'Z',
      fill: '#fff', opacity: 0.62, 'clip-path': recorte, 'pointer-events': 'none' }, cu);
    el('rect', { x: ref1 + 9, y: G.top + 12, width: 2, height: Math.max(6, alto * 0.45), rx: 1, fill: '#fff', opacity: 0.4, 'clip-path': recorte, 'pointer-events': 'none' }, cu);
    el('rect', { x: G.der - 9.5, y: G.top + 10, width: 3, height: Math.max(6, G.h * 0.26), rx: 1.5, fill: '#fff', opacity: 0.42, 'clip-path': recorte, 'pointer-events': 'none' }, cu);
    if (v.forma === 'frasco' || v.forma === 'cuenco') el('path', { d: 'M' + (G.izq + 4) + ',' + (v.y - 4.5) + ' Q' + v.x + ',' + (v.y - 1) + ' ' + (G.der - 4) + ',' + (v.y - 4.5), fill: 'none', stroke: '#fff', 'stroke-opacity': 0.55, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, cu);
    el('path', { class: 'destello', d: 'M0,-5 L1.2,-1.2 5,0 1.2,1.2 0,5 -1.2,1.2 -5,0 -1.2,-1.2Z', fill: '#fff', transform: 'translate(' + (G.der - 13) + ',' + (G.top + 16) + ')', 'pointer-events': 'none', style: 'animation-delay:-' + ((v.x % 7) * 0.4).toFixed(1) + 's' }, cu);
    // Cristal grueso: borde oscuro y un filo claro por dentro
    el('path', { class: 'vidrio', d: forma0, fill: 'url(#vidrio)', 'stroke-width': 3 }, cu);
    el('path', { d: formaVasija(v, G, 2.6), fill: 'none', stroke: '#fff', 'stroke-opacity': 0.7, 'stroke-width': 1.4, 'pointer-events': 'none' }, cu);
    if (v.forma === 'alambique') { // alambique de cobre con remaches
      el('path', { d: forma0, fill: 'none', stroke: 'url(#cobre)', 'stroke-width': 6, opacity: 0.95 }, cu);
      el('path', { d: forma0, fill: 'none', stroke: '#2a0f52', 'stroke-width': 1.5 }, cu);
      el('rect', { x: G.izq - 6, y: G.top - 7, width: G.w + 12, height: 12, rx: 6, fill: 'url(#cobre)', stroke: '#2a0f52', 'stroke-width': 2 }, cu);
      [-0.36, -0.12, 0.12, 0.36].forEach(function (f) { el('circle', { cx: v.x + f * G.w, cy: G.top - 1, r: 1.8, fill: '#ffd6b8', stroke: '#7a3a1a', 'stroke-width': 0.8 }, cu); });
    } else if (v.forma === 'capsula') { // termo de lujo: tapas de metal pulido arriba y abajo
      el('rect', { x: G.izq - 4, y: G.top - 7, width: G.w + 8, height: 17, rx: 7, fill: 'url(#metal)', stroke: '#2a0f52', 'stroke-width': 2 }, cu);
      el('rect', { x: v.x - 8, y: G.top - 13, width: 16, height: 8, rx: 3, fill: 'url(#metal)', stroke: '#2a0f52', 'stroke-width': 1.8 }, cu);
      el('rect', { x: G.izq - 4, y: v.y - 7, width: G.w + 8, height: 12, rx: 5, fill: 'url(#metal)', stroke: '#2a0f52', 'stroke-width': 2 }, cu);
      el('path', { d: 'M' + (G.izq - 1) + ',' + (G.top + 2) + ' L' + (G.der + 1) + ',' + (G.top + 2), stroke: '#fff', 'stroke-opacity': 0.7, 'stroke-width': 1.4 }, cu);
    } else if (v.forma === 'matraz') { // boca del matraz
      el('rect', { x: v.x - 15, y: G.top - 7, width: 30, height: 10, rx: 5, fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 2.2 }, cu);
      el('rect', { x: v.x - 11, y: G.top - 5.5, width: 22, height: 2, rx: 1, fill: '#fff', opacity: 0.75 }, cu);
    } else { // frasco y cuenco: borde de latón con la boca a la vista
      el('rect', { x: G.izq - 6, y: G.top - 7, width: G.w + 12, height: 11, rx: 5.5, fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 2.4 }, cu);
      el('rect', { x: G.izq - 1, y: G.top - 5.5, width: G.w + 2, height: 2.2, rx: 1.1, fill: '#fff', opacity: 0.7 }, cu);
      el('ellipse', { cx: v.x, cy: G.top + 0.5, rx: G.w / 2 - 3, ry: 1.8, fill: '#2a0f52', opacity: 0.35 }, cu);
    }
    // Sello de chocolate (se muestra u oculta)
    ref.sello = el('g', {}, cu);
    el('path', { d: 'M' + (G.izq - 7) + ',' + (G.top - 9) + ' Q' + v.x + ',' + (G.top - 24) + ' ' + (G.der + 7) + ',' + (G.top - 9) + ' L' + (G.der + 5) + ',' + (G.top + 8) +
      ' Q' + (G.der - 4) + ',' + (G.top + 20) + ' ' + (G.der - 10) + ',' + (G.top + 7) + ' Q' + (v.x + 6) + ',' + (G.top + 24) + ' ' + (v.x - 2) + ',' + (G.top + 7) +
      ' Q' + (G.izq + 8) + ',' + (G.top + 16) + ' ' + (G.izq - 5) + ',' + (G.top + 8) + 'Z', fill: '#6b3b22', stroke: '#3d1f10', 'stroke-width': 2.2 }, ref.sello);
    el('path', { d: 'M' + (G.izq + 2) + ',' + (G.top - 11) + ' Q' + (v.x - 4) + ',' + (G.top - 19) + ' ' + (v.x + 10) + ',' + (G.top - 16), fill: 'none', stroke: '#a8673f', 'stroke-width': 3, 'stroke-linecap': 'round' }, ref.sello);
    // Flecha que marca un destino válido mientras hay un recipiente elegido
    var fl = el('g', { class: 'flecha', transform: 'translate(' + v.x + ',' + (G.top - 26) + ')' }, cu);
    el('path', { class: 'flecha-in', d: 'M-9,-6 L0,4 L9,-6', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, fl);
    if (v.nombre) {
      el('text', { x: v.x, y: v.y + (v.bascula ? 58 : (v.forma === 'alambique' ? 54 : 18)), 'text-anchor': 'middle', 'font-family': 'Nunito, sans-serif', 'font-weight': 900, 'font-size': 11, class: 'nombre-pieza' }, gr).textContent = v.nombre;
    }
    gr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocarVasija(v.id); } });
    R.vas[v.id] = ref;
  }

  // Quemador del alambique: resplandor que late, brasas, llamas vivas y chispas que suben
  function construirFuego(v, padre) {
    var fz = el('g', { class: 'fuego', transform: 'translate(' + v.x + ',' + (v.y + 27) + ')', 'pointer-events': 'none' }, padre);
    el('ellipse', { class: 'fuego-resplandor', cx: 0, cy: -10, rx: 46, ry: 26, fill: 'url(#resplandor)' }, fz);
    var LLAMA = 'M0,0 C-9,-1 -11,-9 -7,-15 C-5,-11 -3,-11 -3,-14 C-3,-20 0,-24 2,-30 C4,-23 9,-19 9,-12 C11,-15 11,-17 10,-20 C14,-14 13,-4 8,-1 C5,0.6 3,0.8 0,0Z';
    [[-18, 0.9, 0], [18, 0.95, 0.23], [0, 1.2, 0.11]].forEach(function (f, i) {
      var g = el('g', { transform: 'translate(' + f[0] + ',0) scale(' + f[1] + ')' }, fz);
      var ext = el('path', { class: 'llama llama-ext', d: LLAMA, fill: 'url(#llamaExt)', stroke: '#b8240f', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g);
      var med = el('path', { class: 'llama llama-med', d: LLAMA, fill: 'url(#llamaMed)', transform: 'translate(0,-1) scale(.66)' }, g);
      var nuc = el('path', { class: 'llama llama-nuc', d: LLAMA, fill: 'url(#llamaNucleo)', transform: 'translate(0,-1) scale(.34)' }, g);
      [ext, med, nuc].forEach(function (p, k) { p.style.animationDelay = (-(i * 0.17 + k * 0.09)).toFixed(2) + 's'; p.style.animationDuration = (0.52 + i * 0.07 + k * 0.05).toFixed(2) + 's'; });
    });
    // Quemador: cuenco de hierro con borde de oro y brasas encendidas
    el('path', { d: 'M-31,0 L31,0 L26,9 Q0,13 -26,9Z', fill: 'url(#hierro)', stroke: '#2a160e', 'stroke-width': 2, 'stroke-linejoin': 'round' }, fz);
    [[-18, 1.5], [-6, 3], [7, 2], [19, 1.2]].forEach(function (b, i) {
      el('ellipse', { class: 'brasa', cx: b[0], cy: b[1] + 1, rx: 6.5, ry: 3.2, fill: 'url(#brasa)', style: 'animation-delay:-' + (i * 0.35).toFixed(2) + 's' }, fz);
    });
    el('rect', { x: -34, y: -2.5, width: 68, height: 5.5, rx: 2.75, fill: 'url(#oroH)', stroke: '#2a0f52', 'stroke-width': 1.8 }, fz);
    for (var c = 0; c < 4; c++) el('circle', { class: 'chispa-fuego', cx: -14 + c * 9, cy: -6, r: 1.4 + (c % 2) * 0.6, fill: c % 2 ? '#fff1a8' : '#ffb52e', style: 'animation-delay:-' + (c * 0.37).toFixed(2) + 's' }, fz);
  }

  // Devuelve (o quita) el color a un dulce: sube de abajo arriba, como si se llenara
  function colorear(ro, vivo, animado) {
    if (ro.aspas) ro.aspas.forEach(function (a, k) { a.setAttribute('fill', vivo ? (k % 2 ? '#fff6ea' : '#ff2e7e') : (k % 2 ? '#6d6484' : '#3a3150')); });
    if (!ro.corte) return;
    var pon = function (p) { ro.corte.setAttribute('height', ro.alto * p); ro.corte.setAttribute('y', ro.y0 - ro.alto * p); };
    var turno = ro.turno = (ro.turno || 0) + 1;
    if (!vivo || !animado || reducido) { pon(vivo ? 1 : 0); return; }
    var t0 = performance.now();
    (function paso() { if (ro.turno !== turno) return; var p = Math.min(1, (performance.now() - t0) / 750); pon(1 - Math.pow(1 - p, 2)); if (p < 1) requestAnimationFrame(paso); })();
    setTimeout(function () { if (ro.turno === turno) pon(1); }, 900); // por si la pestaña no pinta
  }
  function construirObjetivo(o) {
    var r = radio(o);
    var gr = el('g', { class: 'objetivo', 'data-id': o.id, tabindex: 0, role: 'button' }, capas.objetivos);
    el('circle', { class: 'halo', cx: o.x, cy: o.y, r: r * 1.55, fill: 'url(#halo)' }, gr);
    if (o.tipo === 'turbina') {
      el('rect', { x: o.x - 3, y: o.y, width: 6, height: r, fill: '#e3a83b', stroke: '#2a0f52', 'stroke-width': 2 }, gr);
      var aspa = el('g', { class: 'giro' }, gr), aspas = [];
      for (var k = 0; k < 4; k++) {
        aspas[k] = el('path', { d: 'M' + o.x + ',' + o.y + ' Q' + (o.x + r * 0.15) + ',' + (o.y - r * 0.95) + ' ' + (o.x + r * 0.85) + ',' + (o.y - r * 0.75) + ' Q' + (o.x + r * 0.55) + ',' + (o.y - r * 0.2) + ' ' + o.x + ',' + o.y + 'Z',
          fill: k % 2 ? '#fff6ea' : '#ff2e7e', stroke: '#2a0f52', 'stroke-width': 2.2, 'stroke-linejoin': 'round', transform: 'rotate(' + (k * 90) + ' ' + o.x + ' ' + o.y + ')' }, aspa);
      }
      el('circle', { cx: o.x, cy: o.y, r: 6, fill: '#ffd877', stroke: '#2a0f52', 'stroke-width': 2 }, aspa);
    } else {
      var aid = 'aura-' + o.id, gra = el('linearGradient', { id: aid }, gr), ks0 = o.pide ? Object.keys(o.pide) : [o.materia];
      ks0.forEach(function (k, j) { [j, j + 1].forEach(function (q) { el('stop', { offset: Math.min(1, Math.max(0, q / ks0.length + (q === j ? 0.08 : -0.08) * (ks0.length > 1 ? 1 : 0))), 'stop-color': COLOR[k].base }, gra); }); });
      el('ellipse', { cx: o.x, cy: o.y + r * 0.86, rx: r * 1.16, ry: r * 0.3, fill: '#fff', opacity: 0.9, stroke: '#2a0f52', 'stroke-width': 2 }, gr);
      el('ellipse', { cx: o.x, cy: o.y + r * 0.82, rx: r * 0.95, ry: r * 0.2, fill: 'url(#' + aid + ')', opacity: 0.75 }, gr);
      el('circle', { class: 'aura', cx: o.x, cy: o.y - r * 0.02, r: r * 1.1, fill: 'url(#' + aid + ')', opacity: 0.3 }, gr);
      el('circle', { class: 'aura', cx: o.x, cy: o.y - r * 0.02, r: r * 1.1, fill: 'none', stroke: 'url(#' + aid + ')', 'stroke-width': 2.4, opacity: 0.95 }, gr);
      var bota = el('g', { class: 'bota' }, gr);
      el('ellipse', { cx: o.x, cy: o.y + r * 0.92, rx: r * 0.9, ry: r * 0.22, fill: '#2a0f52', opacity: 0.18 }, bota);
      // Dormido = imagen propia sin color; encima, la de color recortada: sólo se descubre al completar el pedido
      el('image', { href: 'assets/dormido/' + o.img + '.webp', x: o.x - r, y: o.y - r, width: 2 * r, height: 2 * r }, bota);
      var rid = 'color-' + o.id, corte = el('rect', { x: o.x - r - 2, y: o.y + r + 2, width: 2 * r + 4, height: 0 }, el('clipPath', { id: rid }, bota));
      el('image', { href: 'assets/' + o.img + '.webp', x: o.x - r, y: o.y - r, width: 2 * r, height: 2 * r, 'clip-path': 'url(#' + rid + ')' }, bota);
    }
    var tur = o.tipo === 'turbina', ancho = o.necesita * 14;
    var x0 = tur ? o.x + r + 14 : o.x - ancho / 2 + 7, py = tur ? o.y - (o.necesita - 1) * 7 : o.y + r + 14;
    el('rect', { x: x0 - 10, y: py - 10, width: tur ? 20 : ancho + 6, height: tur ? o.necesita * 14 + 6 : 20, rx: 10, fill: '#fff6ea', stroke: '#2a0f52', 'stroke-width': 1.8 }, gr);
    var pips = [], sab = sabores(o);
    for (var i = 0; i < o.necesita; i++) {
      pips.push(el('circle', { cx: tur ? x0 : x0 + i * 14, cy: tur ? py + i * 14 - 3 : py, r: 5.2, stroke: COLOR[sab[i]].sombra, 'stroke-width': 2 }, gr));
    }
    var icg = el('g', { transform: 'translate(' + (o.x + r * 0.72) + ',' + (o.y - r * 0.72) + ')' }, gr);
    if (o.pide) { // un icono por sabor, montados uno sobre otro
      Object.keys(o.pide).forEach(function (k, j, ks) {
        var ig = el('g', { transform: 'translate(' + (j * 15 - (ks.length - 1) * 7.5 + 4) + ',' + (j * 4 - 2) + ')' }, icg);
        el('circle', { r: 10, fill: COLOR[k].base, stroke: '#2a0f52', 'stroke-width': 2 }, ig);
        el('path', { 'fill-rule': 'evenodd', d: ICONO[k], fill: '#fff', transform: 'scale(.85)' }, ig);
      });
    } else {
      el('circle', { r: 11, fill: COLOR[o.materia].base, stroke: '#2a0f52', 'stroke-width': 2 }, icg);
      el('path', { 'fill-rule': 'evenodd', d: ICONO[o.materia], fill: '#fff', transform: 'scale(.95)' }, icg);
    }
    var di = function () { if (activo()) brinco(gr, false); vibrar(8); explicaObjetivo(o); };
    gr.addEventListener('click', di);
    gr.addEventListener('keydown', function (e) { if (e.key === 'Enter') di(); });
    R.obj[o.id] = { g: gr, pips: pips, icono: icg, vivo: null, aspas: aspas, corte: corte, y0: o.y + r + 2, alto: 2 * r + 4 };
  }

  function construirCompuerta(c) {
    var p = posCompuerta(c);
    var pos = el('g', { 'data-id': c.id, transform: 'translate(' + p.x + ',' + p.y + ')' }, capas.compuertas);
    var cerr = el('g', {}, pos), abie = el('g', {}, pos);
    var rot = Math.abs(Math.cos(p.ang)) > 0.5 ? 0 : 90;
    if (c.tipo === 'chocolate') {
      el('path', { d: 'M-12,-9 Q0,-16 12,-9 L13,8 Q4,15 -3,9 Q-9,14 -13,7Z', fill: '#6b3b22', stroke: '#3d1f10', 'stroke-width': 2 }, cerr);
      el('path', { d: 'M-6,-8 L-6,6 M2,-10 L2,7 M-12,-1 L12,-1', stroke: '#8b5534', 'stroke-width': 1.6 }, cerr);
    } else if (c.tipo === 'regaliz') {
      el('rect', { x: -15, y: -8, width: 30, height: 16, rx: 8, fill: '#fff6ea', stroke: '#2a0f52', 'stroke-width': 2, 'stroke-dasharray': '3 3', transform: 'rotate(' + rot + ')' }, cerr);
      el('path', { d: 'M0,5 L0,-2 M0,-1 C-5,-2 -6,-7 -5,-8 C-1,-8 0,-4 0,-1 M0,-2 C4,-4 6,-8 6,-9 C2,-9 0,-6 0,-2', fill: '#86c443', stroke: '#558c22', 'stroke-width': 1.4 }, cerr);
      el('rect', { x: -15, y: -7, width: 30, height: 14, rx: 7, fill: '#d8323f', stroke: '#2a0f52', 'stroke-width': 2, transform: 'rotate(' + rot + ')' }, abie);
      el('path', { d: 'M-10,-6 L-6,6 M-3,-6 L1,6 M4,-6 L8,6', stroke: '#ff8a93', 'stroke-width': 2, transform: 'rotate(' + rot + ')' }, abie);
    } else {
      el('rect', { x: -14, y: -11, width: 28, height: 28, rx: 8, fill: '#3d1f10', opacity: 0.18 }, cerr);
      el('rect', { x: -14, y: -14, width: 28, height: 28, rx: 8, fill: c.tipo === 'puente' ? 'url(#oroV)' : 'url(#caramelo)', stroke: '#2a0f52', 'stroke-width': 2.4 }, cerr);
      el('rect', { x: -10, y: -11, width: 12, height: 3, rx: 1.5, fill: '#fff', opacity: 0.75 }, cerr);
      if (c.tipo === 'puente') balanzaEn(cerr, 0, 0.5, 0.82);
      else el('path', { d: 'M0,-8 L2.4,-2.6 8,-2.2 3.7,1.5 5,7 0,4 -5,7 -3.7,1.5 -8,-2.2 -2.4,-2.6Z', fill: '#fff' }, cerr);
      el('circle', { r: 12, fill: '#6cc24a', stroke: '#2a0f52', 'stroke-width': 2.2 }, abie);
      el('ellipse', { rx: 4, ry: 2.2, cx: -3.5, cy: -5, fill: '#fff', opacity: 0.6 }, abie);
      el('path', { d: 'M-5,0 L-1.5,4 L5.5,-4', fill: 'none', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, abie);
    }
    pos.style.cursor = 'pointer';
    pos.addEventListener('click', function (e) {
      e.stopPropagation(); if (!activo()) return;
      var ab = M.compuertaAbierta(J.n, J.s, c.id); brinco(ab ? abie : cerr, !ab); vibrar(8);
      if (ab) SON.burbuja(); else { SON.toque(); avisar(TX.MOTOR[IDIOMA]['cerrado_' + c.tipo], 'zappy'); }
    });
    R.comp[c.id] = { cerr: cerr, abie: abie, abierta: null };
  }

  // Grifo de cruz: el botón central enseña el color y cuántas medidas van a salir
  function construirGrifo(g) {
    var sp = salidaGrifo(g), arriba = g.lado === 'arriba', k = mando(g);
    var cano = el('g', {}, capas.grifos);
    var tramo = 'M' + sp.base[0] + ',' + sp.base[1] + ' L' + sp.p[0] + ',' + sp.p[1];
    el('path', { d: tramo, stroke: '#2a0f52', 'stroke-width': 19, 'stroke-linecap': 'round' }, cano);
    el('path', { d: tramo, stroke: '#e89a14', 'stroke-width': 14, 'stroke-linecap': 'round' }, cano);
    el('path', { d: tramo, stroke: '#ffd447', 'stroke-width': 9, 'stroke-linecap': 'round' }, cano);
    el('path', { d: tramo, stroke: '#fff6c4', 'stroke-width': 2.6, 'stroke-linecap': 'round', transform: arriba ? 'translate(-2.5,0)' : 'translate(0,-2.8)' }, cano);
    if (!arriba) {
      el('path', { d: 'M' + k.x + ',' + k.y + ' L' + k.x + ',' + (sp.p[1] - 4), stroke: '#2a0f52', 'stroke-width': 11, 'stroke-linecap': 'round' }, cano);
      el('path', { d: 'M' + k.x + ',' + k.y + ' L' + k.x + ',' + (sp.p[1] - 4), stroke: '#ffd447', 'stroke-width': 6.4, 'stroke-linecap': 'round' }, cano);
      el('rect', { x: k.x - 8, y: sp.p[1] - 10.500, width: 16, height: 5.500, rx: 2.5, fill: 'url(#oroV)', stroke: '#2a0f52', 'stroke-width': 1.8 }, cano);
    }
    var gr = el('g', { class: 'grifo', 'data-id': g.id, tabindex: 0, role: 'button' }, capas.grifos);
    // Grande siempre que haya sitio: junto a una válvula pegada se ajusta para no montarse
    var ju = g.valvula ? juntura(g) : null, esc = ju && Math.hypot(ju.x - k.x, ju.y - k.y) < 46 ? 1.06 : 1.24;
    var per = el('g', { transform: 'translate(' + k.x + ',' + k.y + ') scale(' + esc + ')' }, gr);
    el('circle', { r: 20, fill: 'transparent' }, per);
    el('circle', { class: 'aura', r: 16 }, per);
    var bot = el('g', { class: 'perilla' }, per), cruz = el('g', { class: 'petalos' }, bot);
    [['#2a0f52', 8.6], ['#ffc933', 4.6]].forEach(function (c) { el('path', { d: 'M-9.8,-9.8 L9.8,9.8 M-9.8,9.8 L9.8,-9.8', stroke: c[0], 'stroke-width': c[1], 'stroke-linecap': 'round' }, cruz); });
    [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (q) { el('circle', { cx: q[0] * 10.4, cy: q[1] * 10.4, r: 4.2, fill: 'url(#oroBola)', stroke: '#2a0f52', 'stroke-width': 1.8 }, cruz); });
    el('circle', { r: 12.8, fill: '#2a0f52' }, bot); el('circle', { r: 11.2, fill: 'url(#oroBola)' }, bot);
    var domo = el('circle', { class: 'domo', r: 9.4, stroke: '#2a0f52', 'stroke-width': 1.5 }, bot);
    el('ellipse', { rx: 4.8, ry: 2.4, cx: -1.500, cy: -5.4, fill: '#fff', opacity: 0.75, transform: 'rotate(-14)' }, bot);
    var num = el('text', { class: 'cuanto', y: 5.2, 'text-anchor': 'middle' }, bot);
    var ico = el('path', { 'fill-rule': 'evenodd', d: arriba ? ICONO.V : 'M0,-5 C2,-2 3.400,0 3.400,1.600 A3.400,3.400 0 0 1 -3.400,1.600 C-3.400,0 -2,-2 0,-5Z', fill: '#fff', transform: arriba ? 'scale(.62)' : 'translate(0,.8)' }, bot);
    R.grifo[g.id] = { g: gr, per: per, bot: bot, domo: domo, num: num, ico: ico };
    if (J.n.id <= 3) etiqueta(k.x + (g.sale === 'izq' ? -12 : 12), k.y - 25, T(arriba ? 'chimenea' : 'grifo'));
    gr.addEventListener('click', function (e) { e.stopPropagation(); abrir(g.id); });
    gr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(g.id); } });
    if (g.valvula) construirValvula(g);
  }
  // Válvula: flecha verde = tubo abierto; tapón rojo = tubo cerrado
  function construirValvula(g) {
    var j = juntura(g), cerca = 99;
    (J.n.compuertas || []).forEach(function (c) { var p = posCompuerta(c); cerca = Math.min(cerca, Math.hypot(p.x - j.x, p.y - j.y)); });
    var vv = el('g', { class: 'valvula', 'data-id': 'v-' + g.id, tabindex: 0, role: 'button', transform: 'translate(' + j.x + ',' + j.y + ')' + ' scale(' + (cerca < 34 ? 0.84 : Math.hypot(mando(g).x - j.x, mando(g).y - j.y) > 50 ? 1.2 : 1) + ')' }, capas.grifos);
    el('circle', { r: 20, fill: 'transparent' }, vv);
    var tapones = j.dir.map(function (a) {
      var t = el('g', { class: 'tapon', transform: 'rotate(' + (a * 180 / Math.PI).toFixed(1) + ') translate(21,0)' }, vv), ti = el('g', { class: 'tapon-in' }, t);
      el('rect', { x: -4, y: -9.5, width: 8, height: 19, rx: 3.6, fill: '#ff2b3d', stroke: '#2a0f52', 'stroke-width': 2 }, ti);
      el('path', { d: 'M0,-5 L0,5', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, ti);
      return t;
    });
    var cu = el('g', { class: 'cuerpo-valv' }, vv);
    el('circle', { r: 16.500, cy: 2.5, fill: '#12033a', opacity: 0.35 }, cu);
    el('circle', { r: 15.6, fill: '#2a0f52' }, cu); el('circle', { r: 13.8, fill: 'url(#oroBola)' }, cu);
    for (var q = 0; q < 8; q++) el('circle', { cx: 11.7 * Math.cos(q * Math.PI / 4 + 0.39), cy: 11.7 * Math.sin(q * Math.PI / 4 + 0.39), r: 1.1, fill: '#8f520a' }, cu);
    el('circle', { r: 9.6, fill: '#451a94', stroke: '#2a0f52', 'stroke-width': 1.6 }, cu);
    var rotor = el('g', { class: 'rotor' }, cu);
    el('path', { d: 'M-8,-4.200 L6,-4.200 L6,-10.500 L21,0 L6,10.500 L6,4.200 L-8,4.200 Q-10,0 -8,-4.200Z', fill: 'url(#abierto)', stroke: '#2a0f52', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, rotor);
    el('path', { d: 'M-5.500,-1.700 L7.500,-1.700 L8,-5.600 L14.500,-1', fill: 'none', stroke: '#fff', 'stroke-opacity': 0.75, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, rotor);
    el('circle', { r: 3.6, fill: 'url(#oroBola)', stroke: '#2a0f52', 'stroke-width': 1.5 }, cu);
    vv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); girarValvula(g.id); } });
    R.valv[g.id] = { g: vv, cu: cu, rotor: rotor, tapones: tapones, ang: null };
    if (J.n.id <= 3) { var libre = j.dir.some(function (a) { return Math.cos(a) > 0.7; }) ? -1 : 1; etiqueta(j.x + libre * 38, j.y + 4, T('valvula')); }
  }
  // Rebote al tocar cualquier pieza (o sacudida si no puede hacer lo que se le pide)
  function brinco(e, no) {
    if (!e || reducido) return;
    e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
    e.animate(no ? [{ transform: 'none' }, { transform: 'translateX(-4px) rotate(-7deg)' }, { transform: 'translateX(4px) rotate(7deg)' }, { transform: 'translateX(-3px) rotate(-4deg)' }, { transform: 'none' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(.84,.8)', offset: 0.2 }, { transform: 'scale(1.14,1.18)', offset: 0.5 }, { transform: 'scale(.97)', offset: 0.78 }, { transform: 'scale(1)' }], { duration: no ? 360 : 460, easing: 'ease-out' });
  }
  // Qué saldría ahora mismo por un grifo: sabor y número exacto de medidas
  function previa(g) {
    var r = M.aplicar(J.n, J.s, { t: 'g', g: g.id, r: J.valv[g.id] || 0 });
    return r.ok ? { m: r.ev[0].m, n: r.ev[0].n || r.ev[0].disuelto || 0 } : null;
  }
  function pintarPrevia(g) {
    var ref = R.grifo[g.id], act = J.valv[g.id] || 0, p = J.fin ? null : previa(g); if (!ref) return;
    ref.g.classList.toggle('lista', !!p);
    ref.domo.setAttribute('fill', p ? COLOR[p.m].base : '#9181b8');
    ref.num.textContent = p && p.n ? p.n : ''; ref.ico.style.display = p && p.n ? 'none' : '';
    ref.g.setAttribute('aria-label', T(g.lado === 'arriba' ? 'chimenea_aria' : 'grifo_aria', vars(nombreVasija(vasija(g.de)))) + (p && p.n ? '. ' + T('previa_aria', { n: p.n, m: matNombre(p.m), d: nombreDestino(g.rutas[act].a) }) : ''));
    R.rutas[g.id].forEach(function (tg, i) {
      var si = i === act && !!p; tg.classList.toggle('lista', si);
      if (si) { tg.style.setProperty('--fl', COLOR[p.m].base); tg.style.setProperty('--fs', COLOR[p.m].sombra); }
    });
  }

  // Rótulo pequeño sobre el tablero (sólo en los primeros niveles, para aprender los nombres)
  function etiqueta(x, y, txt) {
    el('text', { class: 'rotulo', x: x, y: y, 'text-anchor': 'middle', 'pointer-events': 'none' }, capas.grifos).textContent = txt;
  }

  // Ajusta el encuadre al contenido del nivel para aprovechar toda la mesa
  function encuadrar() {
    // Se mide sin la animación de entrada (las piezas aún encogidas darían un encuadre más pequeño)
    var ent = SVG.classList.contains('entrada'); if (ent) SVG.classList.remove('entrada');
    var b = { x1: 1e9, y1: 1e9, x2: -1e9, y2: -1e9 };
    ['cables', 'tubos', 'objetivos', 'compuertas', 'vasijas', 'grifos'].forEach(function (k) {
      medir(capas[k], 0, 0);
    });
    // Sólo cuentan las piezas visibles: lo recortado dentro del vidrio y las piezas auxiliares aparcadas en (0,0) inflarían el encuadre
    function medir(g, dx, dy) {
      for (var i = 0; i < g.children.length; i++) {
        var e = g.children[i]; if (!e.getBBox || e.getAttribute('clip-path') || e.tagName === 'defs') continue;
        var t = e.transform.baseVal.consolidate(), mx = t ? t.matrix : null;
        if (e.tagName === 'g' && (!mx || (mx.a === 1 && mx.d === 1 && !mx.b))) { medir(e, dx + (mx ? mx.e : 0), dy + (mx ? mx.f : 0)); continue; }
        var bb = e.getBBox(); if (!bb.width && !bb.height) continue;
        var p = [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (q) { var x = bb.x + q[0] * bb.width, y = bb.y + q[1] * bb.height; return mx ? [mx.a * x + mx.c * y + mx.e + dx, mx.b * x + mx.d * y + mx.f + dy] : [x + dx, y + dy]; });
        if (Math.abs((p[0][0] + p[3][0]) / 2) < 6 && Math.abs((p[0][1] + p[3][1]) / 2) < 6) continue;
        p.forEach(function (q) { b.x1 = Math.min(b.x1, q[0]); b.y1 = Math.min(b.y1, q[1]); b.x2 = Math.max(b.x2, q[0]); b.y2 = Math.max(b.y2, q[1]); });
      }
    }
    var m = 14, y1 = b.y1 - m - 6;
    SVG.setAttribute('viewBox', [b.x1 - m, y1, b.x2 - b.x1 + 2 * m, b.y2 - y1 + m].join(' '));
    if (ent) SVG.classList.add('entrada');
  }

  // ───────────────────────── Capas sorpresa ─────────────────────────
  // Lo que queda en medio de un recipiente se tapa con «?» hasta que asoma arriba o en el fondo. Es sólo presentación:
  // el motor conoce todas las capas. Lo descubierto se recuerda al reintentar y estos niveles nunca cuestan vidas.
  var SORPRESA = [18, 27, 31, 37, 43, 49, 53, 58, 64, 71, 75, 85, 91, 99, 104, 109, 114, 117];
  function esSorpresa(n) { return n.modo === 'infinito' ? n.k % 4 === 3 : n.modo ? false : SORPRESA.indexOf(n.id) >= 0; }
  function taparCapas() { // oc[vasija][i] = número de capa tapada, o -1 si está a la vista
    J.oc = {}; if (!J.sabidas) J.sabidas = {};
    if (!esSorpresa(J.n) || J.guia) return;
    J.n.vasijas.forEach(function (v) { if (v.forma !== 'alambique' && v.forma !== 'capsula') J.oc[v.id] = J.s.v[v.id].map(function (m, i) { return J.sabidas[v.id + i] ? -1 : i; }); });
    destaparExtremos(J.s, true);
  }
  function destaparExtremos(s, callado) {
    Object.keys(J.oc).forEach(function (id) {
      var oc = J.oc[id], c = s.v[id], ver = function (i) { if (oc[i] < 0) return; J.sabidas[id + oc[i]] = 1; oc[i] = -1; if (!callado) J.nuevas.push([id, i, c[i]]); };
      for (var a = 0; a < c.length && c[a] === c[0]; a++) ver(a);
      for (var b = c.length - 1; b >= 0 && c[b] === c[c.length - 1]; b--) ver(b);
    });
  }
  // Tras un movimiento, cada capa conserva su tapa aunque cambie de altura
  function moverTapas(antes, ahora, acc) {
    J.nuevas = [];
    var gr = acc.t === 'g' ? M.index(J.n).grifo[acc.g] : null;
    Object.keys(J.oc).forEach(function (id) {
      var a = antes.v[id], b = ahora.v[id], oc = J.oc[id], fondo = gr && gr.de === id && gr.lado !== 'arriba', d = a.length - b.length;
      if (a.join('') === b.join('')) return;
      if (d > 0 && fondo && terminaCon(a, b)) oc = oc.slice(d);
      else if (d > 0 && empiezaCon(a, b)) oc = oc.slice(0, b.length);
      else if (d < 0 && empiezaCon(b, a)) while (oc.length < b.length) oc.push(-1);
      else oc = b.map(function () { return -1; });
      J.oc[id] = oc;
    });
    destaparExtremos(ahora);
  }
  function celebrarNuevas() {
    (J.nuevas || []).forEach(function (q, k) {
      var v = vasija(q[0]), G = geom(v), y = v.y - 5 - (q[1] + 0.5) * G.u, p = enPantalla(v.x, y);
      setTimeout(function () { MAGIA.aro(p.x, p.y, COLOR[q[2]].base, 30, 420, 6); MAGIA.chispas(p.x, p.y, [COLOR[q[2]].base, '#fff'], 10, 150, 700); tono(660 + 110 * k, 0.12, 'triangle', 0.06); vibrar(10); }, k * 90);
    });
    J.nuevas = [];
  }

  // ───────────────────────── Actualización incremental ─────────────────────────
  function dibujarCapas(v, lista, cont, desde) {
    vaciar(cont);
    var G = geom(v), baseY = v.y - 5, grupos = [], X = G.izq - 36, W = G.w + 72;
    var nuevas = desde !== undefined ? lista.length - desde : 0, dl = duracionLlenado;
    var oc = (J && J.oc && J.oc[v.id]) || [];
    lista.forEach(function (m, i) {
      var y = baseY - (i + 1) * G.u, col = COLOR[m];
      var cg = el('g', {}, cont);
      if (oc[i] >= 0) { // capa sorpresa: papel de regalo con «?»
        el('rect', { x: X, y: y, width: W, height: G.u + 0.8, fill: 'url(#sorpresa)' }, cg);
        el('rect', { x: X, y: y, width: W, height: 1.4, fill: '#fff', opacity: 0.55 }, cg);
        el('text', { x: v.x, y: y + G.u / 2 + G.u * 0.3, 'text-anchor': 'middle', 'font-family': 'Lilita One, sans-serif', 'font-size': G.u * 0.82, fill: '#ffe14a', stroke: '#2a0f52', 'stroke-width': 2.6, 'paint-order': 'stroke' }, cg).textContent = '?';
        grupos.push(cg); return;
      }
      el('rect', { x: X, y: y, width: W, height: G.u + 0.8, fill: 'url(#gm-' + m + ')' }, cg);
      if (i > 0 && lista[i - 1] !== m && !(oc[i - 1] >= 0)) el('rect', { x: X, y: y + G.u - 1, width: W, height: 1.6, fill: COLOR[lista[i - 1]].sombra, opacity: 0.45 }, cg);
      if (m === 'V') el('circle', { class: 'burbuja-vapor', cx: v.x - 8 + (i % 2) * 14, cy: y + G.u / 2, r: 2.4, fill: '#fff', style: 'animation-delay:' + (i * 0.3) + 's' }, cg);
      if (i === lista.length - 1 || lista[i + 1] !== m) {
        el('rect', { x: X, y: y, width: W, height: 3.6, fill: col.luz, opacity: 0.95 }, cg);
        if (i === lista.length - 1) el('rect', { x: X, y: y - 0.4, width: W, height: 1.2, fill: '#fff', opacity: 0.7 }, cg);
      }
      el('path', { 'fill-rule': 'evenodd', d: ICONO[m], fill: m === 'V' ? '#9c7fd0' : '#fff', 'fill-opacity': 0.85, stroke: 'rgba(0,0,0,.16)', transform: 'translate(' + v.x + ',' + (y + G.u / 2) + ') scale(' + (G.u / 27) + ')' }, cg);
      if (desde !== undefined && i >= desde) {
        cg.setAttribute('class', 'capa-nueva');
        if (dl) { var paso = dl / Math.max(1, nuevas); cg.style.animationDuration = paso + 'ms'; cg.style.animationDelay = ((i - desde) * paso) + 'ms'; cg.style.animationTimingFunction = 'linear'; }
        else cg.style.animationDelay = ((i - desde) * 0.05) + 's';
      }
      grupos.push(cg);
    });
    return grupos;
  }
  function empiezaCon(a, b) { if (b.length > a.length) return false; for (var i = 0; i < b.length; i++) if (a[i] !== b[i]) return false; return true; }
  function terminaCon(a, b) { if (b.length > a.length) return false; var d = a.length - b.length; for (var i = 0; i < b.length; i++) if (a[d + i] !== b[i]) return false; return true; }

  function actualizarVasija(v, s, animar) {
    var ref = R.vas[v.id], antes = ref.capas, ahora = s.v[v.id];
    var tapas = ((J.oc && J.oc[v.id]) || []).map(function (k) { return k >= 0 ? 1 : 0; }).join('');
    if (antes && antes.join('') === ahora.join('') && ref.tapas !== tapas) dibujarCapas(v, ahora, ref.contenido);
    ref.tapas = tapas;
    if (!antes || antes.join('') !== ahora.join('')) {
      var G = geom(v);
      if (!animar || !antes || reducido) dibujarCapas(v, ahora, ref.contenido);
      else if (empiezaCon(ahora, antes)) dibujarCapas(v, ahora, ref.contenido, antes.length); // entra por arriba
      else if (empiezaCon(antes, ahora)) { // sale por arriba: la parte que se va se encoge
        dibujarCapas(v, ahora, ref.contenido);
        var idas = dibujarCapas(v, antes, ref.fantasma).slice(ahora.length);
        dibujarCapas(v, [], ref.fantasma);
        var fg = el('g', {}, ref.fantasma);
        idas.forEach(function (x) { fg.appendChild(x); });
        fg.style.transformBox = 'fill-box'; fg.style.transformOrigin = '50% 100%';
        fg.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { duration: duracionLlenado || 260, easing: duracionLlenado ? 'linear' : 'ease-in', fill: 'forwards' })
          .onfinish = function () { vaciar(ref.fantasma); };
      } else if (terminaCon(antes, ahora)) { // sale por el fondo: lo de arriba baja
        dibujarCapas(v, ahora, ref.contenido);
        var k = antes.length - ahora.length;
        ref.contenido.animate([{ transform: 'translateY(' + (-k * G.u) + 'px)' }, { transform: 'translateY(0)' }], { duration: Math.max(320, duracionLlenado || 0), easing: 'cubic-bezier(.5,0,.4,1.3)' });
      } else { // reacción o reordenación: aparecen las capas que cambian
        var desde = 0; while (desde < antes.length && desde < ahora.length && antes[desde] === ahora[desde]) desde++;
        dibujarCapas(v, ahora, ref.contenido, desde);
      }
      ref.capas = ahora.slice();
    }
    ref.sello.style.display = s.sello[v.id] ? '' : 'none';
    if (v.bascula) {
      var activa = M.basculaActiva(J.n, s, v.id);
      var pesoAhora = M.peso(ahora), um2 = v.bascula.umbral;
      ref.badgeRect.setAttribute('fill', activa ? '#6cc24a' : '#fff6ea');
      if (ref.badgePips) ref.badgePips.forEach(function (c, q) {
        c.setAttribute('fill', q < pesoAhora ? (activa ? '#fff' : '#e3a83b') : '#fff');
        c.setAttribute('stroke', activa ? '#3f8e26' : '#a8691c');
      });
      else { ref.badgeTxt.setAttribute('fill', activa ? '#fff' : '#2a0f52'); ref.badgeTxt.textContent = pesoAhora + '/' + um2; }
      if (animar && ref.pesoVisto !== undefined && ref.pesoVisto !== pesoAhora && !reducido) {
        ref.badgeRect.style.transformBox = 'fill-box'; ref.badgeRect.style.transformOrigin = 'center';
        ref.badgeRect.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
      }
      ref.pesoVisto = pesoAhora;
    }
    ref.g.setAttribute('aria-label', nombreVasija(v) + ': ' + (ahora.length ? ahora.map(function (m, i) { return J.oc && J.oc[v.id] && J.oc[v.id][i] >= 0 ? T('sorpresa_1') : matNombre(m); }).join(', ') : T('vacio')) + '. ' + T('capacidad', { n: v.cap }));
  }

  function actualizarSeleccion() {
    if (!R) return;
    J.n.vasijas.forEach(function (v) {
      var g = R.vas[v.id].g, apto = false, elegido = J.sel === v.id;
      if (J.sel !== null && !elegido) apto = M.trasvasar(J.n, J.s, J.sel, v.id).ok;
      g.classList.toggle('sel', elegido);
      g.classList.toggle('apto', apto);
      g.classList.toggle('no-apto', J.sel !== null && !elegido && !apto);
    });
  }

  function actualizarValvula(gid) {
    var rv = R.valv[gid]; if (!rv) return;
    var g = M.index(J.n).grifo[gid], act = J.valv[gid], dir = juntura(g).dir, ang = dir[act] * 180 / Math.PI;
    if (rv.ang !== null) { while (ang - rv.ang > 180) ang -= 360; while (ang - rv.ang < -180) ang += 360; }
    rv.ang = ang;
    rv.rotor.style.transform = 'rotate(' + ang + 'deg)';
    rv.g.setAttribute('aria-label', T('valvula_aria', { d: nombreDestino(g.rutas[act].a) }));
    rv.tapones.forEach(function (t, i) { t.classList.toggle('puesto', Math.cos(dir[i] - dir[act]) < 0.9); });
    R.rutas[gid].forEach(function (tg, i) { tg.classList.toggle('tubo-inactivo', act !== i); });
    var abierta = R.rutas[gid][act]; if (abierta.parentNode.lastChild !== abierta) abierta.parentNode.appendChild(abierta); // el tramo común se ve abierto
    pintarPrevia(g);
  }
  // Cartelito junto a una pieza, siempre dentro del tablero
  function cartel(x, y, txt, cls, m) {
    var mesa = $('mesa'), ya = mesa.querySelector('.cartel.' + cls); if (ya) ya.remove();
    var pt = SVG.createSVGPoint(); pt.x = x; pt.y = y; var p = pt.matrixTransform(SVG.getScreenCTM()), b = mesa.getBoundingClientRect();
    var d = document.createElement('div'); d.className = 'cartel ' + cls; d.innerHTML = (m ? '<i style="background:' + COLOR[m].base + '">' + iconoMateria(m, 11) + '</i>' : '') + '<span></span>'; d.lastChild.textContent = txt; mesa.appendChild(d);
    var w = d.offsetWidth / 2 + 16; d.style.left = Math.max(w, Math.min(b.width - w, p.x - b.left)) + 'px'; d.style.top = Math.max(34, p.y - b.top) + 'px';
    setTimeout(function () { d.remove(); }, 1700);
  }
  // Al girar: rebote, luz que recorre el tubo abierto y el destino se enciende
  function destelloRuta(gid) {
    var g = M.index(J.n).grifo[gid], i = J.valv[gid], rv = R.valv[gid], j = juntura(g), dest = g.rutas[i].a;
    brinco(rv.cu, false); vibrar(14);
    var zd = zona(dest); cartel(zd.x, zd.y + 14, T('valvula_a', { d: nombreDestino(dest) }), 'abre');
    if (reducido) { anillo(dest, '#5fe82b', false); return; }
    var pts = puntosRuta(g, i), L = largo(pts), t0 = performance.now(), dur = Math.max(300, (L - j.t) * 1.5), nivel = J.n;
    var luz = el('g', { 'pointer-events': 'none' }, capas.fx);
    el('circle', { r: 10, fill: '#b6ff6b', opacity: 0.45 }, luz); el('circle', { r: 5.500, fill: '#fff' }, luz);
    (function paso(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / dur)), p = alPaso(pts, j.t + (L - j.t) * k);
      luz.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')');
      if (!J || J.n !== nivel || !luz.isConnected) { luz.remove(); return; }
      if (k < 1) requestAnimationFrame(paso);
      else { luz.remove(); anillo(dest, '#5fe82b', false); var pz = R.obj[dest] ? R.obj[dest].g : R.vas[dest] && R.vas[dest].cuerpo; if (R.obj[dest]) brinco(pz, false); }
    })(t0);
  }

  function actualizar(prev, animar) {
    var s = J.s, n = J.n;
    n.vasijas.forEach(function (v) { actualizarVasija(v, s, animar); });
    actualizarSeleccion();
    (n.grifos || []).forEach(function (g) { if (g.valvula) actualizarValvula(g.id); else pintarPrevia(g); });
    (n.compuertas || []).forEach(function (c) {
      var rc = R.comp[c.id], ab = M.compuertaAbierta(n, s, c.id);
      if (rc.abierta === ab) return;
      rc.cerr.style.display = ab ? 'none' : '';
      rc.abie.style.display = ab ? '' : 'none';
      if (animar && rc.abierta !== null && !reducido) {
        (ab ? rc.abie : rc.cerr).animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
      }
      rc.abierta = ab;
    });
    R.cables.forEach(function (c) { c.el.setAttribute('opacity', M.compuertaAbierta(n, s, c.comp) ? 0.22 : 0.6); });
    (n.objetivos || []).forEach(function (o) {
      var ro = R.obj[o.id], vivo = !!s.hecho[o.id];
      var sab = sabores(o), visto = {};
      ro.pips.forEach(function (p, i) { var k = sab[i]; visto[k] = (visto[k] || 0) + 1; var lleno = o.pide ? visto[k] <= s.tiene[o.id][k] : i < s.tiene[o.id]; p.setAttribute('fill', lleno ? COLOR[k].base : '#fff'); });
      ro.g.classList.toggle('casi', !vivo && M.recibido(o, s) > 0 && o.necesita - M.recibido(o, s) === 1);
      if (ro.vivo !== vivo) { ro.g.classList.toggle('vivo', vivo); ro.icono.style.display = vivo ? 'none' : ''; colorear(ro, vivo, ro.vivo === false); ro.vivo = vivo; }
      ro.g.setAttribute('aria-label', T('objetivo_aria', { o: nombreObj(o), a: M.recibido(o, s), b: o.necesita, m: o.pide ? listaSabores(o) : matNombre(o.materia) }));
    });
    var quedan = J.max ? Math.max(0, J.max - J.movs) : 0, pocos = !!J.max && quedan <= 2 && !J.fin;
    $('t-movs').querySelector('span').textContent = quedan;
    $('t-movs').classList.toggle('pocos', pocos); $('pantalla-nivel').classList.toggle('tension', pocos && J.movs > 0);
    $('mostrador').classList.toggle('sin-cuenta', !J.max);
    if (!J.fin) animoClientes(pocos && J.movs ? 'nervioso' : null);
    pintarEstrellasNivel();
    pintarObjetivos();
  }

  function nombreVasija(v) {
    if (v.nombre) {
      var nm = IDIOMA === 'en' && EN[J.n.id].nombres[v.id] ? EN[J.n.id].nombres[v.id] : v.nombre;
      return IDIOMA === 'en' ? 'the ' + nm : 'la ' + nm.toLowerCase();
    }
    var mismos = J.n.vasijas.filter(function (x) { return x.forma === v.forma && !x.nombre; });
    var base = IDIOMA === 'en' ? 'the ' + T('f_' + v.forma) : (v.forma === 'capsula' ? 'la ' : 'el ') + T('f_' + v.forma);
    if (mismos.length < 2) return base;
    var orden = mismos.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    var i = orden.indexOf(v);
    var pos = orden.length === 2 ? (i === 0 ? T('pos_izq') : T('pos_der')) : (i === 0 ? T('pos_izq') : i === orden.length - 1 ? T('pos_der') : T('pos_centro'));
    return base + ' ' + pos;
  }
  function de(t) { return IDIOMA === 'en' ? 'of ' + t : (t.indexOf('el ') === 0 ? 'del ' + t.slice(3) : 'de ' + t); }
  function a_(t) { return IDIOMA === 'en' ? 'to ' + t : (t.indexOf('el ') === 0 ? 'al ' + t.slice(3) : 'a ' + t); }
  function nombreDestino(id) {
    var v = vasija(id); if (v) return nombreVasija(v);
    return nombreObj(objetivo(id)).replace(/^El /, 'el ').replace(/^La /, 'la ').replace(/^The /, 'the ');
  }
  function vars(o, d) { return { o: o, d: d || '', de_o: de(o), a_d: d ? a_(d) : '' }; }
  // Mensaje del motor en el idioma activo
  function motivoTexto(res) {
    var tpl = TX.MOTOR[IDIOMA][res.codigo];
    if (!tpl) return res.motivo;
    var dt = res.datos || {};
    return tpl.replace('{o}', dt.obj ? nombreObj(objetivo(dt.obj)) : '').replace('{m}', dt.m ? matNombre(dt.m) : '');
  }

  // ───────────────────────── Interacción: tocar y arrastrar ─────────────────────────
  var arrastre = null;
  function puntoSVG(cx, cy) {
    var pt = SVG.createSVGPoint(); pt.x = cx; pt.y = cy;
    return pt.matrixTransform(SVG.getScreenCTM().inverse());
  }
  function vasijaBajo(cx, cy) {
    var e = document.elementFromPoint(cx, cy), v = e && e.closest ? e.closest('.vasija') : null;
    return v ? v.getAttribute('data-id') : null;
  }
  function puedeSerOrigen(id) { var v = vasija(id); return v.forma !== 'capsula' && J.s.v[id].length > 0; }
  function activo() { return J && !J.fin && $('dialogo').hidden && $('modal').hidden; }

  function centroCuerpo(id) { var v = vasija(id), G = geom(v); return { x: v.x, y: G.top + G.h / 2 }; }
  // Devuelve un recipiente a su sitio con un pequeño rebote
  function volverACasa(id) {
    var ref = R && R.vas[id], c = ref && ref.cuerpo; if (!c) return;
    var desde = c.style.transform, nd = ref.nivel.style.transform;
    c.classList.remove('arrastrado'); c.style.pointerEvents = '';
    c.style.transform = ''; ref.nivel.style.transform = '';
    if (desde && !reducido) {
      c.animate([{ transform: desde }, { transform: 'translate(0,0) rotate(0deg) scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      if (nd) ref.nivel.animate([{ transform: nd }, { transform: 'rotate(0deg)' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      setTimeout(function () { chapoteo(ref); }, 380);
    }
  }
  // Pequeño vaivén de la superficie del líquido al frenar
  function chapoteo(ref) {
    if (reducido || !ref || !ref.nivel) return;
    ref.nivel.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(6deg)', offset: 0.25 }, { transform: 'rotate(-3.5deg)', offset: 0.55 }, { transform: 'rotate(1.5deg)', offset: 0.8 }, { transform: 'rotate(0deg)' }], { duration: 900, easing: 'ease-out' });
  }
  function anguloRuta(g, i) { return juntura(g).dir[i]; }

  $('mesa').addEventListener('pointerdown', function (e) {
    if (!activo() || !SVG) return;
    J.ultimaAccion = Date.now();
    var vv = e.target.closest && e.target.closest('.valvula');
    if (vv) { arrastre = { valv: vv.getAttribute('data-id').slice(2), x: e.clientX, y: e.clientY, pid: e.pointerId, movido: false }; return; }
    var g = e.target.closest && e.target.closest('.vasija');
    if (!g) return;
    arrastre = { id: g.getAttribute('data-id'), x: e.clientX, y: e.clientY, pid: e.pointerId, movido: false, sobre: null, ang: 0 };
  });
  window.addEventListener('pointermove', function (e) {
    if (!arrastre || e.pointerId !== arrastre.pid) return;
    var a = arrastre;
    // Válvula: se gira arrastrando alrededor de ella
    if (a.valv) {
      if (!a.movido && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 10) return;
      a.movido = true;
      var gv = M.index(J.n).grifo[a.valv], p0 = puntoSVG(e.clientX, e.clientY);
      var ang = Math.atan2(p0.y - juntura(gv).y, p0.x - juntura(gv).x), mejor = J.valv[a.valv], dmin = 9;
      gv.rutas.forEach(function (_, i) { var d = Math.abs(Math.atan2(Math.sin(ang - anguloRuta(gv, i)), Math.cos(ang - anguloRuta(gv, i)))); if (d < dmin) { dmin = d; mejor = i; } });
      if (mejor !== J.valv[a.valv]) elegirRuta(a.valv, mejor);
      return;
    }
    if (!a.movido) {
      if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < 8) return;
      if (!puedeSerOrigen(a.id)) {
        var vr = vasija(a.id); arrastre = null;
        rechazar(vr.forma === 'capsula' ? T('capsula_sin_boca') : T('vacio_origen'), [a.id]);
        return;
      }
      a.movido = true;
      a.inicio = puntoSVG(a.x, a.y); a.ultX = a.inicio.x;
      J.sel = a.id; actualizarSeleccion(); SON.coger();
      var c0 = R.vas[a.id].cuerpo; c0.classList.add('arrastrado'); c0.style.pointerEvents = 'none';
    }
    var p = puntoSVG(e.clientX, e.clientY), dx = p.x - a.inicio.x, dy = p.y - a.inicio.y;
    var sobre = vasijaBajo(e.clientX, e.clientY);
    if (sobre === a.id) sobre = null;
    var objetivoAng = Math.max(-14, Math.min(14, (p.x - a.ultX) * 2.2));
    if (sobre && R.vas[sobre].g.classList.contains('apto')) objetivoAng = vasija(sobre).x >= centroCuerpo(a.id).x + dx ? 32 : -32;
    a.ang += (objetivoAng - a.ang) * 0.35; a.ultX = p.x; a.dx = dx; a.dy = dy;
    R.vas[a.id].cuerpo.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + (dy - 12).toFixed(1) + 'px) rotate(' + a.ang.toFixed(1) + 'deg) scale(1.06)';
    R.vas[a.id].nivel.style.transform = 'rotate(' + (-a.ang * 0.85).toFixed(1) + 'deg)';
    if (sobre !== a.sobre) {
      if (a.sobre) R.vas[a.sobre].g.classList.remove('sobre');
      if (sobre) { R.vas[sobre].g.classList.add('sobre'); if (R.vas[sobre].g.classList.contains('apto')) SON.burbuja(); }
      a.sobre = sobre;
    }
  });
  function terminarArrastre(e, cancelado) {
    if (!arrastre || (e && e.pointerId !== arrastre.pid)) return;
    var a = arrastre; arrastre = null;
    if (a.valv) { if (!a.movido && !cancelado) girarValvula(a.valv); return; }
    if (a.sobre) R.vas[a.sobre].g.classList.remove('sobre');
    if (cancelado) { if (a.movido) { volverACasa(a.id); J.sel = null; actualizarSeleccion(); } return; }
    if (!a.movido) { tocarVasija(a.id); return; }
    J.sel = null; actualizarSeleccion();
    if (a.sobre) { ejecutar({ t: 'v', a: a.id, b: a.sobre }); return; }
    // Soltado sobre una dona: se explica cómo se alimentan
    var bajo = document.elementFromPoint(e.clientX, e.clientY), ob = bajo && bajo.closest && bajo.closest('.objetivo');
    if (ob) avisar(T('donas_tubos'), 'zappy');
    SON.soltar(); volverACasa(a.id);
  }
  window.addEventListener('pointerup', function (e) { terminarArrastre(e, false); });
  window.addEventListener('pointercancel', function (e) { terminarArrastre(e, true); });

  function tocarVasija(id) {
    if (!activo()) return;
    var v = vasija(id);
    if (J.sel === null) {
      if (v.forma === 'capsula') { rechazar(T('capsula_sin_boca'), [id]); return; }
      if (!J.s.v[id].length) { rechazar(T('vacio_origen'), [id]); return; }
      J.sel = id; SON.toque(); actualizarSeleccion();
      return;
    }
    if (J.sel === id) { J.sel = null; actualizarSeleccion(); return; }
    var origen = J.sel; J.sel = null; actualizarSeleccion();
    ejecutar({ t: 'v', a: origen, b: id });
  }
  function abrir(idGrifo) {
    if (!activo()) return;
    if (J.sel !== null) { J.sel = null; actualizarSeleccion(); }
    var rg = R.grifo[idGrifo], puede = !!previa(M.index(J.n).grifo[idGrifo]);
    if (rg) {
      brinco(rg.bot, !puede && !J.ocupado); vibrar(puede ? 16 : [10, 30, 10]);
      if (puede && !reducido) {
        rg.g.classList.add('abriendo'); setTimeout(function () { rg.g.classList.remove('abriendo'); }, 700);
        var on = el('circle', { r: 13, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'pointer-events': 'none' }, rg.per);
        on.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }); setTimeout(function () { on.remove(); }, 440);
      }
    }
    ejecutar({ t: 'g', g: idGrifo, r: null });
  }
  function girarValvula(idGrifo) {
    if (!activo()) return;
    var g = M.index(J.n).grifo[idGrifo];
    J.valv[idGrifo] = (J.valv[idGrifo] + 1) % g.rutas.length;
    SON.valvula(); actualizarValvula(idGrifo); destelloRuta(idGrifo);
    comprobarGuiaValvula();
  }
  function elegirRuta(idGrifo, i) {
    if (!activo() || J.valv[idGrifo] === i) return;
    J.valv[idGrifo] = i; SON.valvula(); actualizarValvula(idGrifo); destelloRuta(idGrifo);
    comprobarGuiaValvula();
  }
  function rechazar(msg, foco) {
    SON.error(); avisar(msg, 'zippy');
    if (J && ++J.errores % 3 === 1) frase('uy');
    (foco || []).forEach(function (id) {
      anillo(id, '#ff2e7e', false);
      var e = vasija(id) && R.vas[id].g;
      if (e) { e.classList.remove('temblor'); void e.getBoundingClientRect(); e.classList.add('temblor'); setTimeout(function () { e.classList.remove('temblor'); }, 420); }
    });
  }

  // Ejecuta una acción; si hay una animación en curso, la deja en cola y la hace al terminar
  function ejecutar(acc) {
    if (J.ocupado) { if (J.pendiente && J.pendiente.t === 'v' && J.pendiente.a !== acc.a) volverACasa(J.pendiente.a); J.pendiente = acc; return; }
    J.ultimaAccion = Date.now();
    if (acc.t === 'g' && acc.r === null) acc = { t: 'g', g: acc.g, r: J.valv[acc.g] || 0 };
    var bloqueo = guiaBloquea(acc);
    if (bloqueo) { J.pendiente = null; if (acc.t === 'v') volverACasa(acc.a); rechazar(bloqueo, (pasoGuia() || {}).foco); return; }
    var res = M.aplicar(J.n, J.s, acc);
    if (!res.ok) { if (acc.t === 'v') volverACasa(acc.a); rechazar(motivoTexto(res), res.foco); return siguientePendiente(); }
    var pasoEra = pasoGuia();
    J.ocupado = true;
    if (!pasoEra) enfocar([]);
    quitarPista();
    callarAviso();
    var previo = J.s, entregado = sumaEntregas(res.estado) - sumaEntregas(previo);
    J.hist.push({ s: J.s, movs: J.movs, trasvases: J.trasvases, tocados: Object.assign({}, J.tocados) });
    J.movs++;
    if (acc.t === 'v') { J.trasvases++; J.tocados[acc.a] = true; J.tocados[acc.b] = true; }
    else { var gg = M.index(J.n).grifo[acc.g]; J.tocados[gg.de] = true; J.tocados[gg.rutas[acc.r].a] = true; }
    var ev0 = res.ev[0];
    var nivel = J.n, aplicado = false;
    var aplicarEstado = function (dur) {
      if (aplicado || !J || J.n !== nivel) return;
      aplicado = true; J.s = res.estado; moverTapas(previo, J.s, acc);
      duracionLlenado = dur || null; actualizar(previo, true); duracionLlenado = null;
    };
    var anim = acc.t === 'v' ? animarVertido(acc.a, acc.b, ev0.m, res.ev, aplicarEstado) : animarFlujo(acc.g, acc.r, ev0.m, ev0.n, res.ev, aplicarEstado);
    anim.then(function () {
      if (!J || J.n !== nivel) return;
      aplicarEstado();
      return efectos(res.ev);
    }).then(function () {
      if (!J || J.n !== nivel) return;
      J.ocupado = false; celebrarNuevas();
      cadena(entregado);
      if (acc.t === 'v' && !prog.logros.primer_trasvase) revisarLogros({ trasvase: true });
      if (M.ganado(J.n, J.s)) { J.pendiente = null; if (J.guia) terminarGuia(); victoria(); return; }
      if (pasoEra && pasoEra.espera && pasoGuia() === pasoEra) avanzarGuia();
      if (comprobarDerrota()) { J.pendiente = null; return; }
      if (J.varita > 0) { J.pendiente = null; pasoVarita(); return; }
      siguientePendiente();
    });
  }
  // Cadena: movimientos seguidos que llevan materia a los dulces. Cuanto más larga, más energía y más agudo suena
  function sumaEntregas(s) { return (J.n.objetivos || []).reduce(function (t, o) { return t + M.recibido(o, s); }, 0); }
  // Energía dulce: cada medida servida la carga; al llenarse regala 2 movimientos (sólo en niveles con movimientos contados)
  function pintarEnergia() { var c = $('energia'); if (!c) return; $('mostrador').classList.toggle('sin-energia', !J.max); c.querySelector('i').style.width = J.energia + '%'; c.setAttribute('aria-valuenow', Math.round(J.energia)); c.classList.toggle('casi', J.energia >= 75); }
  function sumarEnergia(k) {
    if (!J.max || M.ganado(J.n, J.s)) return;
    J.energia += k;
    if (J.energia < 100) { pintarEnergia(); return; }
    J.energia -= 100; var c = $('energia'), partida = J, txt = T('energia_movs');
    J.max += 2; destelloBorde('#ffb21f'); rayoEnergia();
    c.querySelector('i').style.width = '100%'; c.classList.add('llena'); vibrar([20, 40, 20]);
    [659, 880, 1175].forEach(function (f, i) { tono(f, 0.16, 'triangle', 0.07, null, i * 0.06); });
    var d = document.createElement('div'); frase('energia'); d.className = 'cadena-fx energia-fx'; d.innerHTML = '<b>' + txt + '</b><small>' + T('energia') + '</small>'; $('mesa').appendChild(d);
    setTimeout(function () { d.remove(); }, 1500);
    setTimeout(function () { c.classList.remove('llena'); if (J === partida) pintarEnergia(); }, 700);
    if (!J.fin) $('t-movs').querySelector('span').textContent = J.max ? Math.max(0, J.max - J.movs) : 0;
  }
  // La energía llena sale disparada hasta el marcador de movimientos
  function rayoEnergia() {
    if (reducido) return;
    var e = document.querySelector('.escenario').getBoundingClientRect(), a = $('energia').querySelector('.en-premio').getBoundingClientRect(), b = $('t-movs').getBoundingClientRect();
    var x1 = a.left + a.width / 2 - e.left, y1 = a.top + a.height / 2 - e.top, x2 = b.left + b.width / 2 - e.left, y2 = b.top + b.height / 2 - e.top;
    for (var i = 0; i < 16; i++) setTimeout(function (k) { MAGIA.estela(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - Math.sin(k * 3.140) * 40, k % 0.12 < 0.06 ? '#ffb21f' : '#ff5a9e'); }, i * 24, i / 15);
    setTimeout(function () { MAGIA.aro(x2, y2, '#ffd21f', 46, 520, 8); MAGIA.chispas(x2, y2, ['#ffd21f', '#ff9d0a'], 16, 220, 900); if (J && !J.fin) latido($('t-movs')); }, 400);
  }
  // Pedido con prisa: servir primero al cliente de la corona da energía extra (es opcional)
  function revisarPrisa(id) {
    if (!J.prisa || J.prisaVista) return;
    var o = objetivo(id); if (!o || o.tipo === 'turbina') return;
    J.prisaVista = true; J.prisaOk = id === J.prisa;
    var c = cliente(J.prisa); if (c) c.classList.remove('prisa');
    if (J.prisaOk) { c.classList.add('prisa-ok'); setTimeout(function () { if (J && SVG) cartel(o.x, o.y - radio(o) - 12, T('prisa_ok'), 'premio'); }, 650); sumarEnergia(30); }
  }
  function cadena(entregado) {
    if (entregado <= 0) { J.cadena = 0; return; }
    J.cadena++; vibrar(12);
    sumarEnergia(12 * entregado + 6 * Math.min(J.cadena - 1, 4));
    J.mejorCadena = Math.max(J.mejorCadena, J.cadena);
    [0, 4, 7].forEach(function (st, i) { tono(392 * Math.pow(2, (Math.min(J.cadena - 1, 6) * 2 + st) / 12), 0.16, 'triangle', 0.05, null, i * 0.05); });
    if (J.cadena < 2) return;
    destelloBorde(['#41d9c5', '#ffd21f', '#ff7a1f', '#ff2e7e', '#b44dff'][Math.min(4, J.cadena - 2)], Math.min(1, 0.45 + J.cadena * 0.1)); golpeMesa(0.012);
    if (J.cadena === 2) mision('cadena', 1);
    if (J.cadena === 3) frase('cadena');
    anotar('cadena');
    var d = document.createElement('div'); d.className = 'cadena-fx n' + Math.min(6, J.cadena); d.innerHTML = '<b>' + T('cadena', { n: J.cadena }) + '</b>' + (J.max ? '<small>' + T('cadena_pts') + '</small>' : '');
    $('mesa').appendChild(d); setTimeout(function () { d.remove(); }, 1300);
  }
  // Varita de Grumble: tres movimientos perfectos seguidos
  function pintarVarita() { var c = $('n-varita'); if (c) { c.textContent = prog.ayudas.varita; c.parentNode.classList.toggle('sin-varitas', !prog.ayudas.varita); } }
  function usarVarita() {
    if (!activo() || J.guia || J.ocupado || J.esperandoPista || J.varita > 0) return;
    SON.toque();
    if (prog.ayudas.varita > 0) { lanzarVarita(); return; }
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><div class="ayuda-grande"><img src="assets/ic_varita.webp" alt=""></div><h2>' + T('varita_t') + '</h2><p class="sub">' + T('varita_d') + '</p><p class="sub">' + T('varita_no') + '</p>' +
      '<div class="acciones"><button class="btn" id="b-v-no">' + T('seguir_jugando') + '</button></div>', function (m) { m.querySelector('#b-v-no').addEventListener('click', function () { SON.toque(); cerrarModal(); }); });
  }
  function lanzarVarita() {
    var acc = siguienteAccion(); if (!acc) { comprobarDerrota(); return; }
    prog.ayudas.varita--;
    guardar(); pintarVarita(); J.pistas++; J.varita = 3; vibrar(20);
    avisar(T('varita_usa'), 'grumble', 2200); pasoVarita();
  }
  function pasoVarita() {
    var acc = J && !J.fin && J.varita > 0 ? siguienteAccion() : null; if (!acc) { if (J) J.varita = 0; return; }
    J.varita--; quitarPista(); enfocar([]); hacerPista(acc);
  }
  function siguientePendiente() {
    if (J && J.pendiente && !J.ocupado) { var p = J.pendiente; J.pendiente = null; ejecutar(p); }
  }

  function texto(x, y, t, color) {
    var pt = SVG.createSVGPoint(); pt.x = x; pt.y = y;
    var r = pt.matrixTransform(SVG.getScreenCTM()), e = document.querySelector('.escenario').getBoundingClientRect();
    var d = document.createElement('div');
    d.className = 'chispa'; d.textContent = t; d.style.left = (r.x - e.left) + 'px'; d.style.top = (r.y - e.top) + 'px'; if (color) d.style.color = color;
    document.querySelector('.escenario').appendChild(d);
    setTimeout(function () { d.remove(); }, 1200);
  }
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function animarVertido(a, b, m, ev, alVerter) {
    if (ev.some(function (e) { return e.k === 'funde'; })) setTimeout(SON.funde, 420);
    if (reducido) { SON.vierte(); volverACasa(a); if (alVerter) alVerter(); return Promise.resolve(); }
    var va = vasija(a), vb = vasija(b), ga = geom(va), gb = geom(vb), ref = R.vas[a], c = ref.cuerpo, niv = ref.nivel;
    var desde = c.style.transform || 'translate(0px,-12px) rotate(0deg) scale(1)', ndesde = niv.style.transform || 'rotate(0deg)';
    c.style.transform = ''; niv.style.transform = ''; c.classList.remove('arrastrado'); c.style.pointerEvents = 'none';
    var O = centroCuerpo(a), lado = vb.x >= O.x ? -1 : 1, ang = lado === -1 ? 102 : -102, rad = ang * Math.PI / 180, S = 1.04;
    // Se coloca de forma que el labio de la boca quede justo encima de la boca del destino
    var bx = (va.x - lado * (va.forma === 'matraz' ? 11 : ga.w / 2) - O.x) * S, by = (ga.top - O.y) * S;
    var lx = bx * Math.cos(rad) - by * Math.sin(rad), ly = bx * Math.sin(rad) + by * Math.cos(rad);
    var Lx = vb.x + lado * 3, Ly = gb.top - 26, tx = Lx - O.x - lx, ty = Ly - O.y - ly;
    var unid = (ev[0] && ev[0].n) || 1;
    var t1 = 320, t2 = 280, t3 = 260 + 120 * Math.min(4, unid), t4 = 460, total = t1 + t2 + t3 + t4;
    var mover = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
    var arco = 'translate(' + (tx * 0.5).toFixed(1) + 'px,' + (Math.min(ty, 0) * 0.5 - 30).toFixed(1) + 'px)';
    var o = function (t) { return t / total; };
    c.animate([
      { transform: desde, offset: 0 },
      { transform: arco + ' rotate(' + (ang * 0.04).toFixed(1) + 'deg) scale(1.05)', offset: o(t1 * 0.5), easing: 'ease-in-out' },
      { transform: mover + ' rotate(' + (ang * 0.12).toFixed(1) + 'deg) scale(' + S + ')', offset: o(t1), easing: 'cubic-bezier(.45,0,.3,1)' },
      { transform: mover + ' rotate(' + ang + 'deg) scale(' + S + ')', offset: o(t1 + t2) },
      { transform: mover + ' rotate(' + (ang * 1.04).toFixed(1) + 'deg) scale(' + S + ')', offset: o(t1 + t2 + t3), easing: 'cubic-bezier(.3,1.35,.5,1)' },
      { transform: 'translate(0px,0px) rotate(0deg) scale(1)', offset: 1 }
    ], { duration: total }).onfinish = function () { c.style.pointerEvents = ''; };
    // El líquido se mantiene horizontal; con un poco de inercia al empezar a inclinarse
    var nv = function (deg) { return 'rotate(' + (-deg).toFixed(1) + 'deg)'; }, sg = ang > 0 ? 1 : -1;
    niv.animate([
      { transform: ndesde, offset: 0 },
      { transform: nv(ang * 0.04), offset: o(t1 * 0.5) },
      { transform: nv(ang * 0.12 - 7 * sg), offset: o(t1) },
      { transform: nv(ang + 5 * sg), offset: o(t1 + t2) },
      { transform: nv(ang * 1.04), offset: o(t1 + t2 + t3) },
      { transform: 'rotate(0deg)', offset: 1 }
    ], { duration: total, easing: 'ease-in-out' });
    setTimeout(function () { chapoteo(ref); }, total);
    // Chorro: cae del labio con una curva natural hasta la superficie del líquido de destino
    var col = COLOR[m || 'C'], antes = J.s.v[b].length, sup = Math.max(gb.top + 6, vb.y - 5 - antes * gb.u);
    var x2 = vb.x + lado * 1.5, d = 'M' + Lx.toFixed(1) + ',' + Ly.toFixed(1) + ' C' + (Lx - lado * 3).toFixed(1) + ',' + (Ly + 12) + ' ' + x2.toFixed(1) + ',' + (Ly + 20) + ' ' + x2.toFixed(1) + ',' + sup.toFixed(1);
    var caer = 130, vida = t3 + 170;
    setTimeout(function () {
      if (!SVG) return;
      SON.vierte();
      var gch = el('g', { 'pointer-events': 'none' }, capas.fx);
      var borde = el('path', { d: d, fill: 'none', stroke: col.sombra, 'stroke-width': 8.5, 'stroke-linecap': 'round' }, gch);
      var med = el('path', { d: d, fill: 'none', stroke: col.base, 'stroke-width': 6.2, 'stroke-linecap': 'round' }, gch);
      var luz = el('path', { class: 'chorro-brillo', d: d, fill: 'none', stroke: col.luz, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-dasharray': '8 7', opacity: 0 }, gch);
      var Lc = med.getTotalLength();
      [borde, med].forEach(function (q, k) {
        q.style.strokeDasharray = Lc + ' ' + Lc;
        q.animate([{ strokeDashoffset: Lc }, { strokeDashoffset: 0, offset: caer / vida }, { strokeDashoffset: 0, offset: 0.76 }, { strokeDashoffset: -Lc }], { duration: vida, fill: 'forwards', easing: 'ease-in' });
        q.animate([{ strokeWidth: k ? 6.2 : 8.5 }, { strokeWidth: k ? 6.2 : 8.5, offset: 0.55 }, { strokeWidth: k ? 2.5 : 4 }], { duration: vida, fill: 'forwards' });
      });
      luz.animate([{ opacity: 0 }, { opacity: 0, offset: caer / vida }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }], { duration: vida, fill: 'forwards' });
      setTimeout(function () { gch.remove(); }, vida + 40);
      setTimeout(function () {
        if (alVerter) alVerter(Math.max(240, t3 - 80));
        onda(x2, sup, col.luz, gb.w); salpicar(x2, sup, col.base, 5);
        var pz = enPantalla(x2, sup), fun = ev.some(function (e) { return e.k === 'funde'; });
        for (var gl = 0; gl < unid; gl++) setTimeout(function (i) { if (!SVG) return; MAGIA.aro(pz.x, pz.y, col.luz, 34 * pz.u, 460, 5); MAGIA.chispas(pz.x, pz.y, [col.luz, '#ffffff'], 5, 130, 560); gotita(antes + i); }, gl * 115, gl);
        if (fun) derretir(vb.x, gb.top - 8);
        if (!fun && R.vas[b]) R.vas[b].cuerpo.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06,.95)', offset: 0.3 }, { transform: 'scale(.98,1.03)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
      }, caer);
      setTimeout(function () { onda(x2, sup, col.luz, gb.w); }, caer + t3 * 0.5);
    }, t1 + t2 - 50);
    return espera(t1 + t2 + t3 + 40);
  }
  // Nota que sube con cada medida que cae: el frasco «suena» más agudo cuanto más lleno
  function gotita(i) { tono(440 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, i)] / 12), 0.13, 'sine', 0.06); }
  // El chocolate se derrite: ascua, gotas que chorrean y un hilo de vapor
  function derretir(x, y, bloque) {
    vibrar([10, 30, 25]); if (reducido) return;
    var p = enPantalla(x, y);
    MAGIA.aro(p.x, p.y, '#ff9a2e', 40 * p.u, 620, 8); MAGIA.chispas(p.x, p.y, ['#ffb347', '#ffe07a'], 12, 170, 800);
    MAGIA.goteo(p.x, p.y, '#6b3b22', 13); MAGIA.goteo(p.x, p.y, '#a8673f', 6); MAGIA.humo(p.x, p.y - 8, 'rgba(255,240,225,.9)', 7);
    if (bloque) return bloque.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.18,.86)', opacity: 1, offset: 0.35 }, { transform: 'translateY(9px) scale(1.35,.3)', opacity: 0.85, offset: 0.8 }, { transform: 'translateY(16px) scale(1.1,.05)', opacity: 0 }], { duration: 440, easing: 'ease-in', fill: 'forwards' });
  }
  // Onda que se abre en la superficie donde cae el chorro
  function onda(x, y, color, ancho) {
    if (reducido || !SVG) return;
    var e = el('ellipse', { cx: x, cy: y + 1, rx: 3, ry: 1.2, fill: 'none', stroke: color, 'stroke-width': 2, opacity: 0.9, 'pointer-events': 'none' }, capas.fx);
    e.animate([{ rx: 3, ry: 1.2, opacity: 0.9 }, { rx: ancho * 0.42, ry: 3.4, opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
    setTimeout(e.remove.bind(e), 560);
  }
  // Gotitas que saltan al caer la materia en un recipiente
  function salpicar(x, y, color, cuantas) {
    if (reducido) return;
    for (var i = 0; i < (cuantas || 5); i++) {
      var g = el('circle', { cx: x, cy: y, r: 2.4 + Math.random() * 1.6, fill: color, stroke: '#2a0f52', 'stroke-width': 0.8, 'pointer-events': 'none' }, capas.fx);
      var dx = (Math.random() - 0.5) * 34, dy = -10 - Math.random() * 16;
      g.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 1, offset: 0.45 }, { transform: 'translate(' + (dx * 1.3) + 'px,' + (dy + 22) + 'px)', opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      setTimeout(g.remove.bind(g), 540);
    }
  }
  // Burbujas que suben dentro del líquido al cambiar
  function burbujear(id) {
    if (reducido || !R.vas[id]) return;
    var v = vasija(id), G = geom(v), n = J.s.v[id].length; if (!n) return;
    var alto = n * G.u;
    for (var i = 0; i < 5; i++) {
      var b = el('circle', { cx: G.izq + 8 + Math.random() * (G.w - 16), cy: v.y - 8, r: 1.6 + Math.random() * 2, fill: '#fff', opacity: 0.85, 'pointer-events': 'none' }, R.vas[id].liq);
      b.animate([{ transform: 'translateY(0)', opacity: 0.9 }, { transform: 'translateY(' + (-alto + 6) + 'px)', opacity: 0 }], { duration: 700 + Math.random() * 500, delay: i * 90, easing: 'ease-in', fill: 'forwards' });
      setTimeout(b.remove.bind(b), 1400 + i * 90);
    }
  }

  function animarFlujo(idG, ri, m, n, ev, alLlegar) {
    if (reducido) { if (alLlegar) alLlegar(); return Promise.resolve(); }
    var g = M.index(J.n).grifo[idG], pts = puntosRuta(g, ri), d = camino(pts), L = largo(pts), vapor = m === 'V', col = COLOR[m];
    var dur = Math.max(440, Math.min(950, L * 1.7));
    SON.fluye(dur / 1000 + 0.45);
    // El recipiente empieza a bajar al abrir y sólo pierde lo que cabe en el destino: el resto se queda dentro
    var sale = n + (ev[0].disuelto || 0), vo = vasija(g.de), llena = J.s.v[g.de], resto = g.lado === 'arriba' ? llena.slice(0, llena.length - sale) : llena.slice(sale);
    if (sale) {
      var medio = Object.assign({}, J.s, { v: Object.assign({}, J.s.v) }); medio.v[g.de] = resto;
      duracionLlenado = dur * 0.6; actualizarVasija(vo, medio, true); duracionLlenado = null;
      var quedan = resto.filter(function (x) { return x === m; }).length, GO = geom(vo);
      if (quedan && objetivo(g.rutas[ri].a) && llena.filter(function (x) { return x === m; }).length === quedan + n) cartel(vo.x, GO.top - 16, T('queda', { n: quedan }), 'queda', m);
    }
    var gast = ev[0].gastado || 0, parada = null, bloque = null;
    (g.rutas[ri].compuertas || []).forEach(function (cid) { var c = M.index(J.n).comp[cid]; if (c.tipo === 'chocolate' && gast && parada === null) { parada = c.en; bloque = cid; } });
    // Si hay chocolate, el caramelo llega hasta el bloque, lo derrite y sigue su camino (o se disuelve con él)
    var hasta = (parada !== null && !n) ? parada : 1, corre = dur * 0.72, topa = parada === null ? 0 : corre * parada, pausa = parada === null ? 0 : 430, llegada = parada !== null && !n ? topa + pausa : corre + pausa, vida = llegada + dur * 0.73;
    if (parada !== null) setTimeout(function () {
      if (!SVG || !R.comp[bloque]) return;
      var pc = posCompuerta(M.index(J.n).comp[bloque]), an = derretir(pc.x, pc.y, R.comp[bloque].cerr); SON.funde();
      if (!n) cartel(pc.x, pc.y - 22, T('disuelto'), 'queda', m);
      if (an) setTimeout(function () { an.cancel(); }, pausa + corre + 120);
    }, topa);
    var gr = el('g', { 'pointer-events': 'none' }, capas.tubos);
    var base = el('path', { d: d, fill: 'none', stroke: vapor ? '#f6f0ff' : col.base, 'stroke-width': 8.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gr);
    var luz = el('path', { class: vapor ? 'flujo-vapor' : 'flujo-brillo', d: d, fill: 'none', stroke: vapor ? '#ffffff' : col.luz, 'stroke-width': vapor ? 4 : 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': vapor ? '2 9' : '7 9', opacity: 0 }, gr);
    var cabeza = el('circle', { r: 6.2, fill: vapor ? '#fff' : col.luz, stroke: vapor ? '#c8b6ea' : col.sombra, 'stroke-width': 1.4 }, gr);
    base.style.strokeDasharray = L + ' ' + L;
    base.animate((parada === null ? [{ strokeDashoffset: L }] : [{ strokeDashoffset: L }, { strokeDashoffset: L * (1 - parada), offset: topa / vida }, { strokeDashoffset: L * (1 - parada), offset: (topa + pausa) / vida - 0.001 }]).concat([{ strokeDashoffset: L * (1 - hasta), offset: llegada / vida }, { strokeDashoffset: L * (1 - hasta), offset: Math.max(0.7, llegada / vida) }, { strokeDashoffset: -L * hasta }]), { duration: vida, fill: 'forwards', easing: 'linear' });
    luz.animate([{ opacity: 0 }, { opacity: 0, offset: llegada / vida }, { opacity: 0.9, offset: (llegada / vida) + 0.06 }, { opacity: 0 }], { duration: vida, fill: 'forwards' });
    setTimeout(function () { gr.remove(); }, vida + 60);
    return new Promise(function (ok) {
      var t0 = performance.now(), listo = false;
      function fin() { if (listo) return; listo = true; ok(); }
      setTimeout(function () { if (alLlegar) alLlegar(dur * 0.5); }, llegada + 20);
      setTimeout(fin, llegada + 170);
      function paso(t) {
        var pasado = t - t0, av = parada === null ? pasado / corre : pasado < topa ? pasado / corre : pasado < topa + pausa ? parada : (pasado - pausa) / corre, k = Math.min(1, pasado / llegada), pos = puntoEn(pts, Math.min(hasta, av));
        if (SVG && pasado - (paso.u || 0) > (ligero ? 64 : 38)) { paso.u = pasado; var pp = enPantalla(pos.x, pos.y); MAGIA.estela(pp.x, pp.y, vapor ? '#ffffff' : col.luz); }
        cabeza.setAttribute('cx', pos.x.toFixed(1)); cabeza.setAttribute('cy', pos.y.toFixed(1));
        if (k < 1 && !listo) requestAnimationFrame(paso); else cabeza.remove();
      }
      requestAnimationFrame(paso);
    });
  }

  function efectos(ev) {
    var cadena = Promise.resolve();
    var e0 = ev[0];
    if (e0 && e0.k === 'vierte') burbujear(e0.a);
    if (e0 && e0.k === 'fluye' && vasija(e0.a)) { burbujear(e0.a); var vd = vasija(e0.a), gd = geom(vd), sp0 = Math.max(gd.top + 6, vd.y - 5 - J.s.v[e0.a].length * gd.u); onda(vd.x, sp0, COLOR[e0.m].luz, gd.w); salpicar(vd.x, sp0, COLOR[e0.m].base, 3); }
    // Cada medida que entra en un dulce lo enciende un poco más
    if (e0 && e0.k === 'fluye' && e0.n && objetivo(e0.a)) { var od = objetivo(e0.a), pd = enPantalla(od.x, od.y), hay = M.recibido(od, J.s) - e0.n; for (var gg = 0; gg < e0.n; gg++) setTimeout(function (i) { if (!SVG) return; MAGIA.aro(pd.x, pd.y, COLOR[e0.m].luz, (radio(od) + 14) * pd.u, 480, 6); MAGIA.chispas(pd.x, pd.y, [COLOR[e0.m].luz, '#fff6c4'], 6, 170, 620); gotita(hay + i); }, gg * 120, gg); }
    ev.forEach(function (e) {
      if (e.k === 'abre') cadena = cadena.then(function () { var c = M.index(J.n).comp[e.id]; if (c.tipo === 'regaliz') SON.regaliz(); else SON.abre(); return espera(60); });
      if (e.k === 'reacciona') cadena = cadena.then(function () {
        SON.vapor(); var v = vasija(e.id), G = geom(v);
        puff(v.x, G.top + 10, '#ffffff'); var pv = enPantalla(v.x, G.top + 14); MAGIA.humo(pv.x, pv.y, 'rgba(255,255,255,.95)', 12); MAGIA.chispas(pv.x, pv.y, ['#c9a8ff', '#ffffff'], 10, 160, 800); destelloBorde('#c9a8ff', 0.5); texto(v.x, G.top - 10, T('vapor'), '#f4eefc'); prog.cont.vapor++; guardar();
        return espera(120);
      });
      else if (e.k === 'funde') cadena = cadena.then(function () {
        var v = vasija(e.id), p;
        if (v) { var G = geom(v); p = { x: v.x, y: G.top - 8 }; } else p = posCompuerta(M.index(J.n).comp[e.id]);
        if (!(ev[0] && ev[0].disuelto && ev[0].k === 'fluye')) texto(p.x, p.y - 14, T('fundido'), '#ffb347'); prog.cont.fundidos++; guardar();
        return espera(100);
      });
      else if (e.k === 'restaurado') cadena = cadena.then(function () {
        var final = M.ganado(J.n, J.s), o = objetivo(e.id);
        if (!final) SON.restaura();
        revisarPrisa(e.id); sumarEnergia(15);
        var deUna = e0 && e0.k === 'fluye' && e0.n === o.necesita && o.necesita > 1;
        if (deUna) { sumarEnergia(12); if (!(J.prisaOk && J.prisa === e.id)) setTimeout(function () { if (J && SVG) cartel(o.x, o.y - radio(o) - 12, T('de_una'), 'premio'); }, 650); }
        volarDulce(o); vibrar([18, 40, 30]); mision('servir', 1);
        var pr = enPantalla(o.x, o.y), lz = COLOR[o.materia];
        MAGIA.rayos(pr.x, pr.y, lz.luz, 150 * pr.u, 1500); MAGIA.aro(pr.x, pr.y, '#ffffff', 70 * pr.u, 520, 10); MAGIA.aro(pr.x, pr.y, lz.luz, 115 * pr.u, 760, 8); MAGIA.chispas(pr.x, pr.y, [lz.luz, '#ffd21f', '#ffffff'], 26, 300, 1200);
        destelloBorde(lz.base, 0.75); golpeMesa(0.022); bailarFrascos();
        estallido(o.x, o.y, COLOR[o.materia].base); texto(o.x, o.y - radio(o) - 6, T('restaurado'));
        if (!J.guia && !final) frase(J.prisaOk && J.prisa === e.id ? 'prisa_ok' : deUna ? 'de_una' : ['genial', 'bien_hecho', 'desperto'][Math.floor(Math.random() * 3)]);
        revisarLogros({ restaurado: true });
        var go = R.obj[e.id].g; go.style.transformBox = 'fill-box'; go.style.transformOrigin = 'center';
        if (!reducido) go.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22) rotate(-6deg)', offset: 0.35 }, { transform: 'scale(.94) rotate(3deg)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' });
        return espera(220);
      });
    });
    return cadena;
  }
  // Los frascos celebran cada dulce con un saltito en cadena
  function bailarFrascos() {
    if (reducido) return;
    J.n.vasijas.forEach(function (v, i) { var c = R.vas[v.id].cuerpo; c.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px) scale(.98,1.04)', offset: 0.4 }, { transform: 'translateY(0) scale(1.05,.95)', offset: 0.75 }, { transform: 'none' }], { duration: 420, delay: i * 70, easing: 'ease-out' }); });
  }
  function puff(x, y, color) {
    if (reducido) return;
    for (var i = 0; i < 6; i++) {
      var c = el('circle', { cx: x, cy: y, r: 5 + Math.random() * 5, fill: color, stroke: '#2a0f52', 'stroke-width': 1.2, 'pointer-events': 'none' }, capas.fx);
      var dx = (Math.random() - 0.5) * 50, dy = -10 - Math.random() * 30;
      c.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.3)', opacity: 0 }], { duration: 600, easing: 'ease-out', fill: 'forwards' });
      setTimeout(c.remove.bind(c), 620);
    }
  }
  function estallido(x, y, color) {
    if (reducido) return;
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2, rr = 50 + Math.random() * 30;
      var st = el('path', { d: 'M0,-6 L1.8,-1.8 6,-1.5 2.8,1.2 3.8,6 0,3.2 -3.8,6 -2.8,1.2 -6,-1.5 -1.8,-1.8Z', fill: i % 2 ? '#ffd877' : color, stroke: '#2a0f52', 'stroke-width': 1, 'pointer-events': 'none' }, capas.fx);
      st.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.3)', opacity: 1 }, { transform: 'translate(' + (x + Math.cos(a) * rr) + 'px,' + (y + Math.sin(a) * rr) + 'px) scale(1.2) rotate(180deg)', opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
      setTimeout(st.remove.bind(st), 820);
    }
  }

  // ───────────────────────── Reiniciar ─────────────────────────
  function reiniciar() {
    if (!J || J.ocupado || J.guia) return;
    if (partidaEmpezada()) {
      confirmarVida(T('reiniciar_t'), T('reiniciar_vida'), T('si_reiniciar'), function () {
        asumirDerrota();
        if (vidas() <= 0) { abrirMapa(); ventanaSinVidas(); return; }
        reiniciarYa();
      });
      return;
    }
    reiniciarYa();
  }
  function reiniciarYa() {
    if (!J) return;
    J.reinicios++; J.energia = prog.racha ? 20 : 0; J.max = J.maxBase; J.prisaVista = J.prisaOk = false; if (J.prisa && cliente(J.prisa)) { cliente(J.prisa).classList.remove('prisa-ok'); cliente(J.prisa).classList.add('prisa'); }
    J.s = J.s0; J.movs = 0; J.hist = []; J.trasvases = 0; J.tocados = {}; J.sel = null; J.fin = false; J.pendiente = null; J.callejonAvisado = null; J.cadena = 0; J.mejorCadena = 0; J.varita = 0; J.max = J.maxBase;
    J.ultimaAccion = Date.now(); taparCapas();
    (J.n.grifos || []).forEach(function (g) { J.valv[g.id] = 0; });
    callarAviso(); enfocar([]); quitarPista();
    SON.funde(); actualizar(null, true);
  }

  // En cuanto el tablero ya no tiene solución, o no alcanzan los movimientos, la partida se pierde con un aviso claro
  function revisarCallejon() { if (J && !J.ocupado) comprobarDerrota(); }
  function comprobarDerrota() {
    if (!J || J.fin || J.guia || M.ganado(J.n, J.s)) return false;
    var d = J.dist ? J.dist.get(M.clave(J.s)) : null;
    if (J.dist && d === undefined) { perder('callejon'); return true; }
    if (J.max) {
      var quedan = J.max - J.movs;
      if (quedan <= 0) { perder('movs'); return true; }
      if (d !== null && d > quedan) { perder('faltan', { a: quedan, b: d }); return true; }
    }
    return false;
  }
  // Qué se llegó a servir: una derrota también enseña lo cerca que se estuvo
  function balanceDerrota() {
    var pide = 0, dado = sumaEntregas(J.s); J.n.objetivos.forEach(function (o) { pide += o.necesita; });
    var falta = pide - dado; if (!dado) return '';
    return '<div class="balance">' + J.n.objetivos.map(function (o) {
      var h = J.s.hecho[o.id]; return '<span class="' + (h ? 'si' : '') + '">' + (o.tipo === 'turbina' ? MOLINILLO_SVG : '<img src="assets/' + (h ? '' : 'dormido/') + o.img + '.webp" alt="">') + '<b>' + (h ? '✓' : M.recibido(o, J.s) + '/' + o.necesita) + '</b></span>';
    }).join('') + '</div>' + (falta <= 2 ? '<p class="casi-casi">' + T(falta === 1 ? 'casi_1' : 'casi_2') + '</p>' : '');
  }
  function perder(motivo, datos) {
    J.fin = true; J.sel = null; J.varita = 0; J.pendiente = null;
    var partida = J, d = J.dist ? J.dist.get(M.clave(J.s)) : null;
    if (d === null && motivo === 'movs') d = (M.resolver(J.n, J.s, 20000) || []).length; // sin análisis: búsqueda corta
    var extra = motivo !== 'callejon' && d && prog.ayudas.reloj > 0 ? Math.max(3, d - (J.max - J.movs)) : 0;
    callarAviso(); quitarPista(); $('t-movs').classList.remove('pocos'); animoClientes('triste'); vibrar(60);
    setTimeout(function () {
      if (J !== partida || !$('modal').hidden) return;
      SON.error(); if (!extra) frase('perder', true);
      var titulo = T(extra ? 'sigue_t' : motivo === 'callejon' ? 'pierde_t_callejon' : 'pierde_t_movs');
      var texto = extra ? T('sigue_d', { n: extra }) : T(motivo === 'callejon' ? 'pierde_callejon' : motivo === 'faltan' ? 'pierde_faltan' : 'pierde_movs', datos);
      var cuesta = cuestaVida(J.n), quedan = Math.max(0, vidas() - 1);
      abrirModal('<div class="derrota"><img src="assets/' + (extra ? 'zippy' : 'grumble') + '.webp" alt=""><div>' + (extra ? '' : '<small>' + T('pierde_sub') + '</small>') + '<h2>' + titulo + '</h2></div></div>' +
        '<p class="sub">' + texto + '</p>' + balanceDerrota() +
        (extra ? '<button class="btn oferta" id="b-d-seguir"><img src="assets/ic_reloj.webp" alt=""><span>' + T('sigue_b', { n: extra }) + '<small>' + T('sigue_gratis', { n: prog.ayudas.reloj }) + '</small></span></button>' : '') +
        '<div class="acciones"><button class="btn' + (extra ? ' sec peq' : '') + '" id="b-d-reintentar">' + T(extra ? 'rendirse' : 'reintentar') + '</button></div>' +
        (cuesta ? '<p class="vidas-derrota">' + CORAZON_SVG + T(quedan ? 'pierde_vida' : 'pierde_ultima', { n: quedan }) + '</p>' : J.n.libre ? '' : '<p class="consejo-derrota">' + T('sin_coste') + '</p>') +
        '<div class="acciones"><button class="enlace" id="b-d-mapa">' + T('v_mapa') + '</button></div>', function (m) {
        var bs = m.querySelector('#b-d-seguir');
        if (bs) bs.addEventListener('click', function () {
          if (prog.ayudas.reloj <= 0) return; prog.ayudas.reloj--;
          guardar(); SON.compra(); cerrarModal(); J.fin = false; J.max += extra; J.ultimaAccion = Date.now();
          actualizar(null, false); avisar(T('sigue_hecho', { n: extra }), 'zippy', 2200);
        });
        m.querySelector('#b-d-reintentar').addEventListener('click', function () {
          SON.toque(); cerrarModal(); asumirDerrota();
          if (cuestaVida(J.n) && vidas() <= 0) { ventanaSinVidas(function () { J.fin = false; reiniciarYa(); }); return; }
          J.fin = false; reiniciarYa();
        });
        m.querySelector('#b-d-mapa').addEventListener('click', function () { SON.toque(); cerrarModal(); asumirDerrota(); abrirMapa(); });
      });
    }, 650);
  }

  // ───────────────────────── Pistas (3 niveles de ayuda) ─────────────────────────
  function zona(id) {
    var ix = M.index(J.n);
    if (ix.vas[id]) { var v = ix.vas[id], G = geom(v); return { x: v.x, y: G.top + G.h / 2, r: Math.max(G.w, G.h) / 2 + 12 }; }
    if (ix.obj[id]) { var o = ix.obj[id]; return { x: o.x, y: o.y, r: radio(o) + 10 }; }
    if (ix.comp[id]) { var p = posCompuerta(ix.comp[id]); return { x: p.x, y: p.y, r: 22 }; }
    if (id.indexOf('v-') === 0) { var gv = ix.grifo[id.slice(2)]; var jv = juntura(gv); return { x: jv.x, y: jv.y, r: 26 }; }
    if (ix.grifo[id]) { var mg = mando(ix.grifo[id]); return { x: mg.x, y: mg.y, r: 22 }; }
    return null;
  }
  function anillo(id, color, fijo) {
    var z = zona(id); if (!z) return;
    var c = el('circle', { class: fijo ? 'foco-pista' : '', cx: z.x, cy: z.y, r: z.r, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-dasharray': '7 6', 'pointer-events': 'none' }, capas.fx);
    c.setAttribute('data-anillo', fijo ? 'foco' : 'aviso');
    if (!fijo) { c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }); setTimeout(c.remove.bind(c), 920); }
  }
  function enfocar(ids) {
    if (!SVG) return;
    SVG.querySelectorAll('[data-anillo="foco"]').forEach(function (e) { e.remove(); });
    ids.forEach(function (id) { anillo(id, '#ffffff', true); });
  }
  // Mejor movimiento desde el estado actual: instantáneo con el análisis, búsqueda directa si aún no está
  function siguienteAccion() {
    if (J.dist) {
      var d = J.dist.get(M.clave(J.s));
      if (d === undefined || d === 0) return null;
      var mejor = null;
      M.acciones(J.n).forEach(function (a) {
        if (mejor && !(mejor.t === 'g' && J.valv[mejor.g] !== mejor.r)) return;
        var r = M.aplicar(J.n, J.s, a);
        if (r.ok && J.dist.get(M.clave(r.estado)) === d - 1) {
          if (!mejor || (a.t === 'v') || (a.t === 'g' && J.valv[a.g] === a.r)) mejor = a;
        }
      });
      return mejor;
    }
    var sol = M.resolver(J.n, J.s, 60000);
    return sol && sol.length ? sol[0] : null;
  }
  var pistaFx = null;
  function quitarPista() {
    if (pistaFx) { pistaFx.remove(); pistaFx = null; }
    if (SVG) SVG.querySelectorAll('.ruta-pista').forEach(function (e) { e.classList.remove('ruta-pista'); });
  }
  // Flecha curva que va de un recipiente a otro, con una bolita que recorre el gesto
  function flechaPista(a, b) {
    var va = vasija(a), vb = vasija(b), ga = geom(va), gb = geom(vb);
    var x1 = va.x, y1 = ga.top - 16, x2 = vb.x, y2 = gb.top - 20, cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 52;
    // Si uno está casi encima del otro, la flecha da un rodeo por el lado con más sitio para no cruzar el frasco
    if (Math.abs(x2 - x1) < 60) { cx = x1 + (x1 > 180 ? -95 : 95); cy = (y1 + y2) / 2 - 10; }
    var d = 'M' + x1 + ',' + y1 + ' Q' + cx + ',' + cy + ' ' + x2 + ',' + y2;
    el('path', { d: d, fill: 'none', stroke: '#2a0f52', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-opacity': 0.3 }, pistaFx);
    el('path', { class: 'flecha-pista', d: d, fill: 'none', stroke: '#fff', 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 11' }, pistaFx);
    var ang = Math.atan2(y2 - cy, x2 - cx) * 180 / Math.PI;
    var h = el('g', { transform: 'translate(' + x2 + ',' + y2 + ') rotate(' + ang.toFixed(1) + ')' }, pistaFx);
    el('path', { d: 'M-13,-10 L5,0 L-13,10 L-8,0Z', fill: '#fff', stroke: '#2a0f52', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, h);
    var bola = el('circle', { r: 7.5, fill: '#ffd34d', stroke: '#2a0f52', 'stroke-width': 2.2 }, pistaFx);
    el('animateMotion', { dur: '1.5s', repeatCount: 'indefinite', path: d, keyPoints: '0;1;1', keyTimes: '0;0.75;1', calcMode: 'linear' }, bola);
  }
  // Dedo que «toca» un punto (grifo o válvula)
  function dedoPista(x, y) {
    var g = el('g', { class: 'dedo-pista', transform: 'translate(' + (x + 10) + ',' + (y + 12) + ')' }, pistaFx);
    el('path', { d: 'M0,0 L0,-16 Q0,-20 4,-20 Q8,-20 8,-16 L8,-6 L14,-5 Q19,-4 19,1 L18,11 Q17,16 12,16 L4,16 Q0,16 -2,12 L-7,4 Q-9,0 -5,-1 Q-2,-2 0,2Z',
      fill: '#fff6ea', stroke: '#2a0f52', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, g);
  }
  function pista() {
    if (!activo() || J.guia || J.ocupado || J.esperandoPista) return;
    $('b-pista').classList.remove('pulso');
    J.ultimaAccion = Date.now();
    if (!J.dist && trabajador && !sinTrabajador) {
      // El análisis aún no ha llegado: la búsqueda se hace en segundo plano para no congelar la pantalla
      var c = J.esperandoPista = M.clave(J.s);
      $('b-pista').classList.add('pensando');
      try { trabajador.postMessage({ pista: c, nivel: J.n, estado: J.s }); } catch (e) { respuestaPista(c, siguienteAccion()); return; }
      setTimeout(function () { if (J && J.esperandoPista === c) respuestaPista(c, siguienteAccion()); }, 9000);
      return;
    }
    darPista(siguienteAccion());
  }
  function respuestaPista(clave, acc) {
    if (!J || J.esperandoPista !== clave) return;
    J.esperandoPista = null; $('b-pista').classList.remove('pensando');
    if (activo() && !J.guia && !J.ocupado && M.clave(J.s) === clave) darPista(acc);
  }
  function darPista(acc) {
    if (!acc) { if (!comprobarDerrota()) perder('callejon'); return; }
    var clave = M.clave(J.s);
    J.pistas++;
    J.tramoPista = { clave: clave };
    quitarPista(); enfocar([]);
    pistaFx = el('g', { class: 'pista-fx', 'pointer-events': 'none' }, capas.fx);
    if (acc.t === 'v') {
      flechaPista(acc.a, acc.b);
      enfocar([acc.a, acc.b]);
      avisar(T('pista_v', vars(nombreVasija(vasija(acc.a)), nombreVasija(vasija(acc.b)))), 'zappy', 9000);
      return;
    }
    var g = M.index(J.n).grifo[acc.g], dest = g.rutas[acc.r].a, girar = g.valvula && J.valv[acc.g] !== acc.r, arriba = g.lado === 'arriba';
    var v2 = vars(nombreVasija(vasija(g.de)), nombreDestino(dest));
    v2.que = T(arriba ? 'la_chimenea' : 'el_grifo');
    R.rutas[acc.g][acc.r].classList.add('ruta-pista');
    var sp = mando(g);
    if (girar) {
      dedoPista(juntura(g).x, juntura(g).y);
      enfocar(['v-' + acc.g, acc.g]);
      avisar(T('pista_gv', v2), 'zappy', 9000);
    } else {
      dedoPista(sp.x, sp.y);
      enfocar([acc.g]);
      avisar(T('pista_g', v2), 'zappy', 9000);
    }
  }
  function hacerPista(acc) {
    J.tramoPista = null;
    if (acc.t === 'g' && J.valv[acc.g] !== acc.r) { J.valv[acc.g] = acc.r; SON.valvula(); actualizarValvula(acc.g); }
    setTimeout(function () { if (activo()) ejecutar(acc); }, 350);
  }

  // Si el jugador lleva un rato sin hacer nada, Zappy ofrece ayuda (una vez por nivel)
  setInterval(function () {
    if (!J || J.fin || J.ocupado || J.guia || J.ayudaDada || $('pantalla-nivel').hidden || !$('dialogo').hidden || !$('modal').hidden) return;
    if (Date.now() - J.ultimaAccion > 25000) {
      J.ayudaDada = true;
      avisar(T('atascado'), 'zappy'); frase('ayuda', true);
      $(prog.ayudas.varita > 0 ? 'b-varita' : 'b-pista').classList.add('pulso');
    }
  }, 2000);

  // ───────────────────────── Guía paso a paso ─────────────────────────
  function pasoGuia() { return J && J.guia ? J.n.guia[J.guia.i] : null; }
  function iniciarGuia() {
    if (!J || !J.n.guia || !J.n.guia.length) return;
    J.guia = { i: J.n.id === 1 ? 1 : -1 }; J.conGuia = true; // en el nivel 1, directo a mover
    if (J.n.id === 1) anotar('objetivos');
    avanzarGuia();
  }
  function avanzarGuia() {
    if (!J || !J.guia) return;
    J.guia.i++;
    var p = J.n.guia[J.guia.i];
    if (!p) { terminarGuia(); return; }
    // Un paso de válvula ya cumplido se salta solo
    if (p.espera && p.espera.t === 'valv' && J.valv[p.espera.g] === p.espera.r) { anotar(p.nota); avanzarGuia(); return; }
    var nueva = anotar(p.nota);
    mostrarPaso(nueva);
    decir('n' + J.n.id + '_guia_' + J.guia.i);
    callarAviso();
    enfocar(p.foco || []); senalarPaso(p.espera);
  }
  // La guía también señala con la flecha o el dedo lo que hay que hacer
  function senalarPaso(e) {
    quitarPista(); if (!e) return;
    pistaFx = el('g', { class: 'pista-fx', 'pointer-events': 'none' }, capas.fx);
    if (e.t === 'v') { flechaPista(e.a, e.b); return; }
    var g = M.index(J.n).grifo[e.g], p = e.t === 'valv' ? juntura(g) : mando(g);
    dedoPista(p.x, p.y);
  }
  // Pinta el paso actual (también al cambiar de idioma)
  function mostrarPaso(notaNueva) {
    var i = J.guia.i, p = J.n.guia[i], tx = TN(J.n).guia[i];
    $('guia-img').src = RETRATO[p.q]; $('guia-nombre').textContent = persNombre(p.q);
    var salto = J.n.id === 1 ? 2 : 0; $('guia-paso').textContent = T('paso', { a: i + 1 - salto, b: J.n.guia.length - salto });
    $('guia-texto').textContent = tx.t;
    $('guia-sig').hidden = !!p.espera;
    $('guia-turno').hidden = !p.espera;
    if (notaNueva !== undefined) {
      $('guia-nota').hidden = !notaNueva;
      if (notaNueva) $('guia-nota-txt').textContent = T('anotado', { t: notaNueva });
    }
    $('guia').hidden = false; $('pantalla-nivel').style.setProperty('--guia-alto', $('guia').offsetHeight + 'px');
    var gl = document.querySelector('.guia-globo'); gl.style.animation = 'none'; void gl.offsetWidth; gl.style.animation = '';
  }
  function terminarGuia() {
    if (!J) return;
    J.guia = null; quitarPista();
    callarVoz();
    $('guia').hidden = true;
    enfocar([]);
    prog.guias[J.n.id] = true; guardar();
  }
  function comprobarGuiaValvula() {
    var p = pasoGuia();
    if (p && p.espera && p.espera.t === 'valv' && J.valv[p.espera.g] === p.espera.r) { SON.toque(); avanzarGuia(); }
  }
  // Durante la guía sólo se permite la acción que pide el paso actual
  function guiaBloquea(acc) {
    var p = pasoGuia(); if (!p) return null;
    var e = p.espera;
    if (!e) return T('g_siguiente');
    if (e.t === 'valv') return T('g_valvula');
    if (e.t === 'v') return (acc.t === 'v' && acc.a === e.a && acc.b === e.b) ? null : T('g_trasvase');
    if (e.t === 'g') {
      if (acc.t !== 'g' || acc.g !== e.g) return T('g_grifo');
      if (e.r !== undefined && acc.r !== e.r) return T('g_ruta');
    }
    return null;
  }
  // Guarda una nota en el cuaderno; devuelve su título si es nueva
  function anotar(id) {
    if (!id || prog.notas[id]) return null;
    prog.notas[id] = Date.now(); guardar();
    $('b-leyenda').classList.add('con-nota');
    var n = TX.NOTAS.filter(function (x) { return x[0] === id; })[0];
    setTimeout(function () { revisarLogros(); }, 600);
    return n ? n[IDIOMA === 'en' ? 2 : 1][0] : null;
  }
  $('guia-sig').addEventListener('click', function () { SON.toque(); avanzarGuia(); });
  $('guia-saltar').addEventListener('click', function () { SON.toque(); terminarGuia(); });

  // ───────────────────────── Victoria y recompensas ─────────────────────────
  function victoria() {
    var libresAntes = estrellasLibres();
    J.fin = true; callarAviso(); animoClientes('fiesta'); vibrar([20, 60, 20, 60, 50]);
    var n = J.n, tx = TN(n);
    var dom = J.movs <= J.limite;
    var ing = retoEnPie(true);
    var antes = n.modo ? {} : prog.niveles[n.id] || {}, primera = !antes.res;
    var reg = { res: 1, dom: antes.dom || (dom ? 1 : 0), ing: antes.ing || (ing ? 1 : 0), mejor: Math.min(antes.mejor || 999, J.movs) };
    if (!n.modo) prog.niveles[n.id] = reg;
    // Estrellas: las nuevas del nivel; en el Obrador sin fin y el reto del día, todas las conseguidas (el reto da el doble)
    var ganadas = 1 + (dom ? 1 : 0) + (ing ? 1 : 0), nuevas = n.modo ? ganadas * (n.modo === 'diario' ? 2 : 1) : (reg.res + reg.dom + reg.ing) - ((antes.res || 0) + (antes.dom || 0) + (antes.ing || 0));
    if (n.modo) { prog.extra += nuevas; terminarModo(n); }
    if (primera && n.jefe && !n.modo) prog.extra += 2;
    var vidaGanada = !n.modo && !primera && vidas() < maxVidas(); if (vidaGanada) prog.vidas.n++;
    if (n.objetivos.some(function (o) { return o.pide; })) prog.cont.combos = (prog.cont.combos || 0) + (primera ? 1 : 0);
    if (primera && (n.id === 12 || n.id === 48)) setTimeout(function () { toast('<span class="toast-ic">' + (n.id === 48 ? IC.infinito : IC.calendario) + '</span><span><b>' + T(n.id === 48 ? 'abierto_infinito' : 'abierto_diario') + '</b><small>' + T('abierto_sub') + '</small></span>', SON.logro); }, 6500);
    if (!prog.notas.puntos && n.id >= 1) prog.notas.puntos = Date.now();
    if (PLAT && PLAT.enPlayables && window.ytgame) { try { ytgame.engagement.sendScore({ value: estrellasTotales() }).catch(function () {}); } catch (e) { /* opcional */ } }
    var dulce = dulceDeNivel(n.id), dulceNuevo = !!(dulce && !prog.vitrina[dulce[0]]);
    if (dulce) prog.vitrina[dulce[0]] = true;
    prog.cont.sinPistas = J.pistas === 0 ? prog.cont.sinPistas + 1 : 0;
    // Racha amable: cada 3 victorias, un regalo; perder sólo baja un paso
    var regaloRacha = null;
    if (primera || n.modo) { prog.racha++; if (prog.racha % 3 === 0) { regaloRacha = prog.racha % 2 ? 'varita' : 'reloj'; prog.ayudas[regaloRacha]++; } }
    mision('ganar', 1); mision('estrellas', nuevas); mision('puntos', dom && ing ? 1 : 0); if (J.pistas === 0) mision('sinpistas', 1);
    guardar();
    var p = reg;
    var logrosNuevos = revisarLogros({ silencio: true, tresSellos: p.dom && p.ing, sinDeshacer: J.par >= 4 && J.reinicios === 0 && !J.perdio, rapido: Date.now() - J.inicio < 30000 && !J.conGuia, tenaz: J.perdio });
    var partida = J;
    bajarMusica(true);
    setTimeout(function () {
      if (J !== partida) return; // el jugador ya salió del nivel
      SON.victoria(); confeti(80); MAGIA.fuegos(7); destelloBorde('#ffd21f'); $('pantalla-nivel').classList.add('gano'); setTimeout(function () { $('pantalla-nivel').classList.remove('gano'); }, 2600);
      J.n.objetivos.forEach(function (o, i) { var g = R.obj[o.id].g; if (!reducido) g.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-22px) rotate(-7deg) scale(1.080)', offset: 0.35 }, { transform: 'translateY(0) rotate(4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 620, delay: i * 130, iterations: 2, easing: 'ease-in-out' }); });
      setTimeout(function () {
        if (J === partida) ventanaVictoria(n, dom, ing, primera, dulce, dulceNuevo, logrosNuevos, { antes: libresAntes, nivel: nuevas, jefe: primera && n.jefe && !n.modo ? 2 : 0, previas: [antes.res, antes.dom, antes.ing], vida: vidaGanada, regalo: regaloRacha, cadena: partida.mejorCadena });
      }, 1150);
    }, 450);
  }
  function confeti(cuantos) {
    if (reducido) return;
    var esc = document.querySelector('.escenario'), colores = ['#ff2e7e', '#ffd877', '#3fd0bb', '#86c443', '#7b52d9', '#f5a524'];
    cuantos = Math.ceil((cuantos || 46) * (ligero ? 0.5 : 1));
    for (var i = 0; i < cuantos; i++) {
      var d = document.createElement('i'); d.className = 'confeti';
      d.style.left = (Math.random() * 100) + '%'; d.style.background = colores[i % colores.length];
      d.style.width = (6 + Math.random() * 6) + 'px'; d.style.height = (10 + Math.random() * 8) + 'px';
      esc.appendChild(d);
      d.animate([{ transform: 'translate(0,-20px) rotate(0deg)', opacity: 1 }, { transform: 'translate(' + ((Math.random() - 0.5) * 160) + 'px,' + (esc.clientHeight + 40) + 'px) rotate(' + (360 + Math.random() * 720) + 'deg)', opacity: 0.9 }],
        { duration: 1800 + Math.random() * 1400, delay: Math.random() * 400, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' });
      setTimeout(d.remove.bind(d), 3800);
    }
  }
  var ESTRELLA_D = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.300 3.500 1.300-7.100L1.800 9.200l7.100-.9Z';
  function estrellaSVG(si) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ESTRELLA_D + '" fill="' + (si ? '#ffcf33' : '#e9d5c0') + '" stroke="' + (si ? '#b96f0c' : '#cdb298') + '" stroke-width="1.5" stroke-linejoin="round"/>' + (si ? '<path d="M8.600 9.600l2.500-.4 1-2.200" fill="none" stroke="#fff6cf" stroke-width="1.500" stroke-linecap="round"/>' : '') + '</svg>'; }
  // Qué espera en el nivel siguiente
  function avance(n) { return n.region !== J.n.region ? T('nueva_region', { r: regionNombre(n.region) }) : n.jefe ? T('desafio_t') + ' · ' + TN(n).titulo : esSorpresa(n) ? T('sorpresa_t') : TN(n).titulo; }
  function ventanaVictoria(n, dom, ing, primera, dulce, dulceNuevo, logrosNuevos, pt) {
    var sig = n.modo ? (n.modo === 'infinito' ? { id: 'inf' } : null) : NIVELES.filter(function (x) { return x.id === n.id + 1; })[0], tx = TN(n);
    // Se ve lo mismo que en el mapa: las de otras partidas siguen encendidas y las nuevas llevan su «+1»
    var logradas = [true, dom, ing], encendidas = logradas.map(function (x, i) { return !!(x || pt.previas[i]); }), faltan = encendidas.filter(function (x) { return !x; }).length, vale = n.modo === 'diario' ? 2 : 1;
    var est = function (txt, i) {
      var si = encendidas[i], nueva = si && !pt.previas[i];
      return '<span class="v-est' + (si ? ' si' : '') + (nueva ? ' nueva' : '') + (i === 1 ? ' centro' : '') + '" style="animation-delay:' + (0.25 + i * 0.24) + 's"><span>' + estrellaSVG(si) + (nueva ? '<em>+' + vale + '</em>' : '') + '</span><small>' + txt + (si && !nueva ? '<u>' + T('v_ya') + '</u>' : '') + '</small></span>';
    };
    var deLogros = logrosNuevos.reduce(function (t, l) { return t + l[5]; }, 0);
    var partes = [[n.modo === 'diario' ? 'v_de_reto' : 'v_de_nivel', pt.nivel], ['v_de_jefe', pt.jefe], ['v_de_logros', deLogros]].filter(function (x) { return x[1]; });
    var pasos = pt.regalo ? 3 : prog.racha % 3, zona = zonaSiguiente(), disp = estrellasLibres(), sumadas = Math.max(0, disp - pt.antes), lista = disp >= zona.coste;
    var destacar = lista && prog.obra < 3; // las primeras mejoras se celebran en grande
    var icAyuda = function (a) { return '<img class="ic-ayuda" src="assets/ic_' + a + '.webp" alt="">'; };
    var vecino = VECINOS[(n.id * 3) % VECINOS.length], obj = (n.objetivos || []).filter(function (o) { return o.img; })[0];
    var extras = [];
    if (n.jefe && n.region <= 4) extras.push('<div class="v-extra"><img src="assets/ic_tarta.webp" alt=""><span><b>' + T('v_fragmento') + '</b><small>' + T('v_fragmento_sub', { n: fragmentos() }) + '</small></span></div>');
    if (pt.vida) extras.push('<div class="v-extra">' + CORAZON_SVG + '<span><b>' + T('v_vida') + '</b><small>' + T('v_vida_d') + '</small></span></div>');
    if (pt.regalo) extras.push('<div class="v-extra oro">' + icAyuda(pt.regalo) + '<span><b>' + T('racha_regalo', { t: T(pt.regalo === 'varita' ? 'varita' : 'reloj_t') }) + '</b></span></div>');
    if (dulce && dulceNuevo) extras.push('<button class="v-extra" id="v-dulce"><img src="assets/vitrina/' + dulce[0] + '.webp" alt=""><span><b>' + nombreDulce(dulce) + '</b><small>' + T('v_nuevo_dulce') + ' · ' + T('v_ver_receta') + '</small></span></button>');
    logrosNuevos.forEach(function (l) { extras.push('<div class="v-extra">' + IC.trofeo + '<span><b>' + logroDatos(l).t + '</b><small>' + nEstrellas(l[5]) + '</small></span></div>'); });
    abrirModal('<div class="v-rayos" aria-hidden="true"></div>' +
      '<div class="v-cinta"><h2>' + T(n.jefe ? 'v_titulo_jefe' : 'v_ventana') + '</h2></div>' +
      '<div class="v-estrellas">' + est(T('v_estrella1'), 0) + est(T('v_estrella2', { n: J.limite }), 1) + est(tx.ingenio || T('s_ingenio'), 2) + '</div>' +
      '<div class="v-escena"><span class="v-bicho"><img src="' + RETRATO[vecino[0]] + '" alt="" style="' + (vecino[1] ? 'filter:hue-rotate(' + vecino[1] + 'deg)' : '') + '">' + (obj ? '<img class="v-plato" src="assets/' + obj.img + '.webp" alt="">' : '') + '</span>' +
      '<div class="v-dicho"><b>' + persNombre(tx.fin.q) + '</b><p>' + tx.fin.t + '</p></div></div>' +
      '<p class="v-ganadas' + (sumadas ? '' : ' cero') + '">' + (sumadas ? nEstrellas(sumadas) : faltan ? T(faltan === 1 ? 'v_falta_una' : 'v_faltan_n', { n: faltan }) : T('v_sin_nuevas')) + (n.modo === 'diario' ? '<small>' + T('v_doble') + '</small>' : '') + '</p>' +
      (partes.length > 1 || (partes.length && !pt.nivel) ? '<div class="v-partes">' + partes.map(function (x) { return '<span>' + T(x[0]) + ' <b>+' + x[1] + '</b></span>'; }).join('') + '</div>' : '') +
      barraMejora(zona, pt.antes, '', 'v-meta') +
      (!primera && !n.modo ? '' : '<div class="v-racha" role="img" aria-label="' + T('racha') + ' ' + pasos + '/3"><span>' + T('racha') + '</span><i class="' + (pasos > 0 ? 'si' : '') + '"></i><i class="' + (pasos > 1 ? 'si' : '') + '"></i><i class="regalo ' + (pasos > 2 ? 'si' : '') + '">' + COFRE_SVG + '</i></div>') +
      extras.slice(0, 2).join('') +
      '<div class="v-acciones"><button class="btn-redondo crema" id="b-v-mapa" aria-label="' + T('v_mapa') + '">' + IC_MAPA + '</button>' +
      (destacar || (lista && !sig) ? '<button class="btn" id="b-v-obra">' + T('restaurar') + '</button>' : sig ? '<button class="btn" id="b-v-sig">' + (n.modo === 'infinito' ? T('v_siguiente_inf', { n: n.k + 1 }) : T('siguiente') + '<small>' + avance(sig) + '</small>') + '</button>' : '<button class="btn" id="b-v-mapa2">' + T('v_mapa') + '</button>') +
      (lista && !destacar && sig ? '<button class="btn-redondo uva late" id="b-v-obra" aria-label="' + T('v_restaurar', { t: zona.t }) + '">' + IC_MARTILLO + '</button>' : '<button class="btn-redondo crema" id="b-v-repetir" aria-label="' + T('v_repetir') + '">' + IC_REPETIR + '</button>') + '</div>' +
      '<div class="lamina" id="lamina" hidden></div>', function (m) {
      m.querySelector('.ventana').classList.add('victoria');
      encendidas.forEach(function (si, i) { if (si) setTimeout(function () { var x = m.querySelectorAll('.v-est')[i]; if (!$('modal').hidden && x) { SON.sello(i); vibrar(14); var q = x.querySelector('svg').getBoundingClientRect(), e = document.querySelector('.escenario').getBoundingClientRect(), px = q.left + q.width / 2 - e.left, py = q.top + q.height / 2 - e.top; MAGIA.aro(px, py, '#ffd21f', q.width * 0.85, 520, 9); MAGIA.chispas(px, py, ['#ffd21f', '#fff6c4', '#ff8fd0'], 16, 250, 950); } }, 420 + i * 240); });
      if (logrosNuevos.length || pt.regalo) setTimeout(function () { if (!$('modal').hidden) SON.logro(); }, 2500);
      var partida = J;
      setTimeout(function () { bajarMusica(false); if (J === partida && !$('modal').hidden && m.querySelector('.victoria')) decir(tx.fin.id); }, 1500);
      // Las estrellas ganadas vuelan una a una hasta la próxima mejora y llenan su barra
      var meta = m.querySelector('#v-meta'), num = meta.querySelector('strong'), saldo = meta.querySelector('.v-obra-ic u'), rel = meta.querySelector('.barrita i'), cuenta = pt.antes;
      var poner = function (x) { rel.style.width = Math.min(100, 100 * x / zona.coste) + '%'; saldo.textContent = x; num.innerHTML = faltanHTML(x, zona.coste); };
      setTimeout(function () { poner(pt.antes); }, 60);
      setTimeout(function () {
        if ($('modal').hidden || !meta.isConnected) return;
        var origen = [].map.call(m.querySelectorAll(pt.nivel ? '.v-est.nueva svg' : '.v-ganadas'), function (x) { var q = x.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
        var vuelan = Math.min(12, sumadas);
        estrellasVolando(origen, meta, vuelan, function () { poner(disp); if (lista) { meta.classList.add('lista'); meta.querySelector('div small').textContent = T('lista_mejora', { n: zona.coste }); if (sumadas) SON.logro(); } }, function (i) { cuenta = Math.round(pt.antes + sumadas * (i + 1) / vuelan); poner(cuenta); latido(meta); });
        if (!vuelan) poner(disp);
      }, 1250);
      var en = function (id, f) { var b = m.querySelector(id); if (b) b.addEventListener('click', function () { SON.toque(); callarVoz(); f(); }); };
      var lam = m.querySelector('#lamina');
      en('#v-dulce', function () { lam.innerHTML = '<div class="lamina-in"><img src="assets/vitrina/lamina_' + dulce[0] + '.webp" alt=""><b>' + nombreDulce(dulce) + '</b><small>' + T('toca_seguir') + '</small></div>'; lam.hidden = false; });
      lam.addEventListener('click', function () { lam.hidden = true; });
      en('#b-v-repetir', function () { cerrarModal(); cargarNivel(n.modo ? n : n.id); });
      en('#b-v-mapa', function () { cerrarModal(); abrirMapa(); }); en('#b-v-mapa2', function () { cerrarModal(); abrirMapa(); });
      en('#b-v-obra', function () { cerrarModal(); abrirObra(); });
      en('#b-v-sig', function () { cerrarModal(); if (n.modo === 'infinito') jugarInfinito(); else cargarNivel(sig.id); });
      if (!sig && !n.modo) setTimeout(function () {
        if (J !== partida || $('modal').hidden) return;
        hablar([{ id: 'epilogo', q: 'grumble', t: TX.HISTORIA[IDIOMA].epilogo }]);
      }, 6000);
    });
  }

  // ───────────────────────── Mi pastelería: el reino se restaura con las estrellas ─────────────────────────
  // Cada escena son dos copias de la misma ilustración: una a oscuras y otra a todo color que se va descubriendo zona a zona.
  // Zona: [x %, y %, radio x %, radio y %, nombre ES, nombre EN, estrellas]
  var ESCENAS = [
    { img: 'fachada', asp: 2064 / 1152, t: ['La fachada', 'The storefront'], zonas: [
      [43.9, 39.3, 14, 15, 'El cartel luminoso', 'The glowing sign', 3], [43.1, 66, 8.5, 18, 'La puerta de roble', 'The oak door', 3], [30, 64, 9, 18, 'El escaparate de panes', 'The bread window', 4], [57.5, 65.5, 10, 19, 'El escaparate de tartas', 'The cake window', 4], [51, 17, 25, 22, 'El tejado de nata', 'The frosting roof', 5],
      [69, 58, 10, 27, 'El gran saco de harina', 'The great flour sack', 6], [86, 70, 16, 25, 'La terraza', 'The terrace', 6], [87, 34, 17, 22, 'Luces y banderines', 'Lights and bunting', 7], [10, 46, 20, 34, 'El jardín de algodón', 'The cotton candy garden', 7], [36, 91, 50, 17, 'El camino de caramelos', 'The candy path', 8]],
      vecinos: [['grumble', 36, 93, 27, 2, 0], ['zippy', 62, 95, 20, 4, 0], ['miga', 78, 98, 24, 7, 0], ['zappy', 14, 97, 20, 9, 0]] },
    { img: 'cocina', asp: 1712 / 596, t: ['El obrador', 'The kitchen'], zonas: [
      [88.5, 22, 13, 32, 'Los farolillos', 'The lanterns', 7], [14.5, 52, 18, 62, 'La estantería del pan', 'The bread shelf', 8], [44, 24, 12, 28, 'Los utensilios', 'The utensils', 8], [66, 50, 12, 62, 'El fogón', 'The stove', 9], [40, 80, 12, 32, 'La cafetera', 'The coffee maker', 9], [79.5, 74, 9, 34, 'La batidora mágica', 'The magic mixer', 10], [95, 80, 9, 34, 'La planta de menta', 'The mint plant', 10]],
      vecinos: [['grumble', 55, 100, 62, 14, 0], ['miga', 30, 100, 52, 16, 0]] },
    { img: 'isla', asp: 1438 / 697, t: ['La isla de bizcocho', 'The sponge cake isle'], zonas: [
      [22, 24, 18, 30, 'Las montañas de galleta', 'The cookie mountains', 10], [25, 62, 25, 30, 'Los pisos de bizcocho', 'The cake layers', 10], [45, 86, 28, 26, 'La terraza de gofre', 'The waffle deck', 11], [62, 48, 12, 32, 'El cristal de limón', 'The lemon crystal', 11], [79, 86, 17, 26, 'El río de glaseado', 'The frosting river', 12], [80, 36, 15, 42, 'El Corazón Primordial', 'The Primordial Heart', 13]],
      vecinos: [['zappy', 24, 45, 20, 19, 200], ['zippy', 55, 80, 20, 20, 90]] },
    { img: 'castillo', asp: 1515 / 680, t: ['El castillo de nata', 'The cream castle'], zonas: [
      [18, 32, 24, 36, 'El cielo de nata', 'The cream sky', 13], [21, 86, 24, 32, 'El bosque de algodón', 'The cotton candy grove', 14], [47, 52, 10, 40, 'La torre del oeste', 'The west tower', 15], [87, 52, 13, 44, 'Las torres del este', 'The east towers', 16], [60, 86, 15, 26, 'La gran puerta', 'The great gate', 17], [68, 36, 15, 44, 'La Corona de Azúcar', 'The Sugar Crown', 19]],
      vecinos: [['grumble', 33, 99, 34, 25, 0], ['miga', 9, 99, 30, 26, 0]] }
  ];
  var TODAS_ZONAS = []; ESCENAS.forEach(function (e, i) { e.desde = TODAS_ZONAS.length; e.zonas.forEach(function (z, k) { TODAS_ZONAS.push({ esc: i, k: k, z: z }); }); });
  var IC_MAPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2.500 6 2.500 6-2.500v14.500l-6 2.500-6-2.500-6 2.500z" fill="#ffe7a8" stroke="#2a0f52" stroke-width="1.800" stroke-linejoin="round"/><path d="M9 3.500v14.500M15 6v14.500" stroke="#2a0f52" stroke-width="1.500"/></svg>';
  var IC_REPETIR = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a0f52" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 13a7 7 0 1 1-2-5.500"/><path d="M18.500 3v5h-5"/></svg>';
  var IC_MARTILLO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 11l3 3L7 21a2 2 0 0 1-3-3z" fill="#e3a96f" stroke="#3b1f56" stroke-width="1.600" stroke-linejoin="round"/><path d="M9 6l4-3 8 8-3 4-3-3-1.500 1.500-4-4L11 8z" fill="#ffd34d" stroke="#3b1f56" stroke-width="1.600" stroke-linejoin="round"/></svg>';
  function estrellasTotales() { var t = prog.extra || 0; for (var id in prog.niveles) { var p = prog.niveles[id]; t += (p.res ? 1 : 0) + (p.dom ? 1 : 0) + (p.ing ? 1 : 0); } return t; }
  function estrellasLibres() { var g = 0; for (var i = 0; i < prog.obra && i < TODAS_ZONAS.length; i++) g += TODAS_ZONAS[i].z[6]; return Math.max(0, estrellasTotales() - g - COSTE_FIESTA * (prog.fiestas || 0)); }
  function zonaSiguiente() { var q = TODAS_ZONAS[prog.obra]; return q ? { esc: q.esc, k: q.k, z: q.z, t: q.z[IDIOMA === 'en' ? 5 : 4], coste: q.z[6] } : { fiesta: true, esc: ESCENAS.length - 1, k: -1, z: [50, 50], t: T('fiesta'), coste: COSTE_FIESTA }; }
  var COSTE_FIESTA = 20; // con todo reformado, las estrellas siguen sirviendo para celebrar fiestas (y dan ayudas)
  // Regalo de cada reforma, en orden: dulces de la vitrina, mesas del obrador y ayudas
  var REGALOS = ['p14', 'varita', 'p13', 'menta', 'p16', 'reloj', 'p15', 'p23', 'varita', 'p24', 'p26', 'reloj', 'p17', 'chocolate', 'p18', 'varita', 'p25', 'p19', 'reloj', 'p20', 'galaxia', 'p21', 'varita', 'p27', 'p28', 'reloj', 'p29', 'p22', 'p30'];
  function regaloZona(num) {
    var id = REGALOS[num - 1]; if (!id) return null;
    if (/^p\d/.test(id) && !prog.vitrina[id]) { var d = TX.VITRINA.filter(function (p) { return p[0] === id; })[0]; return { id: id, dulce: true, t: nombreDulce(d), img: 'assets/vitrina/' + id + '.webp' }; }
    var ms = TX.MESAS.filter(function (x) { return x[0] === id; })[0];
    if (ms && !prog.mesas[id]) return { id: id, mesa: true, t: T('regalo_mesa', { t: IDIOMA === 'en' ? ms[2] : ms[1] }), img: 'assets/ic_tarta.webp' };
    var a = id === 'reloj' ? 'reloj' : 'varita'; return { id: a, ayuda: true, t: T('regalo_' + a), img: 'assets/ic_' + a + '.webp' }; // si ya tenía el regalo, una ayuda
  }
  function darRegalo(g) { if (!g) return; if (g.dulce) prog.vitrina[g.id] = true; else if (g.mesa) prog.mesas[g.id] = true; else prog.ayudas[g.id]++; }
  var escActual = 0, obrando = false;
  function mascaraZona(z) { return 'radial-gradient(' + z[2] + '% ' + z[3] + '% at ' + z[0] + '% ' + z[1] + '%, #000 74%, transparent 100%)'; }
  function hechasEn(i) { var e = ESCENAS[i]; return Math.max(0, Math.min(e.zonas.length, prog.obra - e.desde)); }
  // La escena a oscuras y, encima, a todo color sólo lo ya reformado
  function capasEscena(i) {
    var e = ESCENAS[i], n = hechasEn(i), todo = n >= e.zonas.length, src = 'assets/escena_' + e.img + '.webp';
    var mk = todo ? 'none' : n ? e.zonas.slice(0, n).map(mascaraZona).join(',') : 'linear-gradient(transparent,transparent)';
    return '<img class="esc-gris" src="' + src + '" alt="" draggable="false"' + (todo ? ' hidden' : '') + '><img class="esc-color" src="' + src + '" alt="" draggable="false" style="-webkit-mask-image:' + mk + ';mask-image:' + mk + '">';
  }
  // Vista de conjunto: las cuatro escenas a la vez, con lo hecho y lo pendiente. Si sobra sitio, las listas salen abiertas.
  function abrirPlano() {
    if (obrando) return;
    var en = IDIOMA === 'en', total = TODAS_ZONAS.length, hechas = Math.min(prog.obra, total), costo = 0, caja = $('pantalla-obra'), aLaVista = caja.clientWidth >= 680 && caja.clientHeight > caja.clientWidth; SON.toque(); callarAviso();
    TODAS_ZONAS.forEach(function (q, i) { if (i >= prog.obra) costo += q.z[6]; });
    var h = '<div class="plano-cab"><div><b>' + T('plano_t') + '</b><span class="barrita"><i style="width:' + 100 * hechas / total + '%"></i></span><small>' + T('obra_sub', { a: hechas, b: total }) + (costo ? ' · ' + T('plano_costo', { n: costo }) + ' ' + estrellaSVG(true) : ' · ' + T('plano_fin')) + '</small></div><button class="btn-redondo crema" id="b-plano-x" aria-label="' + T('cerrar') + '">✕</button></div><div class="plano-lista">';
    ESCENAS.forEach(function (e, i) {
      var n = hechasEn(i), falta = e.zonas.length - n, pins = '', filas = '';
      e.zonas.forEach(function (z, k) {
        var num = e.desde + k, est = k < n ? 'ok' : num === prog.obra ? 'sig' : 'pte';
        pins += '<i class="pin ' + est + '" style="left:' + z[0] + '%;top:' + z[1] + '%">' + (est === 'ok' ? '✓' : k + 1) + '</i>';
        if (est !== 'ok') filas += '<li><button data-ir="' + i + ',' + k + '"' + (est === 'sig' ? ' class="sig"' : '') + '><i class="pin ' + est + '">' + (k + 1) + '</i><span>' + z[en ? 5 : 4] + '</span><em>' + z[6] + estrellaSVG(true) + '</em></button></li>';
      });
      var gente = e.vecinos.filter(function (v) { return prog.obra >= v[4]; }).map(function (v) { return '<img class="plano-vecino" src="' + RETRATO[v[0]] + '" alt="" style="left:' + v[1] + '%;top:' + v[2] + '%;height:' + v[3] + '%' + (v[5] ? ';filter:hue-rotate(' + v[5] + 'deg)' : '') + '">'; }).join('');
      h += '<article class="plano-esc' + (falta ? '' : ' completa') + '"><button class="plano-foto" data-ir="' + i + ',-1" style="aspect-ratio:' + e.asp.toFixed(3) + '" aria-label="' + e.t[en ? 1 : 0] + '. ' + T('obra_sub', { a: n, b: e.zonas.length }) + '">' + capasEscena(i) + gente + pins + '</button>' +
        (falta ? '<details' + (aLaVista ? ' open' : '') + '><summary><b>' + e.t[en ? 1 : 0] + '</b><small>' + n + '/' + e.zonas.length + '</small><em>' + T('plano_faltan', { n: falta }) + '</em></summary><ul>' + filas + '</ul></details>' : '<p class="plano-ok"><b>' + e.t[en ? 1 : 0] + '</b><em>' + T('plano_hecha') + '</em></p>') + '</article>';
    });
    var p = $('obra-plano'); p.innerHTML = h + '</div>'; p.hidden = false; p.scrollTop = 0; $('b-plano-x').focus({ preventScroll: true });
    $('b-plano-x').onclick = function () { SON.toque(); cerrarPlano(); };
    p.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function () {
      var q = b.getAttribute('data-ir').split(','), k = +q[1]; SON.toque(); cerrarPlano(); escActual = +q[0]; pintarObra(); enfocarZona(false, k >= 0 ? ESCENAS[escActual].zonas[k] : null);
    }; });
  }
  function cerrarPlano() { $('obra-plano').hidden = true; $('obra-plano').innerHTML = ''; }
  function abrirObra() {
    cerrarPlano();
    J = null; callarAviso(); obrando = false;
    mostrar('pantalla-obra', 'assets/suave_taller.jpg', 'portada');
    var s = zonaSiguiente(); escActual = s ? s.esc : ESCENAS.length - 1;
    pintarObra(); requestAnimationFrame(function () { enfocarZona(false); });
    if (!prog.obraVista) { prog.obraVista = true; guardar(); hablar([{ q: 'grumble', t: T('obra_hola') }]); }
  }
  function medirObra() {
    var c = $('obra-scroll'), l = $('obra-lienzo'), a = ESCENAS[escActual].asp, h = Math.max(c.clientHeight * (c.clientWidth > c.clientHeight ? 1.3 : 1), c.clientWidth / a);
    l.style.height = h + 'px'; l.style.width = h * a + 'px'; c.scrollTop = (h - c.clientHeight) / 2;
  }
  function enfocarZona(suave, zona) {
    var s = zonaSiguiente(), c = $('obra-scroll'), l = $('obra-lienzo'), z = zona || (s && s.esc === escActual ? s.z : [50, 50]);
    c.scrollTo({ left: l.clientWidth * z[0] / 100 - c.clientWidth / 2, top: l.clientHeight * z[1] / 100 - c.clientHeight * 0.46, behavior: suave && !reducido ? 'smooth' : 'auto' });
  }
  var TELA = '<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round"><path d="M2 2L56 10M2 2L48 32M2 2L32 48M2 2L10 56"/><path d="M20 4.500Q18 10 18.500 13 13 14 13 18 8 17 4.600 20M36 7Q32 16 33 22 24 24 22 32 14 31 7.400 37M50 9Q45 21 45 30 33 33 30 45 19 44 9.500 51"/></g></svg>';
  function pintarObra() {
    var e = ESCENAS[escActual], hechas = Math.max(0, Math.min(e.zonas.length, prog.obra - e.desde)), s = zonaSiguiente(), completa = hechas >= e.zonas.length;
    var h = capasEscena(escActual);
    e.zonas.forEach(function (z, i) { if (i >= hechas) h += '<span class="tela' + (i % 2 ? ' inv' : '') + '" style="left:' + z[0] + '%;top:' + z[1] + '%">' + TELA + '</span>'; });
    e.vecinos.forEach(function (v) { if (prog.obra >= v[4]) h += '<button class="vecino" data-q="' + v[0] + '" style="left:' + v[1] + '%;top:' + v[2] + '%;height:' + v[3] + '%" aria-label="' + persNombre(v[0]) + '"><img src="' + RETRATO[v[0]] + '" alt="" style="' + (v[5] ? 'filter:hue-rotate(' + v[5] + 'deg)' : '') + '"></button>'; });
    if (!s.fiesta && s.esc === escActual) h += '<button class="chincheta' + (estrellasLibres() >= s.coste ? ' lista' : '') + '" id="b-chincheta" style="left:' + s.z[0] + '%;top:' + s.z[1] + '%" aria-label="' + s.t + '">' + IC_MARTILLO + '</button>';
    $('obra-lienzo').innerHTML = h; medirObra();
    $('obra-titulo').innerHTML = '<b>' + e.t[IDIOMA === 'en' ? 1 : 0] + '</b><span class="barrita"><i style="width:' + 100 * hechas / e.zonas.length + '%"></i></span><small>' + T('obra_sub', { a: hechas, b: e.zonas.length }) + '</small>';
    var libres = estrellasLibres(); pintarEstrellas(); $('obra-estrellas').innerHTML = estrellaSVG(true) + '<b>' + libres + '</b>'; $('obra-estrellas').setAttribute('aria-label', T('estrellas', { n: libres }));
    $('b-plano').querySelector('small').textContent = Math.min(prog.obra, TODAS_ZONAS.length) + '/' + TODAS_ZONAS.length;
    $('b-obra-ant').hidden = escActual === 0; $('b-obra-sig').hidden = escActual >= ESCENAS.length - 1;
    var t = $('obra-tarjeta'), prox = siguienteNivel();
    if (escActual > s.esc) t.innerHTML = '<div class="con-candado">' + IC.candado + '<b>' + T('obra_bloq', { t: ESCENAS[escActual - 1].t[IDIOMA === 'en' ? 1 : 0] }) + '</b></div>';
    else {
      var puede = libres >= s.coste;
      var rg = s.fiesta ? null : regaloZona(prog.obra + 1);
      t.innerHTML = (rg ? '<span class="obra-regalo"><img src="' + rg.img + '" alt=""><small>' + T('regalo') + '</small></span>' : '') + '<div><small>' + (s.fiesta ? T('obra_fin') : T('a_por', { n: s.coste })) + '</small><b>' + s.t + '</b><span class="barrita"><i style="width:' + Math.min(100, 100 * libres / s.coste) + '%"></i></span>' + (puede ? '' : '<small>' + T('obra_falta', { n: s.coste - libres }) + '</small>') + '</div>' +
        (puede ? '<button class="btn" id="b-restaurar">' + T(s.fiesta ? 'fiesta_b' : 'restaurar') + '<span class="precio">−' + s.coste + estrellaSVG(true) + '</span></button>' : '<button class="btn" id="b-obra-jugar">' + (prox ? T('jugar_nivel', { n: prox.id }) : T('infinito')) + '</button>');
    }
    var on = function (id, f) { var b = $(id); if (b) b.onclick = f; };
    on('b-restaurar', restaurarZona); on('b-chincheta', function () { if (estrellasLibres() >= s.coste) restaurarZona(); else { SON.toque(); toast('<span class="toast-ic">' + estrellaSVG(true) + '</span><span><b>' + s.t + '</b><small>' + T('obra_falta', { n: s.coste - estrellasLibres() }) + '</small></span>'); } });
    on('b-obra-jugar', function () { SON.toque(); if (prox) cargarNivel(prox.id); else jugarInfinito(); });
    $('obra-lienzo').querySelectorAll('.vecino').forEach(function (b) { b.onclick = function () { SON.burbuja(); vibrar(8); if (!reducido) b.querySelector('img').animate([{ transform: 'scale(1.08,.9)' }, { transform: 'translateY(-18%)', offset: 0.4 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' }); frase({ grumble: 'bienvenida', zippy: 'genial', zappy: 'bien_hecho', miga: 'desperto' }[b.getAttribute('data-q')]); }; });
  }
  function restaurarZona() {
    var s = zonaSiguiente(); if (obrando || estrellasLibres() < s.coste) return;
    if (s.fiesta) { celebrarFiesta(); return; }
    var regalo = regaloZona(prog.obra + 1);
    obrando = true; if (escActual !== s.esc) { escActual = s.esc; pintarObra(); }
    $('obra-tarjeta').classList.add('ocupada'); enfocarZona(true);
    var saldo = $('obra-estrellas'), sr = saldo.getBoundingClientRect();
    if ($('b-chincheta')) estrellasVolando({ x: sr.left + 20, y: sr.top + sr.height / 2 }, $('b-chincheta'), Math.min(5, s.coste));
    prog.obra++; darRegalo(regalo); var titulos = subirRango(); guardar();
    saldo.querySelector('b').textContent = estrellasLibres(); latido(saldo);
    var ch = $('b-chincheta'), l = $('obra-lienzo'), z = s.z, e = ESCENAS[s.esc];
    [0, 260, 520].forEach(function (ms) { setTimeout(function () { SON.abre(); vibrar(22); if (ch && !reducido) MAGIA.chispas(ch.getBoundingClientRect().left + 24 - document.querySelector('.escenario').getBoundingClientRect().left, ch.getBoundingClientRect().top + 24 - document.querySelector('.escenario').getBoundingClientRect().top, ['#ffd21f', '#ffffff'], 9, 190, 620), ch.animate([{ transform: 'translate(-50%,-50%) rotate(-35deg) scale(1.15)' }, { transform: 'translate(-50%,-50%) rotate(25deg)' }], { duration: 200, easing: 'ease-in' }); }, 350 + ms); });
    setTimeout(function () {
      if (ch) ch.remove();
      var im = document.createElement('img'); im.className = 'esc-nueva'; im.src = 'assets/escena_' + e.img + '.webp'; im.alt = ''; var mk = mascaraZona(z); im.style.webkitMaskImage = mk; im.style.maskImage = mk; l.insertBefore(im, l.querySelector('.tela'));
      SON.restaura(); vibrar([20, 40, 60]);
      var lr = l.getBoundingClientRect(), er = document.querySelector('.escenario').getBoundingClientRect(), mx = lr.left - er.left + lr.width * z[0] / 100, my = lr.top - er.top + lr.height * z[1] / 100;
      MAGIA.rayos(mx, my, '#ffe07a', 300, 1900); MAGIA.aro(mx, my, '#ffffff', 170, 800, 14); MAGIA.aro(mx, my, '#ffd21f', 260, 1100, 10); MAGIA.chispas(mx, my, ['#ffd21f', '#ff9dcb', '#ffffff', '#8fe8ff'], 46, 420, 1600); destelloBorde('#ffd21f');
      for (var i = 0; i < 26 && !reducido; i++) {
        var d = document.createElement('i'); d.className = 'polvo-magico'; d.style.left = z[0] + '%'; d.style.top = z[1] + '%'; if (i % 3 === 0) d.style.background = '#ff9dbb'; l.appendChild(d);
        var a = Math.random() * 6.283, q = 60 + Math.random() * 170;
        d.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * q + 'px,' + (Math.sin(a) * q - 30) + 'px) scale(1.300) rotate(200deg)', opacity: 0 }], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' });
      }
    }, 1150);
    setTimeout(function () {
      obrando = false; $('obra-tarjeta').classList.remove('ocupada');
      if ($('pantalla-obra').hidden) return;
      revisarLogros();
      var acabada = prog.obra >= e.desde + e.zonas.length;
      pintarObra();
      if (acabada) { prog.ayudas.varita++; prog.ayudas.reloj++; guardar(); }
      confeti(acabada ? 80 : 30); SON.victoria();
      var tr = titulos.length ? titulos[titulos.length - 1] : 0;
      abrirModal('<div class="v-rayos" aria-hidden="true"></div><div class="regalo-grande"><img src="' + regalo.img + '" alt=""></div><h2>' + (acabada ? T('obra_escena', { t: e.t[IDIOMA === 'en' ? 1 : 0] }) : T('mejora_hecha', { t: s.t })) + '</h2><p class="sub">' + T('regalo') + ': <b>' + regalo.t + '</b></p>' +
        (acabada ? '<p class="sub">' + T('obra_regalo') + '</p>' : '') + (tr ? '<div class="v-extra uva">' + IC.trofeo + '<span><b>' + T('sube_rango', { r: nombreRango(tr) }) + '</b><small>' + premioTexto(RANGOS[tr][3]) + '</small></span></div>' : '') +
        '<div class="acciones"><button class="btn" id="b-esc-sig">' + T('mejora_seguir') + '</button></div>', function (m) {
        m.querySelector('.ventana').classList.add('mejora');
        m.querySelector('#b-esc-sig').addEventListener('click', function () { SON.toque(); cerrarModal(); if (acabada && escActual < ESCENAS.length - 1) escActual++; pintarObra(); enfocarZona(!acabada); });
      });
    }, 2700);
  }
  function celebrarFiesta() {
    prog.fiestas = (prog.fiestas || 0) + 1; prog.ayudas.varita++; prog.ayudas.reloj++; guardar();
    SON.victoria(); confeti(90); destelloBorde('#ffd21f'); vibrar([20, 60, 20, 60, 50]); pintarObra();
    abrirModal('<div class="v-rayos" aria-hidden="true"></div><div class="regalo-grande"><img src="assets/ic_varita.webp" alt=""><img src="assets/ic_reloj.webp" alt=""></div><h2>' + T('fiesta') + '</h2><p class="sub">' + T('fiesta_d') + '</p><div class="acciones"><button class="btn" id="b-esc-sig">' + T('mejora_seguir') + '</button></div>', function (m) {
      m.querySelector('.ventana').classList.add('mejora'); m.querySelector('#b-esc-sig').addEventListener('click', function () { SON.toque(); cerrarModal(); });
    });
  }
  function moverEscena(d) { if (obrando) return; SON.toque(); escActual = Math.max(0, Math.min(ESCENAS.length - 1, escActual + d)); pintarObra(); enfocarZona(false); }
  $('b-obra-ant').addEventListener('click', function () { moverEscena(-1); }); $('b-obra-sig').addEventListener('click', function () { moverEscena(1); });
  $('b-plano').addEventListener('click', abrirPlano); $('obra-titulo').addEventListener('click', abrirPlano);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('obra-plano').hidden) cerrarPlano(); });
  $('b-obra-volver').addEventListener('click', function () { if (!obrando) { SON.toque(); abrirMapa(); } });
  $('b-obra-vitrina').addEventListener('click', function () { SON.toque(); ventanaVitrina(); });
  window.addEventListener('resize', function () { if (!$('pantalla-obra').hidden) { medirObra(); enfocarZona(false); } });

  // ───────────────────────── Misiones del día ─────────────────────────
  var MISIONES = [['ganar', 3], ['estrellas', 6], ['servir', 6], ['cadena', 3], ['sinpistas', 2], ['puntos', 2], ['ganar', 5], ['servir', 10], ['cadena', 5]], PREMIO_MISION = 1;
  function misionesAbiertas() { return resuelto(3); }
  function misionesHoy() {
    var h = hoy(); if (prog.mis.fecha === h) return prog.mis;
    var base = semillaDe(Number(h.replace(/-/g, '')), 77), ids = [], tipos = {};
    for (var i = 0; ids.length < 3; i++) { var k = semillaDe(base, i) % MISIONES.length; if (!tipos[MISIONES[k][0]]) { tipos[MISIONES[k][0]] = 1; ids.push(k); } }
    prog.mis = { fecha: h, ids: ids, p: {}, ok: {}, todo: false }; return prog.mis;
  }
  function mision(tipo, cant) {
    if (!misionesAbiertas() || !cant) return;
    var m = misionesHoy();
    m.ids.forEach(function (k) {
      if (MISIONES[k][0] !== tipo) return;
      var antes = m.p[k] || 0, meta = MISIONES[k][1]; m.p[k] = Math.min(meta, antes + cant);
      if (antes < meta && m.p[k] >= meta) toast('<span class="toast-ic">' + IC.hecho + '</span><span><b>' + T('mis_lista') + '</b><small>' + T('mis_' + tipo, { n: meta }) + '</small></span>', SON.logro);
    });
    guardar();
  }
  function misionesPorCobrar() { if (!misionesAbiertas()) return 0; var m = misionesHoy(), c = m.ids.filter(function (k) { return !m.ok[k] && (m.p[k] || 0) >= MISIONES[k][1]; }).length; return c + (!m.todo && m.ids.every(function (k) { return m.ok[k]; }) ? 1 : 0); }
  function pintarAvisos() {
    var nm = misionesPorCobrar(), z = zonaSiguiente(), lista = estrellasLibres() >= z.coste;
    $('b-misiones').classList.toggle('avisa', nm > 0); $('b-misiones').classList.toggle('bloq', !misionesAbiertas());
    ['b-obra', 'b-mapa-obra'].forEach(function (id) { $(id).classList.toggle('avisa', !!lista); });
  }
  function ventanaMisiones() {
    if (!misionesAbiertas()) { toast('<span class="toast-ic">' + IC.candado + '</span><span><b>' + T('mis_bloq') + '</b></span>'); return; }
    function dibujar(v) {
      var m = misionesHoy(), todas = m.ids.every(function (k) { return m.ok[k]; });
      v.querySelector('.ventana').innerHTML = '<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('misiones_t') + '</h2><p class="sub">' + T('misiones_d') + '</p><div class="misiones">' +
        m.ids.map(function (k) {
          var q = MISIONES[k], a = m.p[k] || 0, fin = a >= q[1];
          return '<div class="mision' + (m.ok[k] ? ' cobrada' : fin ? ' lista' : '') + '"><div><b>' + T('mis_' + q[0], { n: q[1] }) + '</b><span class="barrita"><i style="width:' + 100 * a / q[1] + '%"></i></span><small>' + a + '/' + q[1] + '</small></div>' + (m.ok[k] ? IC.hecho : fin ? '<button class="btn peq" data-k="' + k + '">' + T('mis_recoger') + '</button>' : '<span class="mis-premio">+' + PREMIO_MISION + estrellaSVG(true) + '</span>') + '</div>';
        }).join('') +
        '<div class="mision gran' + (m.todo ? ' cobrada' : todas ? ' lista' : '') + '"><img src="assets/ic_varita.webp" alt=""><img src="assets/ic_reloj.webp" alt=""><div><b>' + T('mis_todas') + '</b><small>' + T('mis_premio') + '</small></div>' + (m.todo ? IC.hecho : todas ? '<button class="btn peq" data-k="todo">' + T('mis_recoger') + '</button>' : IC.candado) + '</div></div>';
      v.querySelector('.cerrar').addEventListener('click', function () { SON.toque(); cerrarModal(); });
      v.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'), r = b.getBoundingClientRect();
        if (k === 'todo') { m.todo = true; prog.ayudas.varita++; prog.ayudas.reloj++; SON.cofre(); confeti(); } else { m.ok[k] = 1; SON.moneda(0.6); ganarEstrellas(PREMIO_MISION, { x: r.left + r.width / 2, y: r.top }); }
        guardar(); pintarAvisos(); dibujar(v);
      }); });
    }
    abrirModal('', dibujar);
  }

  // ───────────────────────── Obrador sin fin y reto del día ─────────────────────────
  // Los tableros se crean al momento en un trabajador con el mismo generador que hizo los niveles del mapa.
  // Si no se puede (sin trabajadores o sin candidato a tiempo), se remezcla un nivel del mapa: espejo y sabores cambiados.
  var trabajadoresInf = {}, esperasInf = {}, listosInf = {};
  function semillaDe(a, b) { var h = (2166136261 ^ a) >>> 0; h = Math.imul(h ^ b, 16777619); h ^= h >>> 13; h = Math.imul(h, 2246822507); return (h ^ (h >>> 16)) >>> 0; }
  function generarTablero(clave, t, semilla, cb) {
    if (listosInf[clave]) return cb(listosInf[clave]);
    var cola = esperasInf[clave] = esperasInf[clave] || [];
    cola.push(cb); if (cola.length > 1) return;
    var hecho = false, terminar = function (res) {
      if (hecho) return; hecho = true;
      listosInf[clave] = res; var l = esperasInf[clave] || []; delete esperasInf[clave]; l.forEach(function (f) { f(res); });
    };
    var plan = setTimeout(function () { terminar(remezcla(t, semilla)); }, 50000);
    try {
      if (typeof Worker === 'undefined') throw new Error('sin trabajadores');
      // Un trabajador para el Obrador sin fin y otro para el reto del día: no se hacen esperar entre sí
      var tipo = clave.slice(0, 3), trabInf = trabajadoresInf[tipo];
      if (!trabInf) {
        trabInf = trabajadoresInf[tipo] = new Worker('infinito.js');
        trabInf.onmessage = function (e) { var f = esperasInf['_' + e.data.clave]; if (f) { delete esperasInf['_' + e.data.clave]; f(e.data); } };
        trabInf.onerror = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); delete trabajadoresInf[tipo]; Object.keys(esperasInf).forEach(function (k) { if (k.slice(0, 4) === '_' + tipo) { var f = esperasInf[k]; delete esperasInf[k]; f({ ok: false }); } }); };
      }
      esperasInf['_' + clave] = function (d) { clearTimeout(plan); terminar(d.ok ? { nivel: d.nivel, minimo: d.sol.length, din: d.din } : remezcla(t, semilla)); };
      trabInf.postMessage({ clave: clave, t: t, semilla: semilla, segundos: 25 });
    } catch (e) { clearTimeout(plan); setTimeout(function () { terminar(remezcla(t, semilla)); }, 30); }
  }
  // Cuando el jugador espera: como mucho 12 s; si el tablero nuevo no llega, se juega una remezcla al momento
  function tableroConEspera(clave, t, semilla, cb) {
    var dado = false, tm = setTimeout(function () { if (!dado) { dado = true; cb(remezcla(t, semilla)); } }, 12000);
    generarTablero(clave, t, semilla, function (res) { if (!dado) { dado = true; clearTimeout(tm); cb(res); } });
  }
  // Remezcla de un nivel del mapa: mismo puzle (mismo mínimo) con otro aspecto
  function remezcla(t, semilla) {
    var azar = semilla;
    var al = function () { azar = semillaDe(azar, 99); return azar / 4294967296; };
    var cand = NIVELES.filter(function (x) { return x.id >= 25; });
    var base = cand[Math.min(cand.length - 1, Math.max(0, Math.round((t / 72) * (cand.length - 1) + (al() - 0.5) * 12)))];
    var n = JSON.parse(JSON.stringify({ vasijas: base.vasijas, grifos: base.grifos, compuertas: base.compuertas || [], objetivos: base.objetivos }));
    if (n.objetivos.length > 1) n.prisa = PRISA[base.id];
    var txt = JSON.stringify(n), fijos = {};
    if (/alambique|"sellada":true|"chocolate"|turbina/.test(txt)) { fijos.C = 1; fijos.M = 1; }
    if (/"cristal":true/.test(txt)) fijos.M = 1;
    if (/regaliz/.test(txt)) fijos.G = 1;
    var libres = ['C', 'M', 'G', 'F', 'L', 'B'].filter(function (k) { return !fijos[k]; });
    var usados = libres.filter(function (k) { return txt.indexOf('"' + k + '"') >= 0; });
    var mezcla = libres.slice().sort(function () { return al() - 0.5; }), cambio = {};
    usados.forEach(function (k, i) { cambio[k] = mezcla[i]; });
    var tr = function (k) { return cambio[k] || k; };
    n.vasijas.forEach(function (v) { v.capas = (v.capas || []).map(tr); });
    n.objetivos.forEach(function (o) {
      if (o.pide) { var p = {}; Object.keys(o.pide).forEach(function (k) { p[tr(k)] = o.pide[k]; }); o.pide = p; delete o.materia; delete o.necesita; }
      else if (o.materia) o.materia = tr(o.materia);
      // Los dulces cambian de sabor: se vuelven a nombrar (salvo la semilla y el molinillo)
      if (o.tipo !== 'turbina' && !/Semilla/.test(o.nombre || '')) { delete o.img; delete o.nombre; }
      else if (/Semilla/.test(o.nombre || '')) o.semilla = true;
    });
    if (al() < 0.5) { // espejo
      var X = function (x) { return 360 - x; };
      n.vasijas.forEach(function (v) { v.x = X(v.x); });
      n.objetivos.forEach(function (o) { o.x = X(o.x); });
      n.grifos.forEach(function (g) { g.sale = g.sale === 'izq' ? 'der' : 'izq'; if (g.valvula) g.valvula = [X(g.valvula[0]), g.valvula[1]]; g.rutas.forEach(function (ru) { ru.via = (ru.via || []).map(function (p) { return [X(p[0]), p[1]]; }); }); });
    }
    return { nivel: n, minimo: base.minimo, din: null, ensena: [base.ensena, (EN[base.id] || {}).ensena || base.ensena] };
  }
  var IMG_SABOR = { C: 'p15', M: 'p03', G: 'p19', U: 'p10', F: 'p14', L: 'p26', B: 'p08' };
  var IMG_MEZCLA = ['p21', 'p24', 'p25', 'p27', 'p13', 'p18', 'p17', 'p20', 'p11', 'p28'];
  // Viste un tablero recién creado: nombres de los dulces, textos en los dos idiomas, ambiente y reto de Ingenio
  function vestirModo(res, modo, k) {
    var n = res.nivel, id = modo === 'infinito' ? 1000 + k : 5000 + (k || 0), nombresEn = {}, aleat = semillaDe(id, k || 7);
    var corto = function (m, en) { return TX.MATERIAS[en ? 'en' : 'es'][m][0].split(' ')[0]; };
    n.objetivos.forEach(function (o) {
      if (o.tipo === 'turbina') { o.nombre = 'El Molinillo de Merengue'; nombresEn[o.id] = 'The Meringue Pinwheel'; return; }
      if (o.semilla) { delete o.semilla; o.img = 'dona_matcha'; o.nombre = 'La Semilla de Matcha'; nombresEn[o.id] = 'The Matcha Seed'; return; }
      if (o.pide) {
        var ks = Object.keys(o.pide).sort(), h = semillaDe(aleat, ks.join('').charCodeAt(0) + ks.length);
        o.img = 'vitrina/' + IMG_MEZCLA[h % IMG_MEZCLA.length];
        o.nombre = 'Tarta de ' + ks.map(function (m) { return corto(m); }).join(' y ');
        nombresEn[o.id] = ks.map(function (m) { return corto(m, true); }).join(' & ') + ' Cake';
      } else if (o.materia && !o.img) {
        o.img = 'vitrina/' + (IMG_SABOR[o.materia] || 'p01');
        o.nombre = 'Dulce de ' + corto(o.materia); nombresEn[o.id] = corto(o.materia, true) + ' Sweet';
      } else if (o.nombre && EN) { nombresEn[o.id] = o.nombre; }
    });
    n.vasijas.forEach(function (v) { if (v.nombre === 'Reserva') nombresEn[v.id] = 'Reserve'; });
    var fin = TX.FIN_POOL[(k || 0) % TX.FIN_POOL.length], kf = (k || 0) % TX.FIN_POOL.length;
    var consejo = res.ensena || (res.din || []).filter(function (d) { return TX.CONSEJOS[d]; }).slice(0, 2).map(function (d) { return TX.CONSEJOS[d]; });
    var ensES = res.ensena ? res.ensena[0] : consejo.map(function (c) { return c[0]; }).join(' ');
    var ensEN = res.ensena ? res.ensena[1] : consejo.map(function (c) { return c[1]; }).join(' ');
    var nivel = { id: id, modo: modo, k: k, region: 6 + ((k || 3) % 6), ambiente: AMBIENTES[(k || 4) % AMBIENTES.length],
      nivelPuntos: modo === 'infinito' ? 60 + k : 80,
      titulo: modo === 'infinito' ? 'Obrador sin fin · Nº ' + k : 'Reto del día', minimo: res.minimo, ensena: ensES || T('inf_consejo'),
      intro: [], guia: [], fin: { q: fin[0], t: fin[1], voz: 'fin_pool_' + kf }, ingenio: { tipo: 'sinPistas', txt: 'Resolver sin pistas' },
      vasijas: n.vasijas, grifos: n.grifos, compuertas: n.compuertas || [], objetivos: n.objetivos };
    EN[id] = { titulo: modo === 'infinito' ? 'Endless Bakery · No. ' + k : "Today's Challenge", ensena: ensEN || 'Plan before you move.', intro: [], guia: [], fin: fin[2], ingenio: 'Solve it without hints', nombres: nombresEn };
    return nivel;
  }
  function tInfinito(k) { return k <= 61 ? 11 + k : 48 + (semillaDe(prog.infinito.sal, k) % 25); }
  function abrirPreparando() {
    abrirModal('<div class="preparando"><img src="assets/grumble.webp" alt=""><h2>' + T('preparando') + '</h2><p class="sub">' + T('preparando_sub') + '</p><i class="girando"></i></div>');
  }
  function jugarInfinito() {
    if (!infinitoAbierto()) { toast('<span class="toast-ic">' + IC.candado + '</span><span><b>' + T('infinito_bloq') + '</b></span>'); return; }
    if (vidas() <= 0) { ventanaSinVidas(jugarInfinito); return; }
    var k = prog.infinito.nivel;
    if (prog.infinito.actual && prog.infinito.actual.k === k) { EN[prog.infinito.actual.id] = prog.infinito.actualEn; cargarNivel(prog.infinito.actual); prepararSiguiente(k + 1); return; }
    abrirPreparando();
    tableroConEspera('inf-' + prog.infinito.sal + '-' + k, tInfinito(k), semillaDe(prog.infinito.sal, k), function (res) {
      var n = vestirModo(res, 'infinito', k);
      prog.infinito.actual = n; prog.infinito.actualEn = EN[n.id]; guardar();
      cerrarModal(); cargarNivel(n); prepararSiguiente(k + 1); anotar('infinito');
    });
  }
  function prepararSiguiente(k) { generarTablero('inf-' + prog.infinito.sal + '-' + k, tInfinito(k), semillaDe(prog.infinito.sal, k), function () {}); }
  function jugarDiario() {
    if (!diarioAbierto()) { toast('<span class="toast-ic">' + IC.candado + '</span><span><b>' + T('diario_bloq') + '</b></span>'); return; }
    var d = hoy();
    if (prog.diario.hecho === d) { toast('<span class="toast-ic">' + IC.hecho + '</span><span><b>' + T('diario_hecho') + '</b><small>' + T('diario_vuelve') + '</small></span>'); return; }
    if (vidas() <= 0) { ventanaSinVidas(jugarDiario); return; }
    if (prog.diario.nivel && prog.diario.fecha === d) { EN[prog.diario.nivel.id] = prog.diario.nivelEn; cargarNivel(prog.diario.nivel); return; }
    var num = Number(d.replace(/-/g, ''));
    abrirPreparando();
    tableroDiario(function (res) {
      var n = vestirModo(res, 'diario', num % 997);
      prog.diario.fecha = d; prog.diario.nivel = n; prog.diario.nivelEn = EN[n.id]; guardar();
      cerrarModal(); cargarNivel(n); anotar('diario');
    }, true);
  }
  function tableroDiario(cb, esperar) { var d = hoy(), num = Number(d.replace(/-/g, '')); (esperar ? tableroConEspera : generarTablero)('dia-' + d, 14 + (num % 7), semillaDe(num, 2026), cb); }
  function infinitoAbierto() { return resuelto(48); }
  function diarioAbierto() { return resuelto(12); }
  // Al ganar en un modo: avanza la serie o marca el reto de hoy
  function terminarModo(n) {
    if (n.modo === 'infinito') {
      prog.infinito.mejor = Math.max(prog.infinito.mejor || 0, n.k);
      prog.infinito.nivel = n.k + 1; prog.infinito.actual = null; prog.infinito.actualEn = null;
    } else {
      var d = hoy(), ayer = hoy(new Date(Date.now() - 864e5));
      prog.diario.racha = prog.diario.hecho === ayer ? (prog.diario.racha || 0) + 1 : 1;
      prog.diario.hecho = d;
    }
  }
  function pintarModos() {
    var bi = $('b-infinito'), bd = $('b-diario'); if (!bi) return;
    bi.classList.toggle('bloq', !infinitoAbierto()); bd.classList.toggle('bloq', !diarioAbierto());
    $('b-infinito-sub').textContent = infinitoAbierto() ? T('infinito_sub', { n: prog.infinito.nivel }) : T('infinito_req');
    $('b-diario-sub').textContent = !diarioAbierto() ? T('diario_req') : prog.diario.hecho === hoy() ? T('diario_hecho_corto') : T('diario_sub');
    bd.classList.toggle('hecho', prog.diario.hecho === hoy());
    // Se preparan en segundo plano para no hacer esperar al pulsar
    setTimeout(function () {
      if (infinitoAbierto() && !prog.infinito.actual) prepararSiguiente(prog.infinito.nivel);
      if (diarioAbierto() && prog.diario.hecho !== hoy() && !(prog.diario.nivel && prog.diario.fecha === hoy())) tableroDiario(function () {});
    }, 1500);
  }

  // ───────────────────────── Juego sano: aviso de descanso ─────────────────────────
  // Cuenta sólo el tiempo jugando de verdad (pantalla del nivel visible y con actividad reciente)
  var sesion = { activo: 0 };
  setInterval(function () {
    if (document.hidden || enPausa || !J || $('pantalla-nivel').hidden || Date.now() - (J.ultimaAccion || 0) > 120000) return;
    sesion.activo += 15000;
    if (sesion.activo >= 40 * 60000 && $('modal').hidden && !J.ocupado) { sesion.activo = 0; avisoDescanso(); }
  }, 15000);
  function avisoDescanso() {
    frase('descanso');
    abrirModal('<div class="derrota"><img src="assets/grumble.webp" alt=""><div><small>' + T('descanso_sub') + '</small><h2>' + T('descanso_t') + '</h2></div></div>' +
      '<p class="sub">' + T('descanso') + '</p><div class="acciones"><button class="btn sec peq" id="b-desc-no">' + T('seguir_jugando') + '</button><button class="btn peq" id="b-desc-si">' + T('descanso_si') + '</button></div>', function (m) {
      m.querySelector('#b-desc-no').addEventListener('click', function () { SON.toque(); cerrarModal(); });
      m.querySelector('#b-desc-si').addEventListener('click', function () { SON.toque(); cerrarModal(); callarVoz(); pintarPortada(); mostrar('pantalla-portada', null, 'portada'); });
    });
  }

  // ───────────────────────── Botones ─────────────────────────
  $('b-infinito').addEventListener('click', function () { audio(); SON.toque(); jugarInfinito(); });
  $('b-diario').addEventListener('click', function () { audio(); SON.toque(); jugarDiario(); });
  $('b-jugar').addEventListener('click', function () {
    audio(); SON.toque();
    if (!bienvenidaDicha) { bienvenidaDicha = true; if (resuelto(1)) frase('bienvenida', true); }
    if (!resuelto(1)) cargarNivel(1); else abrirMapa(); // la primera vez, directo a jugar
  });
  $('b-vitrina').addEventListener('click', function () { SON.toque(); ventanaVitrina(); });
  document.querySelectorAll('.b-objetivo').forEach(function (b) { b.addEventListener('click', function () { SON.toque(); ventanaObjetivo(); }); });
  $('portada-meta').addEventListener('click', function () { audio(); SON.toque(); if (estrellasLibres() >= zonaSiguiente().coste) abrirObra(); else ventanaObjetivo(); });
  $('t-dominio').addEventListener('click', ventanaEstrellasNivel);
  document.querySelectorAll('.chapa-vidas').forEach(function (b) { b.addEventListener('click', function () { SON.toque(); if (vidas() < maxVidas()) ventanaSinVidas(); else toast('<span class="toast-ic">' + CORAZON_SVG + '</span><span><b>' + T('vidas_llenas') + '</b><small>' + T('vidas_info', { m: minutosRecarga() }) + '</small></span>'); }); });
  // Empezar de cero desde la portada (con confirmación)
  $('b-cero').addEventListener('click', function () {
    SON.toque();
    abrirModal('<button class="btn-redondo cerrar" aria-label="' + T('cerrar') + '">✕</button><h2>' + T('cero_t') + '</h2><p class="sub">' + T('cero_aviso') + '</p>' +
      '<div class="acciones"><button class="btn sec peq" id="b-cero-no">' + T('aj_cancelar') + '</button><button class="btn peq peligro" id="b-cero-si">' + T('cero_si') + '</button></div>', function (m) {
      m.querySelector('#b-cero-no').addEventListener('click', function () { SON.toque(); cerrarModal(); });
      m.querySelector('#b-cero-si').addEventListener('click', function () {
        var idioma = prog.idioma; prog = BASE(); prog.idioma = idioma; guardar();
        cerrarModal(); J = null; pintarEstrellas(); pintarPortada(); mostrar('pantalla-portada', null, 'portada');
        toast('<span class="toast-ic">' + IC.magdalena + '</span><span><b>' + T('cero_hecho') + '</b></span>');
      });
    });
  });
  $('b-logros').addEventListener('click', function () { SON.toque(); ventanaLogros(); });
  document.querySelectorAll('.b-ajustes').forEach(function (b) { b.addEventListener('click', function () { SON.toque(); ventanaAjustes(); }); });
  document.querySelectorAll('.idioma-portada button').forEach(function (b) { b.addEventListener('click', function () { cambiarIdioma(b.getAttribute('data-idioma')); }); });
  $('b-mapa-volver').addEventListener('click', function () { SON.toque(); pintarPortada(); mostrar('pantalla-portada', null, 'portada'); });
  $('b-mapa-vitrina').addEventListener('click', function () { SON.toque(); ventanaVitrina(); });
  $('b-cofre').addEventListener('click', function () { SON.toque(); ventanaCofre(); });
  $('b-mapa-seguir').addEventListener('click', function () { var s = siguienteNivel(); SON.toque(); if (s) cargarNivel(s.id); else jugarInfinito(); }); // con el mapa completo, lleva al Obrador sin fin
  $('b-nivel-volver').addEventListener('click', function () {
    SON.toque();
    if (partidaEmpezada()) { confirmarVida(T('salir_t'), T('salir_vida'), T('si_salir'), function () { asumirDerrota(); callarVoz(); abrirMapa(); }); return; }
    callarVoz(); abrirMapa();
  });
  $('b-reiniciar').addEventListener('click', reiniciar);
  $('b-pista').addEventListener('click', pista);
  $('b-varita').addEventListener('click', usarVarita);
  ['b-obra', 'b-mapa-obra'].forEach(function (id) { $(id).addEventListener('click', function () { audio(); SON.toque(); abrirObra(); }); });
  $('b-misiones').addEventListener('click', function () { SON.toque(); ventanaMisiones(); });
  $('b-leyenda').addEventListener('click', function () { SON.toque(); ventanaCuaderno(); });
  document.addEventListener('keydown', function (e) {
    if (!$('pantalla-nivel').hidden && $('dialogo').hidden && $('modal').hidden) {
      if (e.key === 'Escape' && J && J.sel !== null) { J.sel = null; actualizarSeleccion(); }
    }
    if (e.key === 'Escape' && !$('modal').hidden && $('modal').querySelector('.cerrar')) cerrarModal();
  });

  // Acceso para pruebas desde la consola: Alquimia.nivel(5)
  function pausar() {
    enPausa = true;
    if (actx && actx.state === 'running') actx.suspend();
    if (musica.el) musica.el.pause();
    callarVoz();
    document.documentElement.classList.add('pausado');
    document.getAnimations().forEach(function (a) { try { a.pause(); } catch (e) { /* ya terminada */ } });
  }
  function reanudar() {
    enPausa = false;
    document.documentElement.classList.remove('pausado');
    document.getAnimations().forEach(function (a) { try { if (a.playState === 'paused') a.play(); } catch (e) { /* ya terminada */ } });
    if (actx && actx.state === 'suspended' && !window.__mudo) actx.resume();
    if (J) J.ultimaAccion = Date.now();
    ponerMusica(); MAGIA.sigue();
  }
  function silenciar(si) {
    window.__mudo = !!si;
    if (si) { callarVoz(); if (musica.el) { musica.el.pause(); musica.el = null; musica.pista = null; } }
    else ponerMusica();
  }
  window.Alquimia = { obra: abrirObra, plano: abrirPlano, misiones: ventanaMisiones, pausar: pausar, reanudar: reanudar, silenciar: silenciar, nivel: cargarNivel, mapa: abrirMapa, partida: function () { return J; }, idioma: cambiarIdioma, prog: function () { return prog; },
    accion: function (a) { if (a.t === 'g') { J.valv[a.g] = a.r; actualizarValvula(a.g); } ejecutar(a); } };
  // Partidas guardadas con monedas y puntos: las monedas se cambian por estrellas y las reformas hechas entregan sus regalos
  if (prog.eco !== 2) {
    prog.extra = (prog.extra || 0) + Math.min(40, Math.ceil((prog.monedas || 0) / 25));
    for (var zi = 1; zi <= prog.obra; zi++) darRegalo(regaloZona(zi));
    prog.eco = 2; delete prog.monedas; guardar();
  }
  if (!prog.cont.combos) prog.cont.combos = 0;
  if (!prog.infinito.sal) { prog.infinito.sal = 1 + Math.floor(Math.random() * 2e9); guardar(); } // cada jugador tiene su propia serie infinita
  subirRango();
  aplicarTextos(); pintarEstrellas(); pintarPortada();
  mostrar('pantalla-portada', null, 'portada');
})();
