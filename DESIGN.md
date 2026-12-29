# Diseño: Banco

Intención: un portfolio que se lee de un vistazo y que enseña pruebas, no adjetivos. Paneles limpios sobre un marco oscuro y un solo naranja.

Principios
1. Cada cosa en su panel, con el mismo hueco alrededor (10 px en escritorio, 8 px en móvil). Nada se solapa.
2. Un solo acento (naranja internacional) para lo que importa: la fila o el panel bajo el cursor, los títulos de sección del caso y el panel de contacto.
3. Textos cortos y comprobables: solo lo que está en el CV, en el TFG o en el repositorio.

Composición
- Escritorio: columna fija a la izquierda (quién, qué, dónde, en filas de ficha técnica con línea fina, y el índice 1–5) y paneles a la derecha.
- Portada: hero con las curvas de nivel en su propia banda y, debajo, el gancho: cuatro paneles con lo que se puede abrir (la demo de GlaucoSeg, los 10.781 resultados de COA, Referer en vivo y HAT en código abierto). Después el trabajo en paneles (el primero a todo el ancho).
- Secciones diferenciadas: cada una abre con su número en una tecla y un título grande. Trayectoria es una línea de tiempo en un solo panel; formación, una tabla; sobre mí, un panel claro (papel); contacto, un panel naranja con texto oscuro.
- Caso: la columna fija lleva el título y la ficha; a la derecha, la imagen o el fondo de ojo en ASCII, las cifras («En cifras», solo las que son un punto fuerte), el prototipo y el caso escrito.
- Móvil: una sola columna; el teclado pasa a barra de cinco teclas.

Paleta (roles en `src/app/globals.css`)
- Marco `#070708`, lienzo `#0a0a0b`, panel `#111113`, elevado `#18181b`, línea `#24242a`.
- Texto `#ededea`, secundario `#93939a`.
- Acento `#ff6a3d`, texto sobre acento `#0a0a0b`. Estado correcto `#7ed9a2`.

Tipografía
- Switzer (Indian Type Foundry, Fontshare, ITF Free Font License: `src/fonts/Switzer-LICENSE.txt`), variable y autoalojada. Titulares en 600 con tracking −0,04 em.
- Geist Mono (Vercel, SIL OFL, vía Google Fonts) para etiquetas, cifras y el ASCII.

Forma
- Radios: panel 14 px, ventana 10 px, tecla 6 px. Sin sombras salvo en el teclado levantado.

Movimiento
- Preciso: `ease-signal` (0.16, 1, 0.3, 1), 140/240 ms; el teclado sube en 420 ms.
- Teclado: en reposo asoma 58 px con el nombre de cada tecla a la vista; en la primera visita de la sesión sube una vez (1,8 s) para presentarse.
- Intro (solo la primera vez por pestaña, en pantallas grandes): escritorio con monitor, carga en ASCII del monograma (1,3 s) y entrada en la pantalla (1,1 s). Cualquier tecla, clic o scroll la salta. Con «reducir movimiento» no aparece.
- Las capturas de los proyectos esperan en gris y recuperan el color al pasar el ratón; en táctil se ven en color.

Criterios que se rompen a propósito
- La escena del escritorio de la intro usa colores propios (lámpara, madera, aluminio) fuera de los tokens: es una ilustración.
- Las curvas de nivel son decoración: identidad del portfolio, siempre en su banda.
- Contacto usa el naranja como fondo de panel, no solo como acento: es el cierre de la página.
