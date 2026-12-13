# POO Visual

Curso visual e interactivo de programación orientada a objetos y UML, en castellano.
Sin definiciones por adelantado: el visitante manipula objetos reales y los conceptos
se nombran al final, cuando ya los entendió.

### **[→ Empezar el curso](https://bastiangd.github.io/poo-visual/)**

![Una fila de una tabla se convierte en un objeto que calcula su propio total](.github/demo.gif)

Así parte el paso 1: sacas una fila de una tabla, deja de ser un registro, y
termina calculando su propio total. Recién después aparece la palabra «objeto».

**13 pasos.** De una tabla a un objeto, hasta SOLID y cuándo *no* aplicarlo.
Gratis, sin registro y sin publicidad.

Sitio estático. Sin dependencias, sin compilación, sin backend.

---

## Estructura

```
/
├─ index.html          portada con el mapa de los 13 pasos
├─ plantilla.html      copiar para crear una lección nueva
├─ css/
│  └─ base.css         tokens, tipografía y todos los componentes compartidos
├─ js/
│  └─ chrome.js        navegación, progreso y enlace de salto
├─ glosario/
│  └─ index.html       GENERADO — no editar a mano (ver «El glosario se genera»)
├─ herramientas/
│  └─ glosario.py      genera y verifica el glosario desde los paso.js
└─ paso-01/
   ├─ index.html       solo el contenido de la lección
   └─ paso.js          solo la lógica de la lección
```

Tres reglas que mantienen esto ordenado:

1. **Un color, un significado**, en todo el sitio: azul = atributo, verde = método,
   violeta = clase. Están definidos como variables en `css/base.css`.
2. **La lista de lecciones vive en un solo lugar**: el arreglo `PASOS` de
   `js/chrome.js`. La barra de arriba y los enlaces anterior/siguiente se dibujan solos.
3. **Lo compartido va en `base.css`**; en el `<style>` de una lección queda solo lo
   que es exclusivo de ella.

---

## Agregar una lección

1. `mkdir paso-02`
2. Copiar `plantilla.html` como `paso-02/index.html` y crear `paso-02/paso.js`
3. Cambiar `data-paso="NN"` por `data-paso="2"` en el `<body>`
4. En `js/chrome.js`, poner `listo: true` en la entrada del paso 2
5. En `index.html`, cambiar ese `<li>` de `class="pend"` a `class="listo"` y
   agregarle el enlace y el `data-paso-item`
6. En `paso-02/paso.js`, llamar a `POOVISUAL.completar(2)` cuando la lección
   termine, y publicar `window.revelarPaso` para quien ya la hizo
7. **Regenerar el glosario**: `python3 herramientas/glosario.py --escribir`
8. **Subir `VERSION` en `js/chrome.js` y el `?v=` de los `<link>` y `<script>`
   de todas las páginas.** Sin eso, quien ya visitó el sitio sigue viendo los
   archivos viejos en caché, y la navegación le va a decir que el paso nuevo
   está "en construcción"

---

## El glosario se genera

`glosario/index.html` **no se edita a mano**. Sale de los arreglos `GLOSS` de
cada `paso.js`, que es donde las definiciones se escriben una sola vez:

```bash
python3 herramientas/glosario.py             # verifica, no escribe nada
python3 herramientas/glosario.py --escribir  # regenera el glosario
```

Verificar devuelve 1 si el glosario quedó atrasado respecto a las lecciones, así
que sirve tal cual en un gancho de git si algún día quieres uno.

El script ordena alfabéticamente, reparte los términos entre los dos bloques
según el número del paso, arma el texto del buscador y actualiza el número de
términos del `<title>`, las dos metas y la bajada. Lo único que hay que escribir
es la definición, en el paso que la enseña.

**Por qué generar y no cargar.** Las definiciones vivían escritas dos veces —en
el `paso.js` y en el glosario— y eso es el total guardado del paso 2: dos fuentes
de verdad, y tarde o temprano una queda vieja. La salida obvia habría sido que el
glosario leyera las definiciones desde un JavaScript compartido, pero eso rompe
algo que hoy funciona: el glosario es la única página del sitio que se ve entera
con JavaScript bloqueado. Generar conserva las dos cosas — una sola fuente y
HTML estático.

---

## Ver el sitio localmente

Doble clic en `index.html` y funciona. No hace falta servidor: no se usa `fetch`
ni rutas absolutas.

Si prefieres un servidor (recomendable para probar como se va a ver publicado):

```bash
python3 -m http.server 8000
# luego abrir http://localhost:8000
```

---

## Publicar en GitHub Pages

```bash
git init
git add .
git commit -m "Paso 1: de una tabla a un objeto"
git branch -M main
git remote add origin https://github.com/USUARIO/poo-visual.git
git push -u origin main
```

Después, en GitHub: **Settings → Pages → Source: Deploy from a branch →
Branch: `main` / `/ (root)`**. En un par de minutos queda publicado en
`https://USUARIO.github.io/poo-visual/`.

### Cosas que conviene saber

- **El sitio queda en un subdirectorio** (`/poo-visual/`), no en la raíz del dominio.
  Por eso todas las rutas del proyecto son relativas (`../css/base.css`) y no
  absolutas (`/css/base.css`). Una ruta absoluta funcionaría en tu máquina y se
  rompería al publicar. Es el error más común al empezar con GitHub Pages.
- **En el plan gratuito el repositorio debe ser público.** El código queda a la vista.
- **No hay código de servidor.** Nada de PHP, Python ni C# ejecutándose: solo
  archivos estáticos. Si algún día hace falta guardar algo, `localStorage`.
- **El archivo `.nojekyll`** le dice a GitHub que no procese el sitio con Jekyll.
  Evita que ignore carpetas o archivos que empiecen con guión bajo.


---

## Estado

| Bloque | Pasos | Estado |
|---|---|---|
| 1 · Qué es | 1 — 10 | **completo** |
| 2 · Si está bien hecho | 11 — 13 | **completo** |

**Los trece pasos están publicados**, más el **glosario**: los 64 términos del
curso en una página, en orden alfabético, con buscador y filtro por bloque.
Cada entrada enlaza al paso donde el término aparece.

El paso 10 cierra el bloque 1 con una **hoja de referencia** de toda la notación
UML del curso: trece símbolos con su significado y el paso donde aparece cada uno.

El ejemplo es uno solo en todo el curso: una boleta de farmacia con sus líneas de
detalle, su cliente y sus formas de pago. Cada concepto aparece porque hace falta
para resolver algo, no porque toque explicarlo.

El paso 13 termina con un **bloque de cierre**: quien hizo los trece pasos necesita
algo que marque el final. Ver *Apoyo*, más abajo.

---

## Licencia

Dos licencias, porque son dos cosas distintas:

- **El código** (HTML, CSS, JavaScript) está bajo **MIT** — ver `LICENSE`.
  Úsalo para lo que quieras, incluso comercialmente.
- **El contenido educativo** (textos, explicaciones, ejemplos, secuencia de
  las lecciones) está bajo **CC BY-NC-SA 4.0** — ver `LICENCIA-CONTENIDO.md`.
  Se puede copiar, traducir, adaptar y enseñar con él libremente, mencionando
  de dónde salió, siempre que **no se venda ni se use con fines comerciales**
  y que lo derivado se comparta con la misma licencia.

La idea es que sea gratis para quien quiera aprender, y que nadie pueda
cobrar por él. Lo que sí hay es un cierre voluntario al final — ver *Apoyo*.

---

## Progreso del visitante

`js/chrome.js` guarda en `localStorage` los pasos completados, los marca con un
visto en la portada y muestra el avance en la barra superior.

Al volver a una lección ya completada aparece una barra con dos opciones:
**dejarla desarrollada** (ejecuta `window.revelarPaso()`, que la lección publica)
o **hacerla de nuevo** (olvida ese paso). Es lo que evita que alguien tenga que
rehacer toda la actividad cada vez que entra.

Si el navegador bloquea `localStorage`, todo sigue funcionando: solo se pierde
la memoria del avance.

---

## Accesibilidad

Reglas que una lección nueva tiene que respetar. La plantilla ya viene con todas,
así que copiarla alcanza:

- **El `<main>` lleva `id="contenido"` y `tabindex="-1"`.** De ahí se cuelga el
  enlace de salto que `chrome.js` inyecta en todas las páginas. El `tabindex`
  no lo hace tabulable: solo permite que el foco aterrice ahí al saltar.
- **Todo lo que se pueda clickear se tiene que poder usar con el teclado.** Si
  no es un `<button>` o un `<a>` de verdad, necesita `tabindex="0"`,
  `role="button"`, `aria-label` y un `keydown` que atienda Enter y la barra
  espaciadora. Los pasos 1, 3 y 4 son el ejemplo a copiar.
- **Lo que cambia solo, se anuncia.** Cualquier aviso que aparezca como
  resultado de una acción del visitante (un timbre, un conteo, un error) necesita
  un elemento con `role="status"` que exista en el documento **desde antes** del
  cambio: una región activa creada junto con el cambio no se anuncia.
- **Lo decorativo se calla** con `aria-hidden="true"`, y si dice algo que importa,
  va además en un `<span class="solo-lector">` con las palabras.
- **El foco nunca se borra.** Si un botón desaparece al apretarlo, hay que mandar
  el foco a alguna parte antes (normalmente al `<main>`), o el visitante queda
  parado al principio de la página sin aviso.
- **Cada lección lleva su `<noscript>`.** Las secciones vienen con `hidden` y las
  revela el JS, así que con JavaScript bloqueado la lección se ve como un título
  y nada más. El aviso lo explica y manda al glosario, que es estático y funciona.
  La portada y el glosario no lo necesitan: se ven enteros sin JavaScript.
- **Los colores nuevos se miden.** Mínimo 4,5:1 contra su fondo para texto, 3:1
  para bordes e íconos. La paleta de `base.css` ya cumple con margen.
- **Hay dos rojos y no son intercambiables.** `#c0362c` es el rojo del papel: sobre
  el fondo claro da 4,9:1. Sobre el fondo oscuro da 3,31 y no alcanza para texto —
  ahí va `var(--err-on-dark)`, que da 6,7:1. Lo mismo que ya pasaba con el azul y
  el verde, que tienen su variante `--attr-on-dark` y `--mth-on-dark`. Sobre fondo
  oscuro el rojo oscuro sirve para trazos de diagrama, bordes y el borde izquierdo
  de `.aviso.rojo`, donde el mínimo es 3:1, pero nunca para texto.
- **Un fondo teñido del mismo color que el texto empeora el contraste, no lo
  mejora.** Es la trampa menos obvia de las dos anteriores: poner texto rojo sobre
  un `rgba(192,54,44,.22)` acerca los dos colores. Era el peor caso del sitio,
  con 2,81:1. Si una marca de error necesita fondo teñido, el texto va con
  `--err-on-dark`, y si el fondo es papel, se baja el tinte o se oscurece la
  tinta — nunca se sube el tinte para "resaltar más".

---

## Criterio del contenido

Dos reglas que no son de código pero deciden si una lección enseña o no:

- **Primero el problema, después el nombre.** Ningún concepto se define antes de
  que el visitante se haya topado con el vacío que ese concepto llena. Por eso la
  terminología de cada paso está detrás de un botón, al final. Y por eso el `#`
  protegido no aparece en el paso 2 aunque sea "el tercer nivel de visibilidad":
  sin herencia no significa nada, así que espera al paso 6.
- **Lo que queda en pantalla tiene que explicar; lo que se borra puede explayarse.**
  Los avisos son pasajeros — al responder la siguiente pregunta desaparecen — así
  que lo que quede pegado en la fila tiene que cargar la lección, no el veredicto.
  Una marca que repite las palabras de la frase que tiene al lado no dice nada.
  Si dos respuestas son incorrectas por motivos distintos, sus marcas tienen que
  ser distintas: esa diferencia *es* lo que se está enseñando.

---

## Apoyo

El curso es gratis y la licencia del contenido impide cobrarlo, así que lo único
que hay es un cierre voluntario, en dos lugares: la portada y el final del paso 13.

- **La estrella al repositorio** es la acción principal del cierre. No hay backend
  donde guardar una reseña, y GitHub ya la guarda gratis.
- **La propina** (Ko-fi) va debajo y más chica. Dos acciones con pesos distintos a
  propósito: si las dos piden lo mismo de fuerte, no se hace ninguna.

El botón **no es el gif oficial de Ko-fi**, y conviene que siga sin serlo: ese gif
se repite en bucle infinito y sin forma de detenerlo, lo que incumple el criterio
2.2.2 de WCAG que el resto del sitio sí respeta. La taza está dibujada en SVG en el
propio HTML, así que no entra ninguna imagen al repositorio y hereda el color del
texto sola.

---

## Caché

Los `<link>` y `<script>` llevan `?v=N`, con N igual a `VERSION` en
`js/chrome.js`. **Hay que subirlo en cada publicación.** GitHub Pages y el
navegador guardan los archivos estáticos en caché, así que sin versionar, un
visitante que ya estuvo puede quedarse con el JavaScript antiguo durante días.
