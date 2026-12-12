/* ============================================================
   Paso 11 · Cohesion
   ------------------------------------------------------------
   Abre el bloque 2 y con el cambia la pregunta: ya no es "que
   es" sino "esta bien hecho". La clase del ejemplo funciona,
   compila y esta en produccion; lo que esta mal no se ve
   ejecutandola.

   La leccion se juega en contar motivos para cambiar. Antes de
   repartir, los cinco eventos tocan el mismo archivo; despues,
   cada uno toca el suyo. Es la unica medida honesta de cohesion
   que se puede mostrar sin metricas.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  var ATRIBUTOS = [
    ["–", "numero", ": int"], ["–", "fecha", ": DateTime"],
    ["–", "cliente", ": Cliente"], ["–", "lineas", ": List&lt;Linea&gt;"]
  ];

  var METODOS = [
    { n: "CalcularTotal", t: "() : int", suyo: true,
      por: "Opera sobre sus propias líneas. Nadie más tiene esos datos, así que nadie más puede hacerlo mejor." },
    { n: "AgregarLinea", t: "(Producto, int)", suyo: true,
      por: "Modifica su propio estado cuidando su invariante. Es el corazón de lo que una boleta es." },
    { n: "ImprimirEnTermica", t: "() : void", suyo: false,
      por: "Esto sabe de anchos de papel y de comandos de impresora. El día que la farmacia compre otra marca, hay que editar la clase Boleta — y no cambió nada de lo que una boleta <i>es</i>." },
    { n: "GuardarEnBase", t: "() : void", suyo: false,
      por: "Trae SQL adentro. La boleta pasa a depender del motor de base de datos: no se puede usar en una prueba, en un script ni en otro sistema sin arrastrar la base entera." },
    { n: "EnviarPorCorreo", t: "() : void", suyo: false,
      por: "SMTP, plantillas, reintentos, rebotes. Una venta no tiene por qué saber mandar correos." },
    { n: "ValidarRut", t: "(string) : bool", suyo: false,
      por: "Es una regla del RUT, no de las boletas. Lo prueba el hecho de que el cliente y el proveedor también la necesitan: terminaría copiada en tres lugares." },
    { n: "ExportarPdf", t: "() : byte[]", suyo: false,
      por: "Un formato de archivo. Cambia cuando cambia la librería de PDF, que no tiene relación con la venta." }
  ];

  var decidido = {};
  var repartido = false;

  /* ---------- la clase gorda ---------- */
  function pintarMole() {
    var filas = ATRIBUTOS.map(function (a) {
      return '<div class="cls-row a"><span class="s">' + a[0] + '</span><span class="n">' +
             a[1] + '</span> <span class="t">' + a[2] + "</span></div>";
    }).join("");

    var mets = METODOS.map(function (m, i) {
      var d = decidido[m.n];
      var cls = "cls-row m" + (d ? (m.suyo ? " suyo" : " ajeno") : " clic");
      var ver = d ? '<span class="veredicto">' + (m.suyo ? "suyo" : "ajeno") + "</span>" : "";
      return '<div class="' + cls + '" data-i="' + i + '">' + ver +
             '<span class="s">+</span><span class="n">' + m.n + '</span><span class="t">' + m.t + "</span></div>";
    }).join("");

    $("mole").innerHTML =
      '<div class="cls-name">Boleta</div>' +
      '<div class="cls-sec">' + filas + "</div>" +
      '<div class="cls-sec">' + mets + "</div>";

    $("mole").querySelectorAll(".cls-row.clic").forEach(function (el) {
      el.addEventListener("click", function () { abrirOpciones(+el.dataset.i, el); });
    });
  }

  function abrirOpciones(i, el) {
    if (el.querySelector(".botonera")) return;
    $("mole").querySelectorAll(".botonera").forEach(function (b) { b.remove(); });
    var bt = document.createElement("div");
    bt.className = "botonera";
    bt.innerHTML = '<button class="op" data-v="si">es asunto suyo</button>' +
                   '<button class="op" data-v="no">es ajeno a ella</button>';
    el.appendChild(bt);
    bt.querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        responder(i, b.dataset.v === "si");
      });
    });
  }

  function responder(i, dijoSuyo) {
    var m = METODOS[i];
    if (dijoSuyo !== m.suyo) {
      avisar("aviso1", m.suyo
        ? "Este sí es suyo. " + m.por
        : "Míralo otra vez. " + m.por, true);
      return;
    }
    decidido[m.n] = true;
    pintarMole();
    avisar("aviso1", m.por);
    var n = Object.keys(decidido).length;
    $("contador").textContent = n + " de " + METODOS.length + " métodos revisados";
    if (n === METODOS.length) {
      pintarFrase();
      $("b2").hidden = false;
      $("b3").hidden = false;
      pintarMotivos("motivosAntes", false);
      avisar("aviso1", "Cinco de siete métodos no tienen nada que ver con lo que una boleta es. " +
             "<b>Y sin embargo todo funciona.</b> Ese es el punto de este bloque.");
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function avisar(donde, html, rojo) {
    $(donde).innerHTML = '<div class="aviso' + (rojo ? " rojo" : "") + '">' + html + "</div>";
  }

  function pintarFrase() {
    $("fraseY").innerHTML =
      "«Una <b>Boleta</b> representa una venta, " +
      '<span class="y">y</span> sabe imprimirse en una térmica, ' +
      '<span class="y">y</span> sabe guardarse en la base de datos, ' +
      '<span class="y">y</span> sabe mandarse por correo, ' +
      '<span class="y">y</span> sabe validar RUTs, ' +
      '<span class="y">y</span> sabe convertirse en PDF.»';
  }

  /* ---------- motivos para cambiar ---------- */
  // Boleta.cs va en una posicion distinta en cada fila: si fuera siempre la
  // misma, se podria acertar por patron sin leer el enunciado.
  // "archivo" es donde vive el cambio DESPUES de repartir. Antes de repartir la
  // respuesta correcta es siempre Boleta.cs, y ese es el punto: el visitante
  // elige el archivo logico y descubre que no existe.
  var MOTIVOS = [
    { q: "La farmacia compra una impresora de otra marca", archivo: "ImpresoraDeDocumentos.cs",
      ops: ["ImpresoraDeDocumentos.cs", "Boleta.cs", "Caja.cs"],
      noExiste: "imprimir vive dentro de la boleta" },
    // No nombra tecnologias a proposito: el punto es que cambio el LUGAR donde
    // se guardan las boletas, no cual motor reemplaza a cual. Nombrarlos
    // envejece la leccion y mete un escenario de soporte TI en una farmacia.
    { q: "Cambian la base de datos donde se guardan las boletas", archivo: "RepositorioDeBoletas.cs",
      ops: ["RepositorioDeBoletas.cs", "Producto.cs", "Boleta.cs"],
      noExiste: "el SQL está escrito dentro de la boleta" },
    { q: "Cambian de proveedor de correo", archivo: "ServicioDeCorreo.cs",
      ops: ["Boleta.cs", "ServicioDeCorreo.cs", "Cliente.cs"],
      noExiste: "el correo lo manda la boleta" },
    { q: "El SII cambia la regla del dígito verificador del RUT", archivo: "ValidadorDeRut.cs",
      ops: ["ValidadorDeRut.cs", "Boleta.cs", "Cliente.cs"],
      noExiste: "el RUT lo valida la boleta" },
    { q: "Ahora las boletas llevan descuento por convenio", archivo: "Boleta.cs",
      ops: ["RepositorioDeBoletas.cs", "ValidadorDeRut.cs", "Boleta.cs"],
      noExiste: null }
  ];
  var vistos = { antes: 0, despues: 0 };

  function pintarMotivos(destino, despues) {
    $(destino).innerHTML = MOTIVOS.map(function (m, i) {
      return '<div class="motivo" data-i="' + i + '"><span class="q">' + m.q + "</span>" +
             m.ops.map(function (o) {
               return '<button class="op" data-i="' + i + '" data-f="' + o + '">' + o + "</button>";
             }).join("") + "</div>";
    }).join("");
    $(destino).querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () {
        elegirArchivo(destino, +b.dataset.i, b.dataset.f, despues);
      });
    });
  }

  function elegirArchivo(destino, i, elegido, despues) {
    var m = MOTIVOS[i];
    var correcto = despues ? m.archivo : "Boleta.cs";
    if (elegido !== correcto) {
      if (!despues && elegido === m.archivo) {
        avisar(destino === "motivosAntes" ? "marcadorAntes" : "marcadorDespues",
          "Sería lo lógico — pero <b>" + m.archivo + " no existe</b>. Todavía no hay tal archivo: " +
          m.noExiste + ".", true);
      } else {
        avisar(destino === "motivosAntes" ? "marcadorAntes" : "marcadorDespues",
          "Ese no tiene nada que ver con este cambio.", true);
      }
      return;
    }
    verArchivo(destino, i, despues);
  }

  function verArchivo(destino, i, despues) {
    var m = MOTIVOS[i];
    var fila = $(destino).querySelector('.motivo[data-i="' + i + '"]');
    if (!fila.querySelector(".op")) return;
    var archivo = despues ? m.archivo : "Boleta.cs";
    fila.innerHTML = '<span class="q">' + m.q + "</span>" +
      '<span class="archivo ' + (despues ? "propio" : "mismo") + '">' + archivo + "</span>";

    var k = despues ? "despues" : "antes";
    // limpiar el aviso rojo de un intento anterior, si quedo colgado
    $(despues ? "marcadorDespues" : "marcadorAntes").innerHTML = "";
    vistos[k]++;
    if (vistos[k] === MOTIVOS.length) {
      if (!despues) {
        $("marcadorAntes").innerHTML =
          '<div class="marcador mal">5 motivos distintos → 1 solo archivo</div>' +
          '<div class="aviso rojo">Cinco razones que no tienen nada que ver entre sí te obligan a abrir el ' +
          'mismo archivo. Cada vez que lo abres por una de ellas, arriesgas romper las otras cuatro — y esas ' +
          'cuatro ni siquiera se estaban tocando. <b>Eso es cohesión baja</b>, y se paga en cada cambio futuro.</div>';
        $("b4").hidden = false;
        $("b4").scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        $("marcadorDespues").innerHTML =
          '<div class="marcador bien">5 motivos distintos → 5 archivos distintos</div>';
        $("b5").hidden = false;
        if (window.POOVISUAL) window.POOVISUAL.completar(11);
      }
    }
  }

  /* ---------- repartir ---------- */
  var NUEVAS = [
    { n: "Boleta", desc: "Representa una venta.",
      mets: ["CalcularTotal", "AgregarLinea"] },
    { n: "ImpresoraDeDocumentos", desc: "Lleva un documento al papel.",
      mets: ["Imprimir"] },
    { n: "RepositorioDeBoletas", desc: "Guarda y recupera boletas del almacenamiento.",
      mets: ["Guardar", "Buscar"] },
    { n: "ServicioDeCorreo", desc: "Envía correos.",
      mets: ["Enviar"] },
    { n: "ValidadorDeRut", desc: "Dice si un RUT es válido.",
      mets: ["EsValido"] }
  ];

  $("repartir").addEventListener("click", function () {
    repartido = true;
    $("repartidas").innerHTML = NUEVAS.map(function (c) {
      return '<div class="clsbox"><div class="cls-name">' + c.n + "</div>" +
             '<div class="cls-sec">' + c.mets.map(function (m) {
               return '<div class="cls-row m"><span class="s">+</span><span class="n">' + m + '</span><span class="t">()</span></div>';
             }).join("") + "</div>" +
             '<div class="desc">' + c.desc + "</div></div>";
    }).join("");
    $("repartir").disabled = true;
    $("repartir").textContent = "Repartido";
    $("despuesBloque").hidden = false;
    pintarMotivos("motivosDespues", true);
  });

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["Que cinco motivos sin relación tocaran el mismo archivo",
     'Cohesión <span class="en">(cohesion)</span><small>Cuánto tienen que ver entre sí las cosas que viven dentro de una misma clase. <b>Se busca alta</b>: que todo lo de adentro sirva al mismo propósito y cambie por el mismo motivo. Es una propiedad del diseño, no del funcionamiento — por eso no se detecta ejecutando el programa.</small>'],
    ["La <code>Boleta</code> con siete métodos de cinco mundos distintos",
     'Clase Dios <span class="en">(god class)</span><small>La que termina sabiendo de todo porque fue el lugar más cómodo para poner cada cosa nueva. Nunca se crea de una vez: crece a pedidos razonables, uno por uno, y por eso es difícil de frenar a tiempo.</small>'],
    ["Haber preguntado por cada método si era asunto suyo",
     'Responsabilidad <span class="en">(responsibility)</span><small>Lo que una clase se compromete a saber y a hacer. Una clase cohesiva tiene una sola, aunque la cumpla con varios métodos. La prueba rápida: describirla en una frase sin encadenar cosas que no se parecen.</small>'],
    ["Haber contado eventos en vez de líneas de código",
     'Motivo para cambiar <span class="en">(reason to change)</span><small>La forma práctica de medir esto. No importa si la clase es larga: importa cuántas cosas distintas del mundo real te obligan a editarla. Una clase larga con un solo motivo está bien; una corta con tres, no.</small>'],
    ["La regla completa que acabas de aplicar",
     'Principio de responsabilidad única <span class="en">(single responsibility principle)</span><small>Una clase debe tener una sola razón para cambiar. Es la <b>S</b> de SOLID y el primero de los cinco principios del paso 13. Que sea el más citado no lo hace el más entendido: casi siempre se repite como «una clase, una cosa», que no es lo que dice.</small>']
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
    METODOS.forEach(function (m) { decidido[m.n] = true; });
    pintarMole();
    pintarFrase();
    $("contador").textContent = METODOS.length + " de " + METODOS.length + " métodos revisados";
    ["b2", "b3", "b4", "b5"].forEach(function (b) { $(b).hidden = false; });
    pintarMotivos("motivosAntes", false);
    MOTIVOS.forEach(function (m, i) { verArchivo("motivosAntes", i, false); });
    $("repartir").click();
    MOTIVOS.forEach(function (m, i) { verArchivo("motivosDespues", i, true); });
    $("showNames").click();
    if (window.POOVISUAL) window.POOVISUAL.completar(11);
    window.scrollTo(0, 0);
  };

  /* ---------- arranque ---------- */
  pintarMole();
  $("contador").textContent = "0 de " + METODOS.length + " métodos revisados";
})();
