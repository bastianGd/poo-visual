# POO Visual

Curso visual e interactivo de programación orientada a objetos y UML, en castellano.
Sin definiciones por adelantado: el visitante manipula objetos reales y los conceptos
se nombran al final, cuando ya los entendió.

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
│  └─ chrome.js        navegación y progreso — única lista de lecciones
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
7. **Subir `VERSION` en `js/chrome.js` y el `?v=` de los `<link>` y `<script>`
   de todas las páginas.** Sin eso, quien ya visitó el sitio sigue viendo los
   archivos viejos en caché, y la navegación le va a decir que el paso nuevo
   está "en construcción"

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

**Los trece pasos están publicados.**

El paso 10 cierra el bloque 1 con una **hoja de referencia** de toda la notación
UML del curso: trece símbolos con su significado y el paso donde aparece cada uno.

El ejemplo es uno solo en todo el curso: una boleta de farmacia con sus líneas de
detalle, su cliente y sus formas de pago. Cada concepto aparece porque hace falta
para resolver algo, no porque toque explicarlo.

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
cobrar por él.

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

## Caché

Los `<link>` y `<script>` llevan `?v=N`, con N igual a `VERSION` en
`js/chrome.js`. **Hay que subirlo en cada publicación.** GitHub Pages y el
navegador guardan los archivos estáticos en caché, así que sin versionar, un
visitante que ya estuvo puede quedarse con el JavaScript antiguo durante días.
