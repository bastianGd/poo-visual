/* ============================================================
   Paso 9 · Diagrama de secuencia
   ------------------------------------------------------------
   El primer diagrama de comportamiento del curso. El visitante
   arma la venta mensaje por mensaje eligiendo entre tres
   opciones; las incorrectas no son al azar, cada una recicla un
   error ya visto (la caja creando lineas rompe la composicion
   del paso 5, la caja sumando por fuera es el total mentiroso
   del paso 2, la boleta hablandole a la impresora adelanta el
   acoplamiento del bloque 2).

   Todo el dibujo es un <svg> con viewBox fijo: no depende de
   medir el DOM, escala solo y en el telefono se arrastra hacia
   el lado dentro de su marco.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";

  // x de cada linea de vida; "nace" es la y donde aparece su cabecera
  var P = {
    Cajero:    { x: 70,  nace: 10, etq: "Cajero" },
    Caja:      { x: 250, nace: 10, etq: "caja : Caja" },
    Boleta:    { x: 450, nace: null, etq: "b1 : Boleta" },   // la crea la caja
    Impresora: { x: 630, nace: 10, etq: "impresora" }
  };

  var Y_CREA = 150;

  // la secuencia, en orden
  var PASOS = [
    { de: "Cajero", a: "Caja", txt: "Cobrar(carro)", tipo: "sync", y: 95,
      por: "El cajero aprieta un botón de la caja. La flecha sale de quien toma la iniciativa." },
    { de: "Caja", a: "Boleta", txt: "«create»", tipo: "crea", y: Y_CREA,
      por: "La caja crea la boleta. Fíjate dónde queda su cabecera: no arriba con las demás, sino a la altura en que nació. Eso es la notación de un objeto creado durante la secuencia." },
    { de: "Caja", a: "Boleta", txt: "Agregar(producto, cantidad)", tipo: "sync", y: 240,
      // el mensaje va bien abajo del borde: la condicion del fragmento se
      // escribe junto al borde superior y si no, le pisa la etiqueta
      frag: { tipo: "loop", cond: "por cada producto del carro", y1: 196, y2: 264 },
      por: "Una vez por producto. El rectángulo <code>loop</code> es un fragmento combinado: encierra lo que se repite y dice bajo qué condición." },
    { de: "Caja", a: "Boleta", txt: "Total()", tipo: "sync", y: 292, self: {
        txt: "suma sus líneas", y: 324 },
      por: "La caja pide el total y la boleta se lo calcula a sí misma — esa flechita que sale y vuelve a su propia línea de vida es un <b>mensaje a sí mismo</b>." },
    { de: "Boleta", a: "Caja", txt: "13.440", tipo: "ret", y: 362,
      por: "La respuesta vuelve a quien preguntó, con flecha punteada y punta abierta. Muchos diagramas omiten los retornos; se dibujan cuando el valor importa." },
    { de: "Caja", a: "Impresora", txt: "Imprimir(b1)", tipo: "sync", y: 408,
      por: "La caja le pasa la boleta a la impresora. Observa que la boleta nunca le habla a la impresora: no sabe que existe." }
  ];

  var hechos = 0;

  /* ---------- opciones de cada paso ---------- */
  var OPCIONES = [
    [{ ok: true,  t: "<code>Cajero → Caja</code> : Cobrar(carro)" },
     { t: "<code>Cajero → Boleta</code> : Agregar(producto)",
       no: "El cajero no le habla a la boleta: aprieta un botón de la caja. Y la boleta ni siquiera existe todavía." },
     { t: "<code>Caja → Cajero</code> : PedirPago()",
       no: "La flecha va en el sentido de quien toma la iniciativa, y acá el que inicia es el cajero." }],

    [{ ok: true,  t: "<code>Caja → Boleta</code> : «create»" },
     { t: "<code>Caja → Impresora</code> : Imprimir(b1)",
       no: "¿Imprimir qué? Todavía no existe ninguna boleta." },
     { t: "<code>Caja → Boleta</code> : Total()",
       no: "Le estarías pidiendo el total a un objeto que aún no fue creado." }],

    [{ ok: true,  t: "<code>Caja → Boleta</code> : Agregar(producto, cantidad)" },
     { t: "<code>Caja → Linea</code> : «create»",
       no: "La línea la crea la boleta, no la caja. Era composición (paso 5): la boleta es dueña de sus líneas, y nadie de afuera se las construye." },
     { t: "<code>Boleta → Caja</code> : Listo()",
       no: "No hace falta avisar: el mensaje es síncrono, así que el control vuelve solo cuando termina." }],

    [{ ok: true,  t: "<code>Caja → Boleta</code> : Total()" },
     { t: "<code>Caja</code> suma las líneas por su cuenta",
       no: "Eso es el total mentiroso del paso 2. Si la caja suma por fuera, mañana hay otro lugar del sistema que suma distinto." },
     { t: "<code>Impresora → Boleta</code> : Total()",
       no: "La impresora no le habla a la boleta. Recibe lo que la caja le pase y nada más." }],

    [{ ok: true,  t: "<code>Boleta → Caja</code> : 13.440  (retorno)" },
     { t: "<code>Boleta → Cajero</code> : 13.440",
       no: "El retorno vuelve siempre a quien hizo la llamada, no al humano que empezó todo." },
     { t: "<code>Caja → Boleta</code> : Total()  otra vez",
       no: "Ya se lo preguntaste. Pedir dos veces lo mismo suele ser señal de que alguien no guardó la respuesta." }],

    [{ ok: true,  t: "<code>Caja → Impresora</code> : Imprimir(b1)" },
     { t: "<code>Boleta → Impresora</code> : Imprimir()",
       no: "Tentador, pero caro: la boleta tendría que saber que existe una impresora. El día que cambie la impresora habría que tocar la clase Boleta. Eso se llama acoplamiento y es el paso 12." },
     { t: "<code>Impresora → Caja</code> : Imprimir(b1)",
       no: "Está al revés: la impresora no sale a buscar qué imprimir." }]
  ];

  /* ---------- helpers de dibujo ---------- */
  function el(tag, attrs, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (txt !== undefined) e.textContent = txt;
    return e;
  }

  function punta(svg, x, y, dir, clase) {
    var d = dir > 0 ? -1 : 1;
    if (clase === "punta") {
      svg.appendChild(el("polygon", {
        points: [x + "," + y, (x + d * 9) + "," + (y - 4), (x + d * 9) + "," + (y + 4)].join(" "),
        "class": "punta" }));
    } else {
      svg.appendChild(el("path", {
        d: "M " + (x + d * 9) + " " + (y - 5) + " L " + x + " " + y + " L " + (x + d * 9) + " " + (y + 5),
        "class": clase }));
    }
  }

  function anchoCabeza(p) { return Math.max(96, p.etq.length * 7.4); }

  /* ---------- dibujo completo ---------- */
  function dibujar() {
    var svg = $("svg");
    svg.innerHTML = "";
    var ALTO = 470;
    var boletaViva = hechos >= 2;

    // cabeceras y lineas de vida
    Object.keys(P).forEach(function (k) {
      var p = P[k];
      var nace = p.nace !== null ? p.nace : (boletaViva ? Y_CREA - 22 : null);
      if (nace === null) return;
      var ancho = anchoCabeza(p);
      svg.appendChild(el("rect", { x: p.x - ancho / 2, y: nace, width: ancho, height: 34,
                                   rx: 3, "class": "cabeza" }));
      svg.appendChild(el("text", { x: p.x, y: nace + 22, "text-anchor": "middle",
                                   "class": "cabeza-txt" }, p.etq));
      svg.appendChild(el("line", { x1: p.x, y1: nace + 34, x2: p.x, y2: ALTO - 12, "class": "vida" }));
    });

    // barras de activacion
    if (hechos >= 1) svg.appendChild(el("rect", { x: P.Caja.x - 6, y: 95, width: 12,
      height: Math.min(ALTO - 110, (PASOS[Math.min(hechos, PASOS.length) - 1].y + 20) - 95), rx: 2, "class": "activa" }));
    if (boletaViva) svg.appendChild(el("rect", { x: P.Boleta.x - 6, y: Y_CREA, width: 12,
      height: Math.min(372 - Y_CREA, (PASOS[Math.min(hechos, PASOS.length) - 1].y + 14) - Y_CREA), rx: 2, "class": "activa" }));

    // fragmentos
    PASOS.slice(0, hechos).forEach(function (m) {
      if (!m.frag) return;
      var x1 = 150, x2 = 560;
      svg.appendChild(el("rect", { x: x1, y: m.frag.y1, width: x2 - x1,
                                   height: m.frag.y2 - m.frag.y1, "class": "frag" }));
      svg.appendChild(el("path", { d: "M " + x1 + " " + m.frag.y1 + " h 52 v 13 l -10 7 h -42 z",
                                   "class": "frag-tab" }));
      svg.appendChild(el("text", { x: x1 + 8, y: m.frag.y1 + 13, "class": "frag-txt" }, m.frag.tipo));
      svg.appendChild(el("text", { x: x1 + 62, y: m.frag.y1 + 14, "class": "frag-cond" },
                        "[" + m.frag.cond + "]"));
    });

    // mensajes
    PASOS.slice(0, hechos).forEach(function (m) {
      var a = P[m.de].x, b = P[m.a].x;
      var dir = b > a ? 1 : -1;
      var desde = a + dir * 6, hasta = b - dir * 7;
      // la flecha de creacion llega al BORDE de la cabecera, no a la linea de
      // vida: si no, la punta queda encima del nombre del objeto
      if (m.tipo === "crea") hasta = b - dir * (anchoCabeza(P[m.a]) / 2);
      var clase = m.tipo === "ret" ? "msj ret" : (m.tipo === "crea" ? "msj crea" : "msj");
      svg.appendChild(el("line", { x1: desde, y1: m.y, x2: hasta, y2: m.y, "class": clase }));
      punta(svg, hasta, m.y, dir,
            m.tipo === "sync" ? "punta" : (m.tipo === "crea" ? "punta-crea" : "punta-ret"));
      svg.appendChild(el("text", {
        x: (desde + hasta) / 2, y: m.y - 8, "text-anchor": "middle",
        "class": "etq" + (m.tipo === "ret" ? " suave" : (m.tipo === "crea" ? " crea" : "")) }, m.txt));

      // mensaje a si mismo
      if (m.self) {
        var x = P[m.a].x + 6, y0 = m.self.y - 16;
        svg.appendChild(el("path", { d: "M " + x + " " + y0 + " h 34 v 26 h -27", "class": "msj" }));
        punta(svg, x + 7, y0 + 26, -1, "punta");
        svg.appendChild(el("text", { x: x + 42, y: y0 + 6, "class": "etq suave" }, m.self.txt));
      }
    });
  }

  /* ---------- preguntas ---------- */
  function pintarPregunta() {
    $("contador").textContent = hechos + " de " + PASOS.length + " mensajes";
    if (hechos >= PASOS.length) {
      $("pregunta").textContent = "Secuencia completa.";
      $("opciones").innerHTML = "";
      return;
    }
    $("pregunta").textContent = "¿Qué pasa " + (hechos === 0 ? "primero" : "ahora") + "?";
    var ops = OPCIONES[hechos].map(function (o, i) {
      return { o: o, i: i };
    });
    // mismo orden siempre: la correcta no esta siempre arriba
    var orden = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1]][hechos];
    $("opciones").innerHTML = orden.map(function (i) {
      return '<button class="opcion" data-i="' + i + '">' + ops[i].o.t + "</button>";
    }).join("");
    $("opciones").querySelectorAll(".opcion").forEach(function (b) {
      b.addEventListener("click", function () { elegir(+b.dataset.i); });
    });
  }

  function elegir(i) {
    var o = OPCIONES[hechos][i];
    if (!o.ok) {
      $("aviso").innerHTML = '<div class="aviso rojo">' + o.no + "</div>";
      return;
    }
    var m = PASOS[hechos];
    hechos++;
    dibujar();
    $("aviso").innerHTML = '<div class="aviso">' + m.por + "</div>";
    pintarPregunta();
    if (hechos === PASOS.length) {
      $("b2").hidden = false;
      $("b3").hidden = false;
      pintarCodigo();
      if (window.POOVISUAL) window.POOVISUAL.completar(9);
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- codigo ---------- */
  function pintarCodigo() {
    $("codigo").innerHTML =
'<span class="cm">// La misma secuencia, en C#. El diagrama de arriba es</span>\n' +
'<span class="cm">// exactamente esto, leido de arriba hacia abajo.</span>\n\n' +
'<span class="kw">public class</span> Caja\n{\n' +
'    <span class="kw">private readonly</span> IImprimible _impresora;\n\n' +
'    <span class="kw">public void</span> <span class="me">Cobrar</span>(Carro carro)\n    {\n' +
'        <span class="kw">var</span> <span class="st">b1</span> = <span class="kw">new</span> Boleta(carro.Cliente);        <span class="cm">// «create»</span>\n\n' +
'        <span class="kw">foreach</span> (<span class="kw">var</span> item <span class="kw">in</span> carro.Items)        <span class="cm">// loop</span>\n' +
'            <span class="st">b1</span>.<span class="me">Agregar</span>(item.Producto, item.Cantidad);\n\n' +
'        <span class="kw">int</span> total = <span class="st">b1</span>.<span class="me">Total</span>;              <span class="cm">// y su retorno</span>\n\n' +
'        _impresora.<span class="me">Imprimir</span>(<span class="st">b1</span>);\n    }\n}';
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["El diagrama entero, con el tiempo corriendo hacia abajo",
     'Diagrama de secuencia <span class="en">(sequence diagram)</span><small>Diagrama <b>de comportamiento</b>: muestra una ejecución concreta, no la estructura. El de clases dice qué existe; este dice qué ocurre y en qué orden. Se dibuja uno por escenario importante, no uno por sistema.</small>'],
    ["La línea punteada que baja de cada participante",
     'Línea de vida <span class="en">(lifeline)</span><small>Representa a un participante a lo largo del tiempo. Puede ser un objeto, un actor humano o un sistema externo. El nombre va en la cabecera con el formato <code>instancia : Clase</code>, igual que en el diagrama de objetos del paso 1.</small>'],
    ["La flecha sólida con punta rellena",
     'Mensaje síncrono <span class="en">(synchronous message)</span><small>Quien envía se queda esperando. Es una llamada a método común y corriente. La punta rellena es lo que la distingue del mensaje asíncrono, que lleva punta abierta y significa que el emisor sigue sin esperar respuesta.</small>'],
    ["La flecha punteada de vuelta con el 13.440",
     'Retorno <span class="en">(reply message)</span><small>El valor que devuelve la llamada. Se dibuja punteado y con punta abierta. Se omite cuando no aporta nada y se dibuja cuando el valor es parte de lo que se quiere explicar.</small>'],
    ["La barra vertical gruesa sobre la línea de vida",
     'Barra de activación <span class="en">(execution specification)</span><small>El tramo en que ese objeto está ejecutando algo. Permite ver de un vistazo quién tiene el control en cada momento y cuánto dura cada llamada. Vas a encontrarla con otros nombres: la especificación la llama <i>ExecutionSpecification</i>, en UML 1 era <i>activación</i>, y algunas herramientas le dicen <i>foco de control</i> <span class="en">(focus of control)</span>.</small>'],
    ["El rectángulo <code>loop</code> que encierra un mensaje",
     'Fragmento combinado <span class="en">(combined fragment)</span><small>Encierra una parte de la secuencia y le pone una regla. Los más usados: <code>loop</code> para lo que se repite, <code>alt</code> para caminos alternativos (el if del diagrama) y <code>opt</code> para lo que puede o no ocurrir. La condición va entre corchetes.</small>']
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

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    hechos = PASOS.length;
    dibujar();
    pintarPregunta();
    $("aviso").innerHTML = "";
    $("b2").hidden = false;
    $("b3").hidden = false;
    pintarCodigo();
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(9);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  dibujar();
  pintarPregunta();
})();
