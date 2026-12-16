# SPEC 02 — Vista de sign in con Clerk UI

> **Status:** Approved
> **Depends on:** SPEC 01
> **Date:** 2026-12-16
> **Objective:** Añadir la vista de login en `/auth/sign-in/*` con el componente `SignIn` de Clerk y un indicador de sesión en `/` que permita verificar el flujo completo.

## Por qué existe este spec

SPEC 01 dejó `/auth/login` como placeholder y el enlace "Sign in" del formulario de registro apuntando a esa ruta vacía. Esta spec completa el par de autenticación con el componente prebuilt `SignIn`, reutiliza el tema `shadcn` ya configurado y añade un indicador mínimo en `/` para comprobar que la sesión se crea y se destruye. La ruta pasa de `/auth/login` a `/auth/sign-in` para emparejarla con `/auth/sign-up`.

## Scope

**In:**

- Crear `src/features/auth/components/sign-in-page.tsx` con `<SignIn routing="path" path="/auth/sign-in" />` dentro del mismo contenedor centrado que `SignUpPage`.
- Registrar la ruta `/auth/sign-in/*` (splat) en `src/app/router.tsx` y eliminar el placeholder `LoginPage`.
- Redirigir el catch-all `/auth/*` (incluida `/auth/login`) a `/auth/sign-in`.
- Cambiar `signInUrl` a `/auth/sign-in` en `src/app/providers/clerk-provider.tsx`.
- Crear `src/features/auth/components/home-page.tsx` como página temporal de `/` con tres estados: cargando, con sesión y sin sesión.
- Mostrar `user.primaryEmailAddress?.emailAddress` y un botón "Sign out" cuando hay sesión; el botón llama a `signOut({ redirectUrl: "/" })`.
- Mostrar un mensaje y un enlace a `/auth/sign-in` cuando no hay sesión.
- Sustituir el `HomePage` inline de `src/app/router.tsx` por el nuevo componente.
- Mantener `signInFallbackRedirectUrl="/"` para que el login termine en `/`.

**Out of scope (for future specs):**

- Protección de rutas y redirección automática de usuarios autenticados fuera de `/auth/*`.
- Localización al español de Clerk (`@clerk/localizations`).
- Obtención de token (`getToken()`) para REST o WebSocket.
- `UserButton`, `UserProfile`, gestión de cuenta o cierre de sesión desde otras páginas.
- Configuración de métodos de login u OAuth (se gestiona en el dashboard de Clerk).
- Cualquier cambio de backend.
- Edición de SPEC 01; sus referencias a `/auth/login` quedan superadas por esta spec.

## Data model

Esta feature no introduce estructuras de datos propias ni persistencia. Solo consume el estado de sesión que Clerk ya mantiene:

```ts
// Estados consumidos de useUser() en src/features/auth/components/home-page.tsx
isLoaded: boolean
isSignedIn: boolean | undefined
user.primaryEmailAddress?.emailAddress: string | undefined
```

Rutas afectadas:

| Ruta              | Componente   | Comportamiento                                                        |
| ----------------- | ------------ | --------------------------------------------------------------------- |
| `/`               | `HomePage`   | Indicador de sesión: correo y "Sign out", o mensaje y enlace a login. |
| `/auth/sign-in/*` | `SignInPage` | Renderiza `<SignIn />` en todos los subpasos.                         |
| `/auth/sign-up/*` | `SignUpPage` | Sin cambios; su enlace "Sign in" usa el nuevo `signInUrl`.            |
| `/auth/*` (resto) | redirect     | `<Navigate to="/auth/sign-in" />` (incluye `/auth/login`).            |

## Implementation plan

1. **Página de sign in.** Crear `src/features/auth/components/sign-in-page.tsx` exportando `SignInPage` con `<SignIn routing="path" path="/auth/sign-in" />` dentro de `div className="flex min-h-screen items-center justify-center p-4"`. Manual: `npm run build` sigue pasando aunque el componente aún no esté montado.
2. **Ruta de sign in.** En `src/app/router.tsx`, eliminar `LoginPage`, importar `SignInPage` y cambiar la hija `login` por `sign-in/*` con `Component: SignInPage`; apuntar el catch-all de `/auth/*` a `/auth/sign-in`. Manual: abrir `/auth/sign-in` y ver la tarjeta de Clerk; abrir `/auth/login` y comprobar el redirect.
3. **URL de sign in en Clerk.** En `src/app/providers/clerk-provider.tsx` cambiar `signInUrl` a `/auth/sign-in`. Manual: desde `/auth/sign-up`, el enlace "Already have an account? Sign in" navega a `/auth/sign-in` sin recargar la página.
4. **Home con estado de sesión.** Crear `src/features/auth/components/home-page.tsx` usando `useUser()` de `@clerk/react`: mientras `!isLoaded` renderiza "Loading session…"; con sesión, el correo principal; sin sesión, un mensaje y un `<Link to="/auth/sign-in">Sign in</Link>` de `react-router`. Sustituir el `HomePage` inline de `src/app/router.tsx` por este componente. Manual: iniciar sesión y ver el correo en `/`.
5. **Cerrar sesión.** En `home-page.tsx`, añadir un `Button` de `src/components/ui/button.tsx` que llame a `useClerk().signOut({ redirectUrl: "/" })`. Manual: pulsar "Sign out", seguir en `/` y ver el estado sin sesión.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] `/auth/sign-in` renderiza el formulario de login de Clerk centrado vertical y horizontalmente.
- [ ] Recargar directamente una subruta `/auth/sign-in/...` renderiza el paso correspondiente en lugar de redirigir a la raíz de login.
- [ ] `/auth/login` redirige a `/auth/sign-in`.
- [ ] El enlace "Don't have an account? Sign up" del formulario de login navega a `/auth/sign-up`.
- [ ] El enlace "Already have an account? Sign in" del formulario de registro navega a `/auth/sign-in`.
- [ ] Al completar el login, el navegador redirige a `/`.
- [ ] En `/` con sesión activa se muestra el correo principal del usuario y un botón "Sign out".
- [ ] Al pulsar "Sign out", la sesión termina y la URL sigue siendo `/`.
- [ ] En `/` sin sesión se muestra un mensaje y un enlace a `/auth/sign-in`.
- [ ] Mientras `isLoaded` es `false`, `/` no muestra el estado de "sin sesión".
- [ ] Recargar `/` con sesión activa mantiene la sesión y muestra el correo.
- [ ] El formulario de sign up sigue completando el registro y redirigiendo a `/`.
- [ ] La UI de Clerk sigue en inglés; `@clerk/localizations` no está instalado.
- [ ] No se persiste ningún token manualmente en el cliente.

## Decisions

- **Sí:** `<SignIn />` prebuilt de Clerk. Misma razón que SPEC 01: menos código que mantener y estilos `shadcn` ya configurados.
- **Sí:** `routing="path"` con ruta splat `/auth/sign-in/*`. Los subpasos de Clerk (verificación, recuperar contraseña, restablecer) tienen URL propia y sobreviven a un refresh.
- **Sí:** `/auth/sign-in` en lugar de `/auth/login`. Empareja con `/auth/sign-up` y elimina la ambigüedad entre "login" y "sign in"; las menciones a `/auth/login` en SPEC 01 quedan superadas.
- **Sí:** actualizar `signInUrl` en `ClerkProvider`. Es el único lugar donde se define la URL de login y alimenta los enlaces internos de Clerk.
- **Sí:** `HomePage` temporal en `src/features/auth/components/home-page.tsx`. Consume estado de sesión de Clerk y se moverá cuando exista la home real del chat.
- **Sí:** `useClerk().signOut({ redirectUrl: "/" })` con el `Button` de shadcn. Control explícito del destino tras cerrar sesión y estilo consistente con el resto de la app.
- **Sí:** textos del indicador en inglés ("Sign out", "Sign in", "Loading session…"). Evita mezclar idiomas con la UI de Clerk; la traducción completa va en su propia spec de i18n.
- **Sí:** mostrar el correo principal en lugar del nombre. `primaryEmailAddress` siempre existe en cuentas de Clerk y no requiere fallback.
- **No:** protección de rutas o redirección de usuarios autenticados. SPEC 01 ya lo pospuso y merece su propia spec.
- **No:** `UserButton` o `UserProfile`. El indicador mínimo basta para verificar el flujo.
- **No:** editar SPEC 01. Se deja constancia aquí de que `/auth/login` pasa a `/auth/sign-in`.
- **No:** `getToken()` para API o WebSocket. Depende de acordar el contrato con el backend.

## Risks

| Risk                                                    | Mitigation                                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Quedan referencias a `/auth/login` en el código         | La URL solo se define en `clerk-provider.tsx` y en el router; ambos se actualizan en esta spec. |
| Los enlaces internos de Clerk apuntan a la ruta antigua | `signInUrl` actualizado y verificación de los enlaces de sign up y sign in.                     |
| Parpadeo del estado "sin sesión" en `/` al recargar     | `useUser().isLoaded` controla el render de los tres estados.                                    |
| `signOut` redirige a un destino no deseado              | Se pasa `redirectUrl: "/"` explícito.                                                           |
| La ruta splat compite con el catch-all `/auth/*`        | React Router prioriza las rutas específicas `sign-in/*` y `sign-up/*` sobre el wildcard.        |

## What is **not** in this spec

- Protección de rutas o redirección automática de usuarios autenticados.
- Localización de Clerk al español.
- Obtención de tokens para REST o WebSocket.
- Perfil de usuario, `UserButton` o gestión de cuenta.
- Configuración de proveedores OAuth o email/contraseña (dashboard de Clerk).
- Cualquier cambio de backend.
- Modificar el contenido de SPEC 01.

Cada uno de esos puntos, si se aborda, va en su propia spec.
