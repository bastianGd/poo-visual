/* ============================================================
   Paso 10 · El diagrama completo
   ------------------------------------------------------------
   Cierre del bloque 1. Ningun concepto nuevo: el visitante elige
   la notacion correcta para seis pares de clases y el diagrama
   se completa solo. Dos relaciones vienen puestas de ejemplo
   para que el lienzo no arranque vacio.

   Geometria a mano, con viewBox fijo: son nueve cajas y ocho
   relaciones en posiciones pensadas para que ninguna linea
   cruce una caja. Medir el DOM aqui seria mas fragil, no menos.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  function el(t, a, x) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (x !== undefined) e.textContent = x;
    return e;
  }

  /* ---------- las nueve cajas ---------- */
  var C = {
    Imprimible:          { x: 280, y: 20,  w: 160, est: "interface", it: true,
                           filas: [["+", "Imprimir", "()", "me"]] },
    Anulable:            { x: 560, y: 20,  w: 160, est: "interface", it: true,
                           filas: [["+", "Anular", "(motivo)", "me"]] },
    InformeDiario:       { x: 20,  y: 160, w: 170, filas: [["–", "totalDelDia", ": int", "at"]] },
    DocumentoTributario: { x: 260, y: 160, w: 210, it: true,
                           filas: [["#", "numero", ": int", "at"], ["#", "fecha", ": DateTime", "at"],
                                   ["+", "AporteAlCierre", "()", "me"]] },
    Cliente:             { x: 790, y: 160, w: 150, filas: [["–", "nombre", ": string", "at"]] },
    Boleta:              { x: 170, y: 320, w: 150, filas: [] },
    Factura:             { x: 420, y: 320, w: 150, filas: [["–", "rut", ": string", "at"]] },
    Linea:               { x: 170, y: 460, w: 150, filas: [["–", "cantidad", ": int", "at"]] },
    Producto:            { x: 420, y: 460, w: 160, filas: [["–", "nombre", ": string", "at"]] }
  };
  Object.keys(C).forEach(function (k) {
    var c = C[k];
    c.h = 34 + (c.est ? 11 : 0) + (c.filas.length ? c.filas.length * 17 + 10 : 0);
    c.cx = c.x + c.w / 2;
    c.cy = c.y + c.h / 2;
  });

  /* ---------- las ocho relaciones ---------- */
  // puntos: lista de [x,y] del recorrido. El adorno va en el primer punto.
  var R = {
    facturaHereda:  { tipo: "gen",  puntos: [[C.DocumentoTributario.cx, 160 + C.DocumentoTributario.h],
                                             [C.DocumentoTributario.cx, 290], [495, 290], [495, 320]], dado: true },
    informeFirma:   { tipo: "real", puntos: [[C.Imprimible.cx, 20 + C.Imprimible.h],
                                             [C.Imprimible.cx, 120], [105, 120], [105, 160]], dado: true },

    boletaHereda:   { tipo: "gen",  puntos: [[C.DocumentoTributario.cx, 160 + C.DocumentoTributario.h],
                                             [C.DocumentoTributario.cx, 290], [245, 290], [245, 320]] },
    docFirma:       { tipo: "real", puntos: [[C.Imprimible.cx, 20 + C.Imprimible.h],
                                             [C.Imprimible.cx, 160]] },
    facturaAnula:   { tipo: "real", puntos: [[C.Anulable.cx, 20 + C.Anulable.h],
                                             [C.Anulable.cx, 250], [530, 250], [530, 320]] },
    boletaLineas:   { tipo: "comp", puntos: [[245, 320 + C.Boleta.h], [245, 460]],
                      mult: [["1", 250, 320 + C.Boleta.h + 20], ["1..*", 254, 452]] },
    lineaProducto:  { tipo: "asoc", puntos: [[320, 500], [420, 500]],
                      mult: [["0..*", 332, 494], ["1", 404, 494]] },
    docCliente:     { tipo: "asoc", puntos: [[470, 200], [790, 200]],
                      mult: [["0..*", 486, 194], ["1", 775, 194]] }
  };

  /* ---------- preguntas ---------- */
  var PARES = [
    { id: "boletaHereda", a: "Boleta", b: "DocumentoTributario", ok: "gen",
      por: "Una boleta <b>es un</b> documento tributario. Triángulo hueco apuntando a la clase general." },
    { id: "docFirma", a: "DocumentoTributario", b: "Imprimible", ok: "real",
      por: "No es herencia: <code>Imprimible</code> es un contrato, no una clase padre. Línea punteada con triángulo hueco." },
    { id: "boletaLineas", a: "Boleta", b: "Linea", ok: "comp",
      por: "Si se borra la boleta, sus líneas no sobreviven, y una línea pertenece a una sola boleta. Rombo relleno del lado del todo, y <code>1..*</code> porque una boleta sin líneas no existe." },
    { id: "lineaProducto", a: "Linea", b: "Producto", ok: "asoc",
      por: "El producto existe sin la línea y sigue existiendo después. Línea simple, sin rombo: borrar una línea no borra el shampoo de la estantería." },
    { id: "docCliente", a: "DocumentoTributario", b: "Cliente", ok: "asoc",
      por: "Relación, no pertenencia. Un cliente existe aunque nunca compre, y el <code>1</code> dice que todo documento tiene exactamente uno." },
    { id: "facturaAnula", a: "Factura", b: "Anulable", ok: "real",
      por: "Segundo contrato de la factura. Ya hereda de una clase: interfaces puede firmar las que quiera." }
  ];

  var OPS = [
    ["gen",  "herencia"],
    ["real", "realización"],
    ["comp", "composición"],
    ["asoc", "asociación"]
  ];

  var MAL = {
    gen:  "Herencia significa «es un». Si no puedes decir en voz alta «un A es un B» sin que suene raro, no es esto.",
    real: "La realización es implementar un contrato, y los contratos son las cajas con «interface». Acá no hay ninguna de las dos en juego.",
    comp: "La composición — el rombo relleno — exige que la parte muera con el todo y que pertenezca a uno solo. Pregúntate si eso se cumple aquí.",
    asoc: "La línea simple es la relación sin compromiso: ninguno es dueño del otro ni desciende del otro. Aquí hay algo más fuerte."
  };

  var puestas = { facturaHereda: true, informeFirma: true };
  var resueltos = 0;

  /* ---------- dibujo ---------- */
  function dibujarCaja(svg, nombre) {
    var c = C[nombre];
    var bandH = 34 + (c.est ? 11 : 0);
    svg.appendChild(el("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 3, "class": "cj" }));
    svg.appendChild(el("rect", { x: c.x, y: c.y, width: c.w, height: bandH, rx: 3, "class": "cj-band" }));
    var yTxt = c.y + (c.est ? 30 : 22);
    if (c.est) svg.appendChild(el("text", { x: c.cx, y: c.y + 14, "text-anchor": "middle", "class": "cj-est" }, "«" + c.est + "»"));
    svg.appendChild(el("text", { x: c.cx, y: yTxt, "text-anchor": "middle",
                                 "class": "cj-nom" + (c.it ? " it" : "") }, nombre));
    c.filas.forEach(function (f, i) {
      var y = c.y + bandH + 18 + i * 17;
      var t = el("text", { x: c.x + 10, y: y, "class": "cj-fila" });
      t.appendChild(el("tspan", { "class": "sg" }, f[0] + " "));
      t.appendChild(el("tspan", { "class": "cj-" + f[3] }, f[1]));
      t.appendChild(el("tspan", { "class": "cj-ti" }, " " + f[2]));
      svg.appendChild(t);
    });
  }

  function dibujarRel(svg, r) {
    var p = r.puntos;
    var d = "M " + p[0][0] + " " + p[0][1];
    for (var i = 1; i < p.length; i++) d += " L " + p[i][0] + " " + p[i][1];
    var clase = { gen: "rel-gen", real: "rel-real", comp: "rel-comp", asoc: "rel-asoc" }[r.tipo];
    svg.appendChild(el("path", { d: d, "class": clase }));

    // adorno en el primer punto, orientado segun el primer tramo
    var x = p[0][0], y = p[0][1];
    var dx = p[1][0] - x, dy = p[1][1] - y;
    if (r.tipo === "gen" || r.tipo === "real") {
      // triangulo hueco apuntando hacia la clase general (hacia atras del recorrido)
      svg.appendChild(el("polygon", {
        points: [x + "," + y, (x - 9) + "," + (y + 13), (x + 9) + "," + (y + 13)].join(" "),
        "class": r.tipo === "gen" ? "tri-gen" : "tri-real" }));
    } else if (r.tipo === "comp") {
      svg.appendChild(el("polygon", {
        points: [x + "," + y, (x - 7) + "," + (y + 9), x + "," + (y + 18), (x + 7) + "," + (y + 9)].join(" "),
        "class": "rombo" }));
    }
    (r.mult || []).forEach(function (m) {
      svg.appendChild(el("text", { x: m[1], y: m[2], "class": "mult" }, m[0]));
    });
  }

  function dibujar() {
    var svg = $("svg");
    svg.innerHTML = "";
    Object.keys(R).forEach(function (k) { if (puestas[k]) dibujarRel(svg, R[k]); });
    Object.keys(C).forEach(function (k) { dibujarCaja(svg, k); });
  }

  /* ---------- interaccion ---------- */
  function pintarPares() {
    $("pares").innerHTML = PARES.map(function (p, i) {
      if (puestas[p.id] && p.id !== "facturaHereda") {
        var nom = OPS.filter(function (o) { return o[0] === p.ok; })[0][1];
        return '<div class="par" data-i="' + i + '"><span class="q"><b>' + p.a + "</b> — <b>" + p.b +
               '</b></span><span class="listo">' + nom + " ✓</span></div>";
      }
      return '<div class="par" data-i="' + i + '"><span class="q"><b>' + p.a + "</b> — <b>" + p.b + "</b></span>" +
             OPS.map(function (o) {
               return '<button class="op" data-i="' + i + '" data-v="' + o[0] + '">' + o[1] + "</button>";
             }).join("") + "</div>";
    }).join("");
    $("pares").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { responder(+b.dataset.i, b.dataset.v); });
    });
    $("contador").textContent = resueltos + " de " + PARES.length + " relaciones";
  }

  function responder(i, v) {
    var p = PARES[i];
    if (v !== p.ok) {
      $("aviso").innerHTML = '<div class="aviso rojo">' + MAL[v] + "</div>";
      return;
    }
    puestas[p.id] = true;
    resueltos++;
    dibujar();
    $("aviso").innerHTML = '<div class="aviso">' + p.por + "</div>";
    pintarPares();
    if (resueltos === PARES.length) {
      ["b2", "b3", "b4"].forEach(function (b) { $(b).hidden = false; });
      pintarHoja();
      if (window.POOVISUAL) window.POOVISUAL.completar(10);
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- hoja de referencia ---------- */
  function mini(contenido, alto) {
    return '<svg width="104" height="' + (alto || 34) + '" viewBox="0 0 104 ' + (alto || 34) + '">' + contenido + "</svg>";
  }

  var HOJA = [
    [mini('<line x1="6" y1="17" x2="98" y2="17" class="rel-asoc"/>'),
     "Asociación", "Una clase necesita conocer a la otra. Ninguna es dueña de la otra.", "paso 4"],
    ['<span class="txt">1  0..1  1..*  0..*</span>',
     "Multiplicidad", "Cuántos de un lado por cada uno del otro. Decide si en el código va un campo o una lista.", "paso 4"],
    [mini('<line x1="20" y1="17" x2="98" y2="17" class="rel-asoc"/><polygon points="6,17 14,11 22,17 14,23" class="rombo"/>'),
     "Composición", "La parte muere con el todo y pertenece a uno solo. Rombo relleno del lado del todo.", "paso 5"],
    [mini('<line x1="20" y1="17" x2="98" y2="17" class="rel-asoc"/><polygon points="6,17 14,11 22,17 14,23" fill="none" stroke="currentColor" stroke-width="1.4" style="stroke:var(--text)"/>'),
     "Agregación", "Rombo vacío. Semántica débil: hay que saber leerla, no hace falta dibujarla.", "paso 5"],
    [mini('<line x1="24" y1="17" x2="98" y2="17" class="rel-gen"/><polygon points="6,17 24,8 24,26" class="tri-gen"/>'),
     "Generalización", "Herencia. El triángulo hueco apunta siempre a la clase general.", "paso 6"],
    [mini('<line x1="24" y1="17" x2="98" y2="17" class="rel-real"/><polygon points="6,17 24,8 24,26" class="tri-real"/>'),
     "Realización", "Implementar una interfaz. Mismo triángulo, pero línea punteada.", "paso 8"],
    ['<span class="txt">+  –  #</span>',
     "Visibilidad", "Público, privado y protegido. El protegido existe por la herencia.", "pasos 2 y 6"],
    ['<span class="txt">«interface»</span>',
     "Estereotipo", "Aclara qué clase de caja es. Va entre guillemets sobre el nombre.", "paso 8"],
    ['<span class="txt" style="font-style:italic">Nombre</span>',
     "Cursiva", "Clase abstracta, o método declarado sin implementar.", "pasos 7 y 8"],
    ['<span class="txt" style="text-decoration:underline">b1 : Boleta</span>',
     "Subrayado", "Es un objeto concreto, no una clase. Diagrama de objetos.", "paso 1"],
    [mini('<line x1="52" y1="4" x2="52" y2="30" class="rel-asoc" stroke-dasharray="5 5"/>', 34),
     "Línea de vida", "Un participante a lo largo del tiempo, en el diagrama de secuencia.", "paso 9"],
    [mini('<line x1="6" y1="12" x2="86" y2="12" class="rel-asoc"/><polygon points="98,12 86,8 86,16" style="fill:var(--text)"/>' +
          '<line x1="6" y1="26" x2="86" y2="26" class="rel-asoc" stroke-dasharray="6 4" style="stroke:var(--dim)"/>' +
          '<path d="M 86 22 L 98 26 L 86 30" fill="none" style="stroke:var(--dim)" stroke-width="1.3"/>'),
     "Mensaje y retorno", "Sólido con punta rellena para la llamada; punteado con punta abierta para la respuesta.", "paso 9"],
    ['<span class="txt">loop  alt  opt</span>',
     "Fragmento combinado", "Encierra una parte de la secuencia: lo que se repite, los caminos alternativos, lo opcional.", "paso 9"]
  ];

  function pintarHoja() {
    $("hoja").innerHTML = HOJA.map(function (h) {
      return '<div class="fila"><div class="sim">' + h[0] + "</div>" +
             '<div class="dsc"><b>' + h[1] + "</b>" + h[2] +
             '<small class="pasito">' + h[3] + "</small></div></div>";
    }).join("");
  }

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    PARES.forEach(function (p) { puestas[p.id] = true; });
    resueltos = PARES.length;
    dibujar();
    pintarPares();
    $("aviso").innerHTML = "";
    ["b2", "b3", "b4"].forEach(function (b) { $(b).hidden = false; });
    pintarHoja();
    if (window.POOVISUAL) window.POOVISUAL.completar(10);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  dibujar();
  pintarPares();
})();
