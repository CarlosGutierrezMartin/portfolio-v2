# Portfolio · Carlos Gutiérrez Martín

Applied AI & Data Engineer. Un portfolio de lectura rápida: quién soy en una columna fija, lo que se puede abrir y probar, y el trabajo en paneles. Se abre en inglés y se puede cambiar a español.

## Stack

- [Next.js 16](https://nextjs.org/docs) (App Router, Cache Components) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com/docs) con tokens propios en `src/app/globals.css`
- Contenido en MDX validado con [Zod](https://zod.dev)
- Tests con [Vitest](https://vitest.dev) y auditoría con [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)

## Cómo se usa

| Entrada | Qué hace |
| --- | --- |
| Teclado de abajo (acerca el ratón) o teclas `1`–`5` | Trabajo, Trayectoria, Formación, Sobre mí y Contacto |
| `Esc` | Vuelve al inicio |
| `←` `→` dentro de un caso | Caso anterior y siguiente |
| EN · ES arriba a la izquierda | Cambia de idioma sin perder la página |

La primera visita a la portada, en una pantalla grande, empieza en un escritorio: el monitor carga el monograma en ASCII y la cámara entra en la pantalla. Se ve una vez por pestaña, cualquier tecla o clic la salta y con «reducir movimiento» no aparece. En móvil el teclado es una barra con las cinco secciones.

Los casos viven en `/es/trabajo/<slug>` y `/en/work/<slug>`.

## Contenido

```
content/
  projects/     Casos: ficha, gancho de la portada (proof) y cifras (highlights)
  experience/   Trayectoria
  education/    Formación
```

Cada entrada existe en `es` y `en`. `src/content/schema.ts` valida el frontmatter, así que un error rompe el build en vez de publicar una página rota.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Genera los tipos de rutas y comprueba TypeScript |
| `npm test` | Tests unitarios |

## Estructura

```
src/
  app/[lang]/              Portada y casos por idioma (es, en)
  components/site/         Columna fija, paneles, teclado, intro y fondo de ojo en ASCII
  components/prototypes/   Demos usables, cada una en su propio chunk
  content/                 Esquemas, cargador y render de MDX
  i18n/                    Idiomas (inglés por defecto) y diccionarios
  lib/                     Formato de fechas, rutas, contacto
  proxy.ts                 Redirige las rutas sin idioma a /en
```

Diseño: [DESIGN.md](DESIGN.md).
