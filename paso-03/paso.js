/* ============================================================
   Paso 3 · Del lenguaje natural al diagrama
   ------------------------------------------------------------
   El visitante marca sustantivos sobre un parrafo en castellano,
   los separa en clases y atributos, despues marca los verbos y
   descubre que casi ninguno es un metodo. El diagrama final se
   arma con sus decisiones.

   Tecnica real: analisis de sustantivos y verbos (Abbott, 1983).
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- el texto, palabra por palabra ----------
     k: "s" sustantivo, "v" verbo, ausente = palabra no marcable
     id: agrupa las repeticiones de la misma palabra
     tipo (sustantivos): "clase" o "atributo" -> respuesta correcta
     clase (sustantivos tipo clase): nombre de la caja que genera
     en  (atributos): en que caja va
     rol (verbos): "metodo" | "tiene" | "fuera"                     */
  var T = [
    { t: "Un" },
    { t: "cliente", k: "s", id: "cliente", tipo: "clase", clase: "Cliente" },
    { t: "compra", k: "v", id: "comprar", rol: "fuera" },
    { t: "uno o varios" },
    { t: "productos", k: "s", id: "producto", tipo: "clase", clase: "Producto", post: "." },
    { t: "Eso queda registrado en una" },
    { t: "boleta", k: "s", id: "boleta", tipo: "clase", clase: "Boleta", post: "," },
    { t: "que" },
    { t: "guarda", k: "v", id: "guardar", rol: "tiene" },
    { t: "la" },
    { t: "fecha", k: "s", id: "fecha", tipo: "atributo", en: "Boleta", t_: "DateTime", post: "." },
    { t: "Cada" },
    { t: "boleta", k: "s", id: "boleta" },
    { t: "tiene", k: "v", id: "tener", rol: "tiene" },
    { t: "una o varias" },
    { t: "líneas", k: "s", id: "linea", tipo: "clase", clase: "Linea", post: "," },
    { t: "y cada" },
    { t: "línea", k: "s", id: "linea" },
    { t: "indica", k: "v", id: "indicar", rol: "tiene" },
    { t: "un" },
    { t: "producto", k: "s", id: "producto", post: "," },
    { t: "su" },
    { t: "cantidad", k: "s", id: "cantidad", tipo: "atributo", en: "Linea", t_: "int" },
    { t: "y su" },
    { t: "precio", k: "s", id: "precio", tipo: "atributo", en: "Linea", t_: "int", post: "." },
    { t: "La" },
    { t: "boleta", k: "s", id: "boleta" },
    { t: "calcula", k: "v", id: "calcular", rol: "metodo" },
    { t: "su" },
    { t: "total", k: "s", id: "total", tipo: "atributo", en: "Boleta", t_: "int", derivado: true },
    { t: "a partir de sus" },
    { t: "líneas", k: "s", id: "linea", post: "." }
  ];

  // primera aparicion de cada palabra: la unica que define
  var DEF = {};
  T.forEach(function (w) {
    if (!w.k || DEF[w.id]) return;            // solo la primera aparicion define
    if (w.k === "s" && !w.tipo) return;
    if (w.k === "v" && !w.rol) return;
    DEF[w.id] = w;
  });

  var SUST = Object.keys(DEF).filter(function (k) { return DEF[k].k === "s"; });
  var VERB = Object.keys(DEF).filter(function (k) { return DEF[k].k === "v"; });

  var modo = "s";                 // "s" sustantivos, "v" verbos
  var marcados = {};              // id -> true
  var decidido = {};              // id -> "clase" | "atributo"

  /* ---------- pintar el parrafo ---------- */
  function pintarTexto() {
    $("fuente").innerHTML = T.map(function (w, i) {
      if (!w.k) return "<span>" + w.t + "</span> ";
      var cls = "tok";
      var hecho = !!marcados[w.id];
      if (hecho) cls += " hecho marc-" + w.k;
      return '<span class="' + cls + '" data-i="' + i + '"' +
             (hecho ? "" : ' tabindex="0" role="button"') +
             ' aria-label="' + w.t + (hecho ? " (ya marcada)" : ", marcar") + '">' +
             w.t + "</span>" + (w.post || "") + " ";
    }).join("");

    $("fuente").querySelectorAll(".tok").forEach(function (el) {
      el.addEventListener("click", function () { clic(+el.dataset.i, el); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clic(+el.dataset.i, el); }
      });
    });
  }

  function clic(i, el) {
    var w = T[i];
    if (marcados[w.id]) return;

    if (w.k !== modo) {                       // marco un verbo cuando tocaban sustantivos, o al reves
      el.classList.add("nope");
      setTimeout(function () { el.classList.remove("nope"); }, 340);
      nota(modo === "s" ? "avisos-top" : "avisos3",
           modo === "s"
             ? '<b>' + w.t + '</b> es un verbo, no un sustantivo. Los verbos vienen en la pasada siguiente.'
             : '<b>' + w.t + '</b> es un sustantivo. Esos ya los marcaste.');
      return;
    }

    marcados[w.id] = true;
    pintarTexto();
    if (modo === "s") { pintarBandeja(); paso1(); }
    else { pintarVerbos(); paso3(); }
  }

  function nota(donde, html) {
    var c = $(donde);
    if (!c) return;
    c.innerHTML = '<div class="aviso">' + html + "</div>";
  }

  /* ---------- fase 1: juntar sustantivos ---------- */
  function pintarBandeja() {
    var hechos = SUST.filter(function (id) { return marcados[id]; });
    $("bandeja").innerHTML = hechos.map(function (id) {
      return '<span class="chip s">' + DEF[id].t + "</span>";
    }).join("");
    $("contador").textContent = hechos.length + " de " + SUST.length + " sustantivos";
  }

  function paso1() {
    var faltan = SUST.filter(function (id) { return !marcados[id]; });
    if (faltan.length) return;
    $("instr").innerHTML = "Listo: están los ocho. Ahora viene el filtro de verdad.";
    $("pista").hidden = true;
    $("b2").hidden = false;
    pintarClasificar();
    $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("pista").addEventListener("click", function () {
    var faltan = SUST.filter(function (id) { return !marcados[id]; });
    if (!faltan.length) return;
    var uno = faltan[0];
    $("fuente").querySelectorAll(".tok").forEach(function (el) {
      if (T[+el.dataset.i].id === uno) el.classList.add("pista");
    });
    setTimeout(function () {
      $("fuente").querySelectorAll(".pista").forEach(function (el) { el.classList.remove("pista"); });
    }, 3200);
  });

  /* ---------- fase 2: clase o atributo ---------- */
  function pintarClasificar() {
    $("bandeja2").innerHTML = SUST.map(function (id) {
      var d = DEF[id];
      if (decidido[id]) {
        var esClase = decidido[id] === "clase";
        return '<span class="chip ' + (esClase ? "s" : "s") + '">' + d.t +
               '<span class="ya' + (esClase ? " clase" : "") + '">' +
               (esClase ? "clase" : "atributo") + "</span></span>";
      }
      return '<span class="chip s">' + d.t +
             '<button class="op" data-id="' + id + '" data-v="clase">clase</button>' +
             '<button class="op" data-id="' + id + '" data-v="atributo">atributo</button></span>';
    }).join("");

    $("bandeja2").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { decidir(b.dataset.id, b.dataset.v); });
    });

    var n = Object.keys(decidido).length;
    $("contador2").textContent = n + " de " + SUST.length + " clasificados";
  }

  function decidir(id, v) {
    var d = DEF[id];
    if (v === d.tipo) {
      decidido[id] = v;
      if (id === "total") {
        nota("avisos2", 'Correcto, <b>total</b> es un atributo — pero ojo con lo que aprendiste en el paso 2: ' +
             'no se guarda, se calcula. En el diagrama va a aparecer como propiedad de solo lectura.');
      } else if (v === "clase") {
        nota("avisos2", '<b>' + d.t + '</b>: clase. Tiene vida propia — existe aunque no haya una boleta de por medio.');
      } else {
        nota("avisos2", '<b>' + d.t + '</b>: atributo de <b>' + d.en + '</b>. Solo no significa nada: es ' +
             'el ' + d.t + " <i>de</i> algo.");
      }
    } else {
      if (d.tipo === "clase") {
        nota("avisos2", 'Casi. <b>' + d.t + '</b> sí tiene vida propia: puedes hablar de un ' + d.t +
             ' sin mencionar nada más, y tiene datos suyos. Eso lo hace clase, no atributo.');
      } else {
        nota("avisos2", 'Piénsalo otra vez. ¿Puede existir un <b>' + d.t + '</b> por sí solo, o es siempre el ' +
             d.t + ' <i>de</i> otra cosa? Si es lo segundo, es un atributo.');
      }
      return;
    }
    pintarClasificar();
    if (Object.keys(decidido).length === SUST.length) {
      $("b3").hidden = false;
      modo = "v";
      pintarVerbos();
      $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- fase 3: verbos ---------- */
  var ROL = {
    metodo: ['es comportamiento', 'Hace algo de verdad: toma los datos del propio objeto y produce un resultado. Este sí baja al segundo compartimento — y es exactamente el <code>Total</code> de solo lectura que construiste en el paso 2.'],
    tiene:  ['no es un método', 'Solo dice que algo <b>tiene</b> un dato. "Guarda la fecha" no es comportamiento: es un atributo disfrazado de verbo. La mayoría de los verbos de cualquier descripción son de este tipo.'],
    fuera:  ['queda fuera', 'Describe lo que hace una persona en el mundo real, no algo que el sistema ejecute. Es el caso de uso, no un método de una clase.']
  };

  function pintarVerbos() {
    var hechos = VERB.filter(function (id) { return marcados[id]; });
    $("bandeja3").innerHTML = hechos.map(function (id) {
      var d = DEF[id];
      return '<span class="chip v">' + d.t + '<span class="ya">' + ROL[d.rol][0] + "</span></span>";
    }).join("");
    $("contador3").textContent = hechos.length + " de " + VERB.length + " verbos";
    var ult = hechos[hechos.length - 1];
    if (ult) nota("avisos3", "<b>" + DEF[ult].t + "</b> " + ROL[DEF[ult].rol][0] + ". " + ROL[DEF[ult].rol][1]);
  }

  function paso3() {
    if (VERB.some(function (id) { return !marcados[id]; })) return;
    $("b4").hidden = false;
    $("b5").hidden = false;
    pintarDiagrama();
    if (window.POOVISUAL) window.POOVISUAL.completar(3);
    $("b4").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    SUST.forEach(function (id) { marcados[id] = true; decidido[id] = DEF[id].tipo; });
    VERB.forEach(function (id) { marcados[id] = true; });
    modo = "v";
    pintarTexto(); pintarBandeja(); pintarClasificar(); pintarVerbos(); pintarDiagrama();
    $("instr").innerHTML = "Listo: están los ocho.";
    $("pista").hidden = true;
    ["b2", "b3", "b4", "b5"].forEach(function (b) { $(b).hidden = false; });
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(3);
    window.scrollTo(0, 0);
  };

  /* ---------- el diagrama resultante ---------- */
  function pintarDiagrama() {
    var cajas = {};
    SUST.forEach(function (id) {
      var d = DEF[id];
      if (d.tipo === "clase") cajas[d.clase] = cajas[d.clase] || { attrs: [], mets: [] };
    });
    SUST.forEach(function (id) {
      var d = DEF[id];
      if (d.tipo === "atributo" && cajas[d.en] && !d.derivado) {
        cajas[d.en].attrs.push(['–', d.t, ": " + d.t_, ""]);
      }
    });
    cajas.Boleta.mets.push(true);  // marca: esta caja lleva el compartimento de abajo
    cajas.Producto.attrs.push(['–', "nombre", ": string", ""]);
    cajas.Cliente.attrs.push(['–', "nombre", ": string", ""]);
    cajas.Linea.attrs.push(['–', "producto", ": Producto", ""]);

    $("diag").innerHTML = Object.keys(cajas).map(function (n) {
      var c = cajas[n];
      var fila = function (f, k) {
        return '<div class="cls-row ' + k + '"><span class="s">' + f[0] + '</span><span class="n">' +
               f[1] + '</span> <span class="t">' + f[2] + "</span>" + f[3] + "</div>";
      };
      return '<div class="clsbox"><div class="cls-name">' + n + "</div>" +
             '<div class="cls-sec">' + c.attrs.map(function (f) { return fila(f, "a"); }).join("") +
               (n === "Boleta" ? '<div class="cls-row a"><span class="s">–</span><span class="n">lineas</span> <span class="t">: List&lt;Linea&gt;</span></div>' : "") +
             "</div>" +
             (c.mets.length
               ? '<div class="cls-sec"><div class="cls-row m"><span class="s">+</span>' +
                 '<span class="n">Total</span><span class="t"> : int </span>' +
                 '<span class="ro">{readOnly}</span></div></div>'
               : "") +
             "</div>";
    }).join("");
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Subrayar los sustantivos de la descripción y convertirlos en candidatos",
     'Análisis de sustantivos y verbos <span class="en">(noun-verb analysis)</span><small>Técnica descrita por Russell Abbott en 1983 y popularizada por Grady Booch: los sustantivos del enunciado son candidatos a clase, los verbos a operación. Es tosca y funciona: sigue siendo el primer paso que se enseña en análisis orientado a objetos.</small>'],
    ["La pregunta de si algo tiene vida propia o es un valor de otra cosa",
     'Clase candidata <span class="en">(candidate class)</span><small>No todo sustantivo sobrevive el filtro. Se descartan los que son atributos, los sinónimos de otro sustantivo y los que nombran el contexto en vez del sistema. Candidata quiere decir eso: todavía no está decidido.</small>'],
    ["El conjunto de cajas que quedó",
     'Modelo de dominio <span class="en">(domain model)</span><small>El mapa de los conceptos del negocio y de cómo se relacionan, antes de pensar en pantallas, bases de datos o lenguajes. Se dibuja como diagrama de clases, y es el documento que se discute con quien te contó el problema.</small>'],
    ["Que <code>guarda</code>, <code>tiene</code> e <code>indica</code> no fueran métodos",
     'Comportamiento <span class="en">(behaviour)</span><small>Un método existe cuando el objeto <i>hace</i> algo con sus datos. Los verbos de posesión solo declaran atributos. Si al terminar el análisis todos tus verbos eran de ese tipo, es señal de que modelaste una base de datos, no objetos.</small>'],
    ["Que <code>compra</code> quedara fuera",
     'Caso de uso <span class="en">(use case)</span><small>Describe lo que una persona logra con el sistema, no lo que una clase ejecuta. Vive en otro diagrama y en otro momento del análisis. Confundirlo con un método es el error más común al empezar.</small>']
  ];

  $("showNames").addEventListener("click", function () {
    var h = $("namesHolder");
    if (h.childNodes.length) return;
    var g = document.createElement("div");
    g.className = "gloss";
    GLOSS.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "gl";
      row.innerHTML = '<div class="did">' + r[0] + '</div><div class="name">' + r[1] + "</div>";
      g.appendChild(row);
    });
    h.appendChild(g);
    $("showNames").disabled = true;
    $("showNames").textContent = "Abierta";
  });

  /* ---------- arranque ---------- */
  var avisoTop = document.createElement("div");
  avisoTop.id = "avisos-top";
  $("instr").parentNode.insertBefore(avisoTop, $("bandeja"));
  pintarTexto();
  pintarBandeja();
})();
