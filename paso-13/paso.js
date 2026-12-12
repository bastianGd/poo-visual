/* ============================================================
   Paso 13 · SOLID. Ultimo paso del curso.
   ------------------------------------------------------------
   Tres de los cinco principios ya se aplicaron en pasos
   anteriores, a proposito y sin nombrarlos: S en el 11, O en el
   7, D en el 12. El paso empieza pidiendo que el visitante los
   reconozca, que es la mejor prueba de que los entendio.

   Quedan L e I, y van juntas porque el arreglo de una violacion
   de Liskov suele ser exactamente segregar interfaces.

   El cierre advierte contra la sobreingenieria: SOLID son
   nombres para problemas que ya existen, no una lista de
   verificacion. Por eso van al final y no al principio.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- las cinco letras ---------- */
  var SOLID = [
    { l: "S", n: "Responsabilidad única", en: "single responsibility",
      reg: "Una clase debe tener una sola razón para cambiar.",
      paso: 11, ops: [7, 11, 12],
      rec: "La boleta que abrías por cinco motivos distintos. Al repartirla, cada motivo pasó a tocar un archivo." },
    { l: "O", n: "Abierto / cerrado", en: "open / closed",
      reg: "Abierto a extensión, cerrado a modificación.",
      paso: 7, ops: [6, 7, 10],
      rec: "La guía de despacho entró al cierre de caja sin tocar el bucle. Agregaste comportamiento escribiendo una clase, no editando la que ya funcionaba." },
    { l: "L", n: "Sustitución de Liskov", en: "Liskov substitution",
      reg: "Donde se espere un padre, tiene que poder llegar un hijo sin que nada se entere.",
      nuevo: true },
    { l: "I", n: "Segregación de interfaces", en: "interface segregation",
      reg: "Ninguna clase debería verse obligada a implementar lo que no usa.",
      nuevo: true },
    { l: "D", n: "Inversión de dependencias", en: "dependency inversion",
      reg: "Depender de abstracciones, no de implementaciones concretas.",
      paso: 12, ops: [8, 9, 12],
      rec: "La caja dejó de construir su impresora y pasó a recibirla. En el mapa, la flecha se dio vuelta." }
  ];

  var acertados = 0;

  function pintarHechas() {
    var hechas = SOLID.filter(function (s) { return !s.nuevo; });
    $("letrasHechas").innerHTML = hechas.map(function (s, i) {
      var cuerpo = s.ok
        ? '<div class="donde">✓ paso ' + s.paso + " <span>— " + s.rec + "</span></div>"
        : '<div class="ops">' + s.ops.map(function (o) {
            return '<button class="op" data-l="' + s.l + '" data-p="' + o + '">paso ' + o + "</button>";
          }).join("") + "</div>";
      return '<div class="letra' + (s.ok ? " hecha" : "") + '"><div class="l">' + s.l + "</div>" +
             "<div><h3>" + s.n + ' <span class="en">(' + s.en + ")</span></h3>" +
             '<p class="reg">' + s.reg + "</p>" + cuerpo + "</div></div>";
    }).join("");
    $("letrasHechas").querySelectorAll(".op").forEach(function (b) {
      b.addEventListener("click", function () { responder(b.dataset.l, +b.dataset.p); });
    });
    $("contador1").textContent = acertados + " de 3 reconocidos";
  }

  function responder(letra, paso) {
    var s = SOLID.filter(function (x) { return x.l === letra; })[0];
    if (paso !== s.paso) {
      $("aviso1").innerHTML = '<div class="aviso rojo">En el paso ' + paso +
        " no fue. Vuelve a leer la regla: <b>" + s.reg + "</b> Piensa en qué momento del curso " +
        "te topaste exactamente con ese problema.</div>";
      return;
    }
    s.ok = true;
    acertados++;
    pintarHechas();
    $("aviso1").innerHTML = '<div class="aviso">' + s.rec + "</div>";
    if (acertados === 3) {
      $("aviso1").innerHTML = '<div class="aviso">Tres de cinco, aplicados resolviendo problemas ' +
        "concretos antes de conocer el nombre. <b>Eso es el orden correcto</b>, y es el único motivo " +
        "por el que ahora los puedes reconocer.</div>";
      $("b2").hidden = false;
      pintarCodigoL();
      $("b2").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- L ---------- */
  function pintarCodigoL() {
    $("codL").innerHTML =
'<span class="kw">public class</span> GuiaDeDespacho : DocumentoTributario\n{\n' +
'    <span class="kw">public override void</span> <span class="me">Anular</span>(<span class="kw">string</span> motivo)\n' +
'    {\n        <span class="kw">throw new</span> NotSupportedException(\n' +
'            <span class="st">"Una guia de despacho no se anula"</span>);\n    }\n}';
  }

  var ejecutado = false;
  $("ejecutar").addEventListener("click", function () {
    if (ejecutado) return;
    ejecutado = true;
    var lineas = [
      '<span class="gris">&gt; foreach (var d in rechazadosDelDia) d.Anular("rechazo");</span>',
      '<span class="ok">✓ Boleta #1042 anulada</span>',
      '<span class="ok">✓ Factura #889 anulada</span>',
      '<span class="boom">✗ NotSupportedException: Una guia de despacho no se anula</span>',
      '<span class="gris">   el proceso se detuvo. Las 14 restantes no se anularon.</span>'
    ];
    var c = $("consola");
    c.innerHTML = "";
    lineas.forEach(function (l, i) {
      setTimeout(function () { c.innerHTML += l + "<br>"; }, i * 420);
    });
    setTimeout(function () {
      $("ejecutar").disabled = true;
      $("ejecutar").textContent = "Ejecutado";
      $("avisoL").innerHTML = '<div class="aviso rojo">La guía pasa el «es un», compila, y <b>rompe a ' +
        "quien la usa como documento</b>. Ese es el principio: no basta con que la herencia sea " +
        "lógicamente cierta — el hijo tiene que poder reemplazar al padre <b>sin que nadie se entere</b>. " +
        "Un método heredado que lanza excepción es la señal más clara de que no se cumple.</div>";
      $("arregloL").hidden = false;
    }, lineas.length * 420 + 200);
  });

  $("arreglarL").addEventListener("click", function () {
    $("codL2").innerHTML =
'<span class="kw">public interface</span> <span class="me">IAnulable</span>\n{\n' +
'    <span class="kw">void</span> <span class="me">Anular</span>(<span class="kw">string</span> motivo);\n}\n\n' +
'<span class="cm">// La guia simplemente no lo firma. No tiene que explicar nada.</span>\n' +
'<span class="kw">public class</span> GuiaDeDespacho : DocumentoTributario { }\n\n' +
'<span class="kw">public class</span> Boleta : DocumentoTributario, <span class="me">IAnulable</span>\n{\n' +
'    <span class="kw">public void</span> <span class="me">Anular</span>(<span class="kw">string</span> motivo) { <span class="cm">/* ... */</span> }\n}\n\n' +
'<span class="cm">// Y el bucle pide lo que necesita, no lo que hay:</span>\n' +
'<span class="kw">foreach</span> (<span class="kw">var</span> d <span class="kw">in</span> rechazados.OfType&lt;<span class="me">IAnulable</span>&gt;())\n' +
'    d.<span class="me">Anular</span>(<span class="st">"rechazo"</span>);';
    $("arreglarL").disabled = true;
    $("arreglarL").textContent = "Arreglado";
    $("despuesL").hidden = false;
    $("b3").hidden = false;
    pintarMatriz();
    $("b3").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- I ---------- */
  var METS = ["Imprimir", "Anular", "ExportarPdf", "EnviarAlSii"];
  var CLS = [
    { n: "Boleta",         usa: [true, true, true, true] },
    { n: "Factura",        usa: [true, true, true, true] },
    { n: "GuiaDeDespacho", usa: [true, false, true, true] },
    { n: "InformeDiario",  usa: [true, false, true, false] }
  ];
  var cazadas = {}, totalVacios = 0;
  CLS.forEach(function (c, i) { c.usa.forEach(function (u, j) { if (!u) totalVacios++; }); });

  function pintarMatriz() {
    $("matriz").innerHTML =
      '<table class="mx"><thead><tr><th class="cl">«interface» IDocumento</th>' +
      METS.map(function (m) { return "<th>" + m + "</th>"; }).join("") + "</tr></thead><tbody>" +
      CLS.map(function (c, i) {
        return '<tr><th class="cl">' + c.n + "</th>" +
          c.usa.map(function (u, j) {
            if (u) return '<td class="si">✓</td>';
            var k = i + "-" + j;
            return cazadas[k]
              ? '<td class="cazada">vacío</td>'
              : '<td class="no" data-i="' + i + '" data-j="' + j + '">✗</td>';
          }).join("") + "</tr>";
      }).join("") + "</tbody></table>";

    $("matriz").querySelectorAll("td.no").forEach(function (td) {
      td.addEventListener("click", function () { cazar(+td.dataset.i, +td.dataset.j); });
    });
    $("matriz").querySelectorAll("td.si").forEach(function (td) {
      td.addEventListener("click", function () {
        $("aviso3").innerHTML = '<div class="aviso rojo">Esa clase sí usa ese método. ' +
          "Busca las que quedarían con el cuerpo vacío o lanzando una excepción.</div>";
      });
    });
    $("contador3").textContent = Object.keys(cazadas).length + " de " + totalVacios + " métodos vacíos";
  }

  function cazar(i, j) {
    cazadas[i + "-" + j] = true;
    pintarMatriz();
    $("aviso3").innerHTML = '<div class="aviso"><b>' + CLS[i].n + "." + METS[j] + "()</b> no tendría " +
      "nada adentro. Alguien la va a escribir vacía, o lanzando una excepción — y volvemos al problema " +
      "de la L.</div>";
    if (Object.keys(cazadas).length === totalVacios) {
      $("aviso3").innerHTML = '<div class="aviso">Tres métodos que existen solo porque la interfaz los ' +
        "exige. <b>La interfaz es demasiado gorda</b>: obliga a firmar un contrato completo a quien solo " +
        "necesitaba una parte.</div>";
      $("arregloI").hidden = false;
    }
  }

  var CHICAS = [
    { n: "IImprimible", mets: ["Imprimir"], quien: "las 4" },
    { n: "IAnulable", mets: ["Anular"], quien: "Boleta, Factura" },
    { n: "IExportable", mets: ["ExportarPdf"], quien: "las 4" },
    { n: "IDeclarable", mets: ["EnviarAlSii"], quien: "Boleta, Factura, Guia" }
  ];

  $("separar").addEventListener("click", function () {
    $("chicas").innerHTML = CHICAS.map(function (c) {
      return '<div class="clsbox"><div class="cls-name" style="font-style:italic">' +
        '<span style="display:block;font-family:\'JetBrains Mono\',monospace;font-size:10px;color:var(--dim);font-style:normal">«interface»</span>' +
        c.n + "</div>" +
        '<div class="cls-sec">' + c.mets.map(function (m) {
          return '<div class="cls-row m"><span class="s">+</span><span class="n">' + m + '</span><span class="t">()</span></div>';
        }).join("") + "</div>" +
        '<div class="quien">la firman: ' + c.quien + "</div></div>";
    }).join("");
    $("separar").disabled = true;
    $("separar").textContent = "Separadas";
    $("aviso3").innerHTML = '<div class="aviso">Cero métodos vacíos. Cada clase firma solo lo que de ' +
      "verdad hace, y el código que recorre documentos pide la capacidad que necesita en vez del tipo " +
      "completo. <b>Es el mismo arreglo que usaste para la L</b> — por eso van juntas.</div>";
    $("b4").hidden = false;
    $("b5").hidden = false;
    pintarTodas();
    if (window.POOVISUAL) window.POOVISUAL.completar(13);
    $("b4").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- las cinco ---------- */
  function pintarTodas() {
    $("letrasTodas").innerHTML = SOLID.map(function (s) {
      var donde = s.nuevo
        ? '<div class="donde">✓ paso 13 <span>— acabas de hacerlo</span></div>'
        : '<div class="donde">✓ paso ' + s.paso + "</div>";
      return '<div class="letra hecha"><div class="l">' + s.l + "</div>" +
             "<div><h3>" + s.n + ' <span class="en">(' + s.en + ")</span></h3>" +
             '<p class="reg">' + s.reg + "</p>" + donde + "</div></div>";
    }).join("");
  }

  /* ---------- terminologia ---------- */
  var GLOSS = [
    ["El método heredado que lanzaba una excepción",
     'Violación de Liskov <span class="en">(Liskov substitution violation)</span><small>Un hijo que no puede reemplazar al padre en todos los lugares donde se lo espera. Las señales más comunes: un método heredado que lanza <code>NotSupportedException</code>, uno que queda vacío, o quien usa la clase teniendo que preguntar de qué tipo es antes de llamarla.</small>'],
    ["La interfaz con cuatro métodos que nadie usaba completos",
     'Interfaz gorda <span class="en">(fat interface)</span><small>La que agrupa capacidades que no siempre van juntas. Obliga a implementar lo que no se usa y acopla a quien la implementa con métodos que no le importan. Se arregla partiéndola por capacidad, no por clase.</small>'],
    ["Haber reemplazado un <code>throw</code> por una interfaz que la guía no firma",
     'Hacer el error imposible<small>Mejor que manejar un error es que no pueda ocurrir. Si el bucle solo acepta <code>IAnulable</code>, no existe el caso en que llegue algo que no se anula: lo rechaza el compilador, no una excepción en producción.</small>'],
    ["Aplicar los cinco principios en todas partes",
     'Sobreingeniería <span class="en">(over-engineering)</span><small>Resolver problemas que todavía no se tienen. Produce interfaces de una sola implementación, capas que solo reenvían llamadas y archivos que nadie sabe para qué están. Es tan caro como no aplicar ningún principio, y más difícil de deshacer.</small>'],
    ["Los cinco juntos",
     'SOLID<small>Acrónimo popularizado por Michael Feathers sobre principios recopilados por Robert C. Martin. No son leyes ni un orden de trabajo: son <b>nombres para problemas concretos</b>, y sirven cuando puedes señalar el dolor. Si no puedes señalarlo, no hay nada que arreglar.</small>']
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
    SOLID.forEach(function (s) { if (!s.nuevo) { s.ok = true; } });
    acertados = 3;
    pintarHechas();
    $("b2").hidden = false;
    pintarCodigoL();
    $("ejecutar").click();
    setTimeout(function () {
      $("arregloL").hidden = false;
      $("arreglarL").click();
      CLS.forEach(function (c, i) {
        c.usa.forEach(function (u, j) { if (!u) cazadas[i + "-" + j] = true; });
      });
      pintarMatriz();
      $("arregloI").hidden = false;
      $("separar").click();
      $("showNames").click();
      window.scrollTo(0, 0);
    }, 2400);
    if (window.POOVISUAL) window.POOVISUAL.completar(13);
  };

  /* ---------- arranque ---------- */
  pintarHechas();
})();
