# LiveChat — instrucciones para agentes

## Alcance (lo más importante)

- Este repo es **solo el frontend** (Vite + React). El backend es una API
  REST de Express + servidor WebSocket con `ws` que el dueño desarrolla
  **aparte y sin asistencia de IA**: no crear ni editar código de backend
  aquí, y no asumir que endpoint alguno existe hasta acordar el contrato.
- Tipo de app: mensajería instantánea estilo WhatsApp con tres tipos de
  conversación: **canal general** (único y obligatorio: todo usuario entra
  automáticamente al registrarse, nadie puede salir ni borrarlo), **grupos**
  (creados por un usuario con miembros elegidos) y **privados 1-1**
  (exactamente dos miembros).
- Estado real: scaffold de Vite sin implementar. `src/App.tsx` es todavía la
  plantilla por defecto (contador); no hay router, estado global, librería
  de datos ni tests instalados. Ver `README.md` para el MVP objetivo.
- `README.md` quedó desactualizado en dos puntos: backend (Express + `ws`,
  externo) y autenticación (Clerk) ya están decididos por el dueño. Ante
  conflicto, manda este archivo y el código.

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173 por defecto
npm run build      # tsc -b && vite build  → ejecutar antes de entregar cambios
npm run lint       # eslint .
```

- No hay script de tests: no inventar un comando de test.
- Probado con Node 22.20.0 / npm 11.6.1.

## Entrypoints y quirks del toolchain

- Entrada: `index.html` → `src/main.tsx` → `src/App.tsx`. CSS plano
  (`index.css`, `App.css`); no hay Tailwind ni CSS modules.
- `vite.config.ts` usa React Compiler vía `@rolldown/plugin-babel` +
  `reactCompilerPreset()`: no retirar el preset ni añadir otro plugin de
  React que duplique la compilación.
- TypeScript estricto en la práctica (`tsconfig.app.json`):
  `noUnusedLocals`/`noUnusedParameters` (el build falla con variables sin
  uso), `verbatimModuleSyntax` (usar `import type` para tipos) y
  `erasableSyntaxOnly` (nada de enums ni namespaces con runtime; usar uniones
  de literales).
- ESLint: `eslint.config.js` (js + tseslint recommended, react-hooks y
  react-refresh). `dist/` se ignora en lint y en `.gitignore`.
- `.gitignore` ignora `*.local` (cubre `.env.local`) pero **no** un `.env`
  pelado: antes de crear variables de entorno, usar `.env.local` y commitear
  solo un `.env.example` sin valores. Sin repo git en la fecha de creación
  de este archivo: verificar con `git status` antes de operar con git.

## Autenticación con Clerk (decidida, aún sin implementar)

- Clerk no está instalado y no existe ninguna env var todavía. Confirmar el
  paquete y la API vigentes en la doc de Clerk al implementarlo (no asumir
  nombres de paquetes/componentes de memoria).
- Clave publicable al frontend como `VITE_CLERK_PUBLISHABLE_KEY` (el prefijo
  `VITE_` es obligatorio en Vite). La secret key de Clerk **nunca** va al
  frontend.
- REST: token de sesión obtenido por petición (`getToken()`) como
  `Authorization: Bearer ...`; no persistir el token manualmente.
- WebSocket: el navegador no puede enviar cabecera `Authorization` al abrir
  un socket, así que el mecanismo (ticket efímero, subprotocolo, etc.) está
  **pendiente de acordar con el backend**; no asumir token en la query sin
  acordarlo. Pedir token fresco en cada reconexión.
- La identidad de cada usuario en la app sale del token verificado en el
  backend, nunca de un `userId` enviado por el cliente; Clerk y la BD
  propia del backend se enlazan por el ID de usuario de Clerk.

## Spec workflow

- User-invoked skills live in `.agents/skills/spec` and `.agents/skills/spec-impl`; they are hidden from the model and must be invoked explicitly.
- Specs belong in `specs/NN-slug.md` (currently `01-feed-home.md`). `spec-impl` only proceeds when the spec status means Approved and creates a `spec-NN-slug` branch.
- Acceptance criteria are verified by the project agent `.opencode/agents/spec-verify.md` (primary mode, vision model). It runs build/lint, checks the code against Context7 docs, captures Playwright screenshots in `.playwright-mcp/`, and only ticks checkboxes it could prove in that session. It never edits app code.
