/* ============================================================
   Paso 4 · Asociacion y multiplicidad
   ------------------------------------------------------------
   El visitante une las cajas sueltas del paso 3 (tres uniones),
   le pone multiplicidad al extremo que decide el tipo del campo,
   y ve aparecer el C# correspondiente. Cierra con el puente a la
   relacion uno a varios de una base de datos.

   Las lineas se dibujan en un <svg> por debajo de las cajas, de
   centro a centro: las cajas tienen fondo solido, asi que el
   tramo que queda tapado no se ve y la linea parece ir de borde
   a borde. Funciona con cualquier acomodo, incluso apiladas en
   el telefono.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var SVGNS = "http://www.w3.org/2000/svg";

  var CLASES = [
    { id: "Cliente",  attrs: [["nombre", "string"]] },
    { id: "Boleta",   attrs: [["numero", "int"], ["fecha", "DateTime"]] },
    { id: "Linea",    attrs: [["cantidad", "int"], ["precio", "int"]] },
    { id: "Producto", attrs: [["nombre", "string"], ["precio", "int"]] }
  ];

  // cada asociacion: el extremo "b" es el que decide el tipo del campo en "a"
  var ASOC = [
    { a: "Boleta", b: "Cliente",  fijo: "0..*", mult: "1",
      campo: 'private <span class="kw">Cliente</span> <span class="at">cliente</span>;',
      por: "Una boleta es de un cliente y de uno solo. Nunca de ninguno, nunca de dos." },
    { a: "Boleta", b: "Linea",    fijo: "1",    mult: "1..*",
      campo: 'private List&lt;<span class="kw">Linea</span>&gt; <span class="at">lineas</span>;',
      por: "Una boleta tiene al menos una línea — una boleta vacía no existe — y puede tener muchas." },
    { a: "Linea",  b: "Producto", fijo: "0..*", mult: "1",
      campo: 'private <span class="kw">Producto</span> <span class="at">producto</span>;',
      por: "Cada línea del detalle apunta a un producto. Si apuntara a varios, no sería una línea." }
  ];

  var OPCIONES = ["1", "0..1", "1..*", "0..*"];

  var EXPLICA = {
    "1":    ["campo simple", "Exactamente uno, siempre. En C# es un campo del tipo, sin más."],
    "0..1": ["campo que admite nulo", "Puede no haber ninguno. Obliga a preguntar por <code>null</code> en cada uso, y por eso no se pone a la ligera."],
    "1..*": ["lista con al menos uno", "Muchos, y nunca cero. La lista no alcanza a expresar el mínimo: eso lo tiene que garantizar el constructor."],
    "0..*": ["lista que puede ir vacía", "Muchos o ninguno. Mismo tipo que el anterior, pero sin la exigencia del mínimo."]
  };

  var unidas = [];      // indices de ASOC ya dibujadas
  var puestas = {};     // indice de ASOC -> multiplicidad elegida
  var sel = null;       // caja seleccionada

  /* ---------- cajas ---------- */
  function pintarCajas() {
    $("cajas").innerHTML = CLASES.map(function (c) {
      return '<div class="clsbox" data-id="' + c.id + '" tabindex="0" role="button" ' +
             'aria-label="Clase ' + c.id + '"><div class="cls-name">' + c.id + "</div>" +
             '<div class="cls-sec">' + c.attrs.map(function (a) {
               return '<div class="cls-row a"><span class="s">–</span><span class="n">' +
                      a[0] + '</span> <span class="t">: ' + a[1] + "</span></div>";
             }).join("") + "</div></div>";
    }).join("");

    $("cajas").querySelectorAll(".clsbox").forEach(function (el) {
      var activar = function () { tocar(el); };
      el.addEventListener("click", activar);
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activar(); }
      });
    });
  }

  function tocar(el) {
    var id = el.dataset.id;
    if (!sel) { sel = id; el.classList.add("sel"); return; }
    if (sel === id) { sel = null; el.classList.remove("sel"); return; }

    var i = indiceAsoc(sel, id);
    limpiarSel();
    if (i < 0 || unidas.indexOf(i) > -1) {
      el.classList.add("nope");
      setTimeout(function () { el.classList.remove("nope"); }, 340);
      avisar("aviso1", i < 0
        ? "Esas dos no van unidas. Una asociación existe cuando una necesita saber de la otra para hacer su trabajo — y <b>" +
          sel + "</b> nunca le pregunta nada a <b>" + id + "</b>."
        : "Esas dos ya están unidas.");
      sel = null;
      return;
    }
    sel = null;
    unidas.push(i);
    dibujar();
    avisar("aviso1", "<b>" + ASOC[i].a + " — " + ASOC[i].b + "</b>. " + ASOC[i].por);
    $("contador").textContent = unidas.length + " de " + ASOC.length + " uniones";
    if (unidas.length === ASOC.length) {
      $("b2").hidden = false;
      pintarRels();
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function limpiarSel() {
    $("cajas").querySelectorAll(".sel").forEach(function (e) { e.classList.remove("sel"); });
  }

  function indiceAsoc(x, y) {
    for (var i = 0; i < ASOC.length; i++) {
      if ((ASOC[i].a === x && ASOC[i].b === y) || (ASOC[i].a === y && ASOC[i].b === x)) return i;
    }
    return -1;
  }

  function avisar(donde, html) {
    $(donde).innerHTML = '<div class="aviso">' + html + "</div>";
  }

  /* ---------- lineas ---------- */
  function centro(id) {
    var caja = $("cajas").querySelector('[data-id="' + id + '"]');
    var r = caja.getBoundingClientRect();
    var base = $("lienzo").getBoundingClientRect();
    return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2,
             w: r.width, h: r.height };
  }

  function dibujar() {
    var svg = $("lineas");
    svg.innerHTML = "";
    var base = $("lienzo").getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + base.width + " " + base.height);

    unidas.forEach(function (i) {
      var A = centro(ASOC[i].a), B = centro(ASOC[i].b);
      var l = document.createElementNS(SVGNS, "line");
      l.setAttribute("x1", A.x); l.setAttribute("y1", A.y);
      l.setAttribute("x2", B.x); l.setAttribute("y2", B.y);
      l.setAttribute("class", "linea-svg");
      svg.appendChild(l);

      // etiquetas de multiplicidad, pegadas al borde de cada caja
      etiqueta(svg, A, B, ASOC[i].fijo);
      etiqueta(svg, B, A, puestas[i] || "?");
    });
  }

  // Escribe el texto justo afuera del borde de la caja "desde", en direccion
  // a "hacia". No sirve usar un radio fijo: la caja es un rectangulo ancho,
  // asi que hay que calcular donde la recta cruza su borde.
  function etiqueta(svg, desde, hacia, texto) {
    var dx = hacia.x - desde.x, dy = hacia.y - desde.y;
    var largo = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / largo, uy = dy / largo;

    // distancia del centro al borde en esa direccion
    var tx = Math.abs(ux) > 0.0001 ? (desde.w / 2) / Math.abs(ux) : Infinity;
    var ty = Math.abs(uy) > 0.0001 ? (desde.h / 2) / Math.abs(uy) : Infinity;
    var borde = Math.min(tx, ty) + 15;

    // y un poco por encima de la linea, para no escribir sobre el trazo
    var px = -uy, py = ux;

    var t = document.createElementNS(SVGNS, "text");
    t.setAttribute("x", desde.x + ux * borde + px * 10);
    t.setAttribute("y", desde.y + uy * borde + py * 10 + 4);
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("class", "mult-svg");
    t.textContent = texto;
    svg.appendChild(t);
  }

  /* ---------- multiplicidad ---------- */
  function pintarRels() {
    $("rels").innerHTML = ASOC.map(function (r, i) {
      var puesta = puestas[i];
      var ops = puesta
        ? '<span class="listo">' + puesta + " · " + EXPLICA[puesta][0] + "</span>"
        : OPCIONES.map(function (o) {
            return '<button class="op" data-i="' + i + '" data-v="' + o + '">' + o + "</button>";
          }).join("");
      return '<div class="rel"><span class="par"><span class="fijo">' + r.fijo + "</span> " +
             r.a + " <i>———</i> " + r.b + ' <span class="fijo">?</span></span>' + ops + "</div>";
    }).join("");

    $("rels").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { elegir(+b.dataset.i, b.dataset.v); });
    });

    var n = Object.keys(puestas).length;
    $("contador2").textContent = n + " de " + ASOC.length + " extremos definidos";
  }

  function elegir(i, v) {
    var r = ASOC[i];
    if (v !== r.mult) {
      var e = EXPLICA[v];
      avisar("aviso2", "Con <b>" + v + "</b> tendrías " + e[0] + ": " + e[1] +
             " Pero piénsalo de nuevo: " + r.por.toLowerCase().replace(/^./, function (c) { return c; }));
      return;
    }
    puestas[i] = v;
    avisar("aviso2", "<b>" + v + "</b> → " + EXPLICA[v][0] + ". " + EXPLICA[v][1]);
    pintarRels();
    dibujar();
    if (Object.keys(puestas).length === ASOC.length) {
      $("b3").hidden = false;
      $("b4").hidden = false;
      $("b5").hidden = false;
      pintarCodigo();
      if (window.POOVISUAL) window.POOVISUAL.completar(4);
      $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    unidas = [0, 1, 2];
    ASOC.forEach(function (r, i) { puestas[i] = r.mult; });
    dibujar();
    $("contador").textContent = ASOC.length + " de " + ASOC.length + " uniones";
    ["b2", "b3", "b4", "b5"].forEach(function (b) { $(b).hidden = false; });
    pintarRels();
    pintarCodigo();
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(4);
    window.scrollTo(0, 0);
  };

  /* ---------- codigo resultante ---------- */
  function pintarCodigo() {
    var porClase = {};
    ASOC.forEach(function (r, i) {
      porClase[r.a] = porClase[r.a] || [];
      porClase[r.a].push("    " + r.campo + '   <span class="cm">// ' + puestas[i] + "</span>");
    });
    $("codigo").innerHTML = Object.keys(porClase).map(function (c) {
      return '<span class="kw">public class</span> ' + c + "\n{\n" + porClase[c].join("\n") + "\n}";
    }).join("\n\n");
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["La línea que dibujaste entre dos cajas",
     'Asociación <span class="en">(association)</span><small>Una relación estable entre dos clases: una necesita saber de la otra para hacer su trabajo. Se dibuja como una línea simple. Que exista una asociación significa que, en el código, una clase guarda una referencia a la otra.</small>'],
    ["Los números en las puntas de la línea",
     'Multiplicidad <span class="en">(multiplicity)</span><small>Cuántos objetos de un lado se relacionan con uno del otro. Se lee desde el extremo opuesto: el <code>1..*</code> junto a <code>Linea</code> dice que <i>una boleta</i> tiene de una a muchas líneas. Notación: <code>1</code>, <code>0..1</code>, <code>1..*</code>, <code>0..*</code> o <code>*</code>, y también rangos fijos como <code>2..5</code>.</small>'],
    ["Que <code>1</code> diera un campo y <code>1..*</code> diera una lista",
     'Navegabilidad <span class="en">(navigability)</span><small>Desde qué lado se puede llegar al otro. Si <code>Boleta</code> guarda sus líneas pero <code>Linea</code> no guarda su boleta, la asociación se recorre en un solo sentido y en UML se marca con una flecha abierta en la punta navegable.</small>'],
    ["Que alguien tenga que negarse a crear una boleta sin líneas",
     'Constructor <span class="en">(constructor)</span><small>El método que corre al crear el objeto, y el único momento en que se puede exigir algo <i>antes</i> de que exista. En C# lleva el nombre de la clase y no declara tipo de retorno; <code>new Boleta(…)</code> es quien lo llama. Si recibe algo que rompe una regla, lanza una excepción y el objeto no alcanza a nacer — que es exactamente lo que hace falta para que el <code>1..*</code> del diagrama sea verdad.</small>'],
    ["Haber escrito <code>1..*</code> y no <code>0..*</code>",
     'Restricción de integridad <span class="en">(integrity constraint)</span><small>El mínimo no lo puede garantizar el tipo: una <code>List</code> acepta estar vacía. Lo garantiza el constructor, que se niega a crear una boleta sin líneas. La multiplicidad en el diagrama es una promesa que alguien tiene que cumplir en el código.</small>']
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
  pintarCajas();
  $("contador").textContent = "0 de " + ASOC.length + " uniones";
  if (window.ResizeObserver) new ResizeObserver(dibujar).observe($("lienzo"));
  window.addEventListener("resize", dibujar);
})();
