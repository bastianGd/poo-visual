/* ============================================================
   POO Visual · navegacion y progreso compartidos
   ------------------------------------------------------------
   Este archivo es el UNICO lugar donde se declara la lista de
   lecciones. Para agregar una leccion nueva:
     1. cambia listo:false por listo:true en su entrada
     2. crea la carpeta con el mismo nombre que su slug
     3. sube VERSION en una unidad y actualiza el ?v= de los
        <link> y <script> de todas las paginas

   Progreso: cada leccion avisa cuando se termina llamando a
   POOVISUAL.completar(n). Al volver a una leccion ya completada
   aparece una barra que ofrece dejarla desarrollada de una vez,
   para no rehacer toda la actividad. Para eso cada paso.js
   publica una funcion window.revelarPaso.

   Funciona abriendo los archivos con doble clic (file://) y
   publicado en GitHub Pages. No usa fetch ni rutas absolutas.
   ============================================================ */
(function () {
  "use strict";

  var VERSION = 21;   // subir en cada publicacion; rompe la cache del navegador

  var PASOS = [
    // Bloque 1 · Que es
    { n: 1,  slug: "paso-01", titulo: "De una tabla a un objeto",                 listo: true  },
    { n: 2,  slug: "paso-02", titulo: "Encapsulamiento: el total mentiroso",      listo: true  },
    { n: 3,  slug: "paso-03", titulo: "Del lenguaje natural al diagrama",         listo: true  },
    { n: 4,  slug: "paso-04", titulo: "Asociación y multiplicidad",               listo: true  },
    { n: 5,  slug: "paso-05", titulo: "Agregación y composición",                 listo: true  },
    { n: 6,  slug: "paso-06", titulo: "Herencia: la jerarquía de clases",         listo: true  },
    { n: 7,  slug: "paso-07", titulo: "Polimorfismo: el cierre de caja",       listo: true  },
    { n: 8,  slug: "paso-08", titulo: "Clase abstracta e interfaz",               listo: true  },
    { n: 9,  slug: "paso-09", titulo: "Diagrama de secuencia: los mensajes en el tiempo", listo: true  },
    { n: 10, slug: "paso-10", titulo: "El diagrama completo",                     listo: true  },
    // Bloque 2 · Si esta bien hecho
    { n: 11, slug: "paso-11", titulo: "Cohesión: por qué se busca alta",          listo: true  },
    { n: 12, slug: "paso-12", titulo: "Acoplamiento: por qué se busca bajo",      listo: true  },
    { n: 13, slug: "paso-13", titulo: "SOLID, los cinco principios",              listo: true  }
  ];

  var K_COMPLETADOS = "poovisual.completados";

  var actual = document.body.dataset.paso ? parseInt(document.body.dataset.paso, 10) : null;
  var esGlosario = document.body.dataset.glosario === "1";
  // el glosario tambien cuelga de una subcarpeta, asi que sube un nivel igual
  var base = (actual || esGlosario) ? "../" : "";

  /* ---------- progreso ----------
     Conveniencia local, nunca algo de lo que dependa la pagina:
     si el navegador bloquea localStorage, todo sigue funcionando. */
  function leer(k) {
    try { return JSON.parse(localStorage.getItem(k)) || []; }
    catch (e) { return []; }
  }
  function guardar(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* da igual */ }
  }
  function completados() { return leer(K_COMPLETADOS); }
  function estaCompletado(n) { return completados().indexOf(n) > -1; }
  function completar(n) {
    var c = completados();
    if (c.indexOf(n) > -1) return;
    c.push(n);
    guardar(K_COMPLETADOS, c);
    marcaBarra();
  }
  function olvidar(n) {
    guardar(K_COMPLETADOS, completados().filter(function (x) { return x !== n; }));
  }

  function buscar(n) {
    for (var i = 0; i < PASOS.length; i++) { if (PASOS[i].n === n) return PASOS[i]; }
    return null;
  }

  /* ---------- barra de arriba ---------- */
  var topbarEl = null;   // lo necesitan el enlace de salto y el aviso de hecho

  function barra() {
    // <nav> y no <div>: es navegacion, y asi aparece en la lista de
    // regiones que usa un lector de pantalla para moverse por la pagina
    var el = document.createElement("nav");
    el.className = "topbar";
    el.setAttribute("aria-label", "Principal");
    var hechos = completados().length;
    var centro = actual
      ? '<span class="here">Paso ' + String(actual).padStart(2, "0") + " / 13</span>"
      : (esGlosario
          ? '<span class="here">Glosario</span>'
          : '<span class="here">' + (hechos ? hechos + " de 13 hechos" : "Índice") + "</span>");
    var derecha = esGlosario
      ? '<a href="' + base + 'index.html">los 13 pasos</a>'
      : '<a href="' + base + 'glosario/">Glosario</a>';
    el.innerHTML = '<div class="in"><a href="' + base + 'index.html">POO Visual</a>' +
                   centro + derecha + "</div>";
    document.body.insertBefore(el, document.body.firstChild);
    topbarEl = el;
  }
  function marcaBarra() {
    var h = document.querySelector(".topbar .here");
    if (h && actual) {
      // el visto es decoracion: aria-hidden lo calla, y el texto escondido
      // dice en palabras lo que el simbolo dice en dibujo
      h.innerHTML = "Paso " + String(actual).padStart(2, "0") + " / 13 " +
                    '<span aria-hidden="true">✓</span>' +
                    '<span class="solo-lector">, completado</span>';
    }
  }

  /* ---------- enlace de salto ----------
     Va de primero en el recorrido del teclado. Apunta al <main> de la
     pagina, que lleva id="contenido" y tabindex="-1": sin el tabindex el
     navegador mueve la vista pero no el foco, y el siguiente Tab vuelve
     a empezar por la barra de arriba. */
  function salto() {
    var main = document.getElementById("contenido");
    if (!main || !topbarEl) return;
    var a = document.createElement("a");
    a.className = "saltar";
    a.href = "#contenido";
    a.textContent = "Saltar al contenido";
    a.addEventListener("click", function (e) {
      e.preventDefault();
      main.focus();
      main.scrollIntoView();
    });
    document.body.insertBefore(a, topbarEl);
  }

  /* ---------- aviso de leccion ya hecha ---------- */
  function avisoHecho() {
    if (!actual || !estaCompletado(actual)) return;
    var el = document.createElement("div");
    el.className = "yahecho";
    el.innerHTML =
      '<div class="in"><span>Ya completaste este paso.</span>' +
      '<span class="bts">' +
        (typeof window.revelarPaso === "function"
          ? '<button class="yh" id="yhVer">Dejarlo desarrollado</button>' : "") +
        '<button class="yh ghost" id="yhOtra">Hacerlo de nuevo</button>' +
      "</span></div>";
    // justo despues de la barra de arriba. Antes iba en children[1], que
    // desde que existe el enlace de salto ya no es la barra sino esto mismo
    document.body.insertBefore(el, topbarEl ? topbarEl.nextSibling : document.body.firstChild);

    /* Al cerrar la barra desaparece el boton que tenia el foco, y el foco
       se va al <body>: quien navega con teclado queda parado al principio
       de la pagina sin aviso. Hay que mandarlo a alguna parte antes. */
    function cerrar() {
      var main = document.getElementById("contenido");
      el.remove();
      if (main) main.focus();
    }

    var ver = document.getElementById("yhVer");
    if (ver) ver.addEventListener("click", function () {
      window.revelarPaso();
      cerrar();
    });
    document.getElementById("yhOtra").addEventListener("click", function () {
      olvidar(actual);
      cerrar();
    });
  }

  /* ---------- navegacion anterior / siguiente ---------- */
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
      : '<a class="next" href="../index.html"><span class="lbl">→</span><span class="ttl">Volver al índice</span></a>';
    el.innerHTML = '<div class="in">' + izq + der + "</div>";
    document.body.appendChild(el);
  }

  /* ---------- marcas en la portada ---------- */
  function marcasPortada() {
    if (actual) return;
    completados().forEach(function (n) {
      var li = document.querySelector('[data-paso-item="' + n + '"]');
      if (li && !li.querySelector(".visto")) {
        var s = document.createElement("span");
        s.className = "visto";
        // el title de un <span> los lectores de pantalla lo leen de forma
        // poco confiable; el texto escondido lo lee cualquiera
        s.innerHTML = '<span aria-hidden="true">✓</span>' +
                      '<span class="solo-lector">(completado)</span>';
        li.appendChild(s);
      }
    });
  }

  barra();
  salto();
  pie();
  // paso.js corre despues de este archivo. DOMContentLoaded es el unico
  // momento garantizado en que window.revelarPaso ya esta publicado:
  // un setTimeout(...,0) puede dispararse antes de que paso.js se ejecute.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", avisoHecho);
  } else {
    avisoHecho();
  }
  marcasPortada();

  window.POOVISUAL = {
    pasos: PASOS, actual: actual, version: VERSION,
    completar: completar, estaCompletado: estaCompletado, olvidar: olvidar
  };
})();
