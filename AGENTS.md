# LiveChat — instrucciones para agentes

## Alcance (lo más importante)

- Este repo es **solo el frontend** (Vite + React 19 + TS). El backend es una API
  REST de Express + servidor WebSocket con `ws` que el dueño desarrolla
  **aparte y sin asistencia de IA**: no crear ni editar backend aquí, y no
  asumir endpoints nuevos. El contrato vivo está en las specs y en
  `src/features/*/api`: `GET/PUT /api/users/me`, `POST /api/users/check-username`.
- Tipo de app: mensajería instantánea estilo WhatsApp con tres tipos de
  conversación: **canal general** (único y obligatorio: todo usuario entra
  automáticamente al registrarse, nadie puede salir ni borrarlo), **grupos**
  (creados por un usuario con miembros elegidos) y **privados 1-1**
  (exactamente dos miembros).
- Implementado hoy: autenticación Clerk, guards de rutas, cliente API
  autenticado y onboarding de perfil. `HomePage` (`/`) es un placeholder con
  email y "Sign out"; el chat y las conversaciones del MVP aún no existen.
- `README.md` está desactualizado (estado y decisiones): backend Express + `ws`
  y auth Clerk ya están decididos e implementados en parte. Mandan el código,
  las specs y este archivo.
- `references/` contiene mockups HTML estáticos (light/dark) sin trackear; no se
  importan en la app ni entran en el build.

## Comandos

```bash
npm install
npm run dev        # Vite en http://localhost:5173 por defecto
npm run build      # tsc -b && vite build → verificación real de tipos; ejecutar antes de entregar
npm run lint       # eslint .
npm run format     # Prettier solo sobre **/*.{ts,tsx}
npm run preview    # sirve dist/
```

- `npm run typecheck` (`tsc --noEmit`) **no comprueba nada**: el `tsconfig.json`
  raíz tiene `"files": []` + project references. Usar `npm run build` o
  `npx tsc -b`.
- No hay script de tests: no inventar un comando de test. Verificado con Node
  22.20.0 / npm 11.6.1.

## Entorno, API y auth

- `src/config/env.ts` exige `VITE_CLERK_PUBLISHABLE_KEY` y `VITE_API_URL` al
  cargar el módulo (lanza error si faltan; quita la `/` final de `apiUrl`).
  Plantilla versionada: `.env.template`; valores reales en `.env` (`.gitignore`
  ignora `.env*` salvo `.env.template`). Algunas specs viejas dicen
  `.env.example`/`.env.local`, pero el código usa `.env.template`/`.env`.
- Todo REST pasa por `apiRequest<T>()` de `src/lib/api-client.ts` (axios); el
  interceptor pide un token fresco con `getToken()` de `@clerk/react` en cada
  petición y añade `Authorization: Bearer`, sin persistir el token. `204`
  devuelve `undefined`; los no-2xx se normalizan a `ApiError` entendiendo el
  error del backend `{ ok: false, error: { title, message, code, details } }`.
- La identidad sale del token verificado en el backend, nunca de un `userId`
  enviado por el cliente. Excepción del contrato actual: `PUT /api/users/me`
  incluye `email` tomado del primer `emailAddresses` de Clerk (ver
  `useOnboarding`).
- Datos remotos con TanStack Query (`QueryClient` con `retry: false`); las
  consultas/mutaciones viven en `src/features/<feature>/api/`. `useSignOut`
  limpia la caché con `queryClient.clear()` antes de `signOut`.
- Clerk: `@clerk/react` v6 + `@clerk/ui` (tema `shadcn`). En
  `src/app/providers/clerk-provider.tsx`, `routerPush`/`routerReplace` usan
  `router.navigate`; rutas `/auth/sign-in/*` y `/auth/sign-up/*`, catch-all a
  sign-in, `redirect_url` interno validado.
- `src/index.css` debe conservar `@layer theme, base, clerk, components, utilities;`
  antes de `@import "tailwindcss"` y `@import "@clerk/ui/themes/shadcn.css"`
  para que el tema de Clerk tenga prioridad correcta. `src/app/index.css` es un
  duplicado sin usar: editar siempre `src/index.css`.
- WebSocket: el navegador no puede enviar `Authorization` al abrir el socket; el
  mecanismo (ticket efímero, subprotocolo, etc.) está **pendiente de acordar con
  el backend**. No meter el token en la query sin acordarlo ni reutilizar tokens
  cacheados: pedir token fresco en cada reconexión.

## Entrypoints, routing y UI

- Entrada: `index.html` → `src/main.tsx` → `src/app/App.tsx`, que anida
  `ThemeProvider` > `QueryProvider` > `ClerkAuthProvider` > `RouterProvider`.
- Router: `react-router` v7 (`createBrowserRouter`) en `src/app/router.tsx`.
  Guards en `src/app/guards/`: `RequireAuth` (sin sesión → `/auth/sign-in` con
  `redirect_url`), `RequireProfile` (perfil `null` → `/onboarding`; error →
  `ProfileLoadError`), `RedirectIfAuthenticated` y `RedirectIfProfileExists`.
  Las rutas futuras de la app deben colgar de `RequireProfile`.
- Alias `@/` → `src/` (definido en `vite.config.ts` y `tsconfig.*`). El build
  usa `@vitejs/plugin-react` + `@tailwindcss/vite`; no hay React Compiler.
- UI con Tailwind v4 (sin archivo de config; tokens en `src/index.css`) y
  shadcn/ui (`components.json`: estilo `base-nova`, Base UI `@base-ui/react` —
  no Radix, iconos `lucide-react`, componentes en `src/components/ui/`). Añadir
  componentes con `npx shadcn@latest add <nombre>` (hay MCP de shadcn en
  `opencode.json`). `cn` viene del paquete npm `cn` (`src/lib/utils.ts` lo
  reexporta); no instalar `clsx`/`tailwind-merge` ni cambiar el patrón.
- Código por features estilo bulletproof-react:
  `src/features/<feature>/{api,components,hooks,dtos,types,utils}`. `dtos/`
  contiene schemas Zod y tipos inferidos; `types/` los shapes de respuesta.
- Textos de UI y mensajes de error en inglés; specs y este archivo en español.
  No traducir la UI al español (fuera de alcance en las specs).
- Prettier: sin punto y coma, comillas dobles, `trailingComma: es5`, ancho 80 y
  `prettier-plugin-tailwindcss` (ordena clases en `cn`/`cva`).
- TypeScript estricto en la práctica (`tsconfig.app.json`): `noUnusedLocals` y
  `noUnusedParameters` (el build falla con variables sin uso),
  `verbatimModuleSyntax` (usar `import type`) y `erasableSyntaxOnly` (nada de
  enums ni namespaces con runtime; usar uniones de literales).
- ESLint (`eslint.config.js`): js + tseslint recommended, react-hooks y
  react-refresh con `react-refresh/only-export-components` desactivado.
  `dist/` se ignora en lint y en `.gitignore`.

## Spec workflow

- Skills invocadas por el usuario en `.agents/skills/spec` y
  `.agents/skills/spec-impl`: tienen `disable-model-invocation: true`, están
  ocultas al modelo y se invocan explícitamente (`/spec`, `/spec-impl NN-slug`).
- Las specs viven en `specs/NN-slug.md` (actualmente `01`–`05`: auth Clerk,
  guards, cliente API + gate de onboarding, formulario de perfil) y son el
  contrato de cada feature. El estado está en la cabecera de cada spec; solo se
  implementa si significa `Approved`.
- `specs/.spec-config.yml`: `AutoCreateBranch: true` (crea y cambia a
  `spec-NN-slug`) y `AutoCommitSteps: false` (no hacer commits salvo que el
  usuario lo pida). `spec-impl` implementa paso a paso con pausas.
- Agente verificador `.opencode/agents/spec-verify.md` (modo primary, modelo de
  visión): solo lee código, ejecuta build/lint, consulta Context7 y Playwright,
  y escribe únicamente los checkboxes de Acceptance criteria en `specs/*.md`.
  Nunca edita código de la app ni cambia el Status.
- `opencode.json` configura MCPs de `shadcn` y `playwright` (headless,
  aislado, salida en `.playwright-mcp/`, ignorado por git).
