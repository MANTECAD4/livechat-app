# SPEC 01 — Vista de sign up con Clerk UI

> **Status:** Approved
> **Depends on:** Ninguno
> **Date:** 2026-12-15
> **Objective:** Añadir una vista de registro en `/auth/sign-up/*` con el componente `SignUp` de Clerk estilizado con el tema `shadcn`.

## Por qué existe este spec

Clerk es la autenticación ya decidida por el dueño y el proyecto usa shadcn/ui con Tailwind v4. Usar el componente prebuilt `SignUp` evita construir formularios de autenticación a mano y deja `ClerkProvider` inicializado para futuras specs (login, `getToken()`, WebSocket). El tema `shadcn` de `@clerk/ui` mantiene consistencia visual con los tokens CSS existentes en `src/index.css`.

## Scope

**In:**

- Instalar `@clerk/react` (v6) y `@clerk/ui`.
- Leer `VITE_CLERK_PUBLISHABLE_KEY` desde `src/config/env.ts` y fallar con error claro si falta.
- Añadir `.env.example` versionado con la variable vacía; la key real vive en `.env.local` (ignorado por git).
- Envolver la app en `ClerkProvider` con `appearance.theme = shadcn`, `cssLayerName="clerk"`, `routerPush`/`routerReplace` usando `useNavigate`, `signInUrl="/auth/login"`, `signUpUrl="/auth/sign-up"`, `signInFallbackRedirectUrl="/"` y `signUpFallbackRedirectUrl="/"`.
- Importar `@clerk/ui/themes/shadcn.css` y declarar `@layer theme, base, clerk, components, utilities;` en `src/index.css`.
- Renderizar `<SignUp routing="path" path="/auth/sign-up" />` en una página centrada bajo `AuthLayout`.
- Registrar la ruta `/auth/sign-up/*` (splat) en `src/app/router.tsx`.
- Añadir una ruta placeholder mínima en `/` para recibir el redirect tras registrarse.

**Out of scope (for future specs):**

- Página de login real con `<SignIn />`; `/auth/login` sigue siendo placeholder.
- Protección de rutas y redirecciones para usuarios autenticados.
- Obtención de token (`getToken()`) para REST o WebSocket.
- Cualquier código de backend o configuración de métodos de registro (se gestiona en el dashboard de Clerk).
- Perfil de usuario, `UserButton`, recuperación de contraseña o flujos personalizados con Clerk Elements.

## Data model

Esta feature no introduce estructuras de datos propias. Solo añade configuración de entorno y navegación:

```ts
// src/config/env.ts
export const env = {
  clerkPublishableKey: string, // desde import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
}
```

```env
# .env.example
VITE_CLERK_PUBLISHABLE_KEY=
```

Rutas afectadas:

| Ruta              | Componente               | Comportamiento                               |
| ----------------- | ------------------------ | -------------------------------------------- |
| `/`               | placeholder              | Página mínima para el redirect post-registro |
| `/auth/login`     | placeholder existente    | Sin cambios                                  |
| `/auth/sign-up/*` | `SignUpPage`             | Renderiza `<SignUp />` en todos los subpasos |
| `/auth/*` (resto) | redirect a `/auth/login` | Sin cambios                                  |

## Implementation plan

1. **Instalar dependencias.** `npm install @clerk/react @clerk/ui`. Verificar con `npm run build` que el proyecto sigue compilando sin cambios de código.
2. **Configuración de entorno.** Crear `.env.example` con `VITE_CLERK_PUBLISHABLE_KEY=` y `src/config/env.ts` exportando `env.clerkPublishableKey` con validación que lanza `Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env.local")` si está vacía. Manual: copiar `.env.example` a `.env.local` y pegar la publishable key del dashboard de Clerk.
3. **Estilos de Clerk.** En `src/index.css`, anteponer `@layer theme, base, clerk, components, utilities;` e importar `@clerk/ui/themes/shadcn.css` después de `@import "tailwindcss";`. Verificar con `npm run build` y `npm run lint`.
4. **Root layout con ClerkProvider.** Crear `src/app/providers/clerk-provider.tsx` exportando `RootLayout`, que llama a `useNavigate` y envuelve `<Outlet />` con `<ClerkProvider>` usando las props del Scope. Registrar `RootLayout` como ruta raíz en `src/app/router.tsx` con las rutas hijas existentes. Manual: `npm run dev`, abrir `/auth/login` y confirmar que el placeholder sigue renderizando sin errores en consola.
5. **Página y ruta de sign up.** Crear `src/features/auth/components/sign-up-page.tsx` con `<SignUp routing="path" path="/auth/sign-up" />` dentro de un contenedor centrado (`flex min-h-screen items-center justify-center p-4`), y añadir la hija `sign-up/*` bajo la ruta `/auth` en `src/app/router.tsx`. Manual: abrir `/auth/sign-up` y ver la tarjeta de Clerk con estilos shadcn.
6. **Ruta placeholder `/`.** Añadir una ruta hija `index: true` en `RootLayout` que renderice un placeholder simple ("Home"). Manual: completar un registro de prueba y confirmar que se aterriza en `/` sin 404.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Con `VITE_CLERK_PUBLISHABLE_KEY` definida en `.env.local`, `/auth/sign-up` renderiza el formulario de registro de Clerk.
- [ ] Sin la variable definida, la app lanza un error cuyo mensaje menciona `VITE_CLERK_PUBLISHABLE_KEY`.
- [ ] El formulario aparece centrado vertical y horizontalmente en la ventana.
- [ ] Al enviar el correo en el registro, la URL pasa a una subruta `/auth/sign-up/...` y la página no se recarga por completo.
- [ ] Recargar directamente una subruta `/auth/sign-up/...` renderiza el paso correspondiente en lugar de un 404.
- [ ] El enlace "Already have an account? Sign in" navega a `/auth/login` y muestra el placeholder existente.
- [ ] Tras completar el registro, el navegador redirige a `/` y muestra el placeholder de Home.
- [ ] Al activar el modo oscuro (clase `.dark` en `<html>`), la tarjeta de Clerk cambia a la paleta oscura.
- [ ] `.env.example` está versionado con la variable vacía y `.env.local` no aparece en `git status`.

## Decisions

- **Sí:** paquete `@clerk/react` v6. `@clerk/clerk-react` fue renombrado en Clerk Core 3; la doc vigente usa `@clerk/react`.
- **Sí:** tema `shadcn` desde `@clerk/ui`. El repo ya tiene `components.json` y tokens shadcn; el formulario hereda modo claro/oscuro sin CSS propio.
- **Sí:** `routing="path"` con ruta splat `/auth/sign-up/*`. Cada paso del registro tiene URL propia y sobrevive a un refresh.
- **No:** routing `hash` por defecto de React. Produce URLs con `#/` inconsistentes con `createBrowserRouter`.
- **Sí:** `ClerkProvider` dentro de una ruta raíz del router. Necesita `useNavigate` para `routerPush`/`routerReplace` y evitar recargas completas.
- **Sí:** redirect post-registro a `/` con placeholder. Permite verificar el flujo completo hoy sin depender de la futura pantalla principal.
- **Sí:** `.env.local` + `.env.example` en lugar de `.env`. `.gitignore` ignora `*.local` pero no `.env`; `npx clerk env pull` escribe `.env` y quedaría expuesto.
- **No:** instalar `@clerk/themes` aparte. El tema `shadcn` vive en `@clerk/ui`.
- **No:** reemplazar `/auth/login` por `<SignIn />`. Se pospone a otra spec para mantener el cambio acotado.

## Risks

| Risk                                                               | Mitigation                                                                                             |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| La app no arranca sin publishable key                              | `src/config/env.ts` lanza un error explícito; `.env.example` documenta la variable.                    |
| Estilos de Tailwind v4 y Clerk compiten por especificidad          | `cssLayerName="clerk"` + `@layer theme, base, clerk, components, utilities;` al inicio de `index.css`. |
| Cambiar rutas de auth deja `signInUrl`/`signUpUrl` desactualizados | Ambas URLs se definen solo en `src/app/providers/clerk-provider.tsx`.                                  |
| El redirect `/` choca con el wildcard actual de `/auth`            | La ruta `/` se declara como hija de `RootLayout`, fuera de `/auth`.                                    |

## What is **not** in this spec

- Página de login real con `<SignIn />`.
- Protección de rutas o redirección de usuarios ya autenticados.
- Obtención de tokens para REST/WebSocket.
- Personalización del formulario con Clerk Elements o campos adicionales.
- Configuración de proveedores OAuth o email/contraseña (dashboard de Clerk).
- Cualquier cambio de backend.

Cada uno de esos puntos, si se aborda, va en su propia spec.
