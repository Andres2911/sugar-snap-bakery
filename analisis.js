/* ALQUIMIA · Trabajador en segundo plano: analiza el nivel completo sin congelar la pantalla.
   Devuelve la distancia a la victoria de cada estado, para que las pistas sean instantáneas.
   Recibe el número de un nivel del mapa o, en el modo infinito y el reto diario, el nivel entero.
   También resuelve una pista suelta ({ pista, nivel, estado }) si se pide antes de que el análisis termine. */
importScripts('motor.js', 'niveles.js');
onmessage = function (e) {
  var d = e.data;
  if (d && d.pista) {
    var sol = self.Motor.resolver(d.nivel, d.estado, 150000);
    postMessage({ pista: d.pista, acc: sol && sol.length ? sol[0] : null });
    return;
  }
  var n = typeof d === 'object' ? d.nivel : self.NIVELES.filter(function (x) { return x.id === d; })[0];
  var r = self.Motor.analizar(n);
  postMessage({ id: n.id, dist: r.dist, completo: r.completo });
};
