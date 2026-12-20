# SPEC 05 — Formulario de onboarding de perfil

> **Status:** Approved
> **Depends on:** SPEC 04
> **Date:** 2026-12-17
> **Objective:** Sustituir el placeholder de `/onboarding` por un formulario que recopila y valida display name, username y un avatar de iniciales, y guarda el perfil con `PUT /api/users/me`.

## Por qué existe este spec

SPEC 04 deja a los usuarios sin perfil en `/onboarding` con un placeholder. Esta spec completa ese paso recopilando los datos mínimos que el chat necesita para identificar a cada usuario: display name, username único y un placeholder de avatar. El guardado usa el mismo contrato REST autenticado con Clerk. La foto de perfil real se pospone a otra spec.

## Scope

**In:**

- Añadir los componentes shadcn `Input` y `Label` en `src/components/ui/input.tsx` y `src/components/ui/label.tsx` (si no existen) y usarlos en el formulario.
- Crear `src/features/profile/utils/profile-form.ts` con funciones puras:
  - `normalizeDisplayName(value)`: `trim` y colapsa espacios internos a uno solo.
  - `normalizeUsername(value)`: `trim` y minúsculas.
  - `validateDisplayName(value)`: `string | null` con los mensajes acordados.
  - `validateUsername(value)`: `string | null` con los mensajes acordados.
  - `getInitials(displayName)`: iniciales para el avatar.
- Extender `src/features/profile/types/profile.ts` con `UpdateProfileInput` y `ProfileFieldErrors`.
- Crear `src/features/profile/api/update-me.ts` con `updateMe(token, input)` (`PUT /api/users/me` → `Profile`) y `useUpdateMeMutation()` con `useAuth()` (`userId`, `getToken`) y `useQueryClient()`. En `onSuccess`, actualizar `meQueryKey(userId)` con `queryClient.setQueryData`; si falta `userId` o token, lanzar `ApiError(401, "Missing session token")`.
- Sustituir el placeholder de `src/features/profile/components/onboarding-page.tsx` por el formulario real:
  - Contenedor centrado con heading "Complete your profile".
  - Avatar circular con las iniciales de `displayName` (se actualiza en vivo; fallback "?" si el display name normalizado está vacío). Sin botón, sin icono y sin input de archivo.
  - Input "Display name" (`id="displayName"`, `name="displayName"`, `autoComplete="name"`), prellenado al montar con `normalizeDisplayName([user.firstName, user.lastName].filter(Boolean).join(" "))` de `useUser()`.
  - Input "Username" (`id="username"`, `name="username"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`), inicialmente vacío; convierte a minúsculas mientras se escribe.
  - Formulario con `noValidate` para mostrar solo los mensajes propios.
  - Botón "Save profile"; mientras la mutación está pendiente se deshabilita y muestra "Saving…".
  - Validación al enviar; si hay errores, se muestran junto a cada campo, con `aria-invalid` y `aria-describedby`, y no se envía ninguna petición.
  - Al editar un campo se limpia su error y el error general del formulario.
  - Envío con `displayName` normalizado y `username` normalizado.
  - Errores de campo del backend (`ApiError.errors` con claves `displayName` o `username`) se muestran junto al campo correspondiente; cualquier otro fallo (red, `500`, `errors` sin claves conocidas) se muestra como error general con el `message` del `ApiError` o el fallback "Could not save your profile. Please try again.".
  - En éxito no se llama a `navigate`: la actualización de la caché hace que `RedirectIfProfileExists` redirija a `/`.

**Out of scope (for future specs):**

- Subida, selección, borrado o recorte de foto de perfil.
- Edición posterior del perfil desde una página de ajustes.
- Enviar `avatarUrl` en el `PUT` o actualizar datos en Clerk (`user.update`).
- Cambios en `/`, `HomePage`, guards, `auth` o `src/features/profile/api/get-me.ts`.
- Traducción de textos al español.
- Tests automatizados.
- Librerías de formularios o validación (`react-hook-form`, `formik`, `zod`, etc.).
- Cambios en el backend o en el contrato REST.
- Editar SPEC 04.

## Data model

```ts
// src/features/profile/types/profile.ts (ampliación)
type UpdateProfileInput = {
  displayName: string // normalizado: trim + espacios internos colapsados
  username: string // normalizado: trim + minúsculas
}

type ProfileField = "displayName" | "username"
type ProfileFieldErrors = Partial<Record<ProfileField, string>>

// PUT /api/users/me
// Headers: Authorization: Bearer <token de Clerk>, Content-Type: application/json
// Body: UpdateProfileInput
// 200 -> Profile
// 422 -> { errors: { displayName?: string, username?: string } }
// 409 -> { errors: { username: string } }
// Otros no-2xx -> error general (ApiError)
```

Reglas de validación y mensajes:

| Campo        | Valor inicial                                                                                  | Normalización                                                                                      | Regla                                        | Mensaje                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Display name | `firstName` + `lastName` de Clerk, unidos con un espacio y normalizados; vacío si ambos faltan | `trim` + colapsar espacios internos                                                                | Obligatorio; 2–50 caracteres tras normalizar | Vacío: "Display name is required." / Longitud: "Display name must be between 2 and 50 characters."                                     |
| Username     | `""`                                                                                           | `trim` + minúsculas                                                                                | `^[a-z0-9_]{3,20}$` tras normalizar          | Vacío: "Username is required." / Formato: "Username must be 3-20 characters and use only lowercase letters, numbers, and underscores." |
| Avatar       | Derivado de `displayName`                                                                      | Tomar el primer carácter de las dos primeras palabras separadas por espacios y pasarlo a mayúscula | Si el nombre normalizado está vacío, `"?"`   | No aplica                                                                                                                              |

Estado local del formulario:

```ts
type OnboardingFormState = {
  displayName: string
  username: string
  fieldErrors: ProfileFieldErrors
  formError: string | null
}
```

## Implementation plan

1. **Componentes UI y utilidades puras.** Añadir `Input` y `Label` de shadcn; crear `src/features/profile/utils/profile-form.ts` con `normalizeDisplayName`, `normalizeUsername`, `validateDisplayName`, `validateUsername` y `getInitials`. Manual: `npm run build` y `npm run lint` pasan.
2. **Tipos y mutación de guardado.** Ampliar `src/features/profile/dtos/profile.ts`; crear `src/features/profile/api/update-me.ts` con `updateMe` y `useUpdateMeMutation`, que actualiza la caché `["me", userId]` en `onSuccess`. Manual: `npm run build` y `npm run lint` pasan.
3. **Formulario completo con guardado.** Sustituir el placeholder de `onboarding-page.tsx` por el formulario con avatar de iniciales, inputs prellenados, validación local, estado de guardado y llamada a `useUpdateMeMutation`. En este paso cualquier `ApiError` se muestra como error general. Manual: con perfil `null`, rellenar datos válidos y guardar; el navegador aterriza en `/`; con datos inválidos no sale ninguna petición.
4. **Errores de campo del backend.** En `onboarding-page.tsx`, si `ApiError.errors` contiene `displayName` o `username`, mover esos mensajes a `fieldErrors`; el resto va a `formError`. Manual: forzar un `409` de username duplicado y ver el mensaje bajo el campo Username sin perder lo escrito.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Con sesión sin perfil (`GET /api/users/me` → `200 null`), `/onboarding` muestra el título "Complete your profile", el input "Display name", el input "Username", el avatar circular con iniciales y el botón "Save profile".
- [ ] Si Clerk devuelve `firstName: "Ada"` y `lastName: "Lovelace"`, "Display name" empieza con "Ada Lovelace".
- [ ] Si Clerk solo devuelve `firstName: "Ada"`, "Display name" empieza con "Ada".
- [ ] Si Clerk no devuelve `firstName` ni `lastName`, "Display name" empieza vacío y el avatar muestra "?".
- [ ] "Username" empieza siempre vacío aunque Clerk tenga `user.username`.
- [ ] Escribir "Ada Lovelace" en Display name muestra "AL" en el avatar; "Ada" muestra "A"; vaciar el campo muestra "?".
- [ ] Escribir mayúsculas en Username las convierte a minúsculas en el input.
- [ ] Enviar "Display name" vacío o con 1 carácter o con 51 caracteres muestra el mensaje correspondiente junto al campo y no envía ninguna petición de red.
- [ ] Enviar "Username" vacío o con valores como `ab`, `ada-lovelace`, `ada lovelace` o `ada!` muestra el mensaje de formato junto al campo y no envía ninguna petición de red.
- [ ] Editar un campo que tiene error limpia el error de ese campo.
- [ ] Con datos válidos (por ejemplo `"  Ada   Lovelace  "` y `"Ada_1"`), pulsar "Save profile" envía `PUT /api/users/me` con `Authorization: Bearer <token>` y body JSON `{ "displayName": "Ada Lovelace", "username": "ada_1" }`.
- [ ] Mientras `PUT /api/users/me` está en curso, el botón "Save profile" está deshabilitado y muestra "Saving…".
- [ ] Si `PUT /api/users/me` responde `200` con el perfil, el navegador aterriza en `/` y renderiza `HomePage`; abrir `/onboarding` después redirige a `/`.
- [ ] Si `PUT /api/users/me` responde `409` con `{ "errors": { "username": "Username already taken" } }`, el texto "Username already taken" aparece junto al campo Username y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] Si `PUT /api/users/me` responde `422` con errores para `displayName` y `username`, cada mensaje aparece junto a su campo.
- [ ] Si `PUT /api/users/me` falla por red o `500` sin `errors`, se muestra un mensaje general de error y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] No existe ningún control para seleccionar, subir o cambiar una foto de perfil.
- [ ] Los textos nuevos del formulario están en inglés.
- [ ] La mutación actualiza la caché `["me", userId]` con el perfil devuelto mediante `setQueryData` y `OnboardingPage` no llama a `navigate`.
- [ ] `package.json` no añade `react-hook-form`, `formik`, `zod` ni otra librería de formularios o validación.
- [ ] No se modifica backend, `HomePage`, guards, `auth` ni `get-me.ts`.

## Decisions

- **Sí:** estado controlado con React y utilidades puras en `profile-form.ts` en lugar de `react-hook-form` o `zod`. Dos campos no justifican dependencias nuevas y las reglas quedan explícitas y reutilizables.
- **Sí:** normalizar antes de validar y enviar (`displayName` con trim y espacios colapsados; `username` con trim y minúsculas). El backend recibe datos canónicos y el cliente valida exactamente lo que envía.
- **Sí:** "Display name" prellenado con `firstName` + `lastName` de Clerk. Es el dato más cercano al nombre real y el usuario puede editarlo antes de guardar.
- **Sí:** "Username" siempre vacío al inicio. El username de LiveChat es propio de la app y puede no coincidir con el de Clerk.
- **Sí:** avatar solo con iniciales del display name, sin botón ni icono. Evita simular una función inexistente; la foto real tiene su propia spec.
- **Sí:** validar al enviar y limpiar el error del campo al editarlo. Evita marcar en rojo al usuario mientras escribe por primera vez.
- **Sí:** mapear los errores de campo del backend (`errors`) junto a cada input; los errores de red o `500` van a un mensaje general. El usuario ve dónde corregir y no pierde lo escrito.
- **Sí:** éxito = `setQueryData` sobre `["me", userId]` y dejar que `RedirectIfProfileExists` navegue a `/`. Una sola fuente de verdad y sin doble navegación.
- **Sí:** usar `Input` y `Label` de shadcn. Mantiene la consistencia visual con `Button` y el resto de la UI.
- **Sí:** textos en inglés, igual que Clerk y los textos existentes. La traducción completa va en su propia spec de i18n.
- **No:** subida o selección de imagen de perfil. Solo placeholder visual.
- **No:** enviar `avatarUrl` en el `PUT`. El backend lo inicializa a `null` y la foto se gestiona en otra spec.
- **No:** actualizar el nombre en Clerk con `user.update()`. El perfil de LiveChat vive en el backend propio.
- **No:** preservar `redirect_url` después del onboarding. Solo existe `/` como ruta protegida; cuando haya más rutas se puede añadir.
- **No:** librerías de formularios o validación. No compensan para dos campos.
- **No:** tests automatizados. El repo no tiene runner.

## Risks

| Risk                                                                               | Mitigation                                                                                                             |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| El backend responde con un `message` en inglés distinto al de los mensajes locales | Los mensajes locales solo cubren validación previa al envío; los del backend se muestran tal cual llegan en `errors`.  |
| Divergencia entre validación cliente y backend                                     | Las reglas están escritas en el contrato y cualquier `422` del backend se sigue mostrando junto al campo.              |
| Dos usuarios envían el mismo username a la vez                                     | El backend responde `409` y el frontend muestra el error bajo Username sin perder lo escrito.                          |
| Recargar `/onboarding` antes de guardar pierde el username escrito                 | `/me` sigue `null` y el guard devuelve al formulario; display name se reprefilla desde Clerk. No se persiste borrador. |
| La caché no refleja el perfil recién guardado                                      | `onSuccess` hace `setQueryData(["me", userId], profile)`; hay criterio de aceptación para el redirect inmediato a `/`. |
| `fetch` falla por red durante el guardado                                          | Se muestra el error general y se conservan los valores del formulario para reintentar.                                 |

## What is **not** in this spec

- Subida, selección, recorte o borrado de foto de perfil.
- Edición posterior del perfil o página de ajustes.
- Cambios en el backend, contrato REST, CORS o autorización.
- Cambios en `/`, `HomePage`, guards, auth o la consulta `GET /me`.
- Traducción completa de la UI al español.
- Librerías de formularios o validación.
- Tests automatizados.
- Rutas del chat.
- Modificar SPEC 04.

Cada uno de esos puntos, si se aborda, va en su propia spec.
