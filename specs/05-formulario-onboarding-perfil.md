# SPEC 05 — Formulario de onboarding de perfil

> **Status:** Approved
> **Depends on:** SPEC 04
> **Date:** 2026-12-19
> **Objective:** Sustituir el placeholder de `/onboarding` por un formulario con React Hook Form y Zod que recopila y valida display name, username y un avatar de iniciales, y guarda el perfil con `PUT /api/users/me`.

## Por qué existe este spec

SPEC 04 deja a los usuarios sin perfil en `/onboarding` con un placeholder. Esta spec completa ese paso recopilando los datos mínimos que el chat necesita para identificar a cada usuario: display name, username único y un placeholder de avatar. El formulario usa React Hook Form con `zodResolver` y un schema Zod para normalizar y validar antes de enviar. El guardado usa el mismo contrato REST autenticado con Clerk; el token lo añade el interceptor de `api-client.ts`. La foto de perfil real se pospone a otra spec.

## Scope

**In:**

- Añadir `react-hook-form` y `@hookform/resolvers` a `dependencies` en `package.json`; `zod` ya está instalado y se reutiliza.
- Añadir los componentes shadcn `Input` y `Label` en `src/components/ui/input.tsx` y `src/components/ui/label.tsx` (si no existen) y usarlos en el formulario.
- Crear `src/features/profile/utils/profile-form.ts` con `getInitials(displayName)` como único helper.
- Extender `src/features/profile/dtos/profile.ts` con `UpdateProfileInputSchema` (Zod): transforma y valida `displayName` y `username` con los mensajes acordados, y exporta los tipos inferidos `UpdateProfileInput` y `UpdateProfileFormValues`.
- Extender `src/features/profile/types/profile.ts` solo si hace falta el tipo `ProfileField`; no se mantiene `ProfileFieldErrors` ni estado manual de errores.
- Crear `src/features/profile/api/update-me.ts` con `updateMe(input)` (`PUT /api/users/me` → `Profile`) y `useUpdateMeMutation()` con `useAuth()` (solo `userId`) y `useQueryClient()`. En `onSuccess`, actualizar `meQueryKey(userId)` con `queryClient.setQueryData`; si falta `userId`, lanzar `ApiError(401, "Missing session token")`. No recibe ni pide token: el `Authorization: Bearer <token>` lo añade `api-client.ts`.
- Sustituir el placeholder de `src/features/profile/components/onboarding-page.tsx` por el formulario real:
  - Contenedor centrado con heading "Complete your profile".
  - Avatar circular con las iniciales calculadas con `getInitials` a partir del `displayName` inicial prellenado (fallback "?" si el display name normalizado está vacío). No se actualiza en vivo al editar el campo. Sin botón, sin icono y sin input de archivo.
  - `useForm<UpdateProfileFormValues, unknown, UpdateProfileInput>` con `resolver: zodResolver(UpdateProfileInputSchema)`, `mode: "onSubmit"` y `reValidateMode: "onSubmit"`.
  - Input "Display name" (`id="displayName"`, `name="displayName"`, `autoComplete="name"`), prellenado al montar con `normalizeDisplayName([user.firstName, user.lastName].filter(Boolean).join(" "))` de `useUser()` (misma normalización del schema: `trim` y espacios internos colapsados).
  - Input "Username" (`id="username"`, `name="username"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`), inicialmente vacío; convierte a minúsculas mientras se escribe actualizando el campo con `setValue("username", ..., { shouldValidate: false })`.
  - Formulario con `noValidate` para mostrar solo los mensajes propios.
  - Botón "Save profile"; mientras la mutación está pendiente se deshabilita y muestra "Saving…" usando `isPending`.
  - Validación al enviar con `handleSubmit` y `zodResolver`; si hay errores, se muestran junto a cada campo desde `formState.errors`, con `aria-invalid` y `aria-describedby`, y no se envía ninguna petición.
  - Al editar un campo se limpian con `clearErrors` su error y el error general (`clearErrors("root")`). No se revalida mientras se escribe (`reValidateMode: "onSubmit"`).
  - Envío con `displayName` y `username` ya normalizados por el schema.
  - Errores de campo del backend (`ApiError.errors` con claves `displayName` o `username`) se aplican con `setError` junto al campo correspondiente; cualquier otro fallo (red, `500`, `errors` sin claves conocidas) se aplica con `setError("root.server", ...)` y se muestra como error general con el `message` del `ApiError` o el fallback "Could not save your profile. Please try again.".
  - En éxito no se llama a `navigate`: la actualización de la caché hace que `RedirectIfProfileExists` redirija a `/`.

**Out of scope (for future specs):**

- Subida, selección, borrado o recorte de foto de perfil.
- Actualización en vivo del avatar al editar el display name y sustitución del componente de avatar; se abordará en otra spec.
- Edición posterior del perfil desde una página de ajustes.
- Enviar `avatarUrl` en el `PUT` o actualizar datos en Clerk (`user.update`).
- Validación en tiempo real mientras el usuario escribe por primera vez.
- Cambios en `/`, `HomePage`, guards, `auth`, `src/lib/api-client.ts` o `src/features/profile/api/get-me.ts`.
- Otras librerías de formularios o validación (`formik`, `@tanstack/react-form`, etc.).
- Traducción de textos al español.
- Tests automatizados.
- Cambios en el backend o en el contrato REST.
- Editar SPEC 04.

## Data model

```ts
// src/features/profile/dtos/profile.ts (ampliación)
const UpdateProfileInputSchema = z.object({
  displayName: z
    .string()
    .transform((value) => value.trim().replace(/\s+/g, " "))
    .pipe(z.string().superRefine(/* obligatorio y 2-50 caracteres */)),
  username: z
    .string()
    .transform((value) => value.trim().toLowerCase())
    .pipe(z.string().superRefine(/* obligatorio y formato */)),
})

type UpdateProfileFormValues = z.input<typeof UpdateProfileInputSchema> // strings sin normalizar
type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema> // strings normalizados

type ProfileField = "displayName" | "username"

// src/features/profile/utils/profile-form.ts
function getInitials(displayName: string): string

// PUT /api/users/me
// Headers: Authorization: Bearer <token de Clerk> (lo añade api-client.ts), Content-Type: application/json
// Body: UpdateProfileInput normalizado
// 200 -> Profile
// 422 -> { errors: { displayName?: string, username?: string } }
// 409 -> { errors: { username: string } }
// Otros no-2xx -> error general (ApiError)
```

Reglas de validación y mensajes (implementadas en `UpdateProfileInputSchema`):

| Campo        | Valor inicial                                                                                  | Normalización                                                                                      | Regla                                        | Mensaje                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Display name | `firstName` + `lastName` de Clerk, unidos con un espacio y normalizados; vacío si ambos faltan | `trim` + colapsar espacios internos                                                                | Obligatorio; 2–50 caracteres tras normalizar | Vacío: "Display name is required." / Longitud: "Display name must be between 2 and 50 characters."                                     |
| Username     | `""`                                                                                           | `trim` + minúsculas (también al escribir en el input)                                              | `^[a-z0-9_]{3,20}$` tras normalizar          | Vacío: "Username is required." / Formato: "Username must be 3-20 characters and use only lowercase letters, numbers, and underscores." |
| Avatar       | Derivado del `displayName` inicial                                                             | Tomar el primer carácter de las dos primeras palabras separadas por espacios y pasarlo a mayúscula | Si el nombre normalizado está vacío, `"?"`   | No aplica                                                                                                                              |

Estado del formulario:

- Los valores y errores de campo viven en `useForm` (`formState.errors.displayName`, `formState.errors.username`).
- El error general vive en `formState.errors.root?.server`.
- No hay estado local paralelo para valores, errores de campo ni error general.
- Los errores de validación los produce `zodResolver(UpdateProfileInputSchema)`; los del backend se añaden con `setError`.

## Implementation plan

1. **Dependencias, UI y helper de iniciales.** Instalar `react-hook-form` y `@hookform/resolvers` en `dependencies` (Zod ya está presente); añadir `Input` y `Label` de shadcn; crear `src/features/profile/utils/profile-form.ts` con `getInitials`. Manual: `npm run build` y `npm run lint` pasan.
2. **Schema Zod y mutación de guardado.** Ampliar `src/features/profile/dtos/profile.ts` con `UpdateProfileInputSchema`, `UpdateProfileInput` y `UpdateProfileFormValues`; crear `src/features/profile/api/update-me.ts` con `updateMe(input)` y `useUpdateMeMutation`, que actualiza la caché `["me", userId]` en `onSuccess` y no pide token. Manual: `npm run build` y `npm run lint` pasan.
3. **Formulario con React Hook Form.** Sustituir el placeholder de `onboarding-page.tsx` por el formulario con `useForm` + `zodResolver`, inputs, avatar con `getInitials` del display name inicial, username en minúsculas al escribir, errores de campo, limpieza al editar y botón "Save profile" con estado "Saving…". En este paso cualquier `ApiError` se muestra como error general en `root.server`. Manual: con perfil `null`, rellenar datos válidos y guardar; el navegador aterriza en `/`; con datos inválidos no sale ninguna petición.
4. **Errores de campo del backend.** En `onboarding-page.tsx`, si `ApiError.errors` contiene `displayName` o `username`, aplicar esos mensajes con `setError` en su campo; el resto de fallos va a `setError("root.server", ...)`. Manual: forzar un `409` de username duplicado y ver el mensaje bajo el campo Username sin perder lo escrito.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] `package.json` incluye `react-hook-form` y `@hookform/resolvers` en `dependencies`, y `zod` sigue presente.
- [ ] `OnboardingPage` usa `useForm` de `react-hook-form` con `zodResolver(UpdateProfileInputSchema)` y no mantiene estado manual de valores ni de errores.
- [ ] `UpdateProfileInputSchema` aplica las reglas y mensajes de la tabla; `src/features/profile/utils/profile-form.ts` solo exporta `getInitials`.
- [ ] Con sesión sin perfil (`GET /api/users/me` → `200 null`), `/onboarding` muestra el título "Complete your profile", el input "Display name", el input "Username", el avatar circular con iniciales y el botón "Save profile".
- [ ] Si Clerk devuelve `firstName: "Ada"` y `lastName: "Lovelace"`, "Display name" empieza con "Ada Lovelace" y el avatar muestra "AL".
- [ ] Si Clerk solo devuelve `firstName: "Ada"`, "Display name" empieza con "Ada" y el avatar muestra "A".
- [ ] Si Clerk no devuelve `firstName` ni `lastName`, "Display name" empieza vacío y el avatar muestra "?".
- [ ] "Username" empieza siempre vacío aunque Clerk tenga `user.username`.
- [ ] Escribir mayúsculas en Username las convierte a minúsculas en el input.
- [ ] Enviar "Display name" vacío o con 1 carácter o con 51 caracteres muestra el mensaje correspondiente junto al campo y no envía ninguna petición de red.
- [ ] Enviar "Username" vacío o con valores como `ab`, `ada-lovelace`, `ada lovelace` o `ada!` muestra el mensaje de formato junto al campo y no envía ninguna petición de red.
- [ ] Editar un campo que tiene error limpia el error de ese campo y el error general.
- [ ] Con datos válidos (por ejemplo `"  Ada   Lovelace  "` y `"Ada_1"`), pulsar "Save profile" envía `PUT /api/users/me` con `Authorization: Bearer <token>` y body JSON `{ "displayName": "Ada Lovelace", "username": "ada_1" }`.
- [ ] Mientras `PUT /api/users/me` está en curso, el botón "Save profile" está deshabilitado y muestra "Saving…".
- [ ] Si `PUT /api/users/me` responde `200` con el perfil, el navegador aterriza en `/` y renderiza `HomePage`; abrir `/onboarding` después redirige a `/`.
- [ ] Si `PUT /api/users/me` responde `409` con `{ "errors": { "username": "Username already taken" } }`, el texto "Username already taken" aparece junto al campo Username y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] Si `PUT /api/users/me` responde `422` con errores para `displayName` y `username`, cada mensaje aparece junto a su campo.
- [ ] Si `PUT /api/users/me` falla por red o `500` sin `errors`, se muestra un mensaje general de error en `errors.root?.server` y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] El avatar no se recalcula mientras se edita "Display name"; solo usa el valor inicial.
- [ ] No existe ningún control para seleccionar, subir o cambiar una foto de perfil.
- [ ] Los textos nuevos del formulario están en inglés.
- [ ] `updateMe(input)` no recibe token y `useUpdateMeMutation()` usa `useAuth()` solo para `userId`, actualiza la caché `["me", userId]` con el perfil devuelto mediante `setQueryData` y `OnboardingPage` no llama a `navigate`.
- [ ] No se modifica backend, `HomePage`, guards, `auth`, `api-client.ts` ni `get-me.ts`.

## Decisions

- **Sí:** `react-hook-form` con `zodResolver` de `@hookform/resolvers/zod` y `zod` (ya instalado) para estado, validación y errores. Centraliza las reglas en un schema y elimina el estado manual y las funciones `validate*`.
- **Sí:** `UpdateProfileInputSchema` transforma antes de validar con `trim`, colapso de espacios y minúsculas. El backend recibe datos canónicos y el cliente valida exactamente lo que envía.
- **Sí:** `getInitials` permanece como helper puro en `profile-form.ts`. El avatar usa el display name inicial y no se actualiza en vivo; el componente de avatar se cambiará en otra spec.
- **Sí:** `mode: "onSubmit"` y `reValidateMode: "onSubmit"` con `clearErrors` al editar. No se marcan errores mientras el usuario escribe por primera vez y editar un campo limpia su error.
- **Sí:** `setError` para errores del backend por campo (`displayName`, `username`) y `setError("root.server", ...)` para el error general. Aprovecha `formState.errors` sin estado paralelo.
- **Sí:** normalizar el username a minúsculas también en el `onChange` con `setValue("username", ..., { shouldValidate: false })` para que el input lo muestre mientras se escribe; el schema vuelve a normalizar al enviar.
- **Sí:** "Display name" prellenado con `firstName` + `lastName` de Clerk normalizados. Es el dato más cercano al nombre real y el usuario puede editarlo antes de guardar.
- **Sí:** "Username" siempre vacío al inicio. El username de LiveChat es propio de la app y puede no coincidir con el de Clerk.
- **Sí:** avatar circular con iniciales del display name inicial y fallback "?". Evita simular una función inexistente; la foto real y el componente de avatar tienen su propia spec.
- **Sí:** éxito = `setQueryData` sobre `["me", userId]` y dejar que `RedirectIfProfileExists` navegue a `/`. Una sola fuente de verdad y sin doble navegación.
- **Sí:** `updateMe(input)` sin token; el interceptor de `api-client.ts` añade `Authorization: Bearer <token>`. `useUpdateMeMutation()` solo necesita `userId` para la caché y lanza `ApiError(401, "Missing session token")` si falta.
- **Sí:** usar `Input` y `Label` de shadcn. Mantiene la consistencia visual con `Button` y el resto de la UI.
- **Sí:** textos en inglés, igual que Clerk y los textos existentes. La traducción completa va en su propia spec de i18n.
- **No:** subida o selección de imagen de perfil. Solo placeholder visual.
- **No:** enviar `avatarUrl` en el `PUT`. El backend lo inicializa a `null` y la foto se gestiona en otra spec.
- **No:** actualizar el nombre en Clerk con `user.update()`. El perfil de LiveChat vive en el backend propio.
- **No:** preservar `redirect_url` después del onboarding. Solo existe `/` como ruta protegida; cuando haya más rutas se puede añadir.
- **No:** validación en tiempo real durante la primera escritura. Se valida al enviar y se limpia al editar.
- **No:** actualización en vivo del avatar ni `watch` del display name para recalcular iniciales.
- **No:** Formik, TanStack Form u otra librería de formularios. React Hook Form + Zod cubren el caso y Zod ya estaba instalado.
- **No:** tests automatizados. El repo no tiene runner.

## Risks

| Risk                                                                                        | Mitigation                                                                                                                   |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| El backend responde con un `message` en inglés distinto al de los mensajes locales          | Los mensajes locales cubren la validación previa al envío; los del backend se muestran tal cual llegan en `errors`.            |
| Divergencia entre validación cliente y backend                                              | Las reglas están escritas en el schema y en el contrato; cualquier `422` del backend se sigue mostrando junto al campo.       |
| Dos usuarios envían el mismo username a la vez                                              | El backend responde `409` y el frontend muestra el error bajo Username sin perder lo escrito.                                 |
| `setValue` al pasar el username a minúsculas puede mover el cursor al editar en medio        | La transformación solo cambia mayúsculas a minúsculas y no altera la longitud; el schema vuelve a normalizar al enviar.       |
| Diferencia entre `z.input` y `z.output` del schema transformado                             | `useForm<UpdateProfileFormValues, unknown, UpdateProfileInput>` tipa la entrada y la salida; `handleSubmit` entrega el output. |
| Recargar `/onboarding` antes de guardar pierde el username escrito                          | `/me` sigue `null` y el guard devuelve al formulario; display name se reprefilla desde Clerk. No se persiste borrador.        |
| La caché no refleja el perfil recién guardado                                               | `onSuccess` hace `setQueryData(["me", userId], profile)`; hay criterio de aceptación para el redirect inmediato a `/`.         |
| La petición `PUT` falla por red durante el guardado                                         | Se muestra el error general en `root.server` y se conservan los valores del formulario para reintentar.                       |

## What is **not** in this spec

- Subida, selección, recorte o borrado de foto de perfil.
- Actualización en vivo del avatar o sustitución del componente de avatar.
- Edición posterior del perfil o página de ajustes.
- Cambios en el backend, contrato REST, CORS o autorización.
- Cambios en `/`, `HomePage`, guards, `auth`, `api-client.ts` o la consulta `GET /me`.
- Traducción completa de la UI al español.
- Otras librerías de formularios o validación (`formik`, `@tanstack/react-form`, etc.).
- Validación en tiempo real mientras se escribe por primera vez.
- Tests automatizados.
- Rutas del chat.
- Modificar SPEC 04.

Cada uno de esos puntos, si se aborda, va en su propia spec.
