# SPEC 08 — Subida de imagen de perfil en el onboarding

> **Status:** Approved
> **Depends on:** SPEC 04, SPEC 05, SPEC 06
> **Date:** 2026-12-29
> **Objective:** Permitir al usuario elegir, previsualizar, subir a Clerk o quitar una foto de perfil (JPG o PNG, hasta 5 MB) en `/onboarding` y enviar el `avatarUrl` resultante en `PUT /api/users/register`.

## Por qué existe este spec

SPEC 06 rediseñó la tarjeta de onboarding con un avatar de solo lectura y dejó fuera a propósito el selector de foto de `references/onboarding.html`. El avatar actual prioriza la foto de Clerk (`user.hasImage`), pero el formulario no permite cambiarla y el backend recibe el perfil sin `avatarUrl`. Esta spec recupera el selector del mockup: el archivo se sube directamente desde el frontend a Clerk con `user.setProfileImage`, se previsualiza en la tarjeta y el backend propio solo recibe la URL de Clerk en `PUT /api/users/register`. El contrato de guardado vigente en el código es `PUT /api/users/register` (`local-register.ts`); esta spec le añade `avatarUrl`.

## Scope

**In:**

- Añadir `src/features/profile/utils/avatar.ts` con las reglas de archivo:
  - `AVATAR_MAX_BYTES = 5 * 1024 * 1024`.
  - `AVATAR_MIME_TYPES = ["image/jpeg", "image/png"]`.
  - `validateAvatarFile(file: File): string | null`: devuelve `null` si el archivo es válido; si no, `"Choose a JPG or PNG image."` cuando el `file.type` no es `image/jpeg` ni `image/png`, o `"Choose an image smaller than 5 MB."` cuando `file.size > AVATAR_MAX_BYTES`. Se comprueba primero el tipo y después el tamaño.
- Crear `src/features/profile/hooks/use-avatar-upload.ts` con `useAvatarUpload({ onError, onClearError })`:
  - Estado inicial `avatarUrl = user?.hasImage ? user.imageUrl : null` con `useUser()` de Clerk.
  - Estado `status: "idle" | "uploading" | "removing"` y `fileError: string | null`.
  - `selectFile(file)`:
    - Si `status !== "idle"`, ignora la llamada.
    - Si `validateAvatarFile(file)` devuelve un mensaje, descarta el archivo, deja la preview en el avatar actual (`avatarUrl` no cambia) y guarda el mensaje en `fileError`; no llama a Clerk.
    - Si el archivo es válido, limpia `fileError` y el error general (`onClearError()`), crea una preview local con `URL.createObjectURL(file)`, pasa `status` a `"uploading"` y llama a `user.setProfileImage({ file })`.
    - Si `ImageResource.publicUrl` es un string, revoca el object URL, limpia la preview local, guarda `publicUrl` en `avatarUrl` y vuelve a `"idle"`.
    - Si `setProfileImage` lanza un error o `publicUrl` es `null`, revoca el object URL, limpia la preview local, vuelve a `"idle"`, mantiene el `avatarUrl` anterior y llama a `onError("Could not upload your profile picture. Please try again.")`.
  - `removeAvatar()`:
    - Si `status !== "idle"` o `avatarUrl === null`, no hace nada.
    - Limpia `fileError` y el error general (`onClearError()`), pasa `status` a `"removing"` y llama a `user.setProfileImage({ file: null })`.
    - En éxito deja `avatarUrl = null` y vuelve a `"idle"`.
    - En fallo mantiene el `avatarUrl` anterior, vuelve a `"idle"` y llama a `onError("Could not remove your profile picture. Please try again.")`.
  - Revoca cualquier object URL pendiente al desmontar.
- Ampliar `src/features/profile/api/local-register.ts` para que `localRegister` acepte `UpdateProfileInput & { email: string; avatarUrl: string | null }` y envíe `avatarUrl` en el body JSON de `PUT /api/users/register`. No se toca `api-client.ts`: el body sigue siendo JSON, sin multipart.
- Cambiar `src/features/profile/hooks/use-onboarding.ts`:
  - Obtener `avatarUrl`, `previewUrl`, `status`, `fileError`, `selectFile` y `removeAvatar` de `useAvatarUpload`, conectando `onError` a `setError("root.server", { message })` y `onClearError` a `clearErrors("root")`.
  - Exponer al componente los nuevos campos y acciones, y mantener `avatarUrl` como fuente de verdad para la preview y para el payload.
  - Incluir `avatarUrl` en el objeto que se pasa a `updateMeMutation.mutateAsync`, de modo que el body sea `{ displayName, username, email, avatarUrl }`.
  - Condición del botón de envío: añadir `avatarStatus !== "idle"` a las condiciones actuales (`updateMeMutation.isPending`, `usernameAvailability === "checking"`, username ocupado).
  - En `onSubmit`, salir sin llamar a la mutación si `avatarStatus !== "idle"`.
  - Mantener intacta toda la lógica de validación, disponibilidad de username, errores de campo, `clearFieldErrors` y el fallback `Could not save your profile. Please try again.` para fallos de `PUT`.
- Sustituir en `src/features/profile/components/onboarding-page.tsx` el bloque de avatar de solo lectura por el selector:
  - Fila equivalente a `.avatar-picker`: `flex items-center gap-[13px] mb-[19px] mt-1` (4px arriba, 19px abajo), con el círculo de avatar de 54px existente (`rounded-full border border-ob-field-border bg-ob-avatar-bg text-ob-avatar-foreground overflow-hidden relative`).
  - Preview del círculo, con prioridad: `previewUrl` (archivo local mientras sube) → `avatarUrl` (foto de Clerk actual o recién subida) → iniciales de `getInitials(initialDisplayName)` → icono `UserRound`. Si hay imagen, `<img src={...} alt="Profile picture preview" className="size-full object-cover" />`.
  - Mientras `status !== "idle"`, superponer en el círculo un overlay centrado con `LoaderCircleIcon` animado y un contenedor `role="status" aria-live="polite"` con texto solo para lectores de pantalla: `Uploading profile picture` si `status === "uploading"`, `Removing profile picture` si `status === "removing"`.
  - Bloque de copy a la derecha, `text-[11px] leading-[1.5] text-ob-muted`:
    - Texto principal como `<label htmlFor="avatar-input">` estilizado como enlace (`font-bold text-ob-focus cursor-pointer`, con foco visible heredado del input): `Add a profile picture (optional)` cuando `avatarUrl === null && previewUrl === null`; `Change profile picture` en el resto de casos.
    - Segunda línea fija: `JPG or PNG, up to 5 MB`.
    - `<input id="avatar-input" type="file" accept="image/jpeg,image/png" className="sr-only peer" />` dentro del mismo bloque, con `disabled={status !== "idle"}`, `aria-invalid={Boolean(fileError)}` y `aria-describedby` con `avatar-help` y, si hay error, `avatar-error`.
    - Al cambiar el archivo, capturar `event.currentTarget.files?.[0]`, resetear inmediatamente `event.currentTarget.value = ""` (permite volver a elegir el mismo archivo) y llamar a `selectFile(file)` si existe.
    - Botón `Remove` (`type="button"`, botón de icono `XIcon` superpuesto como badge sobre el borde superior derecho del avatar en un wrapper `relative` fuera del círculo `overflow-hidden`, con `aria-label="Remove profile picture"`, fondo `bg-ob-primary`/`hover:bg-ob-primary-hover`, borde `border-ob-card`, foco visible 3px/offset 2px, `disabled={status !== "idle"}`) que llama a `removeAvatar()`. Se muestra solo cuando `avatarUrl !== null`.
  - El input de archivo y `Remove` se ven deshabilitados (`peer-disabled:`/`disabled:opacity-60 disabled:cursor-not-allowed`) mientras `status !== "idle"`; los inputs de texto y el resto del formulario siguen editables.
  - Error de archivo bajo la fila, fuera del bloque de copy: `<p id="avatar-error" className="mt-[4px] text-[11px] text-destructive">` con `fileError`. Se limpia al elegir un archivo válido o al quitar la foto.
  - La línea de error general encima del botón (`errors.root?.server?.message`, `role="alert"`, `min-h-[17px]`) sigue siendo el único sitio para los errores de subida, borrado y guardado.
  - El botón de envío conserva su texto actual (`Submit` / `Saving…`) y añade `disabled` mientras `status !== "idle"`.
  - Foco visible con outline de 3px y offset 2px en el label de archivo (vía `peer-focus-visible`) y en `Remove`, coherente con el botón.
- Todo el copy nuevo en inglés.

**Out of scope (for future specs):**

- Recorte, redimensionado, compresión o conversión de imagen en el cliente o servidor.
- Subida o cambio de foto fuera de `/onboarding` (página de ajustes, `HomePage`, menú de usuario).
- Quitar la foto desde otra pantalla o borrar la foto de Clerk fuera de `Remove` en esta tarjeta.
- Implementar o modificar el backend: el dueño lo desarrolla aparte; aquí solo se documenta y consume el contrato con `avatarUrl`.
- Guardar archivos de imagen en el backend propio, multipart o `FormData`.
- Cambiar `api-client.ts`, `ProfileSchema`, `GET /api/users/me`, guards, router, `clerk-provider.tsx` o la configuración de Clerk.
- Cambiar las reglas de nombre/username, disponibilidad, textos de error existentes o el estado pendiente del botón.
- Actualizar en vivo el avatar de `HomePage` tras guardar; ya se resuelve con el perfil que devuelve el backend y `RedirectIfProfileExists`.
- Validación del archivo en el backend o límites propios de Clerk distintos de 5 MB.
- Traducción de la UI al español.
- Tests automatizados.

## Data model

```ts
// src/features/profile/utils/avatar.ts
const AVATAR_MAX_BYTES = 5 * 1024 * 1024
const AVATAR_MIME_TYPES = ["image/jpeg", "image/png"] as const

// null si es válido; si no, mensaje de error para mostrar bajo el selector
function validateAvatarFile(file: File): string | null

// src/features/profile/hooks/use-avatar-upload.ts
type AvatarUploadStatus = "idle" | "uploading" | "removing"

// useAvatarUpload({ onError, onClearError }) => {
//   avatarUrl: string | null        // inicial: user?.hasImage ? user.imageUrl : null
//   previewUrl: string | null       // object URL local solo mientras sube
//   status: AvatarUploadStatus
//   fileError: string | null        // error de tipo/tamaño bajo el selector
//   selectFile: (file: File) => void
//   removeAvatar: () => void
// }

// src/features/profile/api/local-register.ts
type LocalRegisterInput = UpdateProfileInput & {
  email: string
  avatarUrl: string | null
}

// PUT /api/users/register
// Headers: Authorization: Bearer <token de Clerk> (lo añade api-client.ts), Content-Type: application/json
// Body: { displayName: string, username: string, email: string, avatarUrl: string | null }
//        displayName y username normalizados; email = primer emailAddress de Clerk;
//        avatarUrl = URL pública de Clerk tras la última subida/borrado, o la actual si no se tocó
// 200 -> { message: string, user: Profile }   // Profile.avatarUrl refleja el avatarUrl enviado
// Otros no-2xx -> { ok: false, error: { message: string } } (ApiError)

// Clerk (cliente, @clerk/react v6)
// user.setProfileImage({ file })  -> ImageResource { publicUrl: string | null, ... }
// user.setProfileImage({ file: null }) -> elimina la foto del usuario en Clerk
```

Reglas del archivo:

| Caso              | Condición                                     | Resultado                                                                                     |
| ----------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Tipo no permitido | `file.type` no es `image/jpeg` ni `image/png` | Descarta archivo; input reseteado; `fileError = "Choose a JPG or PNG image."`                 |
| Tamaño excesivo   | `file.size > 5 * 1024 * 1024`                 | Descarta archivo; input reseteado; `fileError = "Choose an image smaller than 5 MB."`         |
| Archivo válido    | Tipo permitido y `file.size <= 5 MiB`         | Preview local inmediata + `setProfileImage({ file })`; submit deshabilitado hasta que termine |

Estados del selector:

| Estado      | Condición                                  | Preview                                       | Controles                                                                              |
| ----------- | ------------------------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `idle`      | Sin subida ni borrado en curso             | `previewUrl ?? avatarUrl` → iniciales → icono | Input y `Remove` (si `avatarUrl !== null`) habilitados; submit según reglas existentes |
| `uploading` | `setProfileImage({ file })` en curso       | `previewUrl` con spinner superpuesto          | Input, `Remove` y submit deshabilitados; inputs de texto editables                     |
| `removing`  | `setProfileImage({ file: null })` en curso | `avatarUrl` con spinner superpuesto           | Input, `Remove` y submit deshabilitados; inputs de texto editables                     |

Mensajes nuevos:

| Situación                                  | Dónde se muestra                       | Texto                                                                               |
| ------------------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------- |
| Tipo de archivo no válido                  | Bajo el selector (`#avatar-error`)     | `Choose a JPG or PNG image.`                                                        |
| Archivo mayor de 5 MB                      | Bajo el selector (`#avatar-error`)     | `Choose an image smaller than 5 MB.`                                                |
| Fallo de `setProfileImage({ file })`       | Línea de error general (`root.server`) | `Could not upload your profile picture. Please try again.`                          |
| Fallo de `setProfileImage({ file: null })` | Línea de error general (`root.server`) | `Could not remove your profile picture. Please try again.`                          |
| Fallo de `PUT /api/users/register`         | Línea de error general (`root.server`) | `ApiError.message` o `Could not save your profile. Please try again.` (sin cambios) |

Jerarquía de preview: `previewUrl` → `avatarUrl` → iniciales de `getInitials(initialDisplayName)` → `UserRound`, igual que la tabla de SPEC 06 sustituyendo el primer nivel por el archivo local mientras sube y usando `avatarUrl` como foto actual.

## Implementation plan

1. **Reglas de archivo.** Crear `src/features/profile/utils/avatar.ts` con `AVATAR_MAX_BYTES`, `AVATAR_MIME_TYPES` y `validateAvatarFile(file)`. Manual: `npm run build` y `npm run lint` pasan.
2. **Hook de avatar.** Crear `src/features/profile/hooks/use-avatar-upload.ts` con `useAvatarUpload`: avatar inicial desde Clerk, selección con validación, preview con object URL y `setProfileImage({ file })`, borrado con `setProfileImage({ file: null })`, estados `idle | uploading | removing`, limpieza de object URLs y mensajes de error vía callbacks. Manual: `npm run build` y `npm run lint` pasan.
3. **Contrato de registro y wiring en el hook de onboarding.** Ampliar `local-register.ts` con `avatarUrl: string | null` en el input y en el body JSON. Conectar `useAvatarUpload` dentro de `useOnboarding`: exponer `previewUrl`, `avatarStatus`, `avatarFileError`, `selectAvatarFile`, `removeAvatar`; mapear errores de avatar a `root.server`; limpiar `root` al iniciar una acción válida; añadir `avatarUrl` al payload de registro; bloquear botón y `onSubmit` mientras `status !== "idle"`. Manual: con sesión sin perfil, guardar sin tocar la foto envía `avatarUrl` igual a la URL de Clerk si `hasImage` es `true` o `null` si es `false`; el formulario sigue funcionando igual.
4. **UI del selector y estados pendientes.** Sustituir el bloque de avatar de `onboarding-page.tsx` por la fila con preview, label de archivo (`Add a profile picture (optional)` / `Change profile picture`), ayuda `JPG or PNG, up to 5 MB`, `Remove` condicional, spinner superpuesto con texto accesible, reseteo del input tras cada cambio y error de archivo bajo la fila. Añadir `status !== "idle"` al `disabled` del botón. Manual: elegir JPG/PNG válido muestra preview inmediata, sube a Clerk y al terminar la preview usa la URL de Clerk; el botón queda deshabilitado durante la subida; elegir otro archivo lo reemplaza; `Remove` borra la foto y vuelve a iniciales/icono.
5. **Errores y accesibilidad.** Verificar y ajustar los tres caminos de error: archivo inválido (bajo el selector, sin llamar a Clerk), fallo de subida/borrado (línea general, se conserva el avatar anterior y la selección se descarta), fallo de registro (se conservan valores y avatar). Añadir `aria-invalid`/`aria-describedby`, `role="status"` para el spinner y foco visible en label de archivo y `Remove`. Manual: forzar cada fallo y revisar teclado en light y dark a 1280px y 375px; `npm run build` y `npm run lint`.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Con sesión sin perfil y `hasImage: false`, `/onboarding` muestra el avatar de 54px con las iniciales (o `UserRound` si no hay nombre), el texto `Add a profile picture (optional)`, la ayuda `JPG or PNG, up to 5 MB` y un `<input type="file" id="avatar-input" accept="image/jpeg,image/png">` accesible por teclado; no se muestra `Remove`.
- [ ] Con `hasImage: true`, la preview muestra `<img src={user.imageUrl} alt="Profile picture preview" className="size-full object-cover" />`, el texto principal es `Change profile picture` y se muestra el botón de icono `Remove` (`aria-label="Remove profile picture"`) superpuesto como badge sobre el avatar.
- [ ] Al elegir un JPG o PNG de 5 MB o menos, la preview muestra la imagen local de inmediato con `alt="Profile picture preview"` y se llama una vez a `user.setProfileImage({ file })` con ese archivo.
- [ ] Mientras la subida está en curso, el avatar muestra un spinner superpuesto con texto accesible `Uploading profile picture`, el input de archivo, `Remove` y el botón `Submit` están deshabilitados, y los inputs `Your name` y `Username` siguen editables.
- [ ] Si `setProfileImage` resuelve con `publicUrl`, al terminar la subida la preview usa esa URL, el estado vuelve a `idle`, la ayuda y `Change profile picture` siguen visibles, `Remove` aparece y el botón `Submit` vuelve a habilitarse según las reglas existentes.
- [ ] Al elegir un archivo con tipo distinto de `image/jpeg` o `image/png` (p. ej. GIF o PDF), se muestra `Choose a JPG or PNG image.` bajo el selector, no se llama a `setProfileImage`, la preview sigue mostrando el avatar anterior y el input queda con valor vacío.
- [ ] Al elegir un archivo de más de 5 MB, se muestra `Choose an image smaller than 5 MB.` bajo el selector, no se llama a `setProfileImage`, la preview sigue mostrando el avatar anterior y el input queda con valor vacío.
- [ ] Tras un error de archivo, el formulario se puede enviar sin foto; el error desaparece al elegir después un archivo válido o al ejecutar `Remove`.
- [ ] Volver a elegir el mismo archivo después de un error o de una subida correcta dispara de nuevo el `change` del input.
- [ ] Si `setProfileImage({ file })` falla o devuelve `publicUrl: null`, el archivo seleccionado se descarta, la preview vuelve al avatar anterior, el estado vuelve a `idle`, el botón `Submit` vuelve a habilitarse y la línea general muestra `Could not upload your profile picture. Please try again.`.
- [ ] Con la foto subida correctamente, pulsar `Remove` llama a `user.setProfileImage({ file: null })`; mientras dura, `Removing profile picture` es el texto accesible, input, `Remove` y `Submit` están deshabilitados y la preview muestra el spinner sobre la foto actual.
- [ ] Si `setProfileImage({ file: null })` tiene éxito, la preview pasa a iniciales o `UserRound`, `Remove` desaparece y el texto vuelve a `Add a profile picture (optional)`.
- [ ] Si `setProfileImage({ file: null })` falla, la foto actual se conserva, el estado vuelve a `idle` y la línea general muestra `Could not remove your profile picture. Please try again.`.
- [ ] Al pulsar `Submit` sin tocar la foto y con `hasImage: true`, `PUT /api/users/register` envía `Authorization: Bearer <token>` y body JSON `{ "displayName": "...", "username": "...", "email": "<primer emailAddress de Clerk>", "avatarUrl": "<user.imageUrl>" }`.
- [ ] Al pulsar `Submit` sin tocar la foto y con `hasImage: false`, el body de `PUT /api/users/register` incluye `"avatarUrl": null`.
- [ ] Tras subir una foto nueva, pulsar `Submit` envía en `PUT /api/users/register` el `avatarUrl` igual al `publicUrl` devuelto por Clerk.
- [ ] Tras pulsar `Remove` y completar el borrado, pulsar `Submit` envía en `PUT /api/users/register` `"avatarUrl": null`.
- [ ] Si `PUT /api/users/register` falla (`400`, `401`, `500` o red), se conservan los valores escritos y el `avatarUrl` actual; el mensaje se muestra en la línea general con `role="alert"` y el usuario permanece en `/onboarding`.
- [ ] Si `PUT /api/users/register` responde `200 { message, user }`, el navegador aterriza en `/` y la caché `["me", userId]` contiene el perfil devuelto con su `avatarUrl`.
- [ ] Seleccionar un archivo válido o ejecutar `Remove` limpia el error general anterior (`errors.root`).
- [ ] El label de archivo y `Remove` son accesibles por teclado y muestran foco visible con outline de 3px y offset de 2px; `Remove` expone `aria-label="Remove profile picture"`, el label refleja `Add a profile picture (optional)` o `Change profile picture` según corresponda y el input tiene `aria-describedby` apuntando a la ayuda y, si existe, a `avatar-error`.
- [ ] Elegir un archivo nunca envía `multipart/form-data` ni `FormData`: `local-register.ts` sigue enviando JSON con `apiRequest` y `api-client.ts` no cambia.
- [ ] El código nuevo no usa valores hex del mockup; colores salen de tokens `ob-*` y utilidades semánticas existentes (`text-destructive`).
- [ ] `validateAvatarFile` devuelve `null` para JPG/PNG de hasta `5 * 1024 * 1024` bytes y los mensajes acordados para tipo o tamaño inválido; los object URLs de preview se revocan al terminar la subida y al desmontar.
- [ ] No se modifican la validación de nombre/username, la comprobación de disponibilidad, `ProfileSchema`, `get-me.ts`, `api-client.ts`, guards, router, `clerk-provider.tsx` ni el backend.

## Decisions

- **Sí:** subir la imagen directamente a Clerk desde el frontend con `user.setProfileImage({ file })` al seleccionar un archivo válido. El archivo nunca viaja al backend propio; el backend solo recibe `avatarUrl`.
- **Sí:** subida inmediata al seleccionar, con preview local inmediata y botón de envío deshabilitado mientras sube. Da feedback de error antes de guardar el perfil; el coste aceptado es que la foto de Clerk cambia aunque el usuario abandone el formulario.
- **Sí:** `PUT /api/users/register` recibe siempre `avatarUrl: string | null`, con la URL actual de Clerk (`publicUrl` recién subido, `null` tras `Remove`, o `user.hasImage ? user.imageUrl : null` si no se tocó la foto). El backend no consulta Clerk y su perfil refleja siempre el avatar vigente.
- **Sí:** `Remove` llama a `user.setProfileImage({ file: null })` y borra la foto también en Clerk, dejando `avatarUrl: null`. Mantiene la UI coherente con la subida inmediata y permite volver a iniciales/icono.
- **Sí:** jerarquía de preview `previewUrl` → `avatarUrl` → iniciales del display name inicial → `UserRound`. Conserva la jerarquía de SPEC 06 y añade la vista previa local.
- **Sí:** JPG o PNG hasta 5 MB, como el mockup; se valida en el cliente al seleccionar. No se recorta, redimensiona ni comprime.
- **Sí:** archivo inválido se descarta, input reseteado y mensaje bajo el selector. El formulario se puede enviar sin foto porque es opcional; el error desaparece al elegir un archivo válido o quitar la foto.
- **Sí:** `Remove` es un botón de icono (`XIcon`) superpuesto como badge en la esquina superior derecha del avatar, con `aria-label="Remove profile picture"` y visible solo si hay avatar en Clerk (`avatarUrl !== null`), con texto `Change profile picture` cuando ya hay foto y `Add a profile picture (optional)` cuando no.
- **Sí:** errores de Clerk (`upload`/`remove`) en la línea general con mensajes propios y fallback; errores de archivo bajo el selector. Conserva la línea general de SPEC 06 y separa los errores de validación de archivo.
- **Sí:** `status !== "idle"` deshabilita input de archivo, `Remove` y `Submit`, y `onSubmit` guarda la condición como defensa. Evita carreras entre subida, borrado y registro; los campos de texto siguen editables.
- **Sí:** si Clerk sube la foto pero `PUT /api/users/register` falla, el `avatarUrl` subido se conserva y se reenvía al reintentar. No se vuelve a subir el archivo.
- **Sí:** `previewUrl` con `URL.createObjectURL` y revocación al terminar o desmontar, en lugar de base64/`FileReader`. Evita duplicar memoria del archivo y mantiene el estado de preview separado del `avatarUrl` guardado.
- **No:** multipart, `FormData` o subida al backend propio. El archivo no pasa por el backend; `api-client.ts` no cambia.
- **No:** borrar o restaurar la foto anterior de Clerk tras reemplazarla. `setProfileImage` reemplaza sin vuelta atrás en Clerk.
- **No:** quitar foto desde `HomePage` o ajustes, ni recorte o compresión. Cada cosa, si llega, va en su propia spec.
- **No:** tests automatizados. El repo no tiene runner.

## Risks

| Risk                                                                                                      | Mitigation                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La foto de Clerk cambia al seleccionarla aunque el usuario no llegue a guardar el perfil                  | Aceptado por la subida inmediata; al volver a `/onboarding` la foto nueva ya es el avatar actual de Clerk y se envía al guardar.                              |
| `setProfileImage` sube la foto pero `PUT /api/users/register` falla                                       | Se conservan los valores y el `avatarUrl` subido; al reintentar se reutiliza sin volver a subir.                                                              |
| El archivo se elige o se pulsa `Remove` mientras hay una operación en curso                               | `status !== "idle"` deshabilita input, `Remove` y `Submit`; las acciones ignoran llamadas si no están en `idle`; `onSubmit` también sale sin mutar.           |
| Fuga de memoria por object URLs de preview                                                                | Se revoca el object URL al terminar la subida (éxito o fallo) y al desmontar el hook.                                                                         |
| El backend todavía no acepta `avatarUrl` en `PUT /api/users/register`                                     | El contrato se documenta en esta spec; hasta que el backend lo acepte, el registro responde `400` y se muestra el mensaje en la línea general.                |
| Clerk rechaza la imagen por sus propios límites aunque pase la validación de 5 MB                         | El fallo de `setProfileImage` se captura, se descarta la selección, se vuelve al avatar anterior y se muestra el mensaje de error.                            |
| La URL de Clerk guardada en el backend queda obsoleta si el usuario cambia de foto fuera de esta pantalla | Fuera de alcance: el backend guarda la URL que el frontend envía en cada registro; la edición de perfil irá en otra spec.                                     |
| La preview local y la URL de Clerk difieren si el CDN tarda en servir la imagen nueva                     | Al terminar la subida se usa `publicUrl`; si la carga fallara visualmente, el avatar mantiene el contenedor circular con `object-cover` y no rompe el layout. |

## What is **not** in this spec

- Recorte, redimensionado, compresión o conversión de la imagen.
- Subida o cambio de foto fuera de `/onboarding`.
- Borrar la foto de Clerk desde otra pantalla o restaurar la foto anterior.
- Multipart, `FormData` o almacenamiento de imágenes en el backend propio.
- Cambios en el backend, `api-client.ts`, `ProfileSchema`, `GET /api/users/me`, guards, router o `clerk-provider.tsx`.
- Cambios en validación de nombre/username, disponibilidad o textos existentes.
- Traducción de la UI al español.
- Tests automatizados.

Cada uno de esos puntos, si se aborda, va en su propia spec.
