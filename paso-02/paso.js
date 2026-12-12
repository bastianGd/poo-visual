/* ============================================================
   Paso 2 · El total mentiroso
   ------------------------------------------------------------
   Logica exclusiva de esta leccion.

   La idea: el total empieza siendo un atributo publico que
   cualquiera escribe. El visitante lo falsea (beat 2) y despues
   descubre el caso real: cambiar una cantidad deja el total
   viejo sin que nadie mienta (beat 3). Al cerrar la puerta, el
   total deja de guardarse y pasa a calcularse, con lo que el
   estado invalido se vuelve imposible de representar.
   ============================================================ */
(function () {
  "use strict";

  var fmt = function (n) { return n.toLocaleString("es-CL"); };
  var $ = function (id) { return document.getElementById(id); };

  var LINEAS = [
    { prod: "Shampoo anticaspa", cant: 2, precio: 3290 },
    { prod: "Jabon glicerina",   cant: 3, precio: 1290 },
    { prod: "Alcohol gel 250ml", cant: 1, precio: 2990 }
  ];

  var suma = function () {
    return LINEAS.reduce(function (s, l) { return s + l.cant * l.precio; }, 0);
  };

  var totalGuardado = suma();   // al principio coincide
  var cerrado = false;
  var tocoTotal = false, tocoCantidad = false;

  /* ---------- lineas con sus controles ---------- */
  function pintarLineas() {
    $("lineas").innerHTML = LINEAS.map(function (l, i) {
      return '<div class="lin">' +
               '<span class="prod">' + l.prod + "</span>" +
               '<span class="cant">' +
                 '<button class="paso" data-i="' + i + '" data-d="-1" aria-label="Quitar uno">−</button>' +
                 "<span>" + l.cant + "</span>" +
                 '<button class="paso" data-i="' + i + '" data-d="1" aria-label="Agregar uno">+</button>' +
                 '<span class="sub">' + fmt(l.cant * l.precio) + "</span>" +
               "</span>" +
             "</div>";
    }).join("");

    $("lineas").querySelectorAll(".paso").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.i, d = +b.dataset.d;
        if (LINEAS[i].cant + d < 1 || LINEAS[i].cant + d > 9) return;
        LINEAS[i].cant += d;

        // Aqui esta el punto de la leccion: mientras el total es un campo
        // guardado, cambiar una cantidad NO lo actualiza. Queda viejo solo.
        if (cerrado) totalGuardado = suma();

        tocoCantidad = true;
        pintar();
        // b2 se abre igual, porque su explicacion vale para las dos formas
        // de descuadrar: escribir el total a mano o dejarlo viejo.
        if (!cerrado) { abrir("b2"); abrir("b3"); }
      });
    });
  }

  /* ---------- el campo total ---------- */
  function pintarTotal() {
    var slot = $("totalSlot");
    if (cerrado) {
      slot.innerHTML = '<span class="candado">🔒</span>' +
                       '<span class="campo cerrado">' + fmt(totalGuardado) + "</span>";
      return;
    }
    slot.innerHTML = '<input class="campo" id="inputTotal" type="text" inputmode="numeric" ' +
                     'value="' + totalGuardado + '" aria-label="Total de la boleta">';
    var inp = $("inputTotal");
    inp.addEventListener("input", function () {
      var v = parseInt(inp.value.replace(/\D/g, ""), 10);
      totalGuardado = isNaN(v) ? 0 : v;
      tocoTotal = true;
      refrescarSello();
      if (totalGuardado !== suma()) abrir("b2");
    });
  }

  /* ---------- timbre y suma real ---------- */
  function refrescarSello() {
    var wrap = $("facturaWrap");
    var viejo = wrap.querySelector(".stamp");
    var descuadra = !cerrado && totalGuardado !== suma();

    if (descuadra && !viejo) {
      var s = document.createElement("div");
      s.className = "stamp";
      s.setAttribute("aria-hidden", "true");   // lo dice la region de abajo
      s.textContent = "no cuadra";
      wrap.appendChild(s);
    } else if (!descuadra && viejo) {
      viejo.remove();
    }

    $("sumaValor").textContent = "$ " + fmt(suma());
    $("sumaReal").classList.toggle("ver", descuadra);

    // lo mismo que el timbre, en palabras, para quien no ve el dibujo
    var aviso = $("avisoCuadre");
    if (aviso) {
      aviso.textContent = descuadra
        ? "El total guardado no coincide con la suma de las líneas: $ " + fmt(suma())
        : "";
    }
  }

  /* ---------- diagrama de clases ---------- */
  function pintarClase() {
    var sig = cerrado ? "–" : "+";
    var marca = cerrado ? " cambio" : "";
    var attrs = [
      ["numero", "int"], ["fecha", "DateTime"],
      ["cliente", "string"], ["lineas", "List&lt;Linea&gt;"]
    ].map(function (a) {
      return '<div class="cls-row a' + marca + '"><span class="s">' + sig + "</span>" +
             '<span class="n">' + a[0] + '</span> <span class="t">: ' + a[1] + "</span></div>";
    }).join("");

    var cuerpo =
      '<div class="cls-name">Boleta</div>' +
      '<div class="cls-sec">' + attrs +
        (cerrado ? "" :
          '<div class="cls-row a"><span class="s">+</span><span class="n">total</span> <span class="t">: int</span></div>') +
      "</div>";

    if (cerrado) {
      cuerpo += '<div class="cls-sec">' +
        '<div class="cls-row m cambio"><span class="s">+</span><span class="n">Total</span>' +
        '<span class="t"> : int </span><span class="ro">{readOnly}</span></div>' +
      "</div>";
    }

    $("clsbox").innerHTML = cuerpo;
  }

  function pintar() {
    pintarLineas();
    pintarTotal();
    pintarClase();
    refrescarSello();
  }

  function abrir(id) {
    var el = $(id);
    if (el.hidden) el.hidden = false;
  }

  /* ---------- cerrar la puerta ---------- */
  $("cerrar").addEventListener("click", function () {
    cerrado = true;
    totalGuardado = suma();          // el total deja de guardarse: ahora se calcula
    pintar();
    $("cerrar").disabled = true;
    $("cerrar").textContent = "Puerta cerrada";
    abrir("b4");
    abrir("b5");
    if (window.POOVISUAL) window.POOVISUAL.completar(2);
  });

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    abrir("b2"); abrir("b3");
    $("cerrar").click();
    $("showNames").click();
    window.scrollTo(0, 0);
  };

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["La regla que la boleta debería cumplir siempre: su total es la suma de sus líneas",
     'Invariante <span class="en">(invariant)</span><small>Una condición que un objeto garantiza que siempre es verdadera. Es el término que explica todos los demás: se encapsula <b>para proteger un invariante</b>, no por secreto.</small>'],
    ["El <code>+</code> delante de cada atributo del diagrama",
     'Visibilidad <span class="en">(visibility)</span><small>Quién puede tocar cada miembro. En UML: <code>+</code> público <span class="en">(public)</span>, <code>–</code> privado <span class="en">(private)</span>, <code>#</code> protegido <span class="en">(protected)</span>. Todo público significa que nadie es responsable de nada.</small>'],
    ["Cerrarle la puerta al total",
     'Encapsulamiento <span class="en">(encapsulation)</span><small>Dos cosas a la vez. Una: tener los datos y las operaciones que los tocan en una misma unidad — eso ya lo viste en el paso 1. La otra, la de este paso: que el objeto sea el único responsable de su propia consistencia. No es esconder datos por secreto, es que no exista ninguna forma, desde afuera, de dejarlo en un estado inválido.</small>'],
    ["Que el total dejara de poder escribirse desde afuera",
     'Ocultamiento de información <span class="en">(information hiding)</span><small>No dejar ver desde afuera lo que no hace falta. Lo nombró David Parnas en 1972 y suele usarse como sinónimo de encapsulamiento, pero no lo es: ocultar es el <b>mecanismo</b>, proteger el invariante es el <b>propósito</b>. La diferencia importa el día que alguien te diga que hizo privado todo «por encapsulamiento»: privatizar un dato que nadie podía romper no protege nada, solo agrega ruido.</small>'],
    ["El total dejó de guardarse y pasó a calcularse",
     'Estado derivado <span class="en">(derived state)</span><small>Un dato que puede obtenerse a partir de otros. Guardarlo crea dos fuentes de verdad, y tarde o temprano una queda vieja. La regla práctica: si se puede calcular, no se guarda — salvo que midas que cuesta demasiado.</small>'],
    ["La marca <code>{readOnly}</code> que apareció abajo",
     'Propiedad de solo lectura <span class="en">(read-only property)</span><small>Se puede leer desde afuera, pero no escribir. Tiene <b>captador</b> <span class="en">(getter)</span> y no tiene <b>asignador</b> <span class="en">(setter)</span>. En UML se anota <code>{readOnly}</code>; en C# es una propiedad con cuerpo de expresión.</small>']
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

    var pre = document.createElement("pre");
    pre.className = "code";
    pre.innerHTML =
'<span class="cm">// ANTES: el total es un campo publico. Cualquiera escribe.</span>\n' +
'<span class="kw">public class</span> Boleta\n{\n' +
'    <span class="kw">public</span> List&lt;Linea&gt; <span class="at">Lineas</span>;\n' +
'    <span class="kw">public int</span> <span class="at">Total</span>;   <span class="cm">// nada garantiza que cuadre</span>\n' +
'}\n\n' +
'<span class="st">b1</span>.<span class="at">Total</span> = 999999;        <span class="cm">// compila, corre, imprime</span>\n\n\n' +
'<span class="cm">// DESPUES: el total no se guarda, se responde.</span>\n' +
'<span class="kw">public class</span> Boleta\n{\n' +
'    <span class="kw">private readonly</span> List&lt;Linea&gt; <span class="at">lineas</span>;\n\n' +
'    <span class="kw">public int</span> <span class="me">Total</span> =&gt; <span class="at">lineas</span>.Sum(l =&gt; l.Cantidad * l.Precio);\n' +
'}\n\n' +
'<span class="st">b1</span>.<span class="me">Total</span> = 999999;        <span class="cm">// error CS0200: solo lectura</span>';
    h.appendChild(pre);

    $("showNames").disabled = true;
    $("showNames").textContent = "Abierta";
  });

  pintar();
})();
