/* ============================================================
   Paso 8 · Clase abstracta e interfaz
   ------------------------------------------------------------
   El gancho es un requisito que no cabe en el arbol: hay que
   imprimir documentos tributarios y tambien el informe diario,
   que no desciende de nada. El visitante prueba las tres salidas
   obvias con herencia y las tres fallan, cada una por un motivo
   distinto. Recien ahi aparece la interfaz.

   La segunda interfaz (Anulable) existe para mostrar el limite
   real del lenguaje: se hereda de una sola clase, se implementan
   todas las interfaces que hagan falta.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var SVGNS = "http://www.w3.org/2000/svg";

  var estado = { imprimible: false, anulable: false, repetido: false, informeMal: false };

  /* ---------- cajas ---------- */
  function caja(nombre, opts) {
    opts = opts || {};
    var filas = (opts.filas || []).map(function (f) {
      return '<div class="cls-row ' + (f[3] || "a") + (f[4] ? " " + f[4] : "") + '">' +
             '<span class="s">' + f[0] + '</span><span class="n">' + f[1] +
             '</span> <span class="t">' + f[2] + "</span></div>";
    }).join("");
    return '<div class="clsbox ' + (opts.clase || "") + '" data-caja="' + nombre + '">' +
             '<div class="cls-name' + (opts.abstracta ? " abstracta" : "") + '">' +
               (opts.estereotipo ? '<span class="estereotipo">«' + opts.estereotipo + "»</span>" : "") +
               nombre + "</div>" +
             (filas ? '<div class="cls-sec">' + filas + "</div>" : "") +
           "</div>";
  }

  function pintar() {
    var imprimir = ["+", "Imprimir", "() : void", "m"];
    var repe = estado.repetido ? ["+", "Imprimir", "() : void", "m", "repe"] : null;

    // ---- interfaces (arriba) ----
    var arriba = "";
    if (estado.imprimible) {
      arriba += caja("Imprimible", { estereotipo: "interface", abstracta: true,
        filas: [["+", "Imprimir", "() : void", "m"]] });
    }
    if (estado.anulable) {
      arriba += caja("Anulable", { estereotipo: "interface", abstracta: true,
        filas: [["+", "Anular", "(string motivo) : void", "m"]] });
    }
    $("nivelInterfaces").innerHTML = arriba;
    $("nivelInterfaces").style.display = arriba ? "" : "none";

    // ---- nivel medio ----
    var filasDoc = [["#", "numero", ": int", "a"], ["#", "fecha", ": DateTime", "a"]];
    if (estado.imprimible) filasDoc.push(imprimir);
    else if (estado.repetido) filasDoc.push(repe);

    var filasInf = [["–", "totalDelDia", ": int", "a"]];
    if (estado.imprimible || estado.repetido) filasInf.push(estado.repetido ? repe : imprimir);

    $("nivelMedio").innerHTML =
      caja("DocumentoTributario", { abstracta: true, filas: filasDoc }) +
      caja("InformeDiario", { filas: filasInf,
        clase: estado.informeMal ? "mala" : (estado.imprimible || estado.repetido ? "" : "apagada") });

    // ---- hijas ----
    var fb = [], ff = [["–", "rut", ": string", "a"]];
    if (estado.repetido) { fb.push(repe); ff.push(repe); }
    if (estado.anulable) ff.push(["+", "Anular", "(string) : void", "m"]);
    $("nivelHijas").innerHTML = caja("Boleta", { filas: fb }) + caja("Factura", { filas: ff });

    dibujar();
  }

  /* ---------- lineas ---------- */
  function rect(nombre) {
    var el = document.querySelector('[data-caja="' + nombre + '"]');
    if (!el) return null;
    var r = el.getBoundingClientRect(), b = $("lienzo").getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }

  function unir(svg, hijo, padre, tipo) {
    var c = rect(hijo), p = rect(padre);
    if (!c || !p) return;
    var hx = c.x + c.w / 2, hy = c.y;
    var px = p.x + p.w / 2, py = p.y + p.h;
    // El tramo horizontal va pegado al padre, no a mitad de camino: cuando una
    // linea salta un nivel (Factura -> Anulable) el punto medio cae justo sobre
    // las cajas intermedias y parece que la linea sale de ellas.
    var canal = py + 26;
    var path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", "M " + px + " " + (py + 12) + " L " + px + " " + canal +
                           " L " + hx + " " + canal + " L " + hx + " " + hy);
    path.setAttribute("class", tipo === "real" ? "realiza" : "generaliza");
    svg.appendChild(path);

    var tri = document.createElementNS(SVGNS, "polygon");
    tri.setAttribute("points", [px + "," + py, (px - 9) + "," + (py + 13), (px + 9) + "," + (py + 13)].join(" "));
    tri.setAttribute("class", tipo === "real" ? "tri-real" : "tri-gen");
    svg.appendChild(tri);
  }

  function dibujar() {
    var svg = $("svg");
    svg.innerHTML = "";
    var b = $("lienzo").getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);

    unir(svg, "Boleta", "DocumentoTributario", "gen");
    unir(svg, "Factura", "DocumentoTributario", "gen");
    if (estado.imprimible) {
      unir(svg, "DocumentoTributario", "Imprimible", "real");
      unir(svg, "InformeDiario", "Imprimible", "real");
    }
    if (estado.anulable) unir(svg, "Factura", "Anulable", "real");
  }

  function avisar(donde, html, rojo) {
    $(donde).innerHTML = '<div class="aviso' + (rojo ? " rojo" : "") + '">' + html + "</div>";
  }

  /* ---------- los tres intentos fallidos ---------- */
  var INTENTOS = [
    { id: "arriba", frase: "Poner <code>Imprimir()</code> en <code>DocumentoTributario</code>",
      fallo: "el informe queda afuera",
      texto: "Las boletas y facturas quedan resueltas, pero el <code>InformeDiario</code> no desciende de " +
             "<code>DocumentoTributario</code>, así que no lo recibe. Podríamos imprimir todo lo tributario " +
             "y seguir sin poder imprimir el cierre del día." },
    { id: "copiar", frase: "Copiar <code>Imprimir()</code> en cada clase que lo necesite",
      fallo: "vuelve la repetición",
      texto: "Funciona, y es exactamente el problema del paso 6 otra vez. Peor aún: nada obliga a que las " +
             "firmas coincidan. Una clase puede llamarlo <code>Imprimir()</code>, otra " +
             "<code>ImprimirDocumento()</code>, y <b>no hay forma de recorrer una lista llamándolos a todos</b>." },
    { id: "heredar", frase: "Que <code>InformeDiario</code> herede de <code>DocumentoTributario</code>",
      fallo: "no es un documento tributario",
      texto: "Esta es la tentación que ya rechazaste en el paso 6. Un informe diario no tiene número " +
             "tributario, no tiene cliente, no tiene líneas y no se declara ante nadie. Heredaría cuatro " +
             "atributos que no le sirven solo para conseguir un método. <b>No es un es-un.</b>" }
  ];
  var fallados = 0;

  function pintarIntentos() {
    $("intentos").innerHTML = INTENTOS.map(function (t) {
      return '<div class="intento" data-id="' + t.id + '"><span class="frase">' + t.frase + "</span>" +
             '<button class="op" data-id="' + t.id + '">Probar</button></div>';
    }).join("");
    $("intentos").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { probar(b.dataset.id); });
    });
  }

  function probar(id) {
    var t = INTENTOS.filter(function (x) { return x.id === id; })[0];
    var fila = $("intentos").querySelector('.intento[data-id="' + id + '"]');
    if (!fila.querySelector(".op")) return;

    estado.repetido = (id === "copiar");
    estado.informeMal = (id === "heredar");
    estado.imprimible = false;
    if (id === "arriba") { estado.repetido = false; }
    pintar();

    // el intento de arriba: el informe se queda sin el metodo
    if (id === "arriba") {
      var inf = document.querySelector('[data-caja="InformeDiario"]');
      if (inf) inf.classList.add("apagada");
      var doc = document.querySelector('[data-caja="DocumentoTributario"]');
      if (doc) doc.querySelector(".cls-sec").insertAdjacentHTML("beforeend",
        '<div class="cls-row m"><span class="s">+</span><span class="n">Imprimir</span> <span class="t">() : void</span></div>');
    }

    fila.innerHTML = '<span class="frase">' + t.frase + "</span>" +
                     '<span class="fallo">✗ ' + t.fallo + "</span>";
    avisar("aviso1", t.texto, true);
    fallados++;
    if (fallados === INTENTOS.length) {
      $("b2").hidden = false;
      avisar("aviso1", "Las tres fallan, y no por casualidad: <b>las tres buscan un lugar en el árbol</b>. " +
             "El problema es que lo que comparten estas clases no es de dónde vienen.");
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- interfaces ---------- */
  $("crearInterfaz").addEventListener("click", function () {
    estado.repetido = false;
    estado.informeMal = false;
    estado.imprimible = true;
    pintar();
    $("crearInterfaz").disabled = true;
    $("crearInterfaz").textContent = "Declarada";
    avisar("aviso2", "Ahí está <code>Imprimible</code>, con sus guillemets de interfaz. La línea hacia " +
           "ella es <b>punteada</b> y no continua: eso distingue implementar un contrato de heredar de una " +
           "clase. <code>DocumentoTributario</code> e <code>InformeDiario</code> no tienen nada en común — " +
           "y sin embargo ahora caben los dos en la misma lista de cosas imprimibles.");
    $("b3").hidden = false;
    $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("crearAnulable").addEventListener("click", function () {
    estado.anulable = true;
    pintar();
    $("crearAnulable").disabled = true;
    $("crearAnulable").textContent = "Agregada";
    avisar("aviso3", "<code>Factura</code> ahora hereda de <code>DocumentoTributario</code> <b>y además</b> " +
           "implementa dos interfaces. Una línea continua hacia arriba, dos punteadas. Eso con herencia " +
           "simple es imposible, y es la razón práctica por la que las interfaces existen.");
    $("b4").hidden = false;
    pintarClasif();
    $("b4").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- clasificar ---------- */
  var CASOS = [
    { frase: "Todos los documentos comparten <code>numero</code> y <code>fecha</code>, y la forma de calcular su total",
      ok: "clase", por: "Hay <b>estado y código compartidos</b> entre cosas que son lo mismo. Una interfaz no puede guardar atributos: eso es trabajo de una clase abstracta." },
    { frase: "Hay que poder exportar a PDF boletas, informes y etiquetas de envase",
      ok: "interfaz", por: "Tres cosas sin parentesco que comparten una capacidad. Clásico caso de interfaz: cruza la jerarquía." },
    { frase: "Una boleta y una factura son dos clases de documento tributario",
      ok: "clase", por: "Es un «es un» en el sentido literal. Hay una clase general de la que ambas son casos particulares." },
    { frase: "Algunas clases deben poder compararse entre sí para ordenarlas en un listado",
      ok: "interfaz", por: "Es una capacidad pura, sin estado. De hecho así funciona en C#: <code>IComparable</code> es una interfaz de la biblioteca estándar." }
  ];
  var resueltos = 0;

  function pintarClasif() {
    $("clasif").innerHTML = CASOS.map(function (c, i) {
      return '<div class="clasif" data-i="' + i + '"><span class="frase">' + c.frase + "</span>" +
             '<button class="op" data-i="' + i + '" data-v="clase">clase abstracta</button>' +
             '<button class="op" data-i="' + i + '" data-v="interfaz">interfaz</button></div>';
    }).join("");
    $("clasif").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { clasificar(+b.dataset.i, b.dataset.v); });
    });
    $("contador4").textContent = resueltos + " de " + CASOS.length + " clasificados";
  }

  function clasificar(i, v) {
    var c = CASOS[i];
    if (v !== c.ok) {
      avisar("aviso4", "No. " + c.por, true);
      return;
    }
    var fila = $("clasif").querySelector('.clasif[data-i="' + i + '"]');
    fila.innerHTML = '<span class="frase">' + c.frase + '</span><span class="listo">' +
                     (c.ok === "clase" ? "clase abstracta ✓" : "interfaz ✓") + "</span>";
    avisar("aviso4", c.por);
    resueltos++;
    $("contador4").textContent = resueltos + " de " + CASOS.length + " clasificados";
    if (resueltos === CASOS.length) {
      $("b5").hidden = false;
      pintarCodigo();
      if (window.POOVISUAL) window.POOVISUAL.completar(8);
    }
  }

  /* ---------- codigo ---------- */
  function pintarCodigo() {
    $("codigo").innerHTML =
'<span class="cm">// La capacidad, sin estado y sin implementacion.</span>\n' +
'<span class="kw">public interface</span> <span class="me">IImprimible</span>\n{\n' +
'    <span class="kw">void</span> <span class="me">Imprimir</span>();\n}\n\n' +
'<span class="kw">public interface</span> <span class="me">IAnulable</span>\n{\n' +
'    <span class="kw">void</span> <span class="me">Anular</span>(<span class="kw">string</span> motivo);\n}\n\n\n' +
'<span class="cm">// Una clase base, con estado compartido.</span>\n' +
'<span class="kw">public abstract class</span> DocumentoTributario : <span class="me">IImprimible</span>\n{\n' +
'    <span class="kw">protected int</span> <span class="at">numero</span>;\n' +
'    <span class="kw">public abstract void</span> <span class="me">Imprimir</span>();\n}\n\n' +
'<span class="cm">// Una clase, dos contratos. El limite esta en la herencia,</span>\n' +
'<span class="cm">// no en las interfaces: de clase se hereda una sola.</span>\n' +
'<span class="kw">public class</span> Factura : DocumentoTributario, <span class="me">IAnulable</span>\n{\n' +
'    <span class="kw">public override void</span> <span class="me">Imprimir</span>() { <span class="cm">/* ... */</span> }\n' +
'    <span class="kw">public void</span> <span class="me">Anular</span>(<span class="kw">string</span> motivo) { <span class="cm">/* ... */</span> }\n}\n\n' +
'<span class="cm">// Y algo que no tiene nada que ver, en la misma lista.</span>\n' +
'<span class="kw">public class</span> InformeDiario : <span class="me">IImprimible</span>\n{\n' +
'    <span class="kw">public void</span> <span class="me">Imprimir</span>() { <span class="cm">/* ... */</span> }\n}\n\n' +
'List&lt;<span class="me">IImprimible</span>&gt; aLaImpresora = [factura, informe];\n' +
'<span class="kw">foreach</span> (<span class="kw">var</span> x <span class="kw">in</span> aLaImpresora) x.<span class="me">Imprimir</span>();';
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Haber dejado en el padre <i>qué</i> hace cada documento, sin decir <i>cómo</i>",
     'Abstracción <span class="en">(abstraction)</span><small>Quedarse con lo que importa para resolver el problema y descartar el resto. Es lo que hicieron las dos herramientas de este paso, cada una a su manera: nombrar la operación y no comprometerse con su implementación. Junto con el <b>encapsulamiento</b> del paso 2, la <b>herencia</b> del 6 y el <b>polimorfismo</b> del 7, completa los cuatro conceptos con que suele resumirse la programación orientada a objetos — y es el único de los cuatro que no es una construcción del lenguaje, sino una decisión de quien modela.</small>'],
    ["La caja con «interface» de la que salen líneas punteadas",
     'Interfaz <span class="en">(interface)</span><small>Un contrato: la lista de operaciones que una clase se compromete a ofrecer, sin decir cómo. No guarda estado. Una clase puede implementar todas las que quiera, vengan de donde vengan. Un matiz por si lo ves en código moderno: desde C# 8 una interfaz <i>puede</i> traer una implementación por defecto, y desde C# 11 miembros estáticos abstractos. Son excepciones para no romper contratos ya publicados, no la forma normal de usarlas.</small>'],
    ["<code>DocumentoTributario</code>, que tiene atributos pero no se puede instanciar",
     'Clase abstracta <span class="en">(abstract class)</span><small>A medio camino: aporta estado y código ya escrito, y además exige que las hijas completen lo que falta. No se puede crear una instancia suya — <code>new DocumentoTributario()</code> no compila. En UML, su nombre va en cursiva.</small>'],
    ["La línea punteada con triángulo hueco",
     'Realización <span class="en">(realization)</span><small>La notación de implementar una interfaz. Se distingue de la generalización del paso 6 solo por el trazo: continua para herencia, punteada para contrato. Existe otra notación más compacta, la <b>paleta</b> <span class="en">(lollipop)</span>: un circulito unido a la clase.</small>'],
    ["Que <code>Factura</code> pudiera firmar dos contratos y heredar de una sola clase",
     'Herencia simple <span class="en">(single inheritance)</span><small>C#, Java y la mayoría permiten heredar de una sola clase, para evitar el problema del diamante: si dos padres traen el mismo método, cuál gana. Con interfaces no hay ambigüedad, porque no traen implementación — por eso no hay límite.</small>'],
    ["Preferir la interfaz cada vez que se podían las dos",
     'Programar contra interfaces <span class="en">(program to an interface)</span><small>Depender del contrato y no de la clase concreta. Es lo que permite reemplazar una implementación sin tocar a quien la usa, y es la base de la D de SOLID — la inversión de dependencias, que llega en el bloque 2.</small>']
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
    INTENTOS.forEach(function (t) { probar(t.id); });
    $("crearInterfaz").click();
    $("crearAnulable").click();
    CASOS.forEach(function (c, i) { clasificar(i, c.ok); });
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(8);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  pintar();
  pintarIntentos();
  if (window.ResizeObserver) new ResizeObserver(dibujar).observe($("lienzo"));
  window.addEventListener("resize", dibujar);
})();
