# SPEC 03 — Guard de rutas con Clerk

> **Status:** Approved
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-16
> **Objective:** Proteger con guards de layout route las rutas que requieren sesión y bloquear `/auth/*` para usuarios ya autenticados, devolviendo al usuario a la ruta original tras iniciar sesión.

## Por qué existe este spec

SPEC 01 y SPEC 02 dejaron todas las rutas públicas: `/` muestra su propio estado sin sesión y `/auth/*` sigue siendo accesible con una sesión activa. Esta spec concentra la regla de acceso en dos guards de layout route para que las futuras rutas del chat se protejan colgándolas de un padre común, sin repetir condiciones en cada página.

El retorno a la ruta original usa el query param `redirect_url` que Clerk ya lee y prioriza sobre `signInFallbackRedirectUrl`/`signUpFallbackRedirectUrl`, por lo que `clerk-provider.tsx` no cambia.

## Scope

**In:**

- Crear `src/app/guards/session-loading.tsx` con `SessionLoading` (texto "Loading session…" centrado a pantalla completa).
- Crear `src/app/guards/require-auth.tsx` con `RequireAuth`: muestra `SessionLoading` mientras `isLoaded === false`, redirige a `/auth/sign-in?redirect_url=<ruta actual>` sin sesión y renderiza `<Outlet />` con sesión.
- Crear `src/app/guards/redirect-if-authenticated.tsx` con `RedirectIfAuthenticated`: muestra `SessionLoading` mientras `isLoaded === false`, redirige a un `redirect_url` interno válido o `/` con sesión y renderiza `<Outlet />` sin sesión.
- Reestructurar `src/app/router.tsx`: `/` pasa a ser hija índice de una ruta padre con `Component: RequireAuth`; toda la rama `/auth` (sign-in, sign-up y catch-all) pasa a ser hija de una ruta padre con `Component: RedirectIfAuthenticated`.
- Construir `redirect_url` con `pathname + search + hash` de la ruta protegida solicitada.
- Validar en `RedirectIfAuthenticated` que `redirect_url` sea del mismo origen antes de navegar; si falta o es inválido, usar `/`.
- Eliminar de `src/features/auth/components/home-page.tsx` los estados de carga y sin sesión; conservar el correo principal y el botón "Sign out".

**Out of scope (for future specs):**

- Rutas del chat (lista de conversaciones, vista de chat) y cualquier otra ruta protegida distinta de `/`.
- Guards por roles o permisos (RBAC/PBAC).
- Spinner o pantalla de carga con marca.
- Traducción de textos ("Loading session…", "Sign out") al español.
- Persistencia de la ruta original fuera del query param de Clerk (sin `localStorage`/`sessionStorage`).
- Tests automatizados (el repo no tiene script de tests).
- `UserButton`, `UserProfile`, `getToken()` para REST/WebSocket.
- Cambios en `src/app/providers/clerk-provider.tsx`, `src/config/env.ts`, dependencias o backend.
- Editar SPEC 01 o SPEC 02.

## Data model

Esta feature no introduce estructuras de datos ni persistencia nuevas. Consume el estado de sesión de Clerk (`useAuth().isLoaded`, `useAuth().isSignedIn`, `useUser().user`) y define un contrato de URL:

```ts
// Query param presente en /auth/sign-in y /auth/sign-up
type AuthRedirectQuery = {
  redirect_url?: string // ruta interna: pathname + search + hash; p. ej. "/" o "/chat/123?tab=info"
}
```

Estados de cada guard:

| Condición de sesión    | `RequireAuth` (rutas protegidas, hoy `/`)                           | `RedirectIfAuthenticated` (rama `/auth/*`)                               |
| ---------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `isLoaded === false`   | `<SessionLoading />`                                                | `<SessionLoading />`                                                     |
| `isSignedIn === false` | `<Navigate replace />` a `/auth/sign-in?redirect_url=<ruta actual>` | `<Outlet />` (muestra `AuthLayout` y la página de auth)                  |
| `isSignedIn === true`  | `<Outlet />` (muestra la página protegida)                          | `<Navigate replace />` a `redirect_url` interno válido, o `/` si no vale |

Rutas resultantes:

| URL solicitada                   | Sin sesión                                  | Con sesión                  |
| -------------------------------- | ------------------------------------------- | --------------------------- |
| `/`                              | redirige a `/auth/sign-in?redirect_url=%2F` | `HomePage`                  |
| `/auth/sign-in/*`                | `SignInPage`                                | `redirect_url` válido o `/` |
| `/auth/sign-up/*`                | `SignUpPage`                                | `redirect_url` válido o `/` |
| `/auth/*` (resto, `/auth/login`) | redirige a `/auth/sign-in`                  | `redirect_url` válido o `/` |

## Implementation plan

1. **`SessionLoading`.** Crear `src/app/guards/session-loading.tsx` exportando `SessionLoading`, que renderiza `<div className="flex min-h-screen items-center justify-center p-4">Loading session…</div>`. `npm run build` y `npm run lint` siguen pasando aunque todavía no se use.
2. **`RequireAuth` y protección de `/`.** Crear `src/app/guards/require-auth.tsx`: leer `useAuth()` y `useLocation()`; si `!isLoaded` devolver `<SessionLoading />`; si `!isSignedIn`, construir `createSearchParams({ redirect_url: location.pathname + location.search + location.hash })` y devolver `<Navigate replace to={`/auth/sign-in?${params}`} />`; con sesión, `<Outlet />`. En `src/app/router.tsx`, declarar una ruta padre sin `path` con `Component: RequireAuth` cuya única hija sea `{ index: true, Component: HomePage }`. Manual: sin sesión, `/` redirige a `/auth/sign-in?redirect_url=%2F`; con sesión, `/` sigue mostrando correo y "Sign out".
3. **Bloqueo de `/auth/*` con sesión.** Crear `src/app/guards/redirect-if-authenticated.tsx`: leer `useAuth()` y `useSearchParams()`; si `!isLoaded` devolver `<SessionLoading />`; si `isSignedIn`, resolver un `redirect_url` con una función local no exportada que, si falta o `new URL(value, window.location.origin)` tiene otro `origin`, devuelva `/`, y si no, `pathname + search + hash`, y renderizar `<Navigate replace to={destino} />`; sin sesión, `<Outlet />`. En `src/app/router.tsx`, mover la rama `/auth` (`AuthLayout` con `sign-in/*`, `sign-up/*` y catch-all) a una ruta padre sin `path` con `Component: RedirectIfAuthenticated`. Manual: con sesión, `/auth/sign-in`, `/auth/sign-up` y `/auth/login` aterrizan en `/`; sin sesión siguen renderizando el formulario correspondiente.
4. **`HomePage` asume sesión.** En `src/features/auth/components/home-page.tsx`, eliminar el early return de `!isLoaded` y el bloque `!isSignedIn` (mensaje y enlace a login). Mantener `const { user } = useUser()`, `if (!user) return null` solo para estrechar el tipo, el correo principal y el botón "Sign out" con `signOut({ redirectUrl: "/" })`. Manual: iniciar sesión, recargar `/`, cerrar sesión y comprobar que el guard lleva a `/auth/sign-in?redirect_url=%2F`.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Sin sesión, abrir `/` redirige a `/auth/sign-in?redirect_url=%2F` y muestra el formulario de login.
- [ ] Mientras Clerk no ha cargado (`isLoaded === false`), `/` y `/auth/*` muestran "Loading session…" centrado en pantalla completa en lugar de `HomePage` o el formulario.
- [ ] Sin sesión, `/auth/sign-in` y `/auth/sign-up` renderizan sus formularios respectivos sin redirecciones adicionales.
- [ ] Sin sesión, `/auth/login` y cualquier otra ruta `/auth/<algo>` redirigen a `/auth/sign-in`.
- [ ] Al completar el login iniciado en `/auth/sign-in?redirect_url=%2F`, el navegador aterriza en `/` y muestra el correo principal y el botón "Sign out".
- [ ] Desde `/auth/sign-in?redirect_url=%2F`, el enlace "Don't have an account? Sign up" navega a `/auth/sign-up?redirect_url=%2F`.
- [ ] Al completar el registro iniciado con `redirect_url=%2F`, el navegador aterriza en `/`.
- [ ] Con sesión activa, abrir `/auth/sign-in`, `/auth/sign-up` o `/auth/login` redirige a `/` sin renderizar el formulario de Clerk.
- [ ] Con sesión activa, abrir `/auth/sign-in?redirect_url=%2F` aterriza en `/`.
- [ ] Con sesión activa, abrir `/auth/sign-in?redirect_url=https%3A%2F%2Fexample.com` aterriza en `/` y no navega a `example.com`.
- [ ] Recargar `/` con sesión activa mantiene la sesión y muestra el correo principal.
- [ ] Al pulsar "Sign out" en `/`, la sesión termina y el navegador termina en `/auth/sign-in?redirect_url=%2F`.
- [ ] `src/features/auth/components/home-page.tsx` ya no contiene los textos "Loading session…" ni "You are not signed in.".
- [ ] `src/app/router.tsx` declara `RequireAuth` como padre de la ruta índice y `RedirectIfAuthenticated` como padre de la rama `/auth`.
- [ ] `src/app/providers/clerk-provider.tsx` y `package.json` no tienen cambios.

## Decisions

- **Sí:** guards como layout routes sin `path` con `<Outlet />`. Se reutilizan para las futuras rutas del chat (basta colgarlas de `RequireAuth`) y no acoplan la condición de sesión a cada página.
- **Sí:** `<Navigate replace />` declarativo en ambos guards en lugar de `<RedirectToSignIn />`. `RedirectToSignIn` redirige dentro de un `useEffect`, no bloquea usuarios autenticados y no permite construir el `redirect_url` explícitamente; `<Navigate>` redirige de forma síncrona con el render.
- **Sí:** query param `redirect_url` en lugar de state del router o almacenamiento local. Es el parámetro estándar que `<SignIn>`/`<SignUp>` leen, y Clerk le da prioridad sobre `signInFallbackRedirectUrl`/`signUpFallbackRedirectUrl` (`RedirectUrls.#getRedirectUrl`), así que `clerk-provider.tsx` no se toca.
- **Sí:** incluir `redirect_url` también cuando la ruta pedida es `/`. Evita un caso especial y deja el mecanismo visible y verificable desde el primer flujo.
- **Sí:** `RedirectIfAuthenticated` respeta un `redirect_url` interno válido antes de caer a `/`. Al activarse la sesión, este guard y la navegación propia de Clerk pueden competir por redirigir; ambos usan el mismo `redirect_url` validado, así que se conserva el destino original gane quien gane.
- **Sí:** validar `redirect_url` con `new URL(value, window.location.origin)` y exigir el mismo origen. Suma defensa en profundidad frente a open redirect si alguien manipula la URL de login (Clerk también filtra orígenes permitidos).
- **Sí:** `SessionLoading` compartido con el texto existente "Loading session…". Evita duplicar el markup de carga entre guards y el flash de contenido antes de que Clerk resuelva la sesión.
- **Sí:** eliminar de `HomePage` los estados de carga y sin sesión. El guard ya garantiza la sesión; `if (!user) return null` se queda solo para estrechar el tipo de `useUser()`, no como UI.
- **Sí:** mantener `signOut({ redirectUrl: "/" })`. El guard de `/` se encarga de llevar a `/auth/sign-in?redirect_url=%2F`, y al volver a iniciar sesión se regresa a `/`.
- **Sí:** bloquear toda la rama `/auth/*`, incluido el catch-all, con una única regla. Con sesión activa todas las rutas de auth aterrizan en `/` o en el `redirect_url` seguro, sin subcasos por página.
- **No:** `react-query-auth`, Zustand o un contexto de auth propio. Clerk ya expone `useAuth`/`useUser` y los guards son componentes mínimos.
- **No:** `<Show>` de Clerk dentro de los guards. Devuelve `null` mientras `isLoaded === false` y no permite mostrar `SessionLoading` centrado ni construir el redirect con la misma claridad que `<Navigate>`.
- **No:** spinner con `lucide-react`. El estado dura milisegundos y el texto ya existente es consistente con el resto de estados de carga.
- **No:** conservar el branch "You are not signed in" en `HomePage` como fallback. Sería UI inalcanzable tras el guard.
- **No:** tests automatizados. No hay runner en el repo; la verificación es build, lint y navegación manual/Playwright del agente verificador.

## Risks

| Risk                                                                                       | Mitigation                                                                                                                                                          |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El redirect propio de Clerk tras login/sign-up compite con el guard al activarse la sesión | Ambos resuelven al mismo `redirect_url` validado; el guard solo cae a `/` si falta o es inválido.                                                                   |
| `redirect_url` manipulado para redirigir a un dominio externo                              | Clerk descarta orígenes no permitidos y `RedirectIfAuthenticated` valida `origin` con `new URL` antes de navegar; fallback `/`.                                     |
| Parpadeo de `HomePage` o del formulario de login antes de conocer la sesión                | Ambos guards renderizan `SessionLoading` mientras `isLoaded === false` y nunca montan el `<Outlet />` antes de tiempo.                                              |
| Pérdida de `redirect_url` al saltar entre sign-in y sign-up                                | Clerk preserva `redirect_url` al construir las URLs de sign-in/sign-up (`getPreservedSearchParams` de `RedirectUrls`); se comprueba en los criterios de aceptación. |
| `redirect_url` apunta a otra ruta `/auth/*`                                                | El guard de auth vuelve a evaluar el destino y converge a `/`; no hay ciclo porque `Navigate` no añade `redirect_url` de vuelta.                                    |

## What is **not** in this spec

- Rutas del chat y cualquier ruta protegida distinta de `/`.
- Guards por roles o permisos.
- Traducción al español de textos de Clerk o propios.
- Spinner o pantalla de carga con marca.
- Persistencia de la ruta original fuera del query param.
- Tests automatizados.
- `UserButton`, perfil de usuario o `getToken()` para REST/WebSocket.
- Cambios en `clerk-provider.tsx`, `env.ts`, dependencias o backend.
- Modificar SPEC 01 o SPEC 02.

Cada uno de esos puntos, si se aborda, va en su propia spec.
