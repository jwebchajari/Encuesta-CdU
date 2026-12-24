# Encuestas de la Clínica de la Unión

- `/empleados` y `/pacientes`: las dos pestañas públicas, cada una con sus encuestas. A estas direcciones apuntan los QR.
- `/panel`: entran el super root y los administradores que él crea en `/panel/usuarios`. Ven lo mismo, pero solo el super root maneja usuarios. Resultados, encuestas resueltas, formularios para imprimir, QR y estadísticas (`/panel/estadisticas`).

Las encuestas son datos: están en `src/lib/encuestas.js` y, la general, en `src/lib/general.js`. De ahí salen el formulario web, la hoja impresa, la validación y los resultados. No cambiar `slug` ni reordenar preguntas una vez que haya respuestas.

## Poner en marcha

1. Copiar `.env.example` a `.env.local` y completarlo.
2. En Firebase, Realtime Database > Reglas: publicar `database.rules.json`. La web escribe desde el servidor, así que la base queda cerrada al público.
3. `npm install` y `npm run dev`.

En el hosting, cargar `FIREBASE_DATABASE_URL`, `FIREBASE_SERVICE_ACCOUNT`, `ROOT_USUARIO`, `ROOT_CLAVE` y `NEXT_PUBLIC_SITE_URL`. Esta última define a dónde apuntan los QR.

## App en el celular

Hay tres apps para instalar, cada una con su nombre: `/empleados`, `/pacientes` y `/panel` (se definen en `src/lib/instalable.js`). El botón "Instalar la app" está al pie de esas páginas. En iPhone no hay instalación automática y muestra los pasos. Sin conexión solo aparece un aviso (`public/sw.js`): no se guardan páginas ni respuestas en el equipo.

## Formularios en papel

Los PDF que se descargan están en `public/papel`. Si cambian las preguntas o la hoja: `npm run build && npm run papel` (usa el Chrome instalado). `npm test` avisa si quedaron viejos.

## Usuarios del panel

El super root es `ROOT_USUARIO` y `ROOT_CLAVE`: se cambia en las variables de entorno. Los administradores están en la base, en `usuarios`, con la clave cifrada (scrypt). Eliminar a uno o cambiarle la clave cierra sus sesiones en el momento.

## Anonimato

- No se guarda nombre, IP, navegador, fecha ni hora. El código de cada respuesta es al azar.
- Todos los usuarios del panel ven cada encuesta resuelta completa, con sus comentarios. En un área con poca gente, un comentario puede delatar a su autor.
- No agregar Google Analytics ni otro seguimiento: identifica navegadores.
- Como no se identifica a nadie, no se puede impedir que alguien responda dos veces.

## Pruebas

`npm test`
