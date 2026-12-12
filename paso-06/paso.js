/* ============================================================
   Paso 6 · Herencia y jerarquia
   ------------------------------------------------------------
   Tres clases reales de una farmacia chilena —boleta, factura y
   nota de credito— que repiten los mismos cuatro atributos. El
   visitante marca lo repetido y lo sube a una clase padre.

   Dos ideas que no suelen ensenarse juntas:
   - Boleta no agrega ningun atributo propio. La caja vacia es a
     proposito: sirve para preguntar para que existe, y la
     respuesta (porque se comporta distinto) es el paso 7.
   - La prueba del "es-un" se hace con contraejemplos, porque el
     error caro es heredar para reutilizar codigo.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var SVGNS = "http://www.w3.org/2000/svg";

  var COMUNES = [
    ["numero", "int"], ["fecha", "DateTime"],
    ["cliente", "Cliente"], ["lineas", "List&lt;Linea&gt;"]
  ];
  var HIJAS = [
    { id: "Boleta",         propios: [] },
    { id: "Factura",        propios: [["rut", "string"], ["razonSocial", "string"]] },
    { id: "NotaDeCredito",  propios: [["documentoAnulado", "int"], ["motivo", "string"]] }
  ];
  var PADRE = "DocumentoTributario";

  var marcados = {};
  var extraido = false;

  /* ---------- diagrama ---------- */
  function caja(nombre, filas, opts) {
    opts = opts || {};
    return '<div class="clsbox" data-caja="' + nombre + '">' +
             '<div class="cls-name">' + nombre + "</div>" +
             '<div class="cls-sec">' +
               (filas.length ? filas.join("") :
                 '<div class="cls-row" style="color:var(--dim);font-style:italic">sin atributos propios</div>') +
             "</div></div>";
  }

  function fila(a, clase, signo) {
    return '<div class="cls-row a ' + clase + '" data-attr="' + a[0] + '">' +
             '<span class="s">' + signo + '</span><span class="n">' + a[0] +
             '</span> <span class="t">: ' + a[1] + "</span></div>";
  }

  function pintar() {
    if (!extraido) {
      $("filaArriba").innerHTML = "";
      $("filaArriba").classList.remove("arriba");
      $("filaAbajo").innerHTML = HIJAS.map(function (h) {
        var filas = COMUNES.map(function (a) {
          return fila(a, "comun" + (marcados[a[0]] ? " marcada" : ""), "–");
        }).concat(h.propios.map(function (a) { return fila(a, "propia", "–"); }));
        return caja(h.id, filas);
      }).join("");

      $("filaAbajo").querySelectorAll(".cls-row.comun").forEach(function (el) {
        el.addEventListener("click", function () { marcar(el.dataset.attr); });
      });
    } else {
      $("filaArriba").classList.add("arriba");
      $("filaArriba").innerHTML = caja(PADRE, COMUNES.map(function (a) {
        return fila(a, "", "#");                     // protegido: visible para quien hereda
      }));
      $("filaAbajo").innerHTML = HIJAS.map(function (h) {
        return caja(h.id, h.propios.map(function (a) { return fila(a, "propia", "–"); }));
      }).join("");
    }
    dibujar();
  }

  function marcar(attr) {
    if (marcados[attr]) return;
    marcados[attr] = true;
    pintar();
    var n = Object.keys(marcados).length;
    $("contador").textContent = n + " de " + COMUNES.length + " atributos repetidos";
    avisar("aviso1", "<b>" + attr + "</b> estaba escrito tres veces. Si algún día cambia de tipo, " +
           "hay que acordarse de cambiarlo en los tres lugares — y acordarse no es una estrategia.");
    if (n === COMUNES.length) {
      $("extraer").hidden = false;
      avisar("aviso1", "Los cuatro atributos están repetidos en las tres clases. <b>Doce declaraciones " +
             "para cuatro ideas.</b> Eso es lo que la herencia viene a resolver.");
    }
  }

  function avisar(donde, html, rojo) {
    $(donde).innerHTML = '<div class="aviso' + (rojo ? " rojo" : "") + '">' + html + "</div>";
  }

  /* ---------- lineas de generalizacion ---------- */
  function rect(nombre) {
    var el = document.querySelector('[data-caja="' + nombre + '"]');
    if (!el) return null;
    var r = el.getBoundingClientRect(), b = $("lienzo").getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }

  function dibujar() {
    var svg = $("svg");
    svg.innerHTML = "";
    var b = $("lienzo").getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);
    if (!extraido) return;

    var p = rect(PADRE);
    if (!p) return;
    var baseX = p.x + p.w / 2, baseY = p.y + p.h;

    HIJAS.forEach(function (h) {
      var c = rect(h.id);
      if (!c) return;
      var hx = c.x + c.w / 2, hy = c.y;

      // recorrido en escuadra: baja del padre, cruza, baja al hijo
      var medio = baseY + (hy - baseY) / 2;
      var d = "M " + baseX + " " + (baseY + 12) +
              " L " + baseX + " " + medio +
              " L " + hx + " " + medio +
              " L " + hx + " " + hy;
      var path = document.createElementNS(SVGNS, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "herencia");
      svg.appendChild(path);
    });

    // un solo triangulo, vacio, apuntando al padre
    var tri = document.createElementNS(SVGNS, "polygon");
    tri.setAttribute("points", [
      baseX + "," + baseY,
      (baseX - 9) + "," + (baseY + 13),
      (baseX + 9) + "," + (baseY + 13)
    ].join(" "));
    tri.setAttribute("class", "triangulo");
    svg.appendChild(tri);
  }

  /* ---------- extraer ---------- */
  $("extraer").addEventListener("click", function () {
    extraido = true;
    pintar();
    $("extraer").disabled = true;
    $("extraer").textContent = "Extraído";
    $("b2").hidden = false;
    $("b3").hidden = false;
    $("b4").hidden = false;
    pintarPruebas();
    avisar("aviso2", "Cuatro declaraciones en vez de doce. Y el triángulo vacío apuntando hacia arriba " +
           "se lee así: <b>cada caja de abajo es un " + PADRE + "</b>.");
    $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- prueba del es-un ---------- */
  var PRUEBAS = [
    /* El veredicto que queda pegado en la fila tiene que decir POR QUE, no
       repetir la frase. Los tres fallan distinto, y esa diferencia es la
       leccion: una hereda bien, otra confunde hermanas con madre-hija, y la
       tercera confunde asociacion con herencia. El aviso de abajo explica
       en largo, pero se borra al responder la siguiente; esto se queda. */
    { frase: "Una <code>Factura</code> <b>es un</b> <code>DocumentoTributario</code>",
      ok: true, marca: "es-un ✓",
      si: "Correcto. Se puede decir en voz alta delante de un contador y nadie se ríe. Donde el sistema espere un documento tributario, una factura sirve.",
      no: "Sí lo es. Una factura es un documento tributario en el sentido estricto: así la define el SII y así la trata el sistema." },
    { frase: "Una <code>NotaDeCredito</code> <b>es una</b> <code>Boleta</code>",
      ok: false, marca: "mismo padre ✗",
      si: "Aquí está la trampa. Comparte todos los campos de una boleta, y es tentador heredar de ella para no repetirlos — pero una nota de crédito <b>anula</b> una boleta, no es una. Heredar por conveniencia de campos es el error caro de este paso.",
      no: "Exacto. Comparte los campos, pero compartir campos no es ser. Las dos descienden de DocumentoTributario; ninguna desciende de la otra." },
    { frase: "Un <code>Cliente</code> <b>es un</b> <code>DocumentoTributario</code>",
      ok: false, marca: "tiene-un ✗",
      si: "No. El cliente aparece <i>dentro</i> del documento, que es una asociación — el paso 4. Estar relacionado con algo no es ser ese algo.",
      no: "Claro. Que una clase aparezca dentro de otra es asociación, no herencia. Confundir \"tiene un\" con \"es un\" produce jerarquías que después no se pueden deshacer." }
  ];
  var respondidas = 0;

  function pintarPruebas() {
    $("pruebas").innerHTML = PRUEBAS.map(function (p, i) {
      return '<div class="prueba" data-i="' + i + '"><span class="frase">' + p.frase + "</span>" +
             '<button class="op" data-i="' + i + '" data-v="si">Sí</button>' +
             '<button class="op" data-i="' + i + '" data-v="no">No</button></div>';
    }).join("");
    $("pruebas").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { responder(+b.dataset.i, b.dataset.v === "si"); });
    });
  }

  function responder(i, dijoSi) {
    var p = PRUEBAS[i];
    var acerto = (dijoSi === p.ok);
    avisar("aviso4", dijoSi ? p.si : p.no, !acerto);
    var fila = $("pruebas").querySelector('.prueba[data-i="' + i + '"]');
    if (!acerto) return;
    fila.innerHTML = '<span class="frase">' + p.frase + "</span>" +
      '<span class="veredicto ' + (p.ok ? "si" : "no") + '">' + p.marca + "</span>";
    respondidas++;
    if (respondidas === PRUEBAS.length) {
      $("b5").hidden = false;
      pintarCodigo();
      if (window.POOVISUAL) window.POOVISUAL.completar(6);
    }
  }

  /* ---------- codigo ---------- */
  function pintarCodigo() {
    $("codigo").innerHTML =
'<span class="cm">// Lo comun, una sola vez. Protected: lo ven las hijas, no el mundo.</span>\n' +
'<span class="kw">public abstract class</span> DocumentoTributario\n{\n' +
'    <span class="kw">protected int</span> <span class="at">numero</span>;\n' +
'    <span class="kw">protected</span> DateTime <span class="at">fecha</span>;\n' +
'    <span class="kw">protected</span> Cliente <span class="at">cliente</span>;\n' +
'    <span class="kw">protected</span> List&lt;Linea&gt; <span class="at">lineas</span>;\n\n' +
'    <span class="kw">public int</span> <span class="me">Total</span> =&gt; <span class="at">lineas</span>.Sum(l =&gt; l.Cantidad * l.Precio);\n}\n\n' +
'<span class="cm">// Cada hija declara solo lo suyo.</span>\n' +
'<span class="kw">public class</span> Boleta : DocumentoTributario { }\n\n' +
'<span class="kw">public class</span> Factura : DocumentoTributario\n{\n' +
'    <span class="kw">private string</span> <span class="at">rut</span>;\n' +
'    <span class="kw">private string</span> <span class="at">razonSocial</span>;\n}\n\n' +
'<span class="kw">public class</span> NotaDeCredito : DocumentoTributario\n{\n' +
'    <span class="kw">private int</span> <span class="at">documentoAnulado</span>;\n' +
'    <span class="kw">private string</span> <span class="at">motivo</span>;\n}';
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Sacar los cuatro atributos repetidos a una clase de arriba",
     'Herencia <span class="en">(inheritance)</span><small>Una clase recibe los atributos y métodos de otra sin volver a declararlos. En C# se escribe con dos puntos: <code>class Factura : DocumentoTributario</code>. Lo que se hereda no se copia: existe en un solo lugar.</small>'],
    ["La caja de arriba y las tres de abajo",
     'Superclase y subclase <span class="en">(base class, derived class)</span><small>También clase padre e hija, o base y derivada. En UML la relación se llama <b>generalización</b> <span class="en">(generalization)</span>: la de arriba es la versión general de las de abajo.</small>'],
    ["El triángulo vacío apuntando hacia arriba",
     'Notación de generalización<small>Línea con un triángulo hueco en el extremo de la superclase. Es la única relación de UML que se dibuja con triángulo, y apunta siempre hacia lo general. No confundir con el rombo del paso 5: aquel decía "tiene", este dice "es".</small>'],
    ["Que los atributos subieran con <code>#</code> y no con <code>–</code>",
     'Visibilidad protegida <span class="en">(protected)</span><small>El tercer nivel, después de público y privado. Accesible desde la propia clase y desde las que heredan de ella, cerrado para el resto. Existe por la herencia: sin ella, no haría falta.</small>'],
    ["Rechazar que una nota de crédito fuera una boleta",
     'Principio de sustitución <span class="en">(Liskov substitution)</span><small>Si <code>B</code> hereda de <code>A</code>, cualquier lugar que espere un <code>A</code> tiene que poder recibir un <code>B</code> sin enterarse. Compartir campos no basta: heredar por conveniencia produce jerarquías que después hay que desarmar enteras. Es la L de SOLID, y vuelve en el bloque 2.</small>']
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
    COMUNES.forEach(function (a) { marcados[a[0]] = true; });
    extraido = true;
    pintar();
    $("extraer").hidden = false;
    $("extraer").disabled = true;
    $("extraer").textContent = "Extraído";
    $("contador").textContent = COMUNES.length + " de " + COMUNES.length + " atributos repetidos";
    ["b2", "b3", "b4", "b5"].forEach(function (b) { $(b).hidden = false; });
    pintarPruebas();
    PRUEBAS.forEach(function (p, i) { responder(i, p.ok); });
    pintarCodigo();
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(6);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  pintar();
  $("contador").textContent = "0 de " + COMUNES.length + " atributos repetidos";
  if (window.ResizeObserver) new ResizeObserver(dibujar).observe($("lienzo"));
  window.addEventListener("resize", dibujar);
})();
