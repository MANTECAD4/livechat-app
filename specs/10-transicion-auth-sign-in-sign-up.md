# SPEC 10 — Transición animada entre sign in y sign up

> **Status:** Approved
> **Depends on:** SPEC 07, SPEC 09
> **Date:** 2026-12-31
> **Objective:** Animar el cambio entre `/auth/sign-in/*` y `/auth/sign-up/*` con una transición direccional de la tarjeta mediante View Transitions nativas, manteniendo el shell de auth montado y estático como layout de ruta.

## Por qué existe este spec

SPEC 09 monta `AuthShell` dentro de `SignInPage` y `SignUpPage`. Cada navegación entre `/auth/sign-in/*` y `/auth/sign-up/*` desmonta y vuelve a montar fondo, hero, cabecera, tarjeta y footer, y Clerk monta un componente nuevo, lo que produce un flashazo. Este spec mueve el shell al layout de ruta para que persista, deja en las páginas solo el componente de Clerk y añade una transición direccional de la tarjeta con la API nativa de View Transitions de React Router. No cambia el diseño visual de SPEC 09 ni los flujos de Clerk.

## Scope

**In:**

- Crear `src/features/auth/utils/auth-route.ts` con:
  - `AuthMode = "sign-in" | "sign-up"`.
  - `getAuthMode(pathname)`: devuelve `"sign-in"` si `pathname` es `/auth/sign-in` o empieza por `/auth/sign-in/`; `"sign-up"` si es `/auth/sign-up` o empieza por `/auth/sign-up/`; `null` en cualquier otro caso.
  - `getAuthTransitionDirection(fromPathname, toPathname)`: devuelve `"forward"` para `sign-in → sign-up`, `"backward"` para `sign-up → sign-in` y `null` en el resto de casos (mismo modo, rutas no auth o modo desconocido).
  - `supportsViewTransitions()`: devuelve `true` solo si `document.startViewTransition` es una función.
  - `prepareAuthTransition(fromPathname, toPathname)`: si hay dirección y el navegador soporta View Transitions, escribe `document.documentElement.dataset.authTransition = direction` y devuelve `true`; en caso contrario borra `document.documentElement.dataset.authTransition` y devuelve `false`.
- Mover el tipo `AuthMode` a `auth-route.ts`. `auth-shell.tsx` y `auth-card.tsx` lo importan desde ahí, y `auth-shell.tsx` mantiene `export type { AuthMode }` para no romper imports existentes.
- Cambiar `src/app/layouts/auth-layout.tsx`:
  - Leer `pathname` con `useLocation()` y calcular `mode = getAuthMode(pathname)`.
  - Si `mode` es `null`, renderizar solo `<Outlet />` sin shell (catch-all de `/auth/*`).
  - Si hay modo, renderizar `<AuthShell mode={mode}><Outlet /></AuthShell>`, sin `div` extra.
- Simplificar `src/features/auth/components/sign-in-page.tsx` y `src/features/auth/components/sign-up-page.tsx`:
  - Eliminar el wrapper `AuthShell` y su import.
  - Devolver únicamente `<SignIn routing="path" path="/auth/sign-in" appearance={clerkAuthAppearance} />` y `<SignUp routing="path" path="/auth/sign-up" appearance={clerkAuthAppearance} />`.
- Actualizar `src/features/auth/components/auth-shell.tsx`:
  - Mantener el diseño visual, las clases de tamaño, los textos y el foco visible existentes.
  - El `Link` del CTA superior pasa a `to={{ pathname: alternate.to, search: location.search, hash: location.hash }}` para conservar la query string y el hash al alternar de modo.
  - Añadir `viewTransition={supportsViewTransitions()}` y `className` con la clase `auth-switch`.
  - Añadir `onClick={() => prepareAuthTransition(location.pathname, alternate.to)}`.
- Actualizar `src/features/auth/components/auth-card.tsx`:
  - Añadir la clase `auth-card` al `div` raíz de la tarjeta.
  - No cambiar el resto de estilos, cabecera, píldora ni children.
- Actualizar `src/app/providers/clerk-provider.tsx`:
  - En `routerPush(to)`: resolver `targetPathname = new URL(to, window.location.href).pathname`; llamar a `prepareAuthTransition(router.state.location.pathname, targetPathname)`; navegar con `router.navigate(to, { viewTransition: animate })`.
  - En `routerReplace(to)`: misma lógica y `router.navigate(to, { replace: true, viewTransition: animate })`.
  - Conservar intactas el resto de props (`appearance`, `signInUrl`, `signUpUrl`, redirects, `localization`, etc.).
- Añadir en `src/index.css`, sin tocar `@layer theme, base, clerk, components, utilities;` ni el orden de `@import`:
  - `.auth-card { view-transition-name: auth-card; }` y `.auth-switch { view-transition-name: auth-switch; }`.
  - `::view-transition-old(root), ::view-transition-new(root) { animation: none; }` para que el shell sea estático.
  - Reglas direccionales para `html[data-auth-transition="forward"]` y `html[data-auth-transition="backward"]` sobre `::view-transition-old(auth-card)` y `::view-transition-new(auth-card)`.
  - Keyframes `auth-card-out-left`, `auth-card-in-right`, `auth-card-out-right` y `auth-card-in-left`, usando solo `opacity` y `transform`.
  - `forward`: la tarjeta vieja sale a la izquierda (`translateX(-32px) scale(0.98)`, opacidad 0) y la nueva entra desde la derecha (`translateX(32px) scale(0.98)`, opacidad 0 → centro). `backward`: la vieja sale a la derecha y la nueva entra desde la izquierda.
  - Duración: salida 200 ms con `ease-in`; entrada 240 ms con `cubic-bezier(0.22, 1, 0.36, 1)`; ambas con `fill-mode: both`.
  - `::view-transition-old(auth-switch), ::view-transition-new(auth-switch) { animation-duration: 160ms; }` para que el texto del CTA haga crossfade en su sitio.
  - Si no existe `data-auth-transition`, no se aplican reglas direccionales y el navegador usa su crossfade por defecto para `auth-card`.
  - `@media (prefers-reduced-motion: reduce)`: `animation: none` en los pseudo-elementos de `root`, `auth-card` y `auth-switch`.
- La UI y los textos nuevos o modificados siguen en inglés. No se añaden tokens, colores, valores hex ni dependencias.
- Verificación manual con Playwright en Chromium en ambos sentidos, incluida la vista móvil de 375 px y `prefers-reduced-motion: reduce`.

**Out of scope (for future specs):**

- Animar la navegación hacia atrás/adelante del navegador (`popstate`), los pasos internos de Clerk (OTP, verify email, factor, recuperar contraseña) o los redirects posteriores al login hacia `/` o `/onboarding`.
- Animar redirects de guards, el catch-all de `/auth/*` o cualquier ruta fuera de `/auth/sign-in/*` y `/auth/sign-up/*`.
- Instalar `framer-motion`, `motion` u otra dependencia de animación.
- Montar `<SignIn>` y `<SignUp>` a la vez en el DOM, crear formularios propios o cambiar el `routing="path"` de Clerk.
- Cambiar el diseño visual de SPEC 09, tokens `--auth-*`, `clerkAuthAppearance`, `clerkAuthLocalization`, textos, métodos de autenticación o redirects.
- Cambiar `router.tsx`, guards, `src/features/profile`, `src/lib/api-client.ts` o el backend.
- Traducir la UI al español o añadir tests automatizados (el repo no tiene runner).

## Data model

Esta feature no introduce datos persistidos, schemas Zod ni estado de React nuevo. Añade utilidades puras de ruta y un atributo imperativo en `<html>` para la dirección de la transición.

```ts
// src/features/auth/utils/auth-route.ts
export type AuthMode = "sign-in" | "sign-up"

export function getAuthMode(pathname: string): AuthMode | null

export function getAuthTransitionDirection(
  fromPathname: string,
  toPathname: string
): "forward" | "backward" | null

export function supportsViewTransitions(): boolean

export function prepareAuthTransition(
  fromPathname: string,
  toPathname: string
): boolean
```

Tabla de transiciones:

| Desde            | Hacia            | `data-auth-transition` | Tarjeta vieja       | Tarjeta nueva            |
| ---------------- | ---------------- | ---------------------- | ------------------- | ------------------------ |
| `/auth/sign-in*` | `/auth/sign-up*` | `forward`              | Sale a la izquierda | Entra desde la derecha   |
| `/auth/sign-up*` | `/auth/sign-in*` | `backward`             | Sale a la derecha   | Entra desde la izquierda |
| Mismo modo       | Mismo modo       | sin atributo           | Sin transición      | Sin transición           |
| Ruta no auth     | Cualquiera       | sin atributo           | Sin transición      | Sin transición           |
| Cualquiera       | Ruta no auth     | sin atributo           | Sin transición      | Sin transición           |

Nombres CSS y clases:

| Elemento              | Clase / pseudo-elemento           | `view-transition-name` |
| --------------------- | --------------------------------- | ---------------------- |
| Raíz de `AuthCard`    | `.auth-card`                      | `auth-card`            |
| `Link` CTA del header | `.auth-switch`                    | `auth-switch`          |
| Página (shell)        | `::view-transition-old/new(root)` | `root` (sin animación) |
| Atributo de dirección | `html[data-auth-transition]`      | `forward` / `backward` |

## Implementation plan

1. **Utilidades de ruta de auth.** Crear `src/features/auth/utils/auth-route.ts` con `AuthMode`, `getAuthMode`, `getAuthTransitionDirection`, `supportsViewTransitions` y `prepareAuthTransition`. Actualizar imports de `AuthMode` en `auth-shell.tsx` y `auth-card.tsx`, manteniendo el re-export en `auth-shell.tsx`. Manual: `npm run build` y `npm run lint` pasan; la UI de auth no cambia.
2. **Shell persistente en el layout.** Hacer que `AuthLayout` derive el modo con `getAuthMode` y renderice `AuthShell` con `<Outlet />`; si no hay modo, devolver solo `<Outlet />`. Quitar `AuthShell` de `sign-in-page.tsx` y `sign-up-page.tsx` dejando solo los componentes de Clerk. Manual: `npm run build` y `npm run lint` pasan; al navegar entre `/auth/sign-in` y `/auth/sign-up`, el fondo, el panel de marketing, el header, la tarjeta y el footer permanecen montados; solo cambia el contenido de la tarjeta y la píldora.
3. **CSS y nombres de View Transition.** Añadir `auth-card` al `div` raíz de `AuthCard`, `auth-switch` al `Link` del header, y en `src/index.css` los `view-transition-name`, la anulación de animación de `root`, los keyframes direccionales, la duración de `auth-switch` y la regla de `prefers-reduced-motion`. Manual: `npm run build` y `npm run lint` pasan; sin `viewTransition` activo no hay cambio visual y las reglas CSS existen.
4. **Activar la transición en CTA y ClerkProvider.** En `AuthShell`, apuntar el `Link` del header a `{ pathname: alternate.to, search: location.search, hash: location.hash }`, añadir `viewTransition` y `onClick` con `prepareAuthTransition`. En `ClerkProvider`, envolver `routerPush` y `routerReplace` para calcular `targetPathname`, llamar a `prepareAuthTransition` y pasar `viewTransition: animate`. Manual: `npm run build` y `npm run lint` pasan; el CTA y el enlace del footer de Clerk animan la tarjeta en ambos sentidos; el redirect a `/` o `/onboarding` y los pasos internos de Clerk no animan; la query `redirect_url` se conserva en el CTA.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Existe `src/features/auth/utils/auth-route.ts` exportando `AuthMode`, `getAuthMode`, `getAuthTransitionDirection`, `supportsViewTransitions` y `prepareAuthTransition`; `auth-shell.tsx` sigue exportando `AuthMode`.
- [ ] `getAuthMode("/auth/sign-in")`, `getAuthMode("/auth/sign-in/factor-one")` y `getAuthMode("/auth/sign-up/verify-email-address")` devuelven el modo correcto; `getAuthMode("/onboarding")` devuelve `null`.
- [ ] `getAuthTransitionDirection("/auth/sign-in", "/auth/sign-up")` devuelve `"forward"`, el inverso devuelve `"backward"`, y mismo modo o rutas no auth devuelven `null`.
- [ ] `prepareAuthTransition` escribe `data-auth-transition="forward"` o `"backward"` en `<html>` cuando hay cambio de modo soportado, borra el atributo cuando no lo hay y devuelve `false` si `document.startViewTransition` no existe.
- [ ] `AuthLayout` renderiza `<AuthShell mode={mode}><Outlet /></AuthShell>` para rutas de auth y `<Outlet />` sin shell cuando el pathname no es de auth.
- [ ] `SignInPage` y `SignUpPage` ya no importan ni renderizan `AuthShell`; solo renderizan `<SignIn>` y `<SignUp>` con sus props actuales.
- [ ] `AuthShell` y `AuthCard` siguen siendo componentes separados; `router.tsx` no cambia.
- [ ] En `/auth/sign-in?redirect_url=%2Fonboarding`, el CTA `Create account` navega a `/auth/sign-up?redirect_url=%2Fonboarding`; en sentido inverso, `Sign in` conserva la misma query.
- [ ] El CTA del header sigue siendo un `<a>` con foco visible de 3 px y offset de 2 px; su clase incluye `auth-switch` y su `viewTransition` es `true` cuando el navegador soporta la API.
- [ ] Al pulsar el CTA del header o el enlace de cambio de modo del footer de Clerk en Chromium, `html[data-auth-transition]` queda en `forward` o `backward` según la tabla de transiciones.
- [ ] `ClerkProvider` pasa `viewTransition: true` solo cuando el cambio es entre `/auth/sign-in*` y `/auth/sign-up*`; el redirect posterior al login hacia `/` o `/onboarding` no lleva `viewTransition` y no anima la tarjeta.
- [ ] Los pasos internos de Clerk (por ejemplo recuperar contraseña o verificación) navegan sin transición de tarjeta y conservan el shell montado.
- [ ] Al cambiar de modo, el fondo, el patrón de puntos, los anillos, el logo, el panel de marketing, el footer y la raíz de `AuthCard` conservan la misma identidad DOM; solo cambian el contenido de `Outlet`, la píldora y el texto del CTA.
- [ ] La raíz de `AuthCard` tiene `view-transition-name: auth-card` y el CTA del header `view-transition-name: auth-switch`; solo existe un elemento visible con cada nombre.
- [ ] En Chromium con View Transitions, `sign-in → sign-up` muestra la tarjeta vieja saliendo a la izquierda y la nueva entrando desde la derecha con fade y scale; `sign-up → sign-in` lo hace en sentido contrario.
- [ ] La salida de la tarjeta dura 200 ms y la entrada 240 ms; la transición del CTA dura 160 ms; `::view-transition-old(root)` y `::view-transition-new(root)` tienen `animation: none`.
- [ ] Con `prefers-reduced-motion: reduce`, `root`, `auth-card` y `auth-switch` tienen `animation: none` y el cambio de modo es instantáneo.
- [ ] En un navegador sin `document.startViewTransition`, la navegación entre modos funciona sin errores, el shell permanece montado y no se emite el warning de React Router por `viewTransition`.
- [ ] A 375 px el header está oculto, el enlace de Clerk del footer cambia de modo, la tarjeta y el footer quedan centrados y no aparece scroll horizontal durante ni después de la animación.
- [ ] En light y dark el aspecto de auth es idéntico al de SPEC 09 fuera de la animación; no se añaden tokens ni valores hex y las animaciones solo usan `opacity` y `transform`.
- [ ] `src/index.css` conserva `@layer theme, base, clerk, components, utilities;` antes de `@import "tailwindcss"` y `@import "@clerk/ui/themes/shadcn.css"`.
- [ ] `package.json` y `package-lock.json` no añaden dependencias.
- [ ] No se modifican `router.tsx`, guards, `clerk-appearance.ts`, `clerk-localization.ts`, features de profile/api, `src/lib/api-client.ts`, backend ni specs anteriores.
- [ ] Tras un sign in o sign up correcto, el destino sigue siendo `/` si el perfil existe y `/onboarding` si no existe.

## Decisions

- **Sí:** mover el shell persistente a `AuthLayout` y dejar `AuthShell` como componente presentacional. Elimina la causa raíz del flashazo sin duplicar markup.
- **Sí:** mantener `AuthLayout` y `AuthShell` como archivos separados con roles claros: routing frente a UI. `AuthLayout` calcula el modo y monta el shell con `Outlet`.
- **Sí:** View Transitions nativas de React Router 7 (`viewTransition` en `Link`/`navigate`) más CSS. Evita dependencias nuevas y ofrece crossfade real entre la tarjeta vieja y la nueva.
- **Sí:** slide direccional mediante `data-auth-transition="forward" | "backward"` en `<html>`. `sign-in → sign-up` mueve a la izquierda y el inverso a la derecha.
- **Sí:** animar solo el cambio de modo `sign-in ↔ sign-up`. Los pasos internos de Clerk y los redirects posteriores al login no animan la tarjeta, aunque conservan el shell persistente.
- **Sí:** conservar `search` y `hash` en el CTA del header. Corrige la pérdida de `redirect_url` al alternar de modo.
- **Sí:** el CTA del header usa `view-transition-name: auth-switch` con crossfade de 160 ms; el resto del shell queda estático con `root` sin animación.
- **Sí:** duraciones de 200 ms (salida) y 240 ms (entrada), `prefers-reduced-motion` desactiva todo y los navegadores sin soporte hacen un cambio instantáneo con el shell persistente.
- **Sí:** `prepareAuthTransition` concentra la dirección y la detección de soporte; `ClerkProvider` y el CTA comparten la misma lógica y no pasan `viewTransition` cuando la API no existe.
- **No:** `framer-motion` u otra librería de animación. Añade peso y estado extra para una animación que el navegador ya resuelve.
- **No:** una sola ruta con estado local en lugar de `/auth/sign-in/*` y `/auth/sign-up/*`. Se perderían el `routing="path"` de Clerk, los enlaces profundos y la semántica de rutas actual.
- **No:** montar `<SignIn>` y `<SignUp>` a la vez para precargar. Duplica formularios y campos, complica la accesibilidad y choca con el enrutado por path de Clerk.
- **No:** animar `popstate`, pasos internos de Clerk, redirects de guards o el catch-all de `/auth/*`.
- **No:** cambiar flujos, validación, métodos de Clerk, apariencia, localización, guards, backend, tests automatizados o dependencias.

## Risks

| Risk                                                                                     | Mitigation                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La snapshot nueva de View Transitions se captura antes de que Clerk termine de montar    | Se verifica con Playwright en ambos sentidos y desde carga inicial. Si aparece una tarjeta vacía durante la animación, se pasa a `<SignIn>` y `<SignUp>` un `fallback` con la silueta del formulario para que la snapshot nueva muestre una silueta con la misma altura y no un hueco. |
| Un navegador sin `document.startViewTransition` recibe el warning de React Router        | `supportsViewTransitions()` y `prepareAuthTransition()` devuelven `false`; el `Link` y `ClerkProvider` no pasan `viewTransition` en ese caso y la navegación sigue siendo instantánea.                                                                                                 |
| El atributo `data-auth-transition` queda obsoleto tras una navegación que no anima       | `prepareAuthTransition` borra el atributo cuando no hay cambio de modo; sin atributo las reglas direccionales no aplican y el navegador usa su crossfade por defecto.                                                                                                                  |
| Las alturas de las tarjetas de sign in y sign up difieren y el footer cambia de posición | La columna sigue centrando la tarjeta y el shell tiene `overflow-hidden`; se verifica en Playwright a 1440 px y 375 px. Si el salto es visible, se reserva una altura mínima en la zona de la tarjeta sin cambiar su diseño visual.                                                    |
| Duplicar `view-transition-name` si en el futuro se montan dos `AuthCard`                 | Solo existe una `AuthCard` en el layout; el CTA del header está oculto en móvil y es el único `auth-switch`. Se comprueba en Playwright que hay exactamente un elemento visible de cada nombre.                                                                                        |
| Las reglas nuevas en `src/index.css` alteran capas o tokens existentes                   | Se añaden al final del archivo, fuera de `@layer`, sin tocar imports ni tokens. `npm run build` y `npm run lint` pasan y se revisa que onboarding y el resto de pantallas no cambian.                                                                                                  |
| Mover `AuthMode` a una utilidad rompe imports existentes                                 | `auth-shell.tsx` re-exporta el tipo y `auth-card.tsx` lo importa desde la utilidad; `npm run build` verifica todos los imports con `verbatimModuleSyntax`.                                                                                                                             |
| Un clic rápido en ambos sentidos interrumpe una transición en curso                      | React Router resuelve la última navegación y descarta la transición anterior; el atributo se sobrescribe antes de cada clic. Se prueba con doble clic rápido en Playwright y se verifica que la URL final y el modo coinciden.                                                         |

## What is **not** in this spec

- Animar `popstate`, los pasos internos de Clerk, los redirects de guards, el catch-all de `/auth/*` o el redirect posterior al login.
- Instalar `framer-motion`, `motion` u otra dependencia de animación.
- Montar `<SignIn>` y `<SignUp>` simultáneamente o crear formularios propios.
- Cambiar el diseño visual de SPEC 09, tokens `--auth-*`, apariencia, localización, textos o flujos de Clerk.
- Cambiar `router.tsx`, guards, `src/features/profile`, `src/lib/api-client.ts` o el backend.
- Traducir la UI al español o añadir tests automatizados.

Cada uno de esos puntos, si se aborda, va en su propia spec.
