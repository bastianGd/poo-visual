#!/usr/bin/env python3
"""
Genera y verifica glosario/index.html a partir de los GLOSS de cada paso.js.

Por que existe
--------------
Las 61+ definiciones vivian escritas dos veces: en el paso.js que las ensena y
en el glosario. Dos fuentes de verdad, y tarde o temprano una queda vieja — que
es exactamente el error que el paso 2 le ensena al visitante a no cometer.

La salida alternativa habria sido que el glosario leyera las definiciones desde
JavaScript en tiempo de ejecucion. Se descarto: el glosario es hoy la unica
pagina del sitio que funciona con JavaScript bloqueado, y eso se habria perdido.
Generar en vez de cargar conserva las dos cosas.

Uso
---
  python3 herramientas/glosario.py            verifica y no escribe nada
  python3 herramientas/glosario.py --escribir regenera glosario/index.html

Verificar devuelve 1 si hay diferencias, para poder usarlo en un gancho de git.
"""
import glob, html, re, sys, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
GLOSARIO = RAIZ / "glosario" / "index.html"
INICIO, FIN = '  <div id="lista">', '  </div>'


def texto_plano(s):
    """Quita etiquetas y entidades. Las etiquetas dejan un espacio."""
    return html.unescape(re.sub(r"<[^>]+>", " ", s))


def clave_orden(s):
    s = unicodedata.normalize("NFD", texto_plano(s).strip().lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def para_buscar(*trozos):
    """Texto plano, en minusculas y sin tildes, para el buscador del glosario.

    Los parentesis del termino en ingles se quitan: asi "atributos attributes"
    encuentra tanto quien escribe el termino solo como quien escribe los dos
    seguidos. El resultado va dentro de un atributo HTML, asi que hay que
    escaparlo — varias definiciones traen comillas y sin escapar cortan el
    atributo por la mitad."""
    s = " ".join(texto_plano(t) for t in trozos).lower()
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.replace("(", " ").replace(")", " ")
    return re.sub(r"[ \t\n]+", " ", s).strip()


def leer_pasos():
    """Devuelve [(n_paso, gancho, titulo_html, definicion_html)] de todos los paso.js."""
    filas = []
    for ruta in sorted(RAIZ.glob("paso-*/paso.js")):
        n = int(ruta.parent.name.split("-")[1])
        src = ruta.read_text(encoding="utf-8")
        i = src.find("var GLOSS")
        if i < 0:
            continue
        bloque = src[i:src.find("\n  ];", i)]
        # cada entrada es ["gancho", 'Titulo<small>definicion</small>']
        for m in re.finditer(r'\[\s*"(.*?)",\s*\'(.*?)\'\s*\]', bloque, re.S):
            gancho, cuerpo = m.group(1), m.group(2)
            if "<small>" not in cuerpo:
                continue
            titulo, defin = cuerpo.split("<small>", 1)
            filas.append((n, gancho.strip(), titulo.strip(), defin.replace("</small>", "").strip()))
    return filas


def armar_articulos(filas):
    salida = []
    for n, gancho, titulo, defin in sorted(filas, key=lambda f: clave_orden(f[2])):
        bloque = "1" if n <= 10 else "2"
        busca = html.escape(para_buscar(titulo, defin, gancho), quote=True)
        salida.append(
            f'<article class="term" data-b="{bloque}" data-busca="{busca}">\n'
            f"  <h2>{titulo}</h2>\n"
            f'  <p class="def">{defin}</p>\n'
            f'  <p class="cuando"><span class="et">dónde apareció</span>{gancho}</p>\n'
            f'  <a class="ir" href="../paso-{n:02d}/">paso {n} →</a>\n'
            f"</article>"
        )
    return "\n".join(salida)


def main():
    escribir = "--escribir" in sys.argv
    filas = leer_pasos()
    nuevo_cuerpo = armar_articulos(filas)
    total = len(filas)

    actual = GLOSARIO.read_text(encoding="utf-8")
    a, b = actual.index(INICIO) + len(INICIO), actual.index(FIN, actual.index(INICIO))
    cuerpo_actual = actual[a:b].strip("\n")

    # el numero de terminos aparece en el <title>, dos metas y la bajada
    texto = actual[:a] + "\n" + nuevo_cuerpo + "\n" + actual[b:]
    texto = re.sub(r"\b\d+ términos", f"{total} términos", texto)
    texto = re.sub(r"Los \d+ términos", f"Los {total} términos", texto)

    if cuerpo_actual == nuevo_cuerpo and texto == actual:
        print(f"glosario al día: {total} términos, ninguna diferencia con los paso.js")
        return 0

    if not escribir:
        viejos = len(re.findall(r"<article class=\"term\"", cuerpo_actual))
        print(f"EL GLOSARIO NO COINCIDE con los paso.js")
        print(f"  en el glosario: {viejos} términos")
        print(f"  en los paso.js: {total} términos")
        print("  corre: python3 herramientas/glosario.py --escribir")
        return 1

    GLOSARIO.write_text(texto, encoding="utf-8")
    print(f"glosario regenerado: {total} términos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
