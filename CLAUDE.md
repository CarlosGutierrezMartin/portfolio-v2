@AGENTS.md

# Portfolio v2: convenciones

- La interfaz y el contenido se escriben en español y en inglés. Toda cadena visible va en `src/i18n/dictionaries/{es,en}.json` (mismas claves; el tipo sale de `es.json`). Excepción: cada prototipo de `src/components/prototypes/` lleva su propio texto `es`/`en` dentro del archivo, para que su chunk se cargue solo al abrir el caso.
- Colores, radios, tipografías y movimiento solo desde los tokens de `src/app/globals.css`. Nada de hex sueltos en componentes, salvo en ilustraciones de un prototipo y en la escena de la intro.
- Todo va en paneles con el mismo hueco (`--gap`). Nada se dibuja encima de otra cosa: las ondas viven en su banda del hero, la imagen de un proyecto en su panel y el teclado, en reposo, solo asoma en la franja reservada de abajo.
- El contenido vive en `content/<colección>/<slug>.<idioma>.mdx` y se valida con `src/content/schema.ts`. Cada entrada existe en los dos idiomas. Las cifras (`proof`, `highlights`) salen del TFG o de la documentación del proyecto; solo las que son un punto fuerte, sin redondear al alza ni inventar. Los textos no explican limitaciones ni detalles que nadie pidió.
- El idioma por defecto es el inglés: `/` lleva a `/en` y el cambio a español está arriba a la izquierda.
- Todo movimiento respeta `prefers-reduced-motion` (la intro no se muestra).
- Los proyectos con `mock: true` son contenido de ejemplo y muestran un aviso.
- Antes de abrir un PR: `npm run lint && npm run typecheck && npm test && npm run build`.
