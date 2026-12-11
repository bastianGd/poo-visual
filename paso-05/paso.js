/* ============================================================
   Paso 5 · Agregacion y composicion
   ------------------------------------------------------------
   El visitante elimina objetos de una escena y observa el efecto
   colateral: al morir la boleta mueren sus lineas, pero el
   cliente y los productos siguen. Esa es la prueba del ciclo de
   vida, que es lo unico que distingue de verdad la composicion.

   El tercer caso (eliminar un producto) deja lineas huerfanas y
   sirve para explicar por que en produccion los productos se
   desactivan en vez de borrarse.

   El paso cierra contradiciendo a los manuales: la agregacion
   (rombo vacio) casi no tiene semantica. Fowler recomienda
   ignorarla.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return n.toLocaleString("es-CL"); };

  var PRODUCTOS = [
    { id: "p1", nombre: "Shampoo anticaspa", precio: 3290 },
    { id: "p2", nombre: "Jabon glicerina",   precio: 1290 }
  ];
  var LINEAS = [
    { id: "l1", prod: "p1", cant: 2 },
    { id: "l2", prod: "p2", cant: 3 }
  ];

  var vivo, hechos;

  function reiniciar() {
    vivo = { boleta: true, cliente: true, l1: true, l2: true, p1: true, p2: true };
    pintar();
    $("aviso1").innerHTML = "";
  }

  /* ---------- escena ---------- */
  function pintar() {
    var e = $("escena");
    e.innerHTML =
      pieza("boleta", "Objeto · boleta", cuerpoBoleta()) +
      pieza("cliente", "Objeto · cliente", cuerpoSimple("Cliente", [["nombre", "Marta Reyes"]], "cliente")) +
      PRODUCTOS.map(function (p) {
        return pieza(p.id, "Objeto · producto", cuerpoSimple("Producto",
          [["nombre", p.nombre], ["precio", "$ " + fmt(p.precio)]], p.id));
      }).join("");

    e.querySelectorAll("[data-matar]").forEach(function (b) {
      b.addEventListener("click", function () { matar(b.dataset.matar); });
    });
  }

  function pieza(id, etiqueta, html) {
    return '<div class="pieza' + (vivo[id] ? "" : " muerta") + '" data-pieza="' + id + '">' +
             '<div class="etiq">' + etiqueta + "</div>" +
             '<div class="paper obj chica">' + html + "</div>" +
           "</div>";
  }

  function boton(id, texto) {
    return '<button class="matar" data-matar="' + id + '">' + texto + "</button>";
  }

  function cuerpoBoleta() {
    var filas = LINEAS.map(function (l) {
      var p = PRODUCTOS.filter(function (x) { return x.id === l.prod; })[0];
      var nombre = vivo[l.prod]
        ? p.nombre
        : '<span class="huerfana">¿' + p.nombre + "?</span>";
      return '<div class="lin' + (vivo[l.id] ? "" : " muerta") + '">' +
               "<span>" + nombre + " × " + l.cant + "</span>" +
               boton(l.id, "eliminar") +
             "</div>";
    }).join("");

    return '<div class="obj-head">b1 : <u>Boleta</u></div>' +
           '<div class="obj-body">' +
             '<div class="fld"><span class="k">numero</span><span>1042</span></div>' +
             '<div class="obj-lines">' +
               '<div class="etiq" style="color:var(--ink2);margin-bottom:4px">Lineas</div>' +
               filas +
             "</div>" +
             '<div style="margin-top:12px">' + boton("boleta", "eliminar la boleta") + "</div>" +
           "</div>";
  }

  function cuerpoSimple(tipo, campos, id) {
    return '<div class="obj-head">' + (id === "cliente" ? "c1" : id) + " : <u>" + tipo + "</u></div>" +
           '<div class="obj-body">' +
             campos.map(function (c) {
               return '<div class="fld"><span class="k">' + c[0] + '</span><span>' + c[1] + "</span></div>";
             }).join("") +
             '<div style="margin-top:12px">' + boton(id, "eliminar") + "</div>" +
           "</div>";
  }

  /* ---------- eliminar ---------- */
  function matar(id) {
    if (!vivo[id]) return;
    vivo[id] = false;

    if (id === "boleta") {
      LINEAS.forEach(function (l) { vivo[l.id] = false; });   // mueren con ella
      hechos.boleta = true;
      avisar("aviso1",
        "Se fue la boleta y <b>sus dos líneas se fueron con ella</b>. No hubo que eliminarlas: " +
        "dejaron de tener dónde existir. El cliente y los productos, en cambio, siguen enteros — " +
        "existían antes de esta boleta y van a existir después.");
    } else if (id === "cliente") {
      hechos.otro = true;
      avisar("aviso1",
        "Se fue el cliente y la boleta sigue en pie. Quedó una boleta que apunta a alguien que ya no está, " +
        "que es un problema de verdad — pero es un problema <b>distinto</b>: la boleta no deja de existir por eso.");
    } else if (id === "p1" || id === "p2") {
      hechos.producto = true;
      avisar("aviso1",
        "Mira la línea que vendía ese producto: quedó <b>apuntando a algo que ya no existe</b>. " +
        "Por esto, en un sistema de verdad, los productos no se eliminan: se marcan como inactivos. " +
        "Lo que una línea ya vendió no se puede borrar del pasado.", true);
    } else {
      hechos.linea = true;
      avisar("aviso1",
        "Se fue una línea y <b>el producto sigue ahí</b>. Era de esperarse: ese producto está en la " +
        "estantería de la farmacia, no dentro de tu boleta.");
    }

    pintar();
    if (hechos.boleta) abrirResto();
  }

  function avisar(donde, html, rojo) {
    $(donde).innerHTML = '<div class="aviso' + (rojo ? " rojo" : "") + '">' + html + "</div>";
  }

  /* ---------- notacion y cierre ---------- */
  function abrirResto() {
    if ($("b2").hidden === false) return;
    $("b2").hidden = false;
    $("b3").hidden = false;
    $("b4").hidden = false;
    $("b5").hidden = false;
    pintarNotacion();
    pintarCita();
    pintarCodigo();
    if (window.POOVISUAL) window.POOVISUAL.completar(5);
    $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- dejar la leccion desarrollada de una vez ---------- */
  window.revelarPaso = function () {
    matar("boleta");
    $("showNames").click();
    window.scrollTo(0, 0);
  };

  function figura(lleno, izq, der) {
    var rombo = lleno
      ? '<polygon class="uml-rombo-lleno" points="78,30 92,23 106,30 92,37"/>'
      : '<polygon class="uml-rombo-vacio" points="78,30 92,23 106,30 92,37"/>';
    return '<svg width="300" height="60" viewBox="0 0 300 60" role="img" aria-label="' +
             izq + " relacionado con " + der + '">' +
             '<rect class="uml-caja" x="2" y="14" width="76" height="32" rx="3"/>' +
             '<text class="uml-txt" x="40" y="34" text-anchor="middle">' + izq + "</text>" +
             '<line class="uml-linea" x1="78" y1="30" x2="222" y2="30"/>' + rombo +
             '<rect class="uml-caja" x="222" y="14" width="76" height="32" rx="3"/>' +
             '<text class="uml-txt" x="260" y="34" text-anchor="middle">' + der + "</text>" +
           "</svg>";
  }

  function pintarNotacion() {
    $("notacion").innerHTML =
      '<div class="nota-uml"><h3>Composición <span class="en">(composition)</span></h3>' +
        figura(true, "Boleta", "Linea") +
        "<p>Rombo <b>relleno</b>, siempre del lado del todo. La parte muere con el todo y pertenece " +
        "a un solo todo: una línea no puede estar en dos boletas.</p></div>" +
      '<div class="nota-uml"><h3>Agregación <span class="en">(aggregation)</span></h3>' +
        figura(false, "Carro", "Producto") +
        "<p>Rombo <b>vacío</b>. Dice que algo es parte de otra cosa, pero sin comprometerse a nada " +
        "sobre quién muere con quién.</p></div>";
  }

  function pintarCita() {
    // Parafraseado a proposito: el texto original tiene derechos.
    $("citaFowler").innerHTML =
      "Fowler la califica de «estrictamente insignificante» y recomienda derechamente no usarla en " +
      "los diagramas propios. Y agrega algo mas incomodo todavia: cuando te la encuentres en un " +
      "diagrama ajeno, vas a tener que preguntarle a quien lo dibujo que quiso decir con ella, " +
      "porque no hay forma de saberlo mirandola.";
    $("placebo").innerHTML =
      "La razón es histórica: UML incorporó la agregación porque mucha gente la pedía, pero casi sin " +
      "semántica detrás. Jim Rumbaugh, uno de los autores del propio UML, la describió como un " +
      "<b>placebo de modelado</b>. Está ahí para que el diagrama se sienta más preciso, no para que lo sea.";
  }

  function pintarCodigo() {
    $("codigo").innerHTML =
'<span class="kw">public class</span> Boleta\n{\n' +
'    <span class="cm">// composicion: la lista es suya y no sale de aqui</span>\n' +
'    <span class="kw">private readonly</span> List&lt;Linea&gt; <span class="at">lineas</span> = <span class="kw">new</span>();\n\n' +
'    <span class="cm">// la boleta CREA sus lineas; nadie se las pasa hechas</span>\n' +
'    <span class="kw">public void</span> <span class="me">Agregar</span>(Producto producto, <span class="kw">int</span> cantidad)\n' +
'    {\n        <span class="at">lineas</span>.Add(<span class="kw">new</span> Linea(producto, cantidad));\n    }\n\n' +
'    <span class="cm">// hacia afuera, solo lectura: si entregara la lista real,</span>\n' +
'    <span class="cm">// cualquiera podria agregarle lineas por la espalda</span>\n' +
'    <span class="kw">public</span> IReadOnlyList&lt;Linea&gt; <span class="me">Lineas</span> =&gt; <span class="at">lineas</span>;\n}\n\n\n' +
'<span class="kw">public class</span> Linea\n{\n' +
'    <span class="cm">// asociacion: el producto llega de afuera, ya existia,</span>\n' +
'    <span class="cm">// y va a seguir existiendo cuando esta linea no este</span>\n' +
'    <span class="kw">public</span> <span class="me">Linea</span>(Producto producto, <span class="kw">int</span> cantidad)\n' +
'    {\n        <span class="at">this</span>.producto = producto;\n        <span class="at">this</span>.cantidad = cantidad;\n    }\n}';
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Que las líneas murieran junto con la boleta",
     'Composición <span class="en">(composition)</span><small>Relación todo-parte donde la parte no sobrevive al todo y pertenece a un único todo. Rombo relleno del lado del todo. Es la única de las tres que impone una obligación concreta sobre el código: quien es el todo responde por el ciclo de vida de sus partes.</small>'],
    ["Que el producto siguiera vivo sin la línea",
     'Agregación <span class="en">(aggregation)</span><small>Rombo vacío. Sugiere que algo es parte de otra cosa, sin comprometerse sobre el ciclo de vida ni la exclusividad. Distintos autores y equipos la usan con sentidos distintos, así que al leerla hay que preguntar qué quiso decir quien la dibujó. Para dibujar, se puede prescindir de ella.</small>'],
    ["La pregunta de qué muere con qué",
     'Ciclo de vida <span class="en">(lifecycle)</span><small>El criterio que de verdad distingue. No sirve preguntarse si algo "es parte de" otra cosa, porque en castellano casi todo es parte de algo. Sirve preguntarse: si elimino el todo, ¿la parte queda sin sentido? Si la respuesta es sí, es composición.</small>'],
    ["La línea que quedó apuntando a un producto eliminado",
     'Referencia colgante <span class="en">(dangling reference)</span><small>Un objeto que apunta a otro que ya no debería existir. Es la razón por la que en los sistemas reales los catálogos no se eliminan: se desactivan. Un registro histórico no puede depender de que nadie borre nada.</small>']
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
  hechos = {};
  $("reset").addEventListener("click", reiniciar);
  reiniciar();
})();
