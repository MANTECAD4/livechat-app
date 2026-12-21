# SPEC 05 — Formulario de onboarding de perfil

> **Status:** Approved
> **Depends on:** SPEC 04
> **Date:** 2026-12-19
> **Objective:** Sustituir el placeholder de `/onboarding` por un formulario con React Hook Form y Zod que recopila y valida display name, username y un avatar de iniciales, comprueba con debounce la disponibilidad del username contra `POST /api/users/check-username` y guarda el perfil con `PUT /api/users/me`.

## Por qué existe este spec

SPEC 04 deja a los usuarios sin perfil en `/onboarding` con un placeholder. Esta spec completa ese paso recopilando los datos mínimos que el chat necesita para identificar a cada usuario: display name, username único y un placeholder de avatar. El formulario usa React Hook Form con `zodResolver` y un schema Zod para normalizar y validar antes de enviar. Mientras se escribe un username con formato válido, consulta con debounce su disponibilidad en `POST /api/users/check-username` para avisar antes de guardar; el backend sigue siendo la fuente de verdad. El guardado usa el mismo contrato REST autenticado con Clerk; el token lo añade el interceptor de `api-client.ts`. La foto de perfil real se pospone a otra spec.

## Scope

**In:**

- Añadir `react-hook-form` y `@hookform/resolvers` a `dependencies` en `package.json`; `zod`, `@tanstack/react-query` y `lucide-react` ya están instalados y se reutilizan.
- Añadir los componentes shadcn `Input` y `Label` en `src/components/ui/input.tsx` y `src/components/ui/label.tsx` (si no existen) y usarlos en el formulario.
- Crear `src/features/profile/utils/profile-form.ts` con `getInitials(displayName)` como único helper.
- Extender `src/features/profile/dtos/profile.ts` con:
  - `UpdateProfileInputSchema` (Zod): transforma y valida `displayName` y `username` con los mensajes acordados, y exporta los tipos inferidos `UpdateProfileInput` y `UpdateProfileFormValues`.
  - `normalizeUsername` (`trim` + minúsculas) y `isValidUsername` (`^[a-z0-9_]{3,20}$` sobre el valor normalizado), reutilizados por el schema y por la comprobación de disponibilidad.
  - `CheckUsernameResponseSchema` y el tipo `CheckUsernameResponse` (`{ isAvailable: boolean }`).
- Extender `src/features/profile/types/profile.ts` solo si hace falta el tipo `ProfileField`; no se mantiene `ProfileFieldErrors` ni estado manual de errores.
- Crear `src/features/profile/api/update-me.ts` con `updateMe(input)` (`PUT /api/users/me` → `{ message, user }`, que se parsea con `ProfileSchema`; el body incluye `email`) y `useUpdateMeMutation()` con `useAuth()` (solo `userId`) y `useQueryClient()`. En `onSuccess`, actualizar la caché `["me", userId]` con `queryClient.setQueryData`; si falta `userId`, lanzar `ApiError(401, "Missing session token")`. No recibe ni pide token: el `Authorization: Bearer <token>` lo añade `api-client.ts`.
- Crear `src/features/profile/api/check-username.ts` con:
  - `checkUsername(username)` → `POST /api/users/check-username` mediante `apiRequest`, con body `{ username }` normalizado, y devuelve el booleano `isAvailable` tras parsear con `CheckUsernameResponseSchema`. No recibe ni pide token.
  - `usernameAvailabilityQueryKey(username)` → `["username-availability", username]`.
  - `useUsernameAvailabilityQuery(username)` con TanStack Query (`enabled` solo si `isValidUsername(username)`, `retry: false`, `staleTime: 0`, `gcTime: 0`, `refetchOnWindowFocus: false`).
- Crear `src/features/profile/hooks/use-debounced-value.ts` con el hook genérico `useDebouncedValue(value, delayMs)`.
- Sustituir el placeholder de `src/features/profile/components/onboarding-page.tsx` por el formulario real, con la lógica de formulario en `src/features/profile/hooks/useOnboarding.tsx`:
  - Contenedor centrado con heading "Complete your profile".
  - Avatar circular con las iniciales calculadas con `getInitials` a partir del `displayName` inicial prellenado (fallback "?" si el display name normalizado está vacío). No se actualiza en vivo al editar el campo. Sin botón, sin icono y sin input de archivo.
  - `useForm<UpdateProfileFormValues, unknown, UpdateProfileInput>` con `resolver: zodResolver(UpdateProfileInputSchema)`, `mode: "onSubmit"` y `reValidateMode: "onSubmit"`.
  - Input "Display name" (`id="displayName"`, `name="displayName"`, `autoComplete="name"`), prellenado al montar con `normalizeDisplayName([user.firstName, user.lastName].filter(Boolean).join(" "))` de `useUser()` (misma normalización del schema: `trim` y espacios internos colapsados).
  - Input "Username" (`id="username"`, `name="username"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`), inicialmente vacío; convierte a minúsculas mientras se escribe actualizando el campo con `setValue("username", ..., { shouldValidate: false })`.
  - Formulario con `noValidate` para mostrar solo los mensajes propios.
  - Botón "Save profile"; mientras la mutación está pendiente se deshabilita y muestra "Saving…" usando `isPending`.
  - Validación de obligatorios y formato al enviar con `handleSubmit` y `zodResolver`; si hay errores, se muestran junto a cada campo desde `formState.errors`, con `aria-invalid` y `aria-describedby`, y no se envía ninguna petición.
  - Al editar un campo se limpian con `clearErrors` su error y el error general (`clearErrors("root")`). No se revalida obligatorio/formato mientras se escribe (`reValidateMode: "onSubmit"`).
  - Envío con `displayName` y `username` ya normalizados por el schema y `email` tomado del primer `emailAddresses` de Clerk.
  - Cualquier fallo del `PUT /api/users/me` (red, `400` por username duplicado, `401`, `500`) se aplica con `setError("root.server", ...)` usando el `message` del `ApiError` o el fallback "Could not save your profile. Please try again."; se conservan los valores escritos.
  - En éxito no se llama a `navigate`: la actualización de la caché hace que `RedirectIfProfileExists` redirija a `/`.
  - Comprobación de disponibilidad de username mientras se escribe:
    - Observar `username` con `useWatch({ control, name: "username" })`, normalizarlo con `normalizeUsername` y pasarlo por `useDebouncedValue` con 500 ms.
    - No se lanza ninguna petición si el username está vacío o no cumple el formato válido (`isValidUsername`); el botón sigue habilitado para que al enviar se muestre la validación de obligatorio/formato.
    - Con formato válido, mientras dura el debounce o la petición de disponibilidad, se muestra un spinner bajo el campo Username (sin texto visible "Checking availability…", con texto accesible solo para lectores de pantalla) y "Save profile" está deshabilitado.
    - `200 { isAvailable: true }` → etiqueta verde `Username is available.` bajo Username y "Save profile" habilitado (salvo mutación pendiente).
    - `200 { isAvailable: false }` → etiqueta roja `Username is already taken.` bajo Username, `aria-invalid` en el input y "Save profile" deshabilitado; `onSubmit` también bloquea el `PUT` si se dispara el formulario por Enter.
    - Si la comprobación falla (red, `401`, `500`), se muestra el aviso inline `Could not check username availability.` y "Save profile" sigue habilitado; el `PUT` decide al guardar.
    - Un resultado solo se muestra si corresponde al username normalizado actual y la consulta ya está resuelta (`!isFetching` y éxito o error); resultados de valores anteriores nunca se muestran. Al editar el username se oculta el feedback anterior de inmediato y se programa una nueva comprobación.
    - La zona de feedback bajo Username usa `role="status"` / `aria-live="polite"` y el input la referencia con `aria-describedby` cuando hay mensaje; reserva altura para evitar saltos de layout.

**Out of scope (for future specs):**

- Subida, selección, borrado o recorte de foto de perfil.
- Actualización en vivo del avatar al editar el display name y sustitución del componente de avatar; se abordará en otra spec.
- Edición posterior del perfil desde una página de ajustes.
- Enviar `avatarUrl` en el `PUT` o actualizar datos en Clerk (`user.update`).
- Validación de formato u obligatorios en tiempo real: se validan al enviar; la única comprobación en tiempo real es la disponibilidad del username con debounce.
- Reservar o bloquear el username entre la consulta de disponibilidad y el `PUT`.
- Comprobar disponibilidad desde otras pantallas o al perder el foco; solo mientras se escribe en `/onboarding`.
- Cambios en `/`, `HomePage`, guards, `auth`, `src/lib/api-client.ts` o `src/features/profile/api/get-me.ts`.
- Otras librerías de formularios o validación (`formik`, `@tanstack/react-form`, etc.).
- Traducción de textos al español.
- Tests automatizados.
- Cambios en el backend o en el contrato REST.
- Editar SPEC 04.

## Data model

```ts
// src/features/profile/dtos/profile.ts (ampliación)
const normalizeDisplayName = (value: string) =>
  value.trim().replace(/\s+/g, " ")

const normalizeUsername = (value: string) => value.trim().toLowerCase()

const isValidUsername = (value: string) =>
  /^[a-z0-9_]{3,20}$/.test(normalizeUsername(value))

const UpdateProfileInputSchema = z.object({
  displayName: z
    .string()
    .transform(normalizeDisplayName)
    .pipe(z.string().superRefine(/* obligatorio y 2-50 caracteres */)),
  username: z
    .string()
    .transform(normalizeUsername)
    .pipe(z.string().superRefine(/* obligatorio y formato con isValidUsername */)),
})

type UpdateProfileFormValues = z.input<typeof UpdateProfileInputSchema> // strings sin normalizar
type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema> // strings normalizados

const CheckUsernameResponseSchema = z.object({ isAvailable: z.boolean() })
type CheckUsernameResponse = z.infer<typeof CheckUsernameResponseSchema>

type ProfileField = "displayName" | "username"

// src/features/profile/utils/profile-form.ts
function getInitials(displayName: string): string

// src/features/profile/hooks/use-debounced-value.ts
function useDebouncedValue<T>(value: T, delayMs: number): T

// POST /api/users/check-username
// Headers: Authorization: Bearer <token de Clerk> (lo añade api-client.ts), Content-Type: application/json
// Body: { username: string } normalizado; solo se llama con formato válido y tras 500 ms sin cambios
// 200 -> { isAvailable: boolean }
// Otros no-2xx -> ApiError (aviso inline; no bloquea el PUT)

// PUT /api/users/me
// Headers: Authorization: Bearer <token de Clerk> (lo añade api-client.ts), Content-Type: application/json
// Body: { displayName: string, username: string, email: string }
//       displayName y username normalizados; email = primer emailAddress de Clerk
// 200 -> { message: string, user: Profile }
// 400 (username duplicado) -> { ok: false, error: { message: string } }
// Otros no-2xx -> { ok: false, error: { message: string } } (ApiError)
```

Reglas de validación y mensajes (implementadas en `UpdateProfileInputSchema`):

| Campo        | Valor inicial                                                                                  | Normalización                                                                                      | Regla                                        | Mensaje                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Display name | `firstName` + `lastName` de Clerk, unidos con un espacio y normalizados; vacío si ambos faltan | `trim` + colapsar espacios internos                                                                | Obligatorio; 2–50 caracteres tras normalizar | Vacío: "Display name is required." / Longitud: "Display name must be between 2 and 50 characters."                                     |
| Username     | `""`                                                                                           | `trim` + minúsculas mediante `normalizeUsername` (también al escribir en el input)                 | `^[a-z0-9_]{3,20}$` tras normalizar          | Vacío: "Username is required." / Formato: "Username must be 3-20 characters and use only lowercase letters, numbers, and underscores." |
| Avatar       | Derivado del `displayName` inicial                                                             | Tomar el primer carácter de las dos primeras palabras separadas por espacios y pasarlo a mayúscula | Si el nombre normalizado está vacío, `"?"`   | No aplica                                                                                                                              |

Estados de disponibilidad del username:

| Estado      | Condición                                                                                                  | Feedback bajo Username                                                             | "Save profile"                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `idle`      | Username vacío o con formato inválido                                                                      | Ninguno                                                                            | Habilitado                                                         |
| `checking`  | Formato válido y esperando el debounce de 500 ms o la consulta en curso                                    | Spinner (sin texto visible; label accesible)                                       | Deshabilitado                                                      |
| `available` | Consulta resuelta para el valor actual con `200 { isAvailable: true }`                                     | `Username is available.` en verde (`text-emerald-600 dark:text-emerald-400`)        | Habilitado (salvo `PUT` pendiente)                                 |
| `taken`     | Consulta resuelta para el valor actual con `200 { isAvailable: false }`                                    | `Username is already taken.` en rojo (`text-destructive`) + `aria-invalid` en input | Deshabilitado; `onSubmit` también bloquea el `PUT`                 |
| `error`     | La consulta de disponibilidad falla (red, `401`, `500`, etc.)                                              | `Could not check username availability.` inline                                    | Habilitado; el `PUT` decide                                        |

Estado del formulario:

- Los valores y errores de campo viven en `useForm` (`formState.errors.displayName`, `formState.errors.username`).
- El error general vive en `formState.errors.root?.server`.
- No hay estado local paralelo para valores, errores de campo ni error general.
- Los errores de validación los produce `zodResolver(UpdateProfileInputSchema)`; los del `PUT` se añaden con `setError("root.server", ...)`.
- La disponibilidad del username es estado derivado de `useWatch` + `useDebouncedValue(500 ms)` + `useQuery` con clave `["username-availability", username]`, `retry: false`, `staleTime: 0`, `gcTime: 0` y `refetchOnWindowFocus: false`. Solo se considera un resultado si `isUsernameValid`, el username normalizado actual coincide con el debounced y la consulta no está fetching y está en éxito o error.

## Implementation plan

1. **Dependencias, UI y helper de iniciales.** Instalar `react-hook-form` y `@hookform/resolvers` en `dependencies` (Zod ya está presente); añadir `Input` y `Label` de shadcn; crear `src/features/profile/utils/profile-form.ts` con `getInitials`. Manual: `npm run build` y `npm run lint` pasan.
2. **Schema Zod y mutación de guardado.** Ampliar `src/features/profile/dtos/profile.ts` con `normalizeUsername`, `isValidUsername`, `UpdateProfileInputSchema`, `UpdateProfileInput` y `UpdateProfileFormValues`; crear `src/features/profile/api/update-me.ts` con `updateMe(input)` (`PUT /api/users/me` con el `email` añadido al input normalizado y respuesta `{ message, user }` parseada con `ProfileSchema`) y `useUpdateMeMutation`, que actualiza la caché `["me", userId]` en `onSuccess` y no pide token. Manual: `npm run build` y `npm run lint` pasan.
3. **Formulario con React Hook Form.** Sustituir el placeholder de `onboarding-page.tsx` por el formulario con la lógica en `useOnboarding`: `useForm` + `zodResolver`, inputs, avatar con `getInitials` del display name inicial, username en minúsculas al escribir, errores de campo, limpieza al editar y botón "Save profile" con estado "Saving…". En este paso cualquier `ApiError` se muestra como error general en `root.server`. Manual: con perfil `null`, rellenar datos válidos y guardar; el navegador aterriza en `/`; con datos inválidos no sale ninguna petición.
4. **Errores del backend al guardar.** En `useOnboarding`, cualquier fallo del `PUT /api/users/me` (red, `400` por username duplicado con `{ ok: false, error: { message } }`, `401`, `500`) se aplica con `setError("root.server", ...)` usando el `message` del `ApiError` o el fallback, conservando los valores escritos. Manual: forzar un error `400` de username duplicado o un fallo de red al guardar y ver el mensaje general sin perder lo escrito.
5. **Disponibilidad de username con debounce.** Ampliar `src/features/profile/dtos/profile.ts` con `CheckUsernameResponseSchema`/`CheckUsernameResponse`; crear `src/features/profile/api/check-username.ts` (`checkUsername`, `usernameAvailabilityQueryKey`, `useUsernameAvailabilityQuery`) y `src/features/profile/hooks/use-debounced-value.ts`. En `useOnboarding`, observar `username` con `useWatch`, normalizarlo, aplicar debounce de 500 ms y consultar disponibilidad solo con formato válido; derivar `idle | checking | available | taken | error`; bloquear el `PUT` si está `checking` o `taken` y bloquear el botón mientras `updateMeMutation.isPending`, `checking` o `taken`. En `onboarding-page.tsx`, mostrar bajo Username el spinner mientras comprueba, la etiqueta verde si está disponible, la roja si está ocupado y el aviso inline si falla la consulta, con `aria-live`/`aria-describedby` y altura reservada. Manual: con backend y sesión sin perfil, teclear un username válido y verificar una sola petición `POST /api/users/check-username` 500 ms tras la última tecla, spinner + botón deshabilitado, etiqueta verde/roja y bloqueo del `PUT` si está ocupado; con username vacío o inválido no debe salir ninguna petición; con el backend desconectado debe aparecer el aviso inline y el botón seguir habilitado.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] `package.json` incluye `react-hook-form` y `@hookform/resolvers` en `dependencies`, y `zod` sigue presente.
- [ ] El formulario de onboarding (`useOnboarding`/`OnboardingPage`) usa `useForm` de `react-hook-form` con `zodResolver(UpdateProfileInputSchema)` y no mantiene estado manual de valores ni de errores.
- [ ] `UpdateProfileInputSchema` aplica las reglas y mensajes de la tabla; `normalizeUsername` e `isValidUsername` se exportan desde `dtos/profile.ts` y `src/features/profile/utils/profile-form.ts` solo exporta `getInitials`.
- [ ] Con sesión sin perfil (`GET /api/users/me` → `200 { user: null }`), `/onboarding` muestra el título "Complete your profile", el input "Display name", el input "Username", el avatar circular con iniciales y el botón "Save profile".
- [ ] Si Clerk devuelve `firstName: "Ada"` y `lastName: "Lovelace"`, "Display name" empieza con "Ada Lovelace" y el avatar muestra "AL".
- [ ] Si Clerk solo devuelve `firstName: "Ada"`, "Display name" empieza con "Ada" y el avatar muestra "A".
- [ ] Si Clerk no devuelve `firstName` ni `lastName`, "Display name" empieza vacío y el avatar muestra "?".
- [ ] "Username" empieza siempre vacío aunque Clerk tenga `user.username`.
- [ ] Escribir mayúsculas en Username las convierte a minúsculas en el input.
- [ ] Enviar "Display name" vacío o con 1 carácter o con 51 caracteres muestra el mensaje correspondiente junto al campo y no envía ninguna petición de red.
- [ ] Enviar "Username" vacío o con valores como `ab`, `ada-lovelace`, `ada lovelace` o `ada!` muestra el mensaje de formato junto al campo y no envía ninguna petición de red; con esos valores tampoco se lanza `POST /api/users/check-username` ni se muestra feedback de disponibilidad.
- [ ] Editar un campo que tiene error limpia el error de ese campo y el error general.
- [ ] Con datos válidos (por ejemplo `"  Ada   Lovelace  "` y `"Ada_1"`), pulsar "Save profile" envía `PUT /api/users/me` con `Authorization: Bearer <token>` y body JSON `{ "displayName": "Ada Lovelace", "username": "ada_1", "email": "<primer emailAddress de Clerk>" }`.
- [ ] Mientras `PUT /api/users/me` está en curso, el botón "Save profile" está deshabilitado y muestra "Saving…".
- [ ] Si `PUT /api/users/me` responde `200` con `{ "message": "...", "user": Profile }`, el navegador aterriza en `/` y renderiza `HomePage`; abrir `/onboarding` después redirige a `/`.
- [ ] Si `PUT /api/users/me` responde `400` con `{ "ok": false, "error": { "message": "username ada_1 is already used" } }` (u otro error no-2xx), el mensaje se muestra como error general en `errors.root?.server` y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] Si `PUT /api/users/me` falla por red o `500`, se muestra un mensaje general de error en `errors.root?.server` y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] Al teclear un username válido (por ejemplo `"Ada_1"`), tras 500 ms sin cambios se envía una sola petición `POST /api/users/check-username` con `Authorization: Bearer <token>` y body JSON `{ "username": "ada_1" }`; teclear rápido varios caracteres no envía peticiones intermedias.
- [ ] Mientras dura el debounce o la petición de disponibilidad de un username con formato válido, se muestra un spinner bajo el campo Username (sin texto visible "Checking availability…"; con etiqueta accesible para lectores de pantalla) y "Save profile" está deshabilitado.
- [ ] Si `POST /api/users/check-username` responde `200 { "isAvailable": true }`, aparece la etiqueta verde `Username is available.` bajo Username y "Save profile" queda habilitado (salvo `PUT` pendiente).
- [ ] Si `POST /api/users/check-username` responde `200 { "isAvailable": false }`, aparece la etiqueta roja `Username is already taken.` bajo Username, el input tiene `aria-invalid="true"` y "Save profile" está deshabilitado; pulsar Enter no envía `PUT /api/users/me`.
- [ ] Al editar el username después de un resultado, el feedback anterior desaparece de inmediato, se programa una nueva comprobación y la respuesta de un valor anterior nunca se muestra para el valor actual.
- [ ] Si `POST /api/users/check-username` falla (red, `401`, `500`), aparece el aviso inline `Could not check username availability.` bajo Username y "Save profile" sigue habilitado; al pulsar se envía el `PUT /api/users/me` y el backend decide.
- [ ] La zona de feedback de disponibilidad bajo Username usa `role="status"`/`aria-live="polite"` y el input la referencia con `aria-describedby` cuando hay un mensaje visible.
- [ ] El avatar no se recalcula mientras se edita "Display name"; solo usa el valor inicial.
- [ ] No existe ningún control para seleccionar, subir o cambiar una foto de perfil.
- [ ] Los textos nuevos del formulario están en inglés.
- [ ] `updateMe(input)` no recibe token y `useUpdateMeMutation()` usa `useAuth()` solo para `userId`, actualiza la caché `["me", userId]` con el perfil devuelto mediante `setQueryData` y `OnboardingPage` no llama a `navigate`.
- [ ] `checkUsername(username)` no recibe token; `useUsernameAvailabilityQuery` solo se habilita con un username de formato válido, no reintenta automáticamente y no muestra datos obsoletos de otro username.
- [ ] No se modifica backend, `HomePage`, guards, `auth`, `api-client.ts` ni `get-me.ts`.

## Decisions

- **Sí:** `react-hook-form` con `zodResolver` de `@hookform/resolvers/zod` y `zod` (ya instalado) para estado, validación y errores. Centraliza las reglas en un schema y elimina el estado manual y las funciones `validate*`.
- **Sí:** `UpdateProfileInputSchema` transforma antes de validar con `normalizeDisplayName` / `normalizeUsername` (`trim`, colapso de espacios y minúsculas). El backend recibe datos canónicos y el cliente valida exactamente lo que envía. `normalizeUsername` e `isValidUsername` se comparten con la comprobación de disponibilidad para no duplicar reglas.
- **Sí:** `getInitials` permanece como helper puro en `profile-form.ts`. El avatar usa el display name inicial y no se actualiza en vivo; el componente de avatar se cambiará en otra spec.
- **Sí:** `mode: "onSubmit"` y `reValidateMode: "onSubmit"` con `clearErrors` al editar. No se marcan errores de obligatorio/formato mientras el usuario escribe por primera vez y editar un campo limpia su error. La única comprobación en tiempo real es la disponibilidad del username.
- **Sí:** cualquier fallo del `PUT` (incluido el `400` de username duplicado con `{ ok: false, error: { message } }`) se muestra como error general en `setError("root.server", ...)` con `ApiError.message` o el fallback. El backend no devuelve errores por campo en este contrato.
- **Sí:** normalizar el username a minúsculas también en el `onChange` con `setValue("username", ..., { shouldValidate: false })` para que el input lo muestre mientras se escribe; el schema vuelve a normalizar al enviar.
- **Sí:** "Display name" prellenado con `firstName` + `lastName` de Clerk normalizados. Es el dato más cercano al nombre real y el usuario puede editarlo antes de guardar.
- **Sí:** "Username" siempre vacío al inicio. El username de LiveChat es propio de la app y puede no coincidir con el de Clerk.
- **Sí:** avatar circular con iniciales del display name inicial y fallback "?". Evita simular una función inexistente; la foto real y el componente de avatar tienen su propia spec.
- **Sí:** éxito = `setQueryData` sobre `["me", userId]` y dejar que `RedirectIfProfileExists` navegue a `/`. Una sola fuente de verdad y sin doble navegación.
- **Sí:** `updateMe(input)` sin token; el interceptor de `api-client.ts` añade `Authorization: Bearer <token>`. `useUpdateMeMutation()` solo necesita `userId` para la caché y lanza `ApiError(401, "Missing session token")` si falta. El body incluye `email` porque el backend lo exige para registrar el usuario.
- **Sí:** usar `Input` y `Label` de shadcn. Mantiene la consistencia visual con `Button` y el resto de la UI.
- **Sí:** textos en inglés, igual que Clerk y los textos existentes. La traducción completa va en su propia spec de i18n.
- **Sí:** comprobar disponibilidad con `POST /api/users/check-username` mediante `apiRequest` (Bearer automático), body `{ username }` normalizado y respuesta `{ isAvailable }` validada con `CheckUsernameResponseSchema`. No se toca el backend.
- **Sí:** debounce de 500 ms con `useDebouncedValue`; solo se consulta con formato válido y nunca con username vacío o inválido. El botón se mantiene habilitado en esos casos para mostrar la validación al enviar.
- **Sí:** estado de disponibilidad derivado de TanStack Query con clave `["username-availability", username]`, `retry: false`, `staleTime: 0`, `gcTime: 0` y `refetchOnWindowFocus: false`. Sin estado manual paralelo; un resultado solo se muestra si coincide con el username normalizado actual, el debounce está al día y la consulta está resuelta. `gcTime: 0` evita reutilizar respuestas viejas al volver a un username anterior.
- **Sí:** feedback bajo Username: spinner sin texto visible mientras comprueba (con texto accesible para lectores de pantalla), etiqueta verde `Username is available.` si está libre, etiqueta roja `Username is already taken.` si está ocupado y aviso inline `Could not check username availability.` si la consulta falla.
- **Sí:** "Save profile" se deshabilita mientras la mutación está pendiente, mientras se comprueba un username con formato válido (debounce o petición) y cuando está ocupado. Permanece habilitado con username vacío/inválido (para mostrar la validación al enviar) y si la comprobación falla. `onSubmit` además no envía el `PUT` salvo que el estado sea `available` o `error`, como defensa ante Enter.
- **Sí:** el backend sigue siendo la fuente de verdad: si el username se ocupa entre el check y el `PUT`, el `PUT` devuelve `400` con `{ ok: false, error: { message } }` y se muestra como error general.
- **No:** subida o selección de imagen de perfil. Solo placeholder visual.
- **No:** enviar `avatarUrl` en el `PUT`. El backend lo inicializa a `null` y la foto se gestiona en otra spec.
- **No:** actualizar el nombre en Clerk con `user.update()`. El perfil de LiveChat vive en el backend propio.
- **No:** preservar `redirect_url` después del onboarding. Solo existe `/` como ruta protegida; cuando haya más rutas se puede añadir.
- **No:** validación de obligatorios/formato en tiempo real ni actualización en vivo del avatar (`watch` del display name para recalcular iniciales). El formato/obligatorio se validan al enviar; solo la disponibilidad del username se comprueba con debounce.
- **No:** reservar el username, hacer polling de disponibilidad ni comprobar disponibilidad en otras pantallas o al perder el foco.
- **No:** Formik, TanStack Form u otra librería de formularios. React Hook Form + Zod cubren el caso y Zod ya estaba instalado.
- **No:** tests automatizados. El repo no tiene runner.

## Risks

| Risk                                                                                        | Mitigation                                                                                                                                          |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| El backend responde con un `message` en inglés distinto al de los mensajes locales          | Los mensajes locales cubren la validación previa al envío; los del backend se muestran tal cual llegan en `root.server`.                              |
| Divergencia entre validación cliente y backend                                              | Las reglas están escritas en el schema y en el contrato; el backend sigue validando y cualquier error del `PUT` se muestra como error general.       |
| Dos usuarios envían el mismo username a la vez o alguien lo ocupa entre el check y el `PUT` | El check deshabilita el envío si ya está ocupado; si cambia antes del `PUT`, el backend responde `400` y el frontend muestra su mensaje en `root.server` sin perder lo escrito. Al editar el username se lanza un nuevo check. |
| La consulta de disponibilidad falla (red, `401`, `500`)                                     | Se muestra el aviso inline `Could not check username availability.` y "Save profile" sigue habilitado; el `PUT` decide al guardar.                   |
| Respuestas tardías de un username anterior llegan después de editar                         | La clave de la consulta incluye el username; solo se muestra el resultado si coincide con el valor normalizado actual y la consulta está resuelta; `gcTime: 0` evita reutilizar datos viejos. |
| El usuario pulsa Enter mientras la comprobación está pendiente o el username está ocupado   | "Save profile" está deshabilitado y `onSubmit` devuelve sin llamar a `mutateAsync` salvo que el estado sea `available` o `error`.                     |
| Exceso de peticiones al escribir rápido                                                     | Debounce de 500 ms, solo se consulta con formato válido y la consulta está deshabilitada para valores inválidos.                                     |
| `setValue` al pasar el username a minúsculas puede mover el cursor al editar en medio        | La transformación solo cambia mayúsculas a minúsculas y no altera la longitud; el schema vuelve a normalizar al enviar.                              |
| Diferencia entre `z.input` y `z.output` del schema transformado                             | `useForm<UpdateProfileFormValues, unknown, UpdateProfileInput>` tipa la entrada y la salida; `handleSubmit` entrega el output.                        |
| Recargar `/onboarding` antes de guardar pierde el username escrito                          | `/me` sigue `null` y el guard devuelve al formulario; display name se reprefilla desde Clerk. No se persiste borrador.                               |
| La caché no refleja el perfil recién guardado                                               | `onSuccess` hace `setQueryData(["me", userId], profile)`; hay criterio de aceptación para el redirect inmediato a `/`.                                |
| La petición `PUT` falla por red durante el guardado                                         | Se muestra el error general en `root.server` y se conservan los valores del formulario para reintentar.                                             |

## What is **not** in this spec

- Subida, selección, recorte o borrado de foto de perfil.
- Actualización en vivo del avatar o sustitución del componente de avatar.
- Edición posterior del perfil o página de ajustes.
- Cambios en el backend, contrato REST, CORS o autorización.
- Cambios en `/`, `HomePage`, guards, `auth`, `api-client.ts` o la consulta `GET /me`.
- Traducción completa de la UI al español.
- Otras librerías de formularios o validación (`formik`, `@tanstack/react-form`, etc.).
- Validación de formato u obligatorios en tiempo real: se validan al enviar; solo la disponibilidad del username se comprueba con debounce.
- Reservar o bloquear el username entre la consulta de disponibilidad y el `PUT`, o comprobar disponibilidad fuera de este formulario.
- Tests automatizados.
- Rutas del chat.
- Modificar SPEC 04.

Cada uno de esos puntos, si se aborda, va en su propia spec.
