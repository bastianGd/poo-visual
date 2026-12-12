/* ============================================================
   Paso 7 · Polimorfismo: el cierre de caja
   ------------------------------------------------------------
   Continua la jerarquia del paso 6. El visitante cierra la caja
   del dia con una cadena de if; despues aparece un tipo nuevo
   (boleta exenta) y el total sigue dando lo mismo: el documento
   no suma y NO hay error. Ese silencio es el punto de la
   leccion.

   Al invertir la responsabilidad —cada documento declara su
   aporte— el bucle queda en dos lineas y deja de tocarse. La
   guia de despacho lo confirma: aporta cero por diseno, y el
   bucle ni se entera.

   El cierre es honesto: el polimorfismo no borra el if, lo muda
   al momento de construir.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return n.toLocaleString("es-CL"); };

  // aporte: lo que el documento suma al cierre de caja
  // conocido: si la cadena de if lo contempla
  var DOCS = [
    { tipo: "Boleta",          num: 1042, monto: 13440, aporte: 13440,  conocido: true },
    { tipo: "Factura",         num: 889,  monto: 48900, aporte: 48900,  conocido: true },
    { tipo: "Boleta",          num: 1043, monto: 8470,  aporte: 8470,   conocido: true },
    { tipo: "NotaDeCredito",   num: 12,   monto: 13440, aporte: -13440, conocido: true },
    { tipo: "Boleta",          num: 1044, monto: 7990,  aporte: 7990,   conocido: true }
  ];
  var EXENTA = { tipo: "BoletaExenta",   num: 1045, monto: 5200,  aporte: 5200, conocido: false };
  var GUIA   = { tipo: "GuiaDeDespacho", num: 77,   monto: 22000, aporte: 0,    conocido: false };

  var polimorfico = false;

  /* ---------- totales ---------- */
  function totalConIf() {
    // la cadena de if solo sabe de los tipos que alguien escribio
    return DOCS.reduce(function (s, d) { return s + (d.conocido ? d.aporte : 0); }, 0);
  }
  function totalPolimorfico() {
    return DOCS.reduce(function (s, d) { return s + d.aporte; }, 0);
  }
  function correcto() { return totalPolimorfico(); }

  /* ---------- documentos ---------- */
  function pintarDocs() {
    $("docs").innerHTML = DOCS.map(function (d, i) {
      var ignorado = !polimorfico && !d.conocido;
      return '<div class="paper obj doc' + (d.nueva ? " nueva" : "") + '">' +
               '<div class="obj-head">' + d.tipo + " #" + d.num + "</div>" +
               '<div class="obj-body">' +
                 '<div class="tipo">' + (d.aporte < 0 ? "anula una venta" : (d.aporte === 0 ? "no es venta" : "venta")) + "</div>" +
                 '<div class="monto">' + (d.aporte < 0 ? "−" : "") + "$ " + fmt(d.monto) + "</div>" +
                 (ignorado ? '<div class="nota">el bucle no lo conoce</div>' : "") +
               "</div></div>";
    }).join("");
  }

  /* ---------- panel de caja ---------- */
  function caja(destino, titulo, valor, bien, pie) {
    $(destino).innerHTML =
      '<div class="caja"><h3>' + titulo + "</h3>" +
        '<div class="cifra ' + (bien ? "bien" : "mal") + '">$ ' + fmt(valor) + "</div>" +
        '<div class="pie">' + pie + "</div>" +
        '<div class="desglose">' + desglose() + "</div>" +
      "</div>";
  }

  function desglose() {
    return DOCS.map(function (d) {
      var fuera = !polimorfico && !d.conocido;
      // el signo dice lo que de verdad paso: un punto si no entro a la suma
      var signo = fuera ? "·" : (d.aporte < 0 ? "−" : "+");
      var clase = fuera ? "fuera" : (d.aporte < 0 ? "resta" : "");
      return '<div class="' + clase + '">' + signo + " $" + fmt(Math.abs(d.aporte)) +
             "  " + d.tipo + (fuera ? "   ← no entró" : "") + "</div>";
    }).join("");
  }

  /* ---------- codigo ---------- */
  function pintarCodigoIf() {
    $("codigoIf").innerHTML =
'<span class="kw">int</span> <span class="at">total</span> = 0;\n\n' +
'<span class="kw">foreach</span> (<span class="kw">var</span> d <span class="kw">in</span> documentosDelDia)\n{\n' +
'    <span class="kw">if</span>      (d <span class="kw">is</span> Boleta b)          <span class="at">total</span> += b.Total;\n' +
'    <span class="kw">else if</span> (d <span class="kw">is</span> Factura f)         <span class="at">total</span> += f.Total;\n' +
'    <span class="kw">else if</span> (d <span class="kw">is</span> NotaDeCredito n)   <span class="at">total</span> -= n.Total;\n' +
'}';
  }

  function pintarCodigoPoli() {
    $("codigoPoli").hidden = false;
    $("codigoPoli").innerHTML =
'<span class="kw">int</span> <span class="at">total</span> = 0;\n\n' +
'<span class="kw">foreach</span> (<span class="kw">var</span> d <span class="kw">in</span> documentosDelDia)\n' +
'    <span class="at">total</span> += d.<span class="me">AporteAlCierre</span>();\n\n' +
'<span class="cm">// Eso es todo. No menciona ni un tipo concreto,</span>\n' +
'<span class="cm">// asi que no hay nada que actualizar cuando aparezca otro.</span>';
  }

  function pintarCodigoClases() {
    $("codigoClases").innerHTML =
'<span class="kw">public abstract class</span> DocumentoTributario\n{\n' +
'    <span class="cm">// abstracto: la clase padre no sabe responder, pero exige que</span>\n' +
'    <span class="cm">// toda hija lo haga. Si una se olvida, no compila.</span>\n' +
'    <span class="kw">public abstract int</span> <span class="me">AporteAlCierre</span>();\n}\n\n' +
'<span class="kw">public class</span> Boleta : DocumentoTributario\n{\n' +
'    <span class="kw">public override int</span> <span class="me">AporteAlCierre</span>() =&gt; Total;\n}\n\n' +
'<span class="kw">public class</span> Factura : DocumentoTributario\n{\n' +
'    <span class="kw">public override int</span> <span class="me">AporteAlCierre</span>() =&gt; Total;\n}\n\n' +
'<span class="kw">public class</span> NotaDeCredito : DocumentoTributario\n{\n' +
'    <span class="cm">// la unica que resta, y lo dice ella misma</span>\n' +
'    <span class="kw">public override int</span> <span class="me">AporteAlCierre</span>() =&gt; -Total;\n}\n\n' +
'<span class="kw">public class</span> GuiaDeDespacho : DocumentoTributario\n{\n' +
'    <span class="cm">// se emite y se numera, pero no es una venta</span>\n' +
'    <span class="kw">public override int</span> <span class="me">AporteAlCierre</span>() =&gt; 0;\n}';
  }

  function pintarDiagrama() {
    var fila = function (sig, nombre, tipo, abs) {
      return '<div class="cls-row m' + (abs ? " abstracto" : "") + '"><span class="s">' + sig +
             '</span><span class="n">' + nombre + '</span><span class="t">' + tipo + "</span></div>";
    };
    $("diagrama").innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:20px;margin:10px 0 6px">' +
        '<div class="clsbox" style="background:var(--desk);max-width:272px;animation:none">' +
          '<div class="cls-name" style="font-style:italic">DocumentoTributario</div>' +
          '<div class="cls-sec">' + fila("+", "AporteAlCierre", "() : int", true) + "</div></div>" +
        '<div class="clsbox" style="background:var(--desk);max-width:272px;animation:none">' +
          '<div class="cls-name">NotaDeCredito</div>' +
          '<div class="cls-sec">' + fila("+", "AporteAlCierre", "() : int", false) + "</div></div>" +
      "</div>" +
      '<p class="col dim" style="font-size:14.5px">La <b style="color:var(--text)">cursiva</b> es la notación: ' +
      'un nombre de clase en cursiva significa que la clase es abstracta, y una operación en cursiva ' +
      'significa que está declarada pero no implementada. En la hija el mismo método va en redonda, ' +
      'porque ahí sí tiene cuerpo.</p>';
  }

  function avisar(donde, html, rojo) {
    $(donde).innerHTML = '<div class="aviso' + (rojo ? " rojo" : "") + '">' + html + "</div>";
  }

  /* ---------- secuencia ---------- */
  function paso1() {
    pintarDocs();
    pintarCodigoIf();
    caja("caja1", "Cierre de caja · con la cadena de if", totalConIf(), true,
         "Cinco documentos, y el número cuadra. <b>Por ahora funciona.</b>");
    avisar("aviso1", "La nota de crédito resta porque alguien se acordó de escribir ese <code>else if</code>. " +
           "Toda la lógica del cierre vive en este bucle, que es justo lo que se va a volver un problema.");
  }

  $("emitirExenta").addEventListener("click", function () {
    if (DOCS.indexOf(EXENTA) > -1) return;
    EXENTA.nueva = true;
    DOCS.push(EXENTA);
    pintarDocs();
    caja("caja2", "Cierre de caja · con la cadena de if", totalConIf(), false,
         'El total <span class="rojo">no se movió</span>. Se emitieron $5.200 que no entraron al cierre, ' +
         "y <b>no hubo ningún error</b>: ninguna de las tres condiciones calzó, así que el documento pasó de largo.");
    $("emitirExenta").disabled = true;
    $("emitirExenta").textContent = "Emitida";
    avisar("aviso2", "Este es el bug que de verdad ocurre. No se cae nada, no hay excepción, no hay " +
           "advertencia del compilador. Simplemente el cierre del día está malo en $5.200 y alguien lo " +
           "va a descubrir en una auditoría, tres meses después.", true);
    $("b3").hidden = false;
    $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("invertir").addEventListener("click", function () {
    polimorfico = true;
    pintarDocs();
    pintarCodigoPoli();
    caja("caja3", "Cierre de caja · polimórfico", totalPolimorfico(), true,
         "Ahora sí entran los $5.200. <b>Y el bucle no menciona ni un solo tipo.</b>");
    $("invertir").disabled = true;
    $("invertir").textContent = "Invertido";
    avisar("aviso3", "Fíjate en lo que desapareció: las tres condiciones. La nota de crédito sigue " +
           "restando, pero ahora lo decide ella, que es la única que tiene por qué saberlo.");
    $("b4").hidden = false;
    $("b4").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("emitirGuia").addEventListener("click", function () {
    if (DOCS.indexOf(GUIA) > -1) return;
    GUIA.nueva = true;
    DOCS.push(GUIA);
    pintarDocs();
    caja("caja4", "Cierre de caja · polimórfico", totalPolimorfico(), true,
         "El total <b>no cambió, y está bien que no cambie</b>: la guía aporta cero porque ella lo dice.");
    $("emitirGuia").disabled = true;
    $("emitirGuia").textContent = "Emitida";
    avisar("aviso4", "No tocamos el bucle. Con la cadena de <code>if</code> habría que agregar una rama " +
           "que no haga nada — y nadie escribe una rama vacía: tarde o temprano alguien la \"arregla\" " +
           "sumándola, y el cierre queda inflado en $22.000.");
    $("b5").hidden = false;
    $("b6").hidden = false;
    pintarDiagrama();
    pintarCodigoClases();
    if (window.POOVISUAL) window.POOVISUAL.completar(7);
    $("b5").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Que el mismo <code>AporteAlCierre()</code> diera resultados distintos según el documento",
     'Polimorfismo <span class="en">(polymorphism)</span><small>Del griego: muchas formas. Una misma llamada se comporta distinto según el objeto que la recibe. Quien llama no necesita saber cuál es: por eso el bucle quedó en dos líneas y dejó de cambiar. Precisión por si te cruzas con los otros: este es el <b>polimorfismo de subtipos</b> <span class="en">(subtype polymorphism)</span>, el que se quiere decir cuando se dice «polimorfismo» a secas. Hay dos más. El <b>paramétrico</b> <span class="en">(parametric)</span> son los genéricos — el <code>List&lt;Linea&gt;</code> del paso 4 ya era uno. Y el <b>ad-hoc</b> es la sobrecarga, la que está dos filas más abajo. Los tres son polimorfismo; solo este cambia el comportamiento en tiempo de ejecución.</small>'],
    ["Que cada hija escribiera su propia versión del método",
     'Sobrescritura <span class="en">(override)</span><small>Una subclase reemplaza la implementación heredada. En C# el método del padre se marca <code>virtual</code> o <code>abstract</code> y el de la hija lleva <code>override</code>. No confundir con <b>sobrecarga</b> <span class="en">(overload)</span>, que es otra cosa: varios métodos con el mismo nombre y distintos parámetros en la misma clase.</small>'],
    ["Que el padre declarara el método sin poder responderlo",
     'Método abstracto <span class="en">(abstract method)</span><small>Declarado pero sin cuerpo. Obliga a toda clase hija a implementarlo: si una se olvida, no compila. Es la diferencia entre confiar en que alguien se acuerde y que el compilador lo exija. En UML va en cursiva.</small>'],
    ["Que el bucle eligiera la versión correcta en tiempo de ejecución",
     'Despacho dinámico <span class="en">(dynamic dispatch)</span><small>El mecanismo detrás de todo esto. La variable es del tipo del padre, pero el método que se ejecuta lo decide el objeto real en el momento de la llamada, no el compilador. Es lo que hace posible que el bucle no sepa con qué está hablando.</small>'],
    ["No haber tocado el bucle al agregar la guía de despacho",
     'Principio abierto/cerrado <span class="en">(open/closed principle)</span><small>Abierto a extensión, cerrado a modificación: se agregan comportamientos nuevos creando clases, no editando el código que ya funcionaba. Es la O de SOLID y vuelve en el bloque 2. La señal de que se está violando es tener el mismo <code>switch</code> por tipo repartido en varios archivos.</small>']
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
    $("b2").hidden = false;
    $("emitirExenta").click();
    $("invertir").click();
    $("emitirGuia").click();
    $("showNames").click();
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  paso1();
  $("b2").hidden = false;
})();
