# SPEC 11 — Home autenticado con lista de conversaciones y empty state

> **Status:** Approved
> **Depends on:** SPEC 03, SPEC 04, SPEC 05, SPEC 08, SPEC 09
> **Date:** 2027-01-01
> **Objective:** Sustituir el placeholder de `/` por un home autenticado a pantalla completa fiel a `references/home-light.html` con rail, sidebar, el canal general en la lista de conversaciones, un empty state de app al inicio y un empty state en la conversación de General.

## Por qué existe este spec

`HomePage` sigue siendo un placeholder de depuración con email, botón de `Sign out` y pruebas de WebSocket. El backend todavía no expone conversaciones ni mensajes, así que este spec monta primero el shell visual del home, aísla sus estilos en tokens `--home-*` (solo tema claro, como auth en SPEC 09) y deja todos los controles sin función como inertes para no inventar contrato de API ni datos de ejemplo.

## Scope

**In:**

- Añadir en `src/index.css`, en `:root` y sin variante en `.dark`, los tokens `--home-*` de la tabla del data model, y su mapeo en `@theme inline` (`--color-home-*` y `--shadow-home`). No se tocan los tokens `--auth-*`, `--ob-*`, los tokens shadcn ni el orden de `@layer`/`@import`.
- Añadir el componente shadcn `dropdown-menu` con `npx shadcn@latest add dropdown-menu` (`src/components/ui/dropdown-menu.tsx`, Base UI) sin añadir dependencias nuevas a `package.json`/`package-lock.json`.
- Crear `src/features/chat/utils/profile.ts` con `getInitials(displayName)`: iniciales en mayúsculas de las dos primeras palabras separadas por espacios; `"?"` si el nombre queda vacío.
- Crear `src/features/chat/components/profile-avatar.tsx` exportando `ProfileAvatar({ profile, className, alt })`:
  - Si `profile.avatarUrl` no es `null`, renderiza `<img src={avatarUrl} alt={alt ?? ""}>` con `object-cover` y `rounded-full`.
  - Si es `null`, renderiza un círculo `bg-home-avatar text-white` con `getInitials(profile.displayName)` en negrita.
  - El tamaño y el radio salen de `className`; sin tokens nuevos de tamaño.
- Crear `src/features/chat/components/account-menu.tsx` exportando `AccountMenu({ profile, className })`:
  - Trigger: `<button type="button">` con `ProfileAvatar`, `aria-label="Account menu"`, radio y foco visible (`outline-3` teal con offset 2px).
  - Contenido: nombre visible `profile.displayName`, `@username` en `text-home-muted`, separador y acción `Sign out`.
  - `Sign out` llama a `useSignOut()` y cierra el menú; no hay más acciones.
  - Usa los primitivos de `src/components/ui/dropdown-menu.tsx`; el contenido se posiciona en un portal para no quedar recortado por el `overflow-hidden` del shell.
- Crear `src/features/chat/components/app-rail.tsx` exportando `AppRail({ profile })`:
  - `<nav aria-label="Main navigation">` de 72px de ancho (60px por debajo de 850px), fondo `bg-home-rail`, borde derecho `border-home-line`, columna centrada con padding vertical 22px y gap 18px.
  - Marca arriba: cuadrado de 38px, `rounded-[13px]`, `bg-home-teal`, isotipo de `PingULogo` en blanco (sin wordmark, ocultando su `span` de texto), `role="img"` y `aria-label="Ping-u"`, con margen inferior 20px.
  - Botones del rail, todos `disabled` e inertes, de 40px, `rounded-xl`, icono `lucide-react` de 19px:
    - `Chats` (`MessageCircle`), activo: `bg-home-teal-light text-home-teal`.
    - `Contacts` (`Users`), inactivo: `text-home-muted`.
    - Sin botón `Files` (eliminado a propósito).
  - Separador flexible (`flex-1`).
  - `Settings` (`Settings`), inactivo e inerte.
  - Abajo, `AccountMenu` con `ProfileAvatar` de 36px.
  - Oculto por completo por debajo de 650px.
- Crear `src/features/chat/components/conversation-sidebar.tsx` exportando `ConversationSidebar({ profile, onOpenGeneral, generalSelected })`:
  - `<aside>` de 320px de ancho (285px entre 651px y 850px, 100% por debajo de 650px), borde derecho `border-home-line`, columna.
  - Cabecera con padding `26px 22px 14px` (`20px` arriba en móvil): `h1` `Messages` de 22px extrabold con tracking negativo; a la derecha, botón de compose de 36px (`rounded-[11px]`, borde `border-home-line`, fondo `bg-home-paper`, icono `Plus`, `aria-label="New message"`, `disabled`) y, solo por debajo de 650px, `AccountMenu` con avatar de 32px para conservar `Sign out` en móvil.
  - Buscador: contenedor de 42px, `rounded-[11px]`, `bg-home-soft`, icono `Search` y `<input>` con `placeholder="Search conversations"`, `aria-label="Search conversations"`, `disabled` e inerte, sin `onChange`.
  - Filtros en fila con padding `7px 22px 14px` y gap 7px: `All` (activo: `bg-home-teal-light text-home-teal`), `People` y `Groups` (`text-home-filter`); píldoras de 12px semibold, `disabled` e inertes, sin contadores.
  - Lista de conversaciones con `padding: 0 10px 12px` y scroll propio (`overflow-auto min-h-0`): un único elemento `General` como `<button type="button">` de ancho completo:
    - Avatar circular de 36px `bg-home-teal-light text-home-teal` con icono `Hash` (aria-hidden), nombre `General` en 13px bold, sin hora ni badge de no leídos.
    - Preview `No messages yet` en 11.5px `text-home-muted`.
    - Arranca sin selección; cuando `generalSelected` es `true` usa `bg-home-row-selected` y `aria-pressed="true"`; hover `bg-home-row-hover`.
    - Al pulsarlo llama a `onOpenGeneral`.
- Crear `src/features/chat/components/conversation-empty.tsx` exportando `ConversationEmpty({ onBack })`:
  - `<main>` con `flex-1 min-w-0 flex-col`.
  - Cabecera de 76px (padding horizontal 26px, 15px por debajo de 650px), borde inferior `border-home-line`:
    - Botón de volver visible solo por debajo de 650px (`aria-label="Back to conversations"`, icono `ChevronLeft`, llama a `onBack`).
    - Avatar de canal `Hash` de 36px, `h2` `General` de 14px bold y línea de presencia en teal de 11px con punto `bg-home-presence`: `All members`.
    - Tres acciones inertes de 36px (`rounded-[11px]`, borde `border-home-line`, texto `text-home-action`): `Phone` (`aria-label="Start call"`), `Search` (`aria-label="Search in conversation"`, oculta por debajo de 650px) y `MoreVertical` (`aria-label="More options"`), todas `disabled`.
  - Área de mensajes `flex-1` centrada vertical y horizontalmente con el empty state:
    - Icono `MessageCircle` de `lucide-react` dentro de un cuadrado de 56px `rounded-2xl bg-home-teal-light text-home-teal`.
    - Título `No messages yet` en 15px bold `text-home-ink`.
    - Subtítulo `Be the first to start the conversation in General.` en 12px `text-home-muted`, ancho máximo `260px` y texto centrado.
  - Sin composer ni barra de escritura.
- Crear `src/features/chat/components/app-empty.tsx` exportando `AppEmpty`:
  - `<main>` con `flex-1 min-w-0 flex-col`.
  - Empty state centrado vertical y horizontalmente: icono `MessageCircle` en cuadrado de 56px `rounded-2xl bg-home-teal-light text-home-teal`, título `Welcome to Ping-u` en 15px bold `text-home-ink` y subtítulo `Select a conversation to start messaging.` en 12px `text-home-muted`, ancho máximo `260px` y texto centrado.
- Reescribir `src/features/auth/components/home-page.tsx` como nueva página del home en `src/features/chat/components/home-page.tsx` exportando `HomePage`:
  - Lee el perfil con `useMeQuery()`; si el perfil no está disponible todavía, devuelve `null` (el acceso ya está garantizado por `RequireProfile`).
  - Estado local `showChat` (booleano, inicial `false`) que indica si `General` está seleccionado/abierto: `onOpenGeneral` lo pone a `true` y `onBack` a `false`. Controla la selección de la fila, el panel de conversación y la vista móvil.
  - Layout full viewport sin marco: página `flex h-dvh w-full overflow-hidden bg-home-paper`; rail + sidebar + main de borde a borde, sin padding de página, `max-w`, borde exterior, radio ni sombra.
  - Compone `AppRail`, `ConversationSidebar` (con `generalSelected={showChat}`), `AppEmpty` cuando `showChat` es `false` y `ConversationEmpty` cuando es `true`. Por debajo de 650px oculta el sidebar y muestra el panel cuando `showChat` es `true`; en caso contrario muestra el sidebar y oculta el panel.
  - Sin `useUser`, sin email, sin botones de prueba y sin código WebSocket.
- Eliminar `src/features/auth/components/home-page.tsx` y actualizar solo el import de `HomePage` en `src/app/router.tsx` a `@/features/chat/components/home-page`; la ruta `/` y los guards no cambian.
- La UI nueva queda en inglés y usa la tipografía `Geist Variable` existente (`font-sans`), sin peticiones a fuentes externas.
- Verificación manual con Playwright en Chromium a 1440×900, 1024×768, 768×900 y 375×700, con y sin `.dark` en `<html>`, y con teclado.

**Out of scope (for future specs):**

- Conversaciones reales, mensajes, historial, canales, grupos, privados, ordenación, hora del último mensaje, no leídos y contadores.
- Endpoints nuevos o cambios en el backend; el contrato vivo sigue siendo `GET/PUT /api/users/me` y `POST /api/users/check-username`.
- WebSocket, autenticación del socket, envío o recepción de mensajes.
- Funcionalidad real de búsqueda, filtros, compose, botones del rail (`Chats`, `Contacts`, `Settings`), acciones de cabecera, llamadas o composer.
- Pantallas de contactos, archivos, ajustes o perfil; menú de usuario con más acciones que `Sign out`.
- Variante oscura del home (`references/home-dark.html`) o tokens `--home-*` en `.dark`.
- Cambiar `src/features/auth` (salvo eliminar su `home-page.tsx`), onboarding, tokens `--auth-*`/`--ob-*`, guards, `AuthLayout` o el tema de Clerk.
- Instalar `@fontsource/dm-sans`, `@fontsource/manrope`, `framer-motion` u otra dependencia; importar los mockups de `references/`.
- Traducir la UI al español o añadir tests automatizados (el repo no tiene runner).

## Data model

No se introducen datos persistidos, schemas Zod, endpoints ni consultas nuevas. Se reutiliza `Profile` de `src/features/profile/dtos/profile.ts` vía `useMeQuery()` y un único estado local de UI.

```ts
// src/features/chat/utils/profile.ts
export function getInitials(displayName: string): string

// src/features/chat/components/home-page.tsx
const [showChat, setShowChat] = useState(false) // General abierto/seleccionado; en móvil controla lista ↔ conversación
```

Tokens nuevos en `src/index.css` (solo `:root`, sin override en `.dark`):

| Token CSS             | Valor                             | Uso                                                      |
| --------------------- | --------------------------------- | -------------------------------------------------------- |
| `--home-canvas`       | `#f4f8f7`                         | Fondo de la página                                       |
| `--home-paper`        | `#ffffff`                         | Fondo del shell, sidebar y botones                       |
| `--home-ink`          | `#172b31`                         | Títulos y texto principal                                |
| `--home-muted`        | `#829397`                         | Texto secundario, iconos inactivos y preview             |
| `--home-line`         | `#e8efef`                         | Bordes divisores                                         |
| `--home-soft`         | `#f5f8f8`                         | Fondo del buscador                                       |
| `--home-teal`         | `#087f78`                         | Marca, activos, acentos y foco                           |
| `--home-teal-light`   | `#e2f4f1`                         | Rail activo, filtro activo, avatar de canal y empty icon |
| `--home-shadow`       | `0 24px 70px rgba(29,61,64,0.12)` | Sombra del shell (`shadow-home`)                         |
| `--home-shell-border` | `#e6eeee`                         | Borde del shell                                          |
| `--home-rail`         | `#f8fbfa`                         | Fondo del rail                                           |
| `--home-row-hover`    | `#f7fafa`                         | Hover de la fila de conversación                         |
| `--home-row-selected` | `#edf7f6`                         | Fila de conversación seleccionada                        |
| `--home-action`       | `#708286`                         | Iconos de las acciones de cabecera                       |
| `--home-filter`       | `#75868a`                         | Texto de filtros inactivos                               |
| `--home-presence`     | `#3eb98b`                         | Punto de la línea de presencia                           |
| `--home-avatar`       | `#d28c71`                         | Fondo del avatar de usuario sin imagen                   |

Mapeo en `@theme inline`: `--color-home-<nombre>: var(--home-<nombre>)` para cada token de la tabla y `--shadow-home: var(--home-shadow)`.

Copy del home:

| Zona                     | Texto                                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| Rail                     | `Ping-u` (aria-label), `Chats`, `Contacts`, `Settings`, `Account menu`                                    |
| Cabecera del sidebar     | `Messages`, `New message`, `Search conversations`                                                         |
| Filtros                  | `All`, `People`, `Groups`                                                                                 |
| Fila del canal           | `General`, `No messages yet`                                                                              |
| Cabecera de conversación | `General`, `All members`, `Start call`, `Search in conversation`, `More options`, `Back to conversations` |
| Empty state del canal    | `No messages yet`, `Be the first to start the conversation in General.`                                   |
| Empty state de la app    | `Welcome to Ping-u`, `Select a conversation to start messaging.`                                          |
| Menú de cuenta           | `displayName`, `@username`, `Sign out`                                                                    |

## Implementation plan

1. **Tokens `home-*`.** Añadir los tokens de la tabla en `:root` de `src/index.css` y su mapeo en `@theme inline`, sin tocar `--auth-*`, `--ob-*`, tokens shadcn ni el orden de `@layer`/`@import`. Manual: `npm run build` y `npm run lint` pasan; auth y onboarding se ven igual.
2. **Menú desplegable.** Ejecutar `npx shadcn@latest add dropdown-menu` y revisar el diff: solo aparece `src/components/ui/dropdown-menu.tsx`; `package.json`, `package-lock.json` y `src/index.css` no cambian. Manual: `npm run build` y `npm run lint` pasan.
3. **Utilidades y avatar.** Crear `src/features/chat/utils/profile.ts` con `getInitials` y `src/features/chat/components/profile-avatar.tsx` con `ProfileAvatar` usando `useMeQuery()` como fuente del perfil desde la página. Manual: `npm run build` y `npm run lint` pasan.
4. **Menú de cuenta.** Crear `src/features/chat/components/account-menu.tsx` con el trigger de avatar, nombre, `@username` y la acción `Sign out` conectada a `useSignOut()`. Manual: al montarlo temporalmente o desde el paso 7, el menú abre, muestra el perfil y `Sign out` cierra sesión y limpia la caché de React Query.
5. **Rail.** Crear `src/features/chat/components/app-rail.tsx` con la marca `Ping-u`, `Chats` activo, `Contacts`, `Settings`, sin `Files`, y `AccountMenu` abajo. Manual: `npm run build` y `npm run lint` pasan.
6. **Sidebar y paneles vacíos.** Crear `src/features/chat/components/conversation-sidebar.tsx` (cabecera con `Messages`, compose inerte, `AccountMenu` móvil, buscador inerte, filtros `All`/`People`/`Groups` inertes y fila `General` sin seleccionar por defecto que se selecciona con `generalSelected`), `src/features/chat/components/conversation-empty.tsx` (cabecera `General` + `All members`, acciones inertes, botón de volver y empty state) y `src/features/chat/components/app-empty.tsx` (empty state de la app). Manual: `npm run build` y `npm run lint` pasan.
7. **Página y routing.** Crear `src/features/chat/components/home-page.tsx` con el layout full viewport, el estado `showChat` y la composición de rail, sidebar, `AppEmpty` y `ConversationEmpty`; eliminar `src/features/auth/components/home-page.tsx` y actualizar el import en `src/app/router.tsx`. Manual: `npm run build` y `npm run lint` pasan; con perfil existente `/` muestra el home nuevo con el empty state de la app, `General` se selecciona y abre la conversación, `Sign out` funciona y no queda código WebSocket.
8. **Ajuste fino con Playwright.** Revisar a 1440×900, 1024×768, 768×900 y 375×700 en light y con `.dark` en `<html>`: alturas del layout, scroll del sidebar, alternancia lista ↔ conversación en móvil, menú de cuenta sin recortes, foco visible y ausencia de scroll horizontal; corregir hasta cumplir los criterios de aceptación. Manual: `npm run build` y `npm run lint`.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Existen `src/features/chat/components/home-page.tsx`, `app-rail.tsx`, `conversation-sidebar.tsx`, `conversation-empty.tsx`, `app-empty.tsx`, `profile-avatar.tsx`, `account-menu.tsx` y `src/features/chat/utils/profile.ts`; `src/features/auth/components/home-page.tsx` ya no existe.
- [ ] `src/app/router.tsx` solo cambia el import de `HomePage` a `@/features/chat/components/home-page`; la ruta `/` sigue dentro de `RequireAuth` y `RequireProfile` y el resto del router no cambia.
- [ ] `src/index.css` conserva `@layer theme, base, clerk, components, utilities;` antes de los `@import`, declara todos los tokens `--home-*` en `:root` sin override en `.dark`, los expone en `@theme inline` y no modifica `--auth-*`, `--ob-*` ni tokens shadcn.
- [ ] `src/components/ui/dropdown-menu.tsx` existe y `package.json` y `package-lock.json` no añaden dependencias.
- [ ] `getInitials("Ada Lovelace")` devuelve `"AL"`, `getInitials("ada")` devuelve `"A"`, `getInitials("  ada   lovelace  ")` devuelve `"AL"` y `getInitials("")` devuelve `"?"`.
- [ ] Con perfil con `avatarUrl`, el rail y el menú muestran la imagen circular; con `avatarUrl: null`, muestran las iniciales de `displayName` sobre `--home-avatar`.
- [ ] El rail muestra la marca con el isotipo de `PingULogo` en blanco sobre cuadrado teal con `aria-label="Ping-u"`, `Chats` activo, `Contacts`, `Settings` y el avatar; no existe ningún botón `Files`; `Chats`, `Contacts` y `Settings` están `disabled` y no hacen nada al pulsarlos.
- [ ] El rail mide 72px de ancho y el sidebar 320px a 1440px; a 768px miden 60px y 285px; por debajo de 650px el rail no se muestra.
- [ ] El sidebar muestra `h1` `Messages`, botón `New message` deshabilitado, buscador con placeholder `Search conversations` deshabilitado y filtros `All` activo, `People` y `Groups` inactivos, todos `disabled` y sin contadores.
- [ ] La lista contiene exactamente una conversación, `General`, sin seleccionar por defecto, con avatar `Hash` teal sobre `--home-teal-light`, preview `No messages yet`, sin hora y sin badge de no leídos; al pulsarla pasa a `bg-home-row-selected` y `aria-pressed="true"`, con hover `bg-home-row-hover`.
- [ ] Al cargar `/` con `General` sin seleccionar, el panel derecho muestra el empty state de la app centrado con el icono `MessageCircle`, el título `Welcome to Ping-u` y el subtítulo `Select a conversation to start messaging.`, sin cabecera de conversación ni composer.
- [ ] Al pulsar `General`, el espacio de conversación muestra la cabecera con `General`, `All members` con punto de presencia y las acciones `Start call`, `Search in conversation` y `More options` deshabilitadas; no muestra composer ni barra de escritura.
- [ ] En la conversación de `General` el empty state del área de mensajes está centrado y contiene el icono `MessageCircle`, el título `No messages yet` y el subtítulo `Be the first to start the conversation in General.`.
- [ ] El menú del avatar del rail muestra `displayName`, `@username` y `Sign out`; pulsar `Sign out` cierra la sesión, limpia la caché de React Query y redirige según `useSignOut`.
- [ ] Por debajo de 650px el sidebar muestra un trigger de avatar con el mismo menú de cuenta, y `Sign out` sigue siendo accesible desde móvil.
- [ ] A 1440px con perfil existente, el home ocupa todo el viewport (`100dvh` de alto y 100% de ancho), sin padding de página, sin `max-width`, sin radio ni borde exterior y sin sombra; rail, sidebar y panel van de borde a borde.
- [ ] A 768px el home ocupa todo el viewport sin scroll horizontal ni vertical de página.
- [ ] A 375px la vista inicial muestra solo el sidebar a ancho completo con `General` sin seleccionar y sin panel de conversación; pulsar `General` muestra solo el panel de conversación con el botón de volver; pulsar volver regresa a la lista, deselecciona `General` y oculta el panel; no aparece scroll horizontal en ningún estado.
- [ ] El botón `Back to conversations` solo es visible por debajo de 650px; la acción `Search in conversation` se oculta por debajo de 650px.
- [ ] Todos los controles interactivos reales (fila `General`, `Back to conversations`, triggers de `AccountMenu`, `Sign out`) tienen foco visible con outline de 3px y offset 2px; los controles inertes no reciben foco ni disparan acciones.
- [ ] Con `.dark` presente en `<html>`, los colores calculados de página, shell, rail, sidebar, fila seleccionada, cabecera y empty state son idénticos a los del tema claro.
- [ ] La tipografía calculada del home es `Geist Variable` y no hay peticiones nuevas a fuentes externas.
- [ ] Al cargar `/` con sesión y perfil no aparecen errores en consola ni se abre ningún WebSocket; no quedan restos de `useUser`, email, `Create ws` ni `Send msg`.
- [ ] Todos los textos visibles del home están en inglés.
- [ ] No se modifican `src/features/auth` (salvo eliminar `home-page.tsx`), `src/features/profile`, `src/lib/api-client.ts`, guards, `AuthLayout`, `clerk-provider.tsx`, `package.json`, `package-lock.json`, backend ni specs anteriores.

## Decisions

- **Sí:** maquetación fiel a `references/home-light.html` adaptada a pantalla completa (full viewport sin marco ni contenedor centrado), con selección mínima: `General` arranca sin seleccionar y el panel derecho muestra un empty state de la app (`Welcome to Ping-u`); clic en `General` selecciona la fila y abre la conversación tanto en escritorio como en móvil; `Back to conversations` vuelve a la lista, deselecciona y muestra el empty state de la app. No hay más estado que `showChat`.
- **Sí:** el espacio de conversación (cuando `General` está seleccionado) muestra cabecera `General` + `All members` y empty state centrado con icono, título y subtítulo; sin composer, porque aún no se pueden enviar mensajes.
- **Sí:** controles sin función (`New message`, buscador, filtros, botones del rail, acciones de cabecera) visibles como en el mockup pero `disabled` e inertes. Mantiene la fidelidad visual sin botones que no hacen nada al pulsarlos.
- **Sí:** filtros `All`, `People` y `Groups`; se sustituye `Unread` por `People` y se eliminan los contadores inventados (`Unread 3`) y los tiempos/previews falsos de la fila.
- **Sí:** el botón `Files` del rail se elimina; el resto del rail (marca, `Chats`, `Contacts`, `Settings`, avatar) se mantiene.
- **Sí:** marca `Ping-u` con cuadrado teal y el isotipo de `PingULogo` en blanco en lugar de `Common`/`c`. Reutiliza la identidad de SPEC 09 sin tocar `PingULogo` ni añadir assets.
- **Sí:** perfil real de `useMeQuery()` para el avatar (imagen o iniciales de `displayName`) y `Sign out` dentro de un menú desplegable en el avatar usando el componente shadcn `dropdown-menu` sobre Base UI ya instalado. Sustituye el placeholder de depuración y elimina el código WebSocket.
- **Sí:** en móvil (<650px) el rail se oculta como en el mockup, pero el sidebar muestra un trigger de avatar solo en móvil para conservar `Sign out`.
- **Sí:** feature nueva `src/features/chat/` con componentes separados (`AppRail`, `ConversationSidebar`, `ConversationEmpty`, `ProfileAvatar`, `AccountMenu`) y utilidad `getInitials`. Sigue el patrón por features del repo.
- **Sí:** tokens `--home-*` nuevos solo en `:root`, sin variante `.dark`; el home es idéntico en claro y oscuro, igual que auth en SPEC 09, y no contamina los tokens de auth/onboarding.
- **Sí:** se mantiene `Geist Variable` en lugar de DM Sans/Manrope del mockup. Evita dependencias nuevas y peticiones externas, y respeta la convención del repo.
- **Sí:** breakpoints del mockup (850px y 650px) con variantes arbitrarias de Tailwind (`max-[850px]:`, `max-[650px]:`); no se añade CSS de layout a `src/index.css` más allá de los tokens.
- **Sí:** el canal general usa avatar circular teal con icono `Hash` y el avatar del usuario usa `--home-avatar`; no se introduce una paleta de avatares múltiple porque solo hay dos avatares visibles.
- **No:** datos de ejemplo (`Maya Chen`, `Unread 3`, horas `2m`), conversaciones estáticas adicionales ni contadores. No reflejan el estado real.
- **No:** búsqueda, filtros o compose funcionales. No hay datos ni contrato de backend que los respalde.
- **No:** variante dark, fuentes del mockup, assets nuevos, endpoints/WebSocket, traducción al español, tests automatizados o cambios en backend.

## Risks

| Risk                                                                                    | Mitigation                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| El layout de altura fija `h-dvh` desborda en viewports bajos | El chat list y el área de mensajes usan `flex-1 min-h-0` con `overflow-auto`; se verifica a 375×700, 768×900 y 1440×900 en Playwright y se evita scroll de página.                                                                                |
| El menú de cuenta se recorta por el `overflow-hidden` del shell                         | Base UI posiciona el contenido en un portal; si se monta dentro del flujo, se usa el portal por defecto del componente y se comprueba en Playwright con el rail y el trigger móvil.                                                                                      |
| Hay dos `AccountMenu` montados (rail y sidebar móvil) y podrían duplicar focos o menús  | Cada trigger vive dentro de un contenedor que se oculta con `display:none` en el breakpoint contrario (`hidden max-[650px]:block` / `max-[650px]:hidden`); un ancestro con `display:none` saca el trigger del orden de tabulación. Se verifica con Playwright y teclado. |
| El tema `.dark` de shadcn aplica `border-border` global y cambia bordes del home        | Todos los bordes del home declaran color explícito (`border-home-line`, `border-home-shell-border`) y los colores salen solo de tokens `--home-*`; se verifican estilos calculados con y sin `.dark`.                                                                    |
| `npx shadcn@latest add dropdown-menu` modifica archivos existentes o añade dependencias | Se revisa el diff tras ejecutarlo; solo debe añadir `src/components/ui/dropdown-menu.tsx`. Si toca `src/index.css`, `package.json` o tokens, se revierte ese cambio y se conserva únicamente el componente.                                                              |
| El rail y el sidebar con anchos fijos provocan scroll horizontal a 651–850px o 375px    | Se usan anchos exactos del mockup (rail 60px, sidebar 285px en el rango medio; sidebar 100% en móvil) y el shell es `flex` con `min-w-0` en el panel principal; se verifica en todos los anchos de Playwright.                                                           |
| El estado `showChat` queda desincronizado al redimensionar de móvil a escritorio        | En escritorio el sidebar se muestra siempre y el panel alterna `AppEmpty`/`ConversationEmpty` según `showChat`; en móvil `showChat` alterna sidebar/panel. Al redimensionar se conserva el estado y `Back to conversations` lo limpia. Se prueba redimensionando en Playwright. |

## What is **not** in this spec

- Conversaciones reales, mensajes, historial, canales, grupos, privados, no leídos, contadores ni ordenación por actividad.
- Endpoints nuevos, cambios en el backend, WebSocket o envío/recepción de mensajes.
- Búsqueda, filtros, compose, acciones de cabecera, llamadas o botones del rail funcionales.
- Pantallas de contactos, archivos, ajustes o perfil.
- Variante dark (`references/home-dark.html`), fuentes DM Sans/Manrope, assets nuevos o dependencias adicionales.
- Cambios en auth, onboarding, guards, router (salvo el import de `HomePage`) o backend.
- Traducción de la UI al español o tests automatizados.

Cada uno de esos puntos, si se aborda, va en su propia spec.
