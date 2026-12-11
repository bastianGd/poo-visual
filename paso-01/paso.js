/* ============================================================
   Paso 1 · De una tabla a un objeto
   ------------------------------------------------------------
   Logica exclusiva de esta leccion. Los estilos viven en
   ../css/base.css; la navegacion, en ../js/chrome.js.

   Secuencia: el usuario saca registros de la tabla (beat 1),
   aparecen como instancias de papel (beat 2), se les agrega una
   operacion (beat 3), se generalizan en una clase (beat 4) y
   recien ahi se nombran los conceptos (beat 5).
   ============================================================ */
(function () {
  "use strict";

  var fmt = function (n) { return n.toLocaleString("es-CL"); };
  var $ = function (id) { return document.getElementById(id); };

  var BOL = [
    { num: 1042, fecha: "03-03-2026", cliente: "Marta Reyes",
      lineas: [["Shampoo anticaspa", 2, 3290], ["Jabon glicerina", 3, 1290]] },
    { num: 1043, fecha: "03-03-2026", cliente: "Luis Paredes",
      lineas: [["Paracetamol 500mg", 1, 2490], ["Alcohol gel 250ml", 2, 2990]] },
    { num: 1044, fecha: "04-03-2026", cliente: "Carmen Soto",
      lineas: [["Vitamina C 1000mg", 1, 7990]] }
  ];

  var taken = [], ability = false, collapsed = false;
  var tbB = $("tb-bol"), tbD = $("tb-det");

  /* ---------- beat 1: dibujar las dos tablas ---------- */
  BOL.forEach(function (b, i) {
    var tr = document.createElement("tr");
    tr.className = "pick";
    tr.dataset.i = i;
    tr.tabIndex = 0;                       // alcanzable con Tab
    tr.setAttribute("role", "button");
    tr.setAttribute("aria-label", "Sacar la boleta " + b.num + " de la tabla");
    tr.innerHTML = "<td>" + b.num + "</td><td>" + b.fecha + "</td><td>" + b.cliente + "</td>";
    tr.addEventListener("click", function () { take(i); });
    tr.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); take(i); }
    });
    tbB.appendChild(tr);

    b.lineas.forEach(function (l) {
      var d = document.createElement("tr");
      d.innerHTML = "<td>" + b.num + "</td><td>" + l[0] + "</td><td>" + l[1] + "</td><td>" + fmt(l[2]) + "</td>";
      tbD.appendChild(d);
    });
  });

  /* ---------- sacar un registro de la tabla ---------- */
  function take(i) {
    if (taken.indexOf(i) > -1) return;
    taken.push(i);

    var row = tbB.querySelector('tr[data-i="' + i + '"]');
    row.classList.add("taken");
    row.classList.remove("pick");

    $("hint1").textContent = taken.length < 3
      ? "↑ puedes sacar las otras tambien"
      : "↑ las tres estan afuera";

    addCard(i);
    $("b2").hidden = false;

    if (taken.length === 1) $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    if (taken.length >= 2 && !ability) $("b3").hidden = false;
    if (taken.length >= 3) {
      $("more").disabled = true;
      $("more").textContent = "Ya estan las tres afuera";
    }
    if (taken.length >= 3 && ability) $("b4").hidden = false;
  }

  /* ---------- una instancia, como papel ---------- */
  function addCard(i) {
    var b = BOL[i], n = taken.indexOf(i) + 1;
    var el = document.createElement("div");
    el.className = "paper obj";
    el.dataset.i = i;

    var flds =
      '<div class="fld"><span class="k">numero</span><span>' + b.num + "</span></div>" +
      '<div class="fld"><span class="k">fecha</span><span>' + b.fecha + "</span></div>" +
      '<div class="fld"><span class="k">cliente</span><span>' + b.cliente.split(" ")[0] + "</span></div>";

    var lns = '<div class="obj-lines">' + b.lineas.map(function (l) {
      return '<div class="ln"><span>' + l[0] + "</span><span>" + l[1] + " × " + fmt(l[2]) + "</span></div>";
    }).join("") + "</div>";

    // el subrayado en el nombre significa, en UML, "esto es un objeto"
    el.innerHTML =
      '<div class="obj-head">b' + n + ' : <u>Boleta</u></div>' +
      '<div class="obj-body">' + flds + lns + '<div class="tot-slot"></div></div>';

    $("cards").appendChild(el);
    if (ability) addAbility(el);
  }

  /* ---------- beat 3: agregarle la operacion ---------- */
  function addAbility(el) {
    if (el.querySelector(".obj-do")) return;

    var i = +el.dataset.i, b = BOL[i];
    var zone = document.createElement("div");
    zone.className = "obj-do";
    zone.innerHTML = '<button class="dobtn">CalcularTotal()</button>';

    zone.querySelector("button").addEventListener("click", function () {
      var t = b.lineas.reduce(function (s, l) { return s + l[1] * l[2]; }, 0);
      el.querySelector(".tot-slot").innerHTML =
        '<div class="total"><span>total</span><span>$ ' + fmt(t) + "</span></div>";
      zone.querySelector("button").disabled = true;
      if (taken.length >= 3) $("b4").hidden = false;
    });

    el.appendChild(zone);
  }

  $("more").addEventListener("click", function () {
    for (var i = 0; i < BOL.length; i++) {
      if (taken.indexOf(i) < 0) { take(i); return; }
    }
  });

  $("giveAbility").addEventListener("click", function () {
    ability = true;
    document.querySelectorAll(".obj").forEach(addAbility);
    $("giveAbility").disabled = true;
    $("giveAbility").textContent = "Hecho — mira el pie de cada boleta";
    $("afterAbility").hidden = false;
    if (taken.length >= 3) $("b4").hidden = false;
    $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- beat 4: generalizar en una clase ---------- */
  $("collapse").addEventListener("click", function () {
    if (collapsed) return;
    collapsed = true;

    document.querySelectorAll(".obj").forEach(function (e) { e.classList.add("ghost"); });

    var box = document.createElement("div");
    box.className = "clsbox";
    box.innerHTML =
      '<div class="cls-name">Boleta</div>' +
      '<div class="cls-sec">' +
        '<div class="cls-row a"><span class="s">–</span><span class="n">numero</span> <span class="t">: int</span></div>' +
        '<div class="cls-row a"><span class="s">–</span><span class="n">fecha</span> <span class="t">: DateTime</span></div>' +
        '<div class="cls-row a"><span class="s">–</span><span class="n">cliente</span> <span class="t">: string</span></div>' +
        '<div class="cls-row a"><span class="s">–</span><span class="n">lineas</span> <span class="t">: List&lt;Linea&gt;</span></div>' +
      "</div>" +
      '<div class="cls-sec">' +
        '<div class="cls-row m"><span class="s">+</span><span class="n">CalcularTotal</span><span class="t">() : int</span></div>' +
      "</div>";

    var an = document.createElement("div");
    an.className = "annot";
    an.innerHTML =
      '<svg width="50" height="34" viewBox="0 0 50 34" fill="none" aria-hidden="true">' +
        '<path d="M48 26C34 31 14 27 4 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M4 13l9 3M4 13l1-9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      "</svg>" +
      "este compartimento es justo lo que una tabla no puede tener";

    $("clsHolder").appendChild(box);
    $("clsHolder").appendChild(an);
    $("collapse").disabled = true;
    $("collapse").textContent = "Resumido";
    $("afterCollapse").hidden = false;
    $("b5").hidden = false;
    if (window.POOVISUAL) window.POOVISUAL.completar(1);
  });

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    [0, 1, 2].forEach(function (i) { take(i); });
    $("giveAbility").click();
    document.querySelectorAll(".dobtn").forEach(function (b) { b.click(); });
    $("collapse").click();
    $("showNames").click();
    window.scrollTo(0, 0);
  };

  /* ---------- beat 5: la terminologia, a pedido ---------- */
  var GLOSS = [
    ["Sacaste un registro de la tabla y quedó una boleta concreta",
     'Objeto <span class="en">(object)</span><small>También <b>instancia</b> <span class="en">(instance)</span>. Una entidad particular, con identidad y valores propios. Crearla se dice <b>instanciar</b> <span class="en">(instantiate)</span>, y en C# lo hace el operador <code>new</code>.</small>'],
    ["Número, fecha, cliente, líneas",
     'Atributos <span class="en">(attributes)</span><small>Los datos que el objeto almacena. También se les dice <b>campos</b> <span class="en">(fields)</span> o <b>variables de instancia</b>. En UML van en el compartimento del medio.</small>'],
    ["CalcularTotal()",
     'Método <span class="en">(method)</span><small>Una operación que el objeto ejecuta sobre sus propios datos. Tener los datos y las operaciones juntos en una misma unidad es el punto de partida del paradigma.</small>'],
    ["Cada una devolvió un total distinto",
     'Estado <span class="en">(state)</span><small>El conjunto de valores que un objeto tiene en un momento dado. Dos instancias de la misma clase tienen estados independientes.</small>'],
    ["Resumiste las tres en una sola descripción",
     'Clase <span class="en">(class)</span><small>La definición de la estructura y el comportamiento comunes. No es una boleta: es el tipo del que las boletas son instancias.</small>'],
    ["La tarjeta de papel, con valores reales y el nombre subrayado",
     'Diagrama de objetos <span class="en">(object diagram)</span><small>Notación UML. Muestra instancias concretas en un instante. El subrayado significa precisamente "esto es un objeto, no una clase".</small>'],
    ["La caja violeta de tres compartimentos",
     'Diagrama de clases <span class="en">(class diagram)</span><small>Notación UML, el diagrama estructural más usado. Nombre arriba, atributos al medio, métodos abajo. <code>–</code> marca lo privado y <code>+</code> lo público — eso es <b>visibilidad</b> <span class="en">(visibility)</span>, y es el tema del paso 2.</small>']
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
'<span class="cm">// La clase: la definicion se escribe una sola vez.</span>\n' +
'<span class="kw">public class</span> Boleta\n{\n' +
'    <span class="kw">private int</span> <span class="at">numero</span>;\n' +
'    <span class="kw">private</span> DateTime <span class="at">fecha</span>;\n' +
'    <span class="kw">private string</span> <span class="at">cliente</span>;\n' +
'    <span class="kw">private</span> List&lt;Linea&gt; <span class="at">lineas</span>;\n\n' +
'    <span class="kw">public int</span> <span class="me">CalcularTotal</span>()\n    {\n' +
'        <span class="cm">// opera sobre sus propios atributos</span>\n' +
'        <span class="kw">int</span> suma = 0;\n' +
'        <span class="kw">foreach</span> (<span class="kw">var</span> l <span class="kw">in</span> <span class="at">lineas</span>) suma += l.Cantidad * l.Precio;\n' +
'        <span class="kw">return</span> suma;\n    }\n}\n\n' +
'<span class="cm">// Las instancias: una por cada registro que sacaste.</span>\n' +
'<span class="kw">var</span> <span class="st">b1</span> = <span class="kw">new</span> Boleta(1042, <span class="st">"Marta Reyes"</span>);\n' +
'<span class="kw">var</span> <span class="st">b2</span> = <span class="kw">new</span> Boleta(1043, <span class="st">"Luis Paredes"</span>);\n\n' +
'<span class="st">b1</span>.<span class="me">CalcularTotal</span>();  <span class="cm">// 10450</span>\n' +
'<span class="st">b2</span>.<span class="me">CalcularTotal</span>();  <span class="cm">// 8470   &lt;- estados independientes</span>';
    h.appendChild(pre);

    $("showNames").disabled = true;
    $("showNames").textContent = "Abierta";
  });
})();
