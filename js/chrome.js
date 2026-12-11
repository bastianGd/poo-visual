/* ============================================================
   POO Visual · navegacion y progreso compartidos
   ------------------------------------------------------------
   Este archivo es el UNICO lugar donde se declara la lista de
   lecciones. Para agregar una leccion nueva:
     1. cambia listo:false por listo:true en su entrada
     2. crea la carpeta con el mismo nombre que su slug
   La barra de arriba y la navegacion de abajo se dibujan solas
   en cualquier pagina que incluya este archivo.

   Funciona abriendo los archivos con doble clic (file://) y
   publicado en GitHub Pages. No usa fetch ni rutas absolutas.
   ============================================================ */
(function () {
  "use strict";

  var PASOS = [
    // Bloque 1 · Que es
    { n: 1,  slug: "paso-01", titulo: "De una tabla a un objeto",                 listo: true  },
    { n: 2,  slug: "paso-02", titulo: "Encapsulamiento: el total mentiroso",      listo: true  },
    { n: 3,  slug: "paso-03", titulo: "Del lenguaje natural al diagrama",         listo: false },
    { n: 4,  slug: "paso-04", titulo: "Asociación y multiplicidad",               listo: false },
    { n: 5,  slug: "paso-05", titulo: "Agregación y composición",                 listo: false },
    { n: 6,  slug: "paso-06", titulo: "Herencia: la jerarquía de clases",                     listo: false },
    { n: 7,  slug: "paso-07", titulo: "Polimorfismo: tres formas de pagar",       listo: false },
    { n: 8,  slug: "paso-08", titulo: "Clase abstracta e interfaz",               listo: false },
    { n: 9,  slug: "paso-09", titulo: "Diagrama de secuencia: los mensajes en el tiempo",                    listo: false },
    { n: 10, slug: "paso-10", titulo: "El diagrama completo",                     listo: false },
    // Bloque 2 · Si esta bien hecho
    { n: 11, slug: "paso-11", titulo: "Cohesión: por qué se busca alta",          listo: false },
    { n: 12, slug: "paso-12", titulo: "Acoplamiento: por qué se busca bajo",      listo: false },
    { n: 13, slug: "paso-13", titulo: "SOLID, un principio por paso",             listo: false }
  ];

  var CLAVE = "poovisual.vistos";

  // Dentro de una leccion los enlaces suben un nivel; en la portada, no.
  var actual = document.body.dataset.paso ? parseInt(document.body.dataset.paso, 10) : null;
  var base = actual ? "../" : "";

  // --- progreso: solo una conveniencia local, nunca algo de lo que dependa la pagina
  function leerVistos() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || []; }
    catch (e) { return []; }
  }
  function marcarVisto(n) {
    try {
      var v = leerVistos();
      if (v.indexOf(n) < 0) { v.push(n); localStorage.setItem(CLAVE, JSON.stringify(v)); }
    } catch (e) { /* modo privado o storage lleno: da igual */ }
  }

  function buscar(n) {
    for (var i = 0; i < PASOS.length; i++) { if (PASOS[i].n === n) return PASOS[i]; }
    return null;
  }

  // --- barra de arriba
  function barra() {
    var el = document.createElement("div");
    el.className = "topbar";
    var centro = actual
      ? '<span class="here">Paso ' + String(actual).padStart(2, "0") + " / 13</span>"
      : '<span class="here">Índice</span>';
    el.innerHTML =
      '<div class="in">' +
        '<a href="' + base + 'index.html">POO Visual</a>' +
        centro +
      "</div>";
    document.body.insertBefore(el, document.body.firstChild);
  }

  // --- navegacion anterior / siguiente al pie
  function pie() {
    if (!actual) return;
    var ant = buscar(actual - 1), sig = buscar(actual + 1);
    var el = document.createElement("nav");
    el.className = "pasonav";
    var izq = ant
      ? (ant.listo
          ? '<a href="../' + ant.slug + '/"><span class="lbl">← Anterior</span><span class="ttl">' + ant.titulo + "</span></a>"
          : '<span class="off"><span class="lbl">← Anterior</span><span class="ttl">' + ant.titulo + " (pendiente)</span></span>")
      : '<a href="../index.html"><span class="lbl">←</span><span class="ttl">Volver al índice</span></a>';
    var der = sig
      ? (sig.listo
          ? '<a class="next" href="../' + sig.slug + '/"><span class="lbl">Siguiente →</span><span class="ttl">' + sig.titulo + "</span></a>"
          : '<span class="off next"><span class="lbl">Siguiente →</span><span class="ttl">' + sig.titulo + " (en construcción)</span></span>")
      : "";
    el.innerHTML = '<div class="in">' + izq + der + "</div>";
    document.body.appendChild(el);
  }

  // --- en la portada: marcar con un visto los pasos ya recorridos
  function marcasPortada() {
    if (actual) return;
    var vistos = leerVistos();
    vistos.forEach(function (n) {
      var li = document.querySelector('[data-paso-item="' + n + '"]');
      if (li && !li.querySelector(".visto")) {
        var s = document.createElement("span");
        s.className = "visto"; s.textContent = "✓"; s.title = "Ya lo viste";
        li.appendChild(s);
      }
    });
  }

  barra();
  pie();
  marcasPortada();
  if (actual) marcarVisto(actual);

  // expuesto por si una leccion necesita la lista
  window.POOVISUAL = { pasos: PASOS, actual: actual };
})();
