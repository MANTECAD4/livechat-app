# SPEC 04 — Cliente API autenticado, perfil y gate de onboarding

> **Status:** Approved
> **Depends on:** SPEC 03
> **Date:** 2026-12-17
> **Objective:** Crear el cliente HTTP autenticado con Clerk, consultar `GET /api/users/me` y añadir los gates que redirigen a `/onboarding` sin perfil o a `/` si ya existe.

## Por qué existe este spec

SPEC 03 protege `/` solo con sesión de Clerk. LiveChat necesita saber si el usuario autenticado ya tiene perfil en la base de datos propia del backend antes de dejarlo entrar a la app. Esta spec introduce la primera llamada REST autenticada, obtiene el token con `getToken()` en cada petición, cachea el perfil con TanStack Query y concentra la decisión "tiene perfil" en guards de layout para que las futuras rutas del chat cuelguen de `RequireProfile`.

El contrato de backend se define aquí porque el backend es externo y no existe código suyo en este repo.

## Scope

**In:**

- Añadir `@tanstack/react-query` a `dependencies`.
- Crear `src/app/providers/query-provider.tsx` con `QueryProvider`: `QueryClient` estable (`useState`) y `retry: false` por defecto. Montarlo en `src/app/App.tsx` entre `ThemeProvider` y `ClerkAuthProvider`.
- Añadir `VITE_API_URL` a `src/config/env.ts` como `env.apiUrl`, obligatoria y sin barra final, y documentarla vacía en `.env.template`. El valor real se escribe en `.env`, que ya está ignorado por `.gitignore` (`.env*` salvo `.env.template`).
- Crear `src/lib/api-client.ts`, `src/lib/api-error.ts` y `apiRequest<T>`: construye `${env.apiUrl}${path}`, envía siempre `Authorization: Bearer <token>`, añade `Content-Type: application/json` cuando hay body y `Accept: application/json`, parsea JSON (`204` → `undefined`), y lanza `ApiError` con `status`, `message` y `errors` en respuestas no-2xx. Nunca persiste el token.
- Crear `src/features/profile/types/profile.ts` con `Profile`.
- Crear `src/features/profile/api/get-me.ts` con `meQueryKey(userId)`, `fetchMe(token)` (`GET /api/users/me` → `Profile | null`) y `useMeQuery()` usando `useAuth()` (`userId`, `getToken`). Query key `["me", userId]`, `enabled: Boolean(userId)`, `getToken()` dentro del `queryFn`; si devuelve `null`, lanza `ApiError(401, "Missing session token")`.
- Crear `src/features/auth/hooks/use-sign-out.ts` con `useSignOut()`: llama a `queryClient.clear()` y después a `useClerk().signOut({ redirectUrl: "/" })`. Actualizar `HomePage` para usarlo.
- Crear `src/features/profile/components/profile-load-error.tsx` con `ProfileLoadError({ onRetry })`: pantalla completa centrada con el texto "Could not load your profile.", botón "Retry" (`onRetry`) y botón "Sign out" (`useSignOut`).
- Crear `src/app/guards/require-profile.tsx` con `RequireProfile`.
- Crear `src/app/guards/redirect-if-profile-exists.tsx` con `RedirectIfProfileExists`.
- Crear `src/features/profile/components/onboarding-page.tsx` con el placeholder de esta spec: heading "Complete your profile" y texto "Profile setup is coming soon.".
- Reestructurar `src/app/router.tsx`: bajo `RequireAuth`, `/onboarding` cuelga de `RedirectIfProfileExists` y `/` (y futuras rutas) cuelga de `RequireProfile`. La rama `/auth` no cambia.

**Out of scope (for future specs):**

- Formulario de onboarding, inputs, validación y guardado con la API (SPEC 05).
- Subida o cambio real de foto de perfil.
- Página de ajustes o edición posterior del perfil.
- Rutas del chat distintas de `/`.
- Traducción de textos al español.
- Tests automatizados (el repo no tiene script de tests).
- Cambios en `src/app/providers/clerk-provider.tsx`, en el flujo de auth o en el backend.
- Editar SPEC 01, SPEC 02 o SPEC 03.

## Data model

```ts
// src/features/profile/types/profile.ts
type Profile = {
  id: string
  displayName: string
  username: string
  avatarUrl: string | null
}

// GET /api/users/me
// Header: Authorization: Bearer <token de Clerk>
// 200 application/json -> Profile | null
//   null = el usuario autenticado todavía no tiene perfil
// Cualquier otro estado -> error (ApiError)

type ApiErrorShape = {
  status: number
  message: string
  errors?: Record<string, string>
}
```

Contrato de error del cliente:

- `ApiError.message` sale del campo `message` del body si es string; si no, del campo `error` si es string; si no, `Request failed with status <status>`.
- `ApiError.errors` es el objeto `errors` del body si existe y es un objeto de strings.
- Si el body de error no es JSON, se ignora y se usan los fallbacks.

Estados de los gates:

| Estado de `useMeQuery()` | `RequireProfile` (rutas de la app, hoy `/`) | `RedirectIfProfileExists` (ruta `/onboarding`) |
| ------------------------ | ------------------------------------------- | ---------------------------------------------- |
| `isPending`              | `<SessionLoading />`                        | `<SessionLoading />`                           |
| `isError`                | `<ProfileLoadError onRetry={refetch} />`    | `<ProfileLoadError onRetry={refetch} />`       |
| `data === null`          | `<Navigate replace to="/onboarding" />`     | `<Outlet />` (`OnboardingPage` placeholder)    |
| `data` es `Profile`      | `<Outlet />` (`HomePage`)                   | `<Navigate replace to="/" />`                  |

Rutas resultantes:

| URL solicitada                       | Sin sesión                                            | Con sesión y `GET /api/users/me` → `null` | Con sesión y `GET /api/users/me` → `Profile` |
| ------------------------------------ | ----------------------------------------------------- | ----------------------------------------- | -------------------------------------------- |
| `/`                                  | redirige a `/auth/sign-in?redirect_url=%2F`           | redirige a `/onboarding`                  | `HomePage`                                   |
| `/onboarding`                        | redirige a `/auth/sign-in?redirect_url=%2Fonboarding` | `OnboardingPage` (placeholder)            | redirige a `/`                               |
| `/auth/sign-in/*`, `/auth/sign-up/*` | formulario de Clerk                                   | redirige a `/` y de ahí a `/onboarding`   | redirige a `/`                               |

## Implementation plan

1. **Dependencia y provider de consultas.** Instalar `@tanstack/react-query`, crear `src/app/providers/query-provider.tsx` exportando `QueryProvider` y montarlo en `src/app/App.tsx`. Manual: la app sigue cargando igual; `npm run build` y `npm run lint` pasan.
2. **Variable de entorno.** Añadir `VITE_API_URL=` a `.env.template`; en `src/config/env.ts` leer `import.meta.env.VITE_API_URL`, lanzar `Error("Missing VITE_API_URL in .env")` si falta y exportar `env.apiUrl` sin barra final. Añadir `VITE_API_URL=<url del backend>` a `.env` local. Manual: `npm run build` pasa con y sin la variable en el entorno de compilación.
3. **Cliente HTTP.** Crear `src/lib/api-client.ts` con `ApiError` y `apiRequest<T>(path, { token, method, body })` según el contrato. Manual: `npm run build` y `npm run lint` pasan.
4. **Tipos y consulta de perfil.** Crear `src/features/profile/types/profile.ts` y `src/features/profile/api/get-me.ts` con `meQueryKey`, `fetchMe` y `useMeQuery`. Manual: `npm run build` y `npm run lint` pasan.
5. **Cierre de sesión con limpieza de caché y error de perfil.** Crear `src/features/auth/hooks/use-sign-out.ts`; cambiar `HomePage` para usar `useSignOut()` manteniendo correo y botón "Sign out"; crear `src/features/profile/components/profile-load-error.tsx`. Manual: "Sign out" en `/` sigue llevando a `/auth/sign-in?redirect_url=%2F`.
6. **Gate de onboarding y placeholder.** Crear `src/app/guards/redirect-if-profile-exists.tsx` y sustituir el contenido de `src/features/profile/components/onboarding-page.tsx` por el placeholder ("Complete your profile" / "Profile setup is coming soon."). En `src/app/router.tsx`, añadir `/onboarding` bajo `RedirectIfProfileExists` dentro de `RequireAuth`; `/` sigue siendo hija directa de `RequireAuth` en este paso. Manual: con perfil, `/onboarding` redirige a `/`; sin perfil, `/onboarding` muestra el placeholder; si `/me` falla, muestra `ProfileLoadError`.
7. **Gate de perfil en rutas de la app.** Crear `src/app/guards/require-profile.tsx` y mover la ruta índice `HomePage` a una ruta hija de `RequireProfile`. Manual: sin perfil, `/` redirige a `/onboarding`; con perfil, `/` muestra `HomePage`; si `/me` falla, `/` muestra `ProfileLoadError` sin redirigir a onboarding.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] `package.json` incluye `@tanstack/react-query` en `dependencies`.
- [ ] `.env.template` contiene `VITE_API_URL=` sin valor y `.env` está ignorado por git.
- [ ] `src/config/env.ts` lanza un error que menciona `VITE_API_URL` si la variable falta, y `env.apiUrl` no termina en `/`.
- [ ] Cada `GET /api/users/me` enviado desde la app incluye `Authorization: Bearer <token>` y no se persiste ningún token en `localStorage` ni `sessionStorage`.
- [ ] `useMeQuery()` usa la clave `["me", userId]`, se deshabilita sin `userId` y pide el token con `getToken()` en cada ejecución del `queryFn`.
- [ ] Con sesión y `GET /api/users/me` → `200 null`, abrir `/` redirige a `/onboarding` y renderiza `OnboardingPage` con el título "Complete your profile".
- [ ] Con sesión y `GET /api/users/me` → `200 null`, abrir `/onboarding` no redirige y muestra "Complete your profile".
- [ ] Con sesión y `GET /api/users/me` → `200` con un `Profile`, abrir `/` renderiza `HomePage` con el correo principal y el botón "Sign out".
- [ ] Con sesión y `GET /api/users/me` → `200` con un `Profile`, abrir `/onboarding` redirige a `/`.
- [ ] Con sesión y sin perfil, abrir `/auth/sign-in` o `/auth/sign-up` termina en `/onboarding`; con perfil, termina en `/`.
- [ ] Mientras `GET /api/users/me` está en curso, `/` y `/onboarding` muestran "Loading session…" y no `HomePage`, el placeholder ni un formulario.
- [ ] Si `GET /api/users/me` falla por red, `401` o `500`, `/` y `/onboarding` muestran "Could not load your profile." con los botones "Retry" y "Sign out", sin redirigir a `/onboarding`.
- [ ] Pulsar "Retry" en `ProfileLoadError` repite `GET /api/users/me`; si la nueva respuesta es `200 null` estando en `/`, el navegador redirige a `/onboarding`.
- [ ] Pulsar "Sign out" en `ProfileLoadError` limpia la caché de TanStack Query, cierra la sesión y termina en `/auth/sign-in?redirect_url=%2F`.
- [ ] Tras cerrar sesión y volver a iniciar sesión con otro usuario en la misma pestaña, no se renderiza el perfil cacheado del usuario anterior.
- [ ] `HomePage` conserva el correo principal y el botón "Sign out", y usa `useSignOut()`.
- [ ] Sin sesión, `/` y `/onboarding` mantienen las redirecciones de SPEC 03 a `/auth/sign-in` con `redirect_url`.
- [ ] `src/app/router.tsx` declara `RequireProfile` como padre de la ruta índice y `RedirectIfProfileExists` como padre de `onboarding`.
- [ ] No se ha creado ni modificado código de backend, ni `clerk-provider.tsx`.

## Decisions

- **Sí:** dividir en SPEC 04 (cliente API + `/me` + gates) y SPEC 05 (formulario). El contrato y el gate se verifican de punta a punta antes de diseñar el formulario; una sola spec mezclaría transporte, routing y UI.
- **Sí:** TanStack Query en lugar de un contexto propio. Cachea `/me` entre gates, permite `setQueryData` tras guardar y sirve de base para el chat.
- **Sí:** `retry: false` en el `QueryClient`. El error se muestra al instante y el usuario decide con "Retry" en lugar de esperar reintentos ocultos.
- **Sí:** query key `["me", userId]` y `queryClient.clear()` en `useSignOut()`. Evita mostrar el perfil de un usuario a otro tras cerrar sesión sin recargar la página.
- **Sí:** `GET /api/users/me` → `200 null | Profile`. Un usuario sin perfil no es un error y `null` es la respuesta acordada con el backend.
- **Sí:** `useAuth().getToken()` dentro del `queryFn`. Obtiene un token fresco en cada petición y no requiere persistirlo.
- **Sí:** `apiRequest<T>` genérico en `src/lib/api-client.ts` con `ApiError`. Centraliza headers, parseo y errores para las siguientes features REST.
- **Sí:** `VITE_API_URL` obligatoria y documentada vacía en `.env.template`; el valor real va en `.env`. Llamada directa con CORS en el backend; sin proxy de Vite.
- **Sí:** separar `RequireProfile` de `RequireAuth`. Clerk sigue gestionando la sesión y el perfil se resuelve una sola vez para todas las rutas futuras.
- **Sí:** `RedirectIfProfileExists` envuelve `/onboarding`. Un usuario con perfil no vuelve al onboarding.
- **Sí:** `ProfileLoadError` con "Retry" y "Sign out" en lugar de redirigir a login o tratar el fallo como "sin perfil". Un error temporal del backend no debe parecer un usuario nuevo.
- **Sí:** reutilizar `SessionLoading` ("Loading session…") mientras carga `/me`. Evita un segundo indicador visual casi idéntico.
- **No:** `fetch` directo en componentes. Duplicaría headers y manejo de errores.
- **No:** guardar el token en estado, contexto o almacenamiento. Clerk lo entrega por petición.
- **No:** loaders de React Router para `/me`. El guard con TanStack Query comparte caché y actualización sin recargar la ruta.
- **No:** interpretar `401` o `404` como "sin perfil". El contrato solo usa `200 null` para la ausencia de perfil.
- **No:** tests automatizados. No hay runner en el repo.

## Risks

| Risk                                                                                                | Mitigation                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El backend aún no implementa `GET /api/users/me` o no tiene CORS para el origen de Vite             | El contrato queda fijado en esta spec; la verificación se hace con el backend local o interceptando la petición en Playwright. No se avanza sin la respuesta acordada. |
| La caché de TanStack Query muestra el perfil de un usuario a otro tras sign-out/sign-in sin recarga | Query key con `userId` y `queryClient.clear()` antes de `signOut`; hay criterio de aceptación específico.                                                              |
| `getToken()` devuelve `null` o la sesión expira                                                     | Se lanza `ApiError(401)`; el guard muestra `ProfileLoadError` con "Sign out" en lugar de tratar al usuario como sin perfil.                                            |
| Un fallo transitorio de red bloquea la entrada a la app                                             | `ProfileLoadError` ofrece "Retry" explícito y no redirige a `/onboarding`; se repite la petición con token fresco.                                                     |
| El backend devuelve `404` en vez de `200 null`                                                      | Se mostraría `ProfileLoadError`; el contrato está documentado y se verifica durante la implementación.                                                                 |

## What is **not** in this spec

- Formulario de onboarding, validación y guardado (SPEC 05).
- Subida o cambio real de foto de perfil.
- Edición posterior del perfil o página de ajustes.
- Rutas del chat.
- Traducción al español.
- Tests automatizados.
- Cambios en el backend, en `clerk-provider.tsx` o en el flujo de auth.
- Modificar SPEC 01, SPEC 02 o SPEC 03.

Cada uno de esos puntos, si se aborda, va en su propia spec.
