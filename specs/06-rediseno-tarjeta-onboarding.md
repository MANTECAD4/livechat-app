# SPEC 06 — Rediseño de la tarjeta de onboarding

> **Status:** Implemented
> **Depends on:** SPEC 04, SPEC 05
> **Date:** 2026-12-22
> **Objective:** Rediseñar `/onboarding` como una tarjeta centrada con el estilo visual de `references/onboarding.html` (marca, copy adaptado y avatar Clerk → iniciales → icono) manteniendo intacta la lógica de formulario, validación y disponibilidad de SPEC 05.

## Por qué existe este spec

SPEC 05 implementó el formulario de onboarding de forma funcional pero con el estilo genérico de shadcn, sin seguir la dirección visual de los mockups. `references/onboarding.html` define la tarjeta de alta (`.signup-card`) dentro de un concepto de chat llamado "Common": solo oscuro, con marca `c`, copy propio, selector de foto y un shell de chat difuminado detrás. Esta spec adapta esa tarjeta a la app real: sin shell de chat (aún no existe), con tema claro y oscuro, tipografía Geist, copy del mockup adaptado a LiveChat y un avatar de solo lectura que prioriza la foto de Clerk. El contrato REST y toda la lógica de SPEC 05 no cambian.

## Scope

**In:**

- Añadir en `src/index.css` los tokens `--ob-*` de la tarjeta de onboarding en `:root` (light) y `.dark` (dark), y su mapeo en `@theme inline` como `--color-ob-*` y `--shadow-ob`. No se tocan los tokens shadcn existentes ni el orden de `@layer`/`@import`.
- Cambiar `getInitials(displayName)` en `src/features/profile/utils/profile-form.ts` para que devuelva `""` en lugar de `"?"` cuando el display name normalizado está vacío. Sigue siendo el único helper del archivo.
- Exponer `avatarUrl: string | null` desde `src/features/profile/hooks/use-onboarding.ts` con `user?.hasImage ? user.imageUrl : null`. El resto del hook no cambia.
- Sustituir el markup de `src/features/profile/components/onboarding-page.tsx` por una tarjeta centrada con los tokens `ob-*`, manteniendo `Input`, `Label` y `Button` de shadcn personalizados con `className` (el `cn` del proyecto fusiona conflictos).
- Estructura y estilos de la tarjeta, de arriba abajo:
  - Página: `min-h-screen`, fondo `--ob-canvas`, contenido centrado, padding 28px en escritorio y 14px por debajo de 480px.
  - Tarjeta: ancho `min(440px, 100%)`, padding 30px (25px 21px por debajo de 480px), radio 22px, fondo `--ob-card`, borde `--ob-card-border`, sombra `--ob-shadow`.
  - Marca: cuadro de 42×42, radio 14px, fondo `--ob-primary`, letra `c` minúscula en blanco, `aria-hidden="true"`, margen inferior 19px.
  - `<h1>`: "Make yourself at home." en negrita (24px, tracking negativo).
  - Lede: "Create your profile to start conversations with your people." en `--ob-muted`.
  - Campo "Your name": `Label` "Your name", input `id="displayName"`, `name="displayName"`, `autoComplete="name"`, placeholder "e.g. Jamie Parker". Sin `maxLength`.
  - Campo "Username": `Label` "Username", input `id="username"`, `name="username"`, `autoComplete="off"`, `autoCapitalize="none"`, `spellCheck={false}`, placeholder "jamieparker", prefijo visual `@` decorativo (`aria-hidden="true"`). Sin `maxLength`.
  - Hint bajo Username: "Your unique handle. Letters, numbers, and underscores." (`id="username-hint"`, 10px, `--ob-hint`).
  - Avatar de solo lectura a continuación de Username, antes del error general y del botón: círculo de 54px, fondo `--ob-avatar-bg`, borde `--ob-field-border`, `overflow-hidden`, con la jerarquía de la tabla del modelo de datos. Sin texto de subida, sin botón y sin `<input type="file">`.
  - Línea de error general (`errors.root?.server`) encima del botón, como `.signup-error`: `role="alert"`, 11px, color `text-destructive`, `whitespace-pre-line`, `min-height: 17px` para reservar la línea y evitar saltos de layout.
  - Inputs: altura 44px, padding horizontal 13px (29px a la izquierda en Username por el prefijo `@`), radio 11px, borde `1px solid --ob-field-border`, fondo `--ob-field`, texto 13px `--ob-foreground`, placeholder `--ob-placeholder`. En foco: borde `--ob-focus` y anillo `0 0 0 3px --ob-focus-ring`.
  - Labels: 11px, negrita, color `--ob-label`, margen inferior 7px.
  - Botón de envío: ancho completo, altura 46px, radio 12px, fondo `--ob-primary`, texto blanco 13px en negrita, hover `--ob-primary-hover`; texto "Create account" y "Saving…" mientras `updateMeMutation.isPending`. Deshabilitado con `opacity` reducida, `cursor-not-allowed` y sin hover. Foco visible: outline 3px `--ob-focus` con offset 2px.
  - Nota de privacidad bajo el botón: "Your username helps friends find you." centrada, 10px, `--ob-muted`.
- Estados de error y disponibilidad: se conserva la organización de SPEC 05.
  - Error de "Your name" bajo su input (`id="displayName-error"`) y `aria-invalid`/`aria-describedby` en el input.
  - Error de "Username" y zona de disponibilidad (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) bajo el input, después del hint. El `aria-describedby` del input incluye `username-hint`, `username-error` y `username-status` según corresponda.
  - Spinner, "Username is available." en `text-emerald-600 dark:text-emerald-400`, "Username is already taken." en `text-destructive` y "Could not check username availability." sin cambios de texto ni de lógica.
- Foco visible en todos los controles interactivos en ambos temas y transiciones de color suaves.
- Textos visibles en inglés. Todos los colores de la tarjeta salen de tokens `ob-*` o de las utilidades semánticas existentes (`text-destructive`, emerald); ningún hex del mockup se repite en `onboarding-page.tsx`.

**Out of scope (for future specs):**

- Selector de foto de perfil, preview local con `FileReader`, validación de imagen o límite de 5 MB.
- Subida de avatar, envío de `avatarUrl` en `PUT /api/users/me` o cambios en el backend.
- Shell del chat (rail, sidebar, cabecera, mensajes) o fondo desenfocado tipo backdrop del mockup.
- Botón close, toast "Profile ready" o cualquier mención a "Common".
- Cambios en `UpdateProfileInputSchema`, mensajes de validación, reglas de username, disponibilidad con debounce, `useUpdateMeMutation`, `checkUsername` o `update-me.ts`.
- `maxLength` 60/24 ni permitir mayúsculas sin normalizar; se mantienen las reglas 2–50 y 3–20 en minúsculas de SPEC 05.
- Fuentes Manrope/DM Sans, Google Fonts o cambios en la tipografía global.
- Actualización en vivo de las iniciales al editar "Your name".
- Cambios en `HomePage`, `ProfileLoadError`, páginas de auth, guards, router, `clerk-provider.tsx` o `index.css` fuera de los tokens nuevos.
- Traducción de la UI al español.
- Tests automatizados.
- Editar SPEC 04 o SPEC 05.

## Data model

No hay datos nuevos ni cambios en schemas Zod, contrato REST ni estado persistido.

```ts
// src/features/profile/utils/profile-form.ts
export function getInitials(displayName: string): string
// "" si el display name normalizado está vacío; si no, inicial del primer carácter
// de las dos primeras palabras en mayúsculas.

// Retorno de useOnboarding(): campo nuevo
avatarUrl: string | null // user?.hasImage ? user.imageUrl : null
```

Jerarquía del avatar (solo lectura, usa `initialDisplayName` y `avatarUrl`, nunca el `displayName` que se está escribiendo):

| Prioridad | Condición                                                       | Render                                                                                 |
| --------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 1         | `avatarUrl !== null`                                            | `<img src={avatarUrl} alt="" className="size-full object-cover" />`                    |
| 2         | `avatarUrl === null` y `getInitials(initialDisplayName) !== ""` | Iniciales en texto, color `--ob-avatar-foreground`                                     |
| 3         | `avatarUrl === null` y `getInitials(initialDisplayName) === ""` | `UserRound` de `lucide-react` con `aria-hidden="true"`, color `--ob-avatar-foreground` |

Tokens en `src/index.css`:

| Token CSS                | Light                             | Dark                          | Uso                                 |
| ------------------------ | --------------------------------- | ----------------------------- | ----------------------------------- |
| `--ob-canvas`            | `#f4f8f7`                         | `#0d191b`                     | Fondo de la página                  |
| `--ob-card`              | `#ffffff`                         | `#142326`                     | Fondo de la tarjeta                 |
| `--ob-card-border`       | `#e6eeee`                         | `#304548`                     | Borde de la tarjeta                 |
| `--ob-foreground`        | `#172b31`                         | `#e5eeee`                     | Título, valores de input            |
| `--ob-muted`             | `#829397`                         | `#9aadae`                     | Lede y nota de privacidad           |
| `--ob-label`             | `#304449`                         | `#cfdddd`                     | Labels de campo                     |
| `--ob-field`             | `#f5f8f8`                         | `#192a2d`                     | Fondo de inputs                     |
| `--ob-field-border`      | `#e1eaea`                         | `#304548`                     | Borde de inputs y del avatar        |
| `--ob-placeholder`       | `#a5b1b2`                         | `#819496`                     | Placeholder                         |
| `--ob-hint`              | `#829397`                         | `#819496`                     | Hint de username y prefijo `@`      |
| `--ob-primary`           | `#087f78`                         | `#087f78`                     | Marca y fondo del botón             |
| `--ob-primary-hover`     | `#099188`                         | `#099188`                     | Hover del botón                     |
| `--ob-focus`             | `#087f78`                         | `#56c2b4`                     | Borde de input enfocado y outline   |
| `--ob-focus-ring`        | `rgba(8,127,120,0.16)`            | `rgba(38,166,154,0.16)`       | Anillo de foco                      |
| `--ob-avatar-bg`         | `#e2f4f1`                         | `#203235`                     | Fondo del círculo de avatar         |
| `--ob-avatar-foreground` | `#087f78`                         | `#9db0b1`                     | Iniciales e icono dentro del avatar |
| `--ob-shadow`            | `0 24px 70px rgba(29,61,64,0.12)` | `0 30px 90px rgba(0,0,0,0.5)` | Sombra de la tarjeta                |

Convenciones:

- Los tokens `--ob-*` se definen en `:root` y se sobrescriben en `.dark`, igual que los tokens shadcn existentes.
- `@theme inline` los expone como `--color-ob-<nombre>: var(--ob-<nombre>)` y `--shadow-ob: var(--ob-shadow)` para usar `bg-ob-card`, `text-ob-muted`, `shadow-ob`, etc.
- El tema claro se deriva de la paleta clara del shell del mockup; el oscuro sale de `.signup-card` del mockup.

## Implementation plan

1. **Tokens visuales.** Añadir los tokens `--ob-*` en `:root` y `.dark` de `src/index.css` y su mapeo en `@theme inline`. No tocar los tokens shadcn ni el orden de `@layer`/`@import`. Manual: `npm run build` y `npm run lint` pasan; el resto de pantallas se ve igual.
2. **Avatar en el hook.** Exponer `avatarUrl` desde `useOnboarding` (`user?.hasImage ? user.imageUrl : null`) sin cambiar el resto del retorno ni la lógica de envío. Manual: `npm run build` y `npm run lint` pasan; `/onboarding` sigue funcionando.
3. **Rediseño de la tarjeta.** En `onboarding-page.tsx`, sustituir el markup por la tarjeta centrada con marca "c", título, lede, campos "Your name" y "Username" con prefijo `@`, placeholder y hint, avatar 54px con la jerarquía foto de Clerk → iniciales → `UserRound`, línea de error general sobre el botón, botón "Create account"/"Saving…" y nota de privacidad. Cambiar `getInitials` para devolver `""` sin nombre. Mantener `useForm`, `register`, `setValue`, `clearFieldErrors`, `handleSubmit`, `noValidate`, `aria-invalid`, `aria-describedby`, la zona `role="status"` y todos los textos de feedback de SPEC 05. Manual: con perfil `null`, completar el formulario y guardar aterriza en `/`; los errores de validación y de servidor se muestran correctamente.
4. **Foco, estados y responsive.** Aplicar foco visible a inputs y botón, hover del botón, estado deshabilitado y pendiente, altura reservada de la línea de error y paddings responsive (página 28px → 14px, tarjeta 30px → 25px 21px por debajo de 480px). Manual: `npm run build` y `npm run lint`; revisar en navegador o Playwright en light y dark a 1280px, 440px y 375px.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] `src/index.css` conserva `@layer theme, base, clerk, components, utilities;` antes de `@import "tailwindcss"` y declara todos los tokens `--ob-*` en `:root` y `.dark`, expuestos en `@theme inline`.
- [ ] Con sesión sin perfil (`GET /api/users/me` → `200 { user: null }`), `/onboarding` muestra una tarjeta centrada de ancho máximo 440px con la marca "c", el título "Make yourself at home.", el lede "Create your profile to start conversations with your people.", los labels "Your name" y "Username", los placeholders "e.g. Jamie Parker" y "jamieparker", el prefijo visual `@`, el hint "Your unique handle. Letters, numbers, and underscores.", el avatar circular, el botón "Create account" y la nota "Your username helps friends find you.".
- [ ] La página no muestra "Complete your profile", "Save profile", la palabra "Common", botón de cerrar, toast ni `<input type="file">`.
- [ ] "Your name" sigue prellenado con el nombre normalizado de Clerk y "Username" empieza siempre vacío.
- [ ] Escribir mayúsculas en Username las convierte a minúsculas en el input; escribir `@` no se elimina y produce el error de formato al enviar.
- [ ] Los inputs conservan `id="displayName"` e `id="username"`, están asociados a sus `<Label>` con `htmlFor`, y tienen `autoComplete="name"` y `autoComplete="off"` respectivamente.
- [ ] Si Clerk devuelve `hasImage: true`, el avatar muestra `<img>` con `src` igual a `user.imageUrl`, `object-cover` y `alt=""`, aunque el display name esté vacío.
- [ ] Si Clerk devuelve `hasImage: false` y un display name inicial "Ada Lovelace", el avatar muestra "AL" en texto; si solo hay `firstName: "Ada"`, muestra "A".
- [ ] Si Clerk devuelve `hasImage: false` y no hay nombre, el avatar muestra el icono `UserRound` y en ningún caso el carácter "?".
- [ ] Las iniciales del avatar no cambian al editar "Your name"; solo usan el display name inicial.
- [ ] El avatar no tiene comportamiento interactivo, no recibe foco y no existe ningún control para seleccionar, subir o quitar una foto.
- [ ] Enviar "Your name" vacío, de 1 carácter o de 51 caracteres muestra el mensaje correspondiente bajo el campo con `aria-invalid="true"` y `aria-describedby="displayName-error"`, y no envía ninguna petición.
- [ ] Enviar "Username" vacío o con `ab`, `ada-lovelace`, `ada lovelace` o `ada!` muestra el mensaje de formato bajo el campo con `aria-invalid="true"` y no lanza `PUT` ni `POST /api/users/check-username`.
- [ ] Editar un campo con error limpia el error de ese campo y el error general.
- [ ] La comprobación de disponibilidad mantiene el comportamiento de SPEC 05: 500 ms de debounce, una sola petición `POST /api/users/check-username` por valor estable, spinner accesible bajo Username, etiqueta verde `Username is available.`, etiqueta roja `Username is already taken.` con `aria-invalid="true"` y botón deshabilitado, y aviso `Could not check username availability.` sin bloquear el botón cuando falla la consulta.
- [ ] La zona de feedback de disponibilidad usa `role="status"` y `aria-live="polite"`, y el input la referencia con `aria-describedby` cuando hay mensaje, además del hint.
- [ ] Con datos válidos, pulsar "Create account" envía `PUT /api/users/me` con `Authorization: Bearer <token>` y body JSON `{ "displayName": "...", "username": "...", "email": "<primer emailAddress de Clerk>" }`, sin campos nuevos.
- [ ] Mientras `PUT /api/users/me` está en curso, el botón está deshabilitado y muestra "Saving…".
- [ ] Si `PUT /api/users/me` responde `200`, el navegador aterriza en `/` y abrir `/onboarding` después redirige a `/`.
- [ ] Si `PUT /api/users/me` falla (`400`, `401`, `500` o red), el mensaje aparece en la línea de error encima del botón con `role="alert"`, la línea mantiene una altura mínima de 17px y el usuario permanece en `/onboarding` con los valores escritos.
- [ ] El botón "Create account" mide 46px de alto, usa fondo `#087f78` y hover `#099188`, y muestra foco visible con outline de 3px y offset de 2px.
- [ ] Los inputs miden 44px de alto, usan fondo `--ob-field` y borde `--ob-field-border` en ambos temas, y en foco muestran borde `--ob-focus` y anillo de foco.
- [ ] En tema claro (sin `.dark`) la página usa fondo `#f4f8f7` y la tarjeta `#ffffff`; en tema oscuro (`.dark`) la página usa `#0d191b` y la tarjeta `#142326`.
- [ ] En `onboarding-page.tsx` no hay valores hex del mockup; todos los colores salen de tokens `ob-*` o de utilidades semánticas existentes.
- [ ] La tipografía calculada de la tarjeta es Geist Variable; `package.json` no añade fuentes ni el navegador hace peticiones a `fonts.googleapis.com` o `fonts.gstatic.com`.
- [ ] A 375px de ancho no hay scroll horizontal y la tarjeta usa padding 25px 21px con 14px de padding de página.
- [ ] `getInitials` devuelve `""` con un display name vacío o solo espacios y mantiene las iniciales de las dos primeras palabras en el resto de casos.
- [ ] `useOnboarding` expone `avatarUrl` calculado con `user?.hasImage ? user.imageUrl : null` y no se añade estado nuevo.
- [ ] No se modifican `dtos/profile.ts`, `update-me.ts`, `check-username.ts`, `use-debounced-value.ts`, `update-me`/`get-me`, guards, `router.tsx`, `HomePage`, páginas de auth, `clerk-provider.tsx`, `package.json` ni el backend.

## Decisions

- **Sí:** solo la tarjeta centrada sobre el canvas de la app, sin replicar el rail, sidebar ni chat del mockup. Ese shell no existe todavía y merece su propia spec.
- **Sí:** tokens `--ob-*` con variante light y dark en `src/index.css`. El mockup solo define la tarjeta en oscuro; el tema claro se deriva de la paleta clara del shell del mockup y ambos temas comparten el mismo componente.
- **Sí:** mantener Geist Variable. Evita dependencias nuevas, peticiones externas y romper la coherencia con el resto de la app; el peso y tracking del mockup se replican con utilidades de Geist.
- **Sí:** copy del mockup adaptado ("Make yourself at home.", "Your name", "Create account", hint, lede sin "Common", nota "Your username helps friends find you.") pero reglas, mensajes y estados de SPEC 05. La validación 2–50 y 3–20 en minúsculas ya está implementada, documentada y probada; cambiarla abriría una spec de contrato de validación.
- **Sí:** no añadir `maxLength` 60/24. El mockup los usa con sus propias reglas; con las reglas actuales, un `maxLength` impediría teclear 51 caracteres y rompería el criterio de validación vigente.
- **Sí:** "Create account" como CTA aunque la cuenta Clerk ya exista, y "Saving…" como texto pendiente. Es el copy del mockup y el estado pendiente ya existe.
- **Sí:** marca "c" como elemento decorativo `aria-hidden="true"`. Es el identificador visual de la card del mockup y no compite con el heading.
- **Sí:** avatar de solo lectura con jerarquía foto de Clerk (`hasImage` → `user.imageUrl`) → iniciales del display name inicial → icono `UserRound`. Se comprueba `hasImage` porque Clerk siempre devuelve una `imageUrl` (a veces un avatar por defecto) y sin esa comprobación nunca se verían las iniciales.
- **Sí:** `getInitials` devuelve `""` en lugar de `"?"` y el componente decide el icono. El helper sigue siendo puro y el fallback visual queda en la UI.
- **Sí:** las iniciales usan el display name inicial y no se recalculan en vivo. Mantiene el criterio de SPEC 05 y evita re-renders por cada tecla.
- **Sí:** errores de campo y disponibilidad bajo sus campos; error del servidor en una línea superior al botón como `.signup-error` con altura reservada. Conserva la accesibilidad ya implementada y recoge la estética del mockup para el error general.
- **Sí:** reutilizar `text-destructive` y `text-emerald-600 dark:text-emerald-400` para error y éxito. Ya funcionan en ambos temas y son accesibles; el `#ff9e9e` del mockup es específico del fondo oscuro.
- **Sí:** mantener `Input`, `Label` y `Button` de shadcn con `className` sobreescribiendo con tokens `ob-*`. Respeta el patrón del proyecto y la decisión de SPEC 05; `cn` fusiona las clases en conflicto.
- **No:** selector de archivo, preview local o subida de foto. El backend no tiene contrato para `avatarUrl` y el usuario confirmó que el alcance es solo rediseño.
- **No:** fondo con shell del chat desenfocado, botón close o toast. No hay nada detrás del onboarding y el éxito ya redirige a `/`.
- **No:** DM Sans, Manrope o Google Fonts.
- **No:** cambios en validación, disponibilidad, `PUT`, backend ni tests automatizados (el repo no tiene runner).

## Risks

| Risk                                                                                                                        | Mitigation                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| El mockup solo define la tarjeta en oscuro y el tema claro puede perder contraste                                           | El tema claro se deriva de la paleta clara del mockup y se revisa contraste de texto, labels, hint y foco en ambos temas antes de cerrar la spec. |
| Tras ver el selector de foto del mockup se espera poder cambiar la foto en el onboarding                                    | La spec lo excluye explícitamente; la subida de avatar va en su propia spec junto al contrato de backend.                                         |
| `user.imageUrl` de Clerk devuelve un avatar por defecto aunque el usuario no haya subido foto                               | Se usa `user.hasImage` como condición; con `false` se muestran iniciales o el icono genérico.                                                     |
| Las clases base de shadcn (`h-8`, `rounded-lg`, `dark:bg-input/30`, `focus-visible:border-ring`) pisan el diseño del mockup | Se sobreescriben con `className` mediante `cn`; hay criterios de aceptación de altura, fondos, foco y ambos temas, verificables en el navegador.  |
| Cambiar el fallback de `getInitials` de `"?"` a `""` afecta a otros consumidores                                            | Solo `onboarding-page.tsx` usa `getInitials` en `src/`; el cambio se hace en el mismo paso que el rediseño del avatar.                            |
| El error del servidor puede ocupar varias líneas y desplazar el botón                                                       | La línea usa `min-height` en lugar de altura fija; solo crece cuando hay un mensaje largo, que es un caso puntual.                                |

## What is **not** in this spec

- Selector de foto de perfil, preview local, límite de 5 MB ni subida de avatar.
- `avatarUrl` en `PUT /api/users/me` o cualquier cambio de backend.
- Shell del chat o backdrop desenfocado del mockup.
- Botón close, toast o menciones a "Common".
- Cambios en validación, disponibilidad de username, mutación de guardado o contrato REST.
- DM Sans, Manrope o Google Fonts.
- Actualización en vivo de las iniciales.
- Cambios en guards, router, `HomePage`, auth, `clerk-provider.tsx` o tests.
- Traducción de la UI al español.

Cada uno de esos puntos, si se aborda, va en su propia spec.
