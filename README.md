# Encuestas de la Clínica de la Unión

- `/empleados` y `/pacientes`: las dos pestañas públicas, cada una con sus encuestas. A estas direcciones apuntan los QR.
- `/panel`: entra el usuario root. Resultados, encuestas resueltas, formularios para imprimir y QR.

Las encuestas son datos: están en `src/lib/encuestas.js` y, la general, en `src/lib/general.js`. De ahí salen el formulario web, la hoja impresa, la validación y los resultados. No cambiar `slug` ni reordenar preguntas una vez que haya respuestas.

## Poner en marcha

1. Copiar `.env.example` a `.env.local` y completarlo.
2. En Firebase, Realtime Database > Reglas: publicar `database.rules.json`. La web escribe desde el servidor, así que la base queda cerrada al público.
3. `npm install` y `npm run dev`.

En el hosting, cargar `FIREBASE_DATABASE_URL`, `FIREBASE_SERVICE_ACCOUNT`, `ROOT_USUARIO`, `ROOT_CLAVE` y `NEXT_PUBLIC_SITE_URL`. Esta última define a dónde apuntan los QR.

## Anonimato

- No se guarda nombre, IP, navegador, fecha ni hora. El código de cada respuesta es al azar.
- Root ve cada encuesta resuelta completa, con sus comentarios. En un área con poca gente, un comentario puede delatar a su autor.
- No agregar Google Analytics ni otro seguimiento: identifica navegadores.
- Como no se identifica a nadie, no se puede impedir que alguien responda dos veces.

## Pruebas

`npm test`
