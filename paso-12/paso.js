/* ============================================================
   Paso 12 · Acoplamiento
   ------------------------------------------------------------
   La cohesion miraba adentro de una clase; esto mira afuera. Se
   mide igual de concreto: el visitante elige una clase y ve el
   radio de dano, o sea todo lo que habria que revisar si la
   cambia (los que dependen de ella, y los que dependen de esos).

   Dos arreglos con efecto visible en el mapa:
   - hablarle a la interfaz: la flecha de ImpresoraTermica se
     DA VUELTA y pasa a apuntar hacia arriba. La inversion de
     dependencias se ve literalmente.
   - pedir en vez de hurgar: desaparecen las flechas de la
     impresora hacia Linea y Producto.

   El cierre dice lo que casi nunca se dice: acoplamiento cero no
   existe, y poner interfaces por si acaso no baja nada.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  function mk(t, a, x) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (x !== undefined) e.textContent = x;
    return e;
  }

  var N = {
    Caja:            { x: 40,  y: 30,  w: 180, h: 46 },
    // fuera del carril horizontal Caja->Repositorio: si va en y=30, esa flecha
    // pasa por detras de la caja y parece salir de ella
    IImpresora:      { x: 350, y: 102, w: 190, h: 52, iface: true, oculto: true },
    Repositorio:     { x: 650, y: 30,  w: 190, h: 46 },
    ImpresoraTermica:{ x: 350, y: 190, w: 190, h: 46 },
    Boleta:          { x: 40,  y: 340, w: 180, h: 46 },
    Linea:           { x: 350, y: 340, w: 190, h: 46 },
    Producto:        { x: 650, y: 340, w: 190, h: 46 }
  };
  Object.keys(N).forEach(function (k) {
    N[k].cx = N[k].x + N[k].w / 2;
    N[k].cy = N[k].y + N[k].h / 2;
  });

  // dependencias: de -> a (el "de" necesita al "a")
  var DEP_BASE = [
    ["Caja", "ImpresoraTermica", "concreta"],
    ["Caja", "Boleta"],
    ["Caja", "Repositorio"],
    ["ImpresoraTermica", "Boleta"],
    ["ImpresoraTermica", "Linea", "hurga"],
    ["ImpresoraTermica", "Producto", "hurga"],
    ["Boleta", "Linea"],
    ["Linea", "Producto"],
    ["Repositorio", "Boleta"]
  ];

  var arreglo1 = false, arreglo2 = false, elegida = null;

  function deps() {
    var d = DEP_BASE.filter(function (x) {
      if (arreglo1 && x[2] === "concreta") return false;
      if (arreglo2 && x[2] === "hurga") return false;
      return true;
    });
    if (arreglo1) {
      d.push(["Caja", "IImpresora"]);
      d.push(["ImpresoraTermica", "IImpresora", "realiza"]);
    }
    return d;
  }

  /* ---------- radio de dano ----------
     Se cuenta a quien depende directamente de la clase que cambia. El cambio
     sigue propagandose hacia atras SOLO cuando quien lo recibio conocia
     estructura interna ajena (una cadena de puntos): ahi el cambio atraviesa.
     Si alguien usa solo la interfaz publica de su vecino, el cambio se detiene
     en el vecino. Ese es exactamente el efecto que el paso quiere mostrar, y
     propagar por toda la cadena lo borraria. */
  function radio(origen) {
    var d = deps(), afectadas = {}, cola = [[origen, true]];
    while (cola.length) {
      var it = cola.shift(), actual = it[0];
      if (!it[1]) continue;                       // llegado por interfaz: no sigue
      d.forEach(function (x) {
        if (x[2] === "realiza") return;           // realizar un contrato no propaga
        if (x[1] !== actual || afectadas[x[0]] || x[0] === origen) return;
        afectadas[x[0]] = true;
        cola.push([x[0], x[2] === "hurga"]);
      });
    }
    return Object.keys(afectadas);
  }

  /* ---------- dibujo ---------- */
  function borde(a, b) {
    // punto donde la recta a->b sale del rectangulo de a
    var dx = b.cx - a.cx, dy = b.cy - a.cy;
    var largo = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / largo, uy = dy / largo;
    var tx = Math.abs(ux) > 1e-4 ? (a.w / 2) / Math.abs(ux) : Infinity;
    var ty = Math.abs(uy) > 1e-4 ? (a.h / 2) / Math.abs(uy) : Infinity;
    var t = Math.min(tx, ty);
    return { x: a.cx + ux * t, y: a.cy + uy * t, ux: ux, uy: uy };
  }

  function dibujar() {
    var svg = $("svg");
    svg.innerHTML = "";
    var tocadas = elegida ? radio(elegida) : [];

    deps().forEach(function (x) {
      var a = N[x[0]], b = N[x[1]];
      if (a.oculto || b.oculto) return;
      var p = borde(a, b), q = borde(b, a);
      var viva = elegida && (x[1] === elegida || tocadas.indexOf(x[1]) > -1) &&
                 (x[0] === elegida || tocadas.indexOf(x[0]) > -1) && x[2] !== "realiza";
      var cls = x[2] === "realiza" ? "dep real" : ("dep" + (viva ? " viva" : ""));
      svg.appendChild(mk("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, "class": cls }));
      // punta abierta en el extremo de llegada
      var ang = Math.atan2(q.y - p.y, q.x - p.x);
      var l = 11;
      svg.appendChild(mk("path", {
        d: "M " + (q.x - l * Math.cos(ang - 0.4)) + " " + (q.y - l * Math.sin(ang - 0.4)) +
           " L " + q.x + " " + q.y +
           " L " + (q.x - l * Math.cos(ang + 0.4)) + " " + (q.y - l * Math.sin(ang + 0.4)),
        "class": x[2] === "realiza" ? "cab real" : ("cab" + (viva ? " viva" : "")) }));
    });

    Object.keys(N).forEach(function (k) {
      var n = N[k];
      if (n.oculto) return;
      var cls = "nd toque" + (n.iface ? " iface" : "") +
                (k === elegida ? " origen" : (tocadas.indexOf(k) > -1 ? " tocada" : ""));
      var g = mk("g", { "class": "toque", "data-nodo": k });
      g.appendChild(mk("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 4, "class": cls }));
      if (n.iface) {
        g.appendChild(mk("text", { x: n.cx, y: n.y + 17, "text-anchor": "middle", "class": "nd-est" }, "«interface»"));
        g.appendChild(mk("text", { x: n.cx, y: n.y + 36, "text-anchor": "middle", "class": "nd-txt" }, k));
      } else {
        g.appendChild(mk("text", { x: n.cx, y: n.cy + 4, "text-anchor": "middle", "class": "nd-txt" }, k));
      }
      g.addEventListener("click", function () { elegir(k); });
      svg.appendChild(g);
    });
  }

  /* ---------- escenarios ---------- */
  var ESC = [
    { k: "ImpresoraTermica", txt: "Cambio de impresora",
      antes: "Para cambiar de impresora hay que editar <b>Caja</b>, que no tiene nada que ver con imprimir. Y como la caja cambia, hay que volver a probar todo lo que pasa por ella.",
      despues: "<b>Cero.</b> Se escribe otra clase que cumpla el mismo contrato y no se toca una línea de lo existente. Eso es lo que compraste con la interfaz." },
    { k: "Producto", txt: "Cambio Producto",
      antes: "La impresora se rompe aunque no imprima productos: solo porque los atraviesa para sacarles el nombre.",
      despues: "La impresora ya no se entera: le pide el texto a la boleta y no sabe que existe un producto." },
    { k: "Linea", txt: "Cambio Linea",
      antes: "Tres clases revisadas por tocar una estructura interna que debería ser asunto de la boleta.",
      despues: "Solo quien de verdad la usa. La boleta es dueña de sus líneas desde el paso 5; ahora, además, es la única que las conoce." }
  ];

  function pintarEscenarios() {
    $("escenarios").innerHTML = ESC.map(function (e) {
      return '<button class="op' + (elegida === e.k ? " activo" : "") + '" data-k="' + e.k + '">' + e.txt + "</button>";
    }).join("");
    $("escenarios").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { elegir(b.dataset.k); });
    });
  }

  var vistosAntes = {}, vistosDespues = {};

  function elegir(k) {
    if (!N[k] || N[k].oculto) return;
    elegida = k;
    dibujar();
    pintarEscenarios();
    var n = radio(k).length;
    var e = ESC.filter(function (x) { return x.k === k; })[0];
    var arreglado = arreglo1 && arreglo2;

    $("radio").innerHTML = '<div class="radio ' + (n === 0 ? "bien" : (arreglado ? "bien" : "mal")) + '">' +
      "Cambiar " + k + " → " + (n === 0 ? "no hay que revisar nada" :
      n + (n === 1 ? " clase por revisar" : " clases por revisar")) + "</div>";

    if (e) {
      $("aviso1").innerHTML = '<div class="aviso' + (arreglado ? "" : " rojo") + '">' +
        (arreglado ? e.despues : e.antes) + "</div>";
      (arreglado ? vistosDespues : vistosAntes)[k] = n;
    }

    if (!arreglado && Object.keys(vistosAntes).length === ESC.length && $("b2").hidden) {
      $("b2").hidden = false;
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (arreglado && Object.keys(vistosDespues).length === ESC.length && $("b4").hidden) {
      pintarComparacion();
      $("b4").hidden = false;
      $("b5").hidden = false;
      if (window.POOVISUAL) window.POOVISUAL.completar(12);
    }
  }

  function pintarComparacion() {
    $("comparacion").innerHTML = '<div class="radio bien" style="display:block;max-width:420px">' +
      ESC.map(function (e) {
        return "Cambiar " + e.k + ":  " + (vistosAntes[e.k] || 0) + " → " + (vistosDespues[e.k] || 0);
      }).join("<br>") + "</div>";
  }

  /* ---------- codigo de los dos arreglos ---------- */
  function pintarCodigo() {
    $("cod1").innerHTML = arreglo1
? '<span class="kw">public class</span> Caja\n{\n' +
  '    <span class="kw">private readonly</span> <span class="me">IImpresora</span> <span class="at">impresora</span>;\n\n' +
  '    <span class="cm">// la recibe armada: no sabe ni le importa cual es</span>\n' +
  '    <span class="kw">public</span> <span class="me">Caja</span>(<span class="me">IImpresora</span> impresora)\n' +
  '        =&gt; <span class="at">this</span>.impresora = impresora;\n}'
: '<span class="kw">public class</span> Caja\n{\n' +
  '    <span class="kw">private readonly</span> ImpresoraTermica <span class="at">impresora</span>\n' +
  '        = <span class="kw">new</span> ImpresoraTermica();   <span class="cm">// ← aqui esta el amarre</span>\n}';

    $("cod2").innerHTML = arreglo2
? '<span class="cm">// la impresora pregunta; la boleta responde</span>\n' +
  '<span class="kw">foreach</span> (<span class="kw">var</span> linea <span class="kw">in</span> boleta.<span class="me">LineasParaImprimir</span>())\n' +
  '    texto += linea;   <span class="cm">// ya viene lista</span>'
: '<span class="cm">// la impresora atraviesa boleta -> linea -> producto</span>\n' +
  '<span class="kw">foreach</span> (<span class="kw">var</span> l <span class="kw">in</span> boleta.<span class="at">Lineas</span>)\n' +
  '    texto += l.<span class="at">Producto</span>.<span class="at">Nombre</span>.PadRight(20)\n' +
  '           + (l.<span class="at">Cantidad</span> * l.<span class="at">Precio</span>);';
  }

  function listo(id, texto) {
    var caja = $(id);
    caja.classList.add("hecho");
    var b = caja.querySelector(".go");
    b.outerHTML = '<span class="listo">✓ ' + texto + "</span>";
  }

  $("fix1").addEventListener("click", function () {
    arreglo1 = true;
    N.IImpresora.oculto = false;
    pintarCodigo();
    listo("arr1", "ahora la caja recibe un IImpresora");
    dibujar();
    revisarArreglos();
  });

  $("fix2").addEventListener("click", function () {
    arreglo2 = true;
    pintarCodigo();
    listo("arr2", "ahora la impresora pide y no hurga");
    dibujar();
    revisarArreglos();
  });

  function revisarArreglos() {
    if (!(arreglo1 && arreglo2)) return;
    $("b3").hidden = false;
    vistosDespues = {};
    $("aviso2").innerHTML = '<div class="aviso">Dos cambios, y el mapa de arriba es otro. ' +
      "Ninguna clase hace algo distinto que antes.</div>";
    elegida = null;
    dibujar();
    pintarEscenarios();
    $("radio").innerHTML = "";
    $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Que tocar una clase obligara a revisar otras tres",
     'Acoplamiento <span class="en">(coupling)</span><small>Cuánto depende una clase de los detalles de otra. <b>Se busca bajo</b>, no cero: dos clases que no se conocen de ninguna forma tampoco colaboran. Lo que se busca es que lo que una sepa de otra sea poco y estable.</small>'],
    ["<code>boleta.Lineas[0].Producto.Nombre</code>",
     'Ley de Deméter <span class="en">(Law of Demeter)</span><small>Habla solo con tus vecinos inmediatos, no con los vecinos de tus vecinos. Cada punto encadenado es una clase más cuya estructura interna quedas obligado a conocer. La versión corta: <b>pide, no hurgues</b>.</small>'],
    ["Que la caja recibiera la impresora en vez de construirla",
     'Inyección de dependencias <span class="en">(dependency injection)</span><small>Entregarle a un objeto lo que necesita, en vez de que él se lo fabrique. No requiere framework ninguno: en el 90% de los casos es exactamente lo que viste, un parámetro en el constructor.</small>'],
    ["Que la flecha de <code>ImpresoraTermica</code> se diera vuelta",
     'Inversión de dependencias <span class="en">(dependency inversion)</span><small>La <b>D</b> de SOLID. Las dos clases pasan a depender de la misma abstracción, y la concreta apunta hacia arriba. Es lo que permite reemplazar la impresora sin tocar la caja, y lo que hace posible probar la caja sin imprimir nada.</small>'],
    ["Haber dicho que no toda clase necesita una interfaz",
     'Acoplamiento necesario<small>Las interfaces se justifican cuando hay más de una implementación posible o cuando lo de atrás es volátil: hardware, base de datos, servicio externo. Ponerle una a cada clase «por si acaso» agrega archivos e indirección sin bajar el acoplamiento real, porque la interfaz termina cambiando cada vez que cambia su única implementación.</small>']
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
    ESC.forEach(function (e) { elegir(e.k); });
    $("b2").hidden = false;
    $("fix1").click();
    $("fix2").click();
    ESC.forEach(function (e) { elegir(e.k); });
    ["b3", "b4", "b5"].forEach(function (b) { $(b).hidden = false; });
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(12);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  pintarEscenarios();
  pintarCodigo();
  dibujar();
})();
