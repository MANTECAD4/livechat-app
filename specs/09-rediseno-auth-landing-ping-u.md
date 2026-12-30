# SPEC 09 — Rediseño de auth con layout landing y marca Ping-u

> **Status:** Draft
> **Depends on:** SPEC 01, SPEC 02, SPEC 07
> **Date:** 2026-12-30
> **Objective:** Rediseñar `/auth/sign-in/*` y `/auth/sign-up/*` como una pantalla completa tipo landing de Ping-u (panel de marketing teal a la izquierda y tarjeta Clerk a la derecha) manteniendo los componentes prebuilt y todos los flujos de Clerk.

## Por qué existe este spec

SPEC 07 llevó las vistas de auth a una tarjeta `ob-*` centrada, pero `references/landing.png` define otra dirección visual: una landing teal de marca Ping-u con titular a la izquierda, burbujas de chat decorativas y la tarjeta de acceso a la derecha. Este spec sustituye el shell centrado de auth por ese layout, introduce la marca Ping-u y sus tokens `--auth-*` solo en las pantallas de autenticación, y re-estiliza Clerk con la nueva paleta sin tocar onboarding, `HomePage`, guards, router ni flujos de autenticación.

## Scope

**In:**

- Añadir en `src/index.css` los tokens `--auth-*` en `:root` (sin variante en `.dark`) y su mapeo en `@theme inline` como `--color-auth-*`, `--shadow-auth` y `--shadow-auth-primary`. No se tocan los tokens `--ob-*`, los tokens shadcn ni el orden de `@layer`/`@import`.
- Crear `src/features/auth/components/ping-u-logo.tsx` exportando `PingULogo`:
  - Componente presentacional con `className?: string` que renderiza el icono inline `Ping-u` (SVG `viewBox="0 0 190 220"` con el `path` y el `circle` de marca de `references/icon.html`), `aria-hidden="true"` en el SVG, más el wordmark visible `Ping-u` como texto.
  - El icono usa `currentColor` y el punto usa `var(--dot)`; cada uso fija el color con clases de tokens `auth-*` (sin hex en el componente).
  - Sin archivos de imagen nuevos ni dependencias.
- Crear `src/features/auth/components/auth-shell.tsx` exportando `AuthShell` con props `{ mode: AuthMode; children }`, donde `AuthMode = "sign-in" | "sign-up"`:
  - Página `relative min-h-screen overflow-hidden bg-auth-bg` con patrón de puntos sutil y anillos concéntricos decorativos arriba a la derecha (`aria-hidden="true"`, `pointer-events-none`), ambos con tokens `--auth-*`.
  - Barra superior de escritorio (`hidden lg:flex`, padding horizontal 56px): a la izquierda `PingULogo` en blanco; a la derecha un `Link` de `react-router` con forma de píldora oscura (`bg-auth-ink`, texto blanco 13px semibold, altura 40px, `rounded-full`, icono `ArrowRight` de `lucide-react`):
    - `mode === "sign-in"`: texto `Create account`, destino `/auth/sign-up`.
    - `mode === "sign-up"`: texto `Sign in`, destino `/auth/sign-in`.
    - Hover `bg-auth-ink-hover` y foco visible con outline de 3px `--auth-on-bg` y offset 2px.
  - Panel de marketing a la izquierda (`hidden lg:flex`), con el mismo contenido en ambas rutas:
    - Titular en dos líneas como `<p>` (no `<h1>`, para que el único `h1` sea el de Clerk): `Your people,` en `--auth-on-bg` y `one ping away.` en `--auth-ink`, tipografía grande `clamp(56px, 7.5vw, 112px)`, negrita, tracking negativo e interlineado cerrado.
    - Subtítulo: `Messages and groups in one app.` en `--auth-on-bg-soft` 15px y debajo `Fast, direct, and quiet.` en `--auth-on-bg` seminegrita 13px.
    - Tres burbujas decorativas (`aria-hidden="true"`), en fila con pequeñas rotaciones: blanca `Did the package arrive?` (texto `--auth-ink`), oscura `Just now. Ping.` (fondo `--auth-ink`, texto blanco) y una burbuja con tres puntos en `--auth-bubble-bg`.
  - Columna derecha con `<AuthCard mode={mode}>{children}</AuthCard>` y, debajo, el footer compacto `© 2026 Ping-u` (texto `--auth-on-bg-faint`, 11px, alineado a la derecha en escritorio y centrado en móvil). Sin icono de candado y sin texto de cifrado.
  - En escritorio (`lg`, ≥1024px): grid de dos columnas `minmax(0, 1fr) 430px`, gap 56px, padding horizontal 56px, tarjeta centrada verticalmente.
  - Por debajo de 1024px: se ocultan barra superior y panel de marketing; queda solo la tarjeta centrada sobre el fondo teal con padding de página 16px, footer centrado debajo y sin scroll horizontal a 375px.
- Reescribir `src/features/auth/components/auth-card.tsx`:
  - `AuthCard({ mode, children }: PropsWithChildren<{ mode: AuthMode }>)`: tarjeta blanca `w-full max-w-[430px] rounded-[28px] border border-auth-card-border bg-auth-card p-8 text-auth-foreground shadow-auth` (en móvil padding `24px 20px`).
  - Cabecera propia encima del contenido de Clerk: fila `flex items-center justify-between` con `PingULogo` (icono `text-auth-primary` con punto `--auth-ink`, wordmark 17px semibold `text-auth-ink`) a la izquierda y una píldora no interactiva a la derecha (`rounded-full bg-auth-pill-bg px-3 py-1.5 text-[11px] font-semibold text-auth-pill-text`) que muestra `Sign in` en `mode="sign-in"` y `Create account` en `mode="sign-up"`.
  - La píldora es un indicador de la vista actual, no un botón ni un enlace; el cambio de vista lo hacen el CTA superior y el footer de Clerk.
  - Debajo de la cabecera, el contenido de Clerk; no se añade título, lede ni otro logo propio.
- Actualizar `src/features/auth/components/sign-in-page.tsx` y `src/features/auth/components/sign-up-page.tsx` para envolver `<SignIn />` y `<SignUp />` en `<AuthShell mode="sign-in">` y `<AuthShell mode="sign-up">` respectivamente, conservando `routing="path"`, `path="/auth/sign-in"` / `path="/auth/sign-up"` y `appearance={clerkAuthAppearance}`.
- Mantener `src/features/auth/utils/clerk-localization.ts` y `ClerkProvider` sin cambios: los textos del primer paso siguen siendo `Welcome back.` / `Sign in to pick up where you left off.` y `Make yourself at home.` / `Create your account to start conversations with your people.`; botones, enlaces, errores y pasos intermedios siguen con los textos por defecto de Clerk en inglés.
- Reescribir `src/features/auth/utils/clerk-appearance.ts` con los tokens `auth-*`, sin hex y con clases Tailwind literales:
  - `variables`: `colorPrimary: var(--auth-primary)`, `colorPrimaryForeground: white`, `colorBackground: transparent`, `colorShadow: transparent`, `colorForeground: var(--auth-foreground)`, `colorMutedForeground: var(--auth-muted)`, `colorMuted: var(--auth-field)`, `colorBorder: var(--auth-field-border)`, `colorInput: var(--auth-field)`, `colorInputForeground: var(--auth-foreground)`, `colorRing: var(--auth-focus)`, `colorNeutral: var(--auth-ink)`, `colorDanger: var(--destructive)`, `colorSuccess: var(--auth-primary)`, `borderRadius: 12px`, `fontFamily: var(--font-sans)`, `fontSize: 13px` y los mismos pesos actuales.
  - Una sola tarjeta visible: `rootBox`, `cardBox`, `card` y `footer` sin fondo, borde, sombra ni padding propios; `logoBox` y `logoImage` ocultos; `main` y `form` al 100% sin padding extra.
  - Cabecera de Clerk en todos los pasos: `headerTitle` 30px, negrita, interlineado 1.1, tracking negativo y `text-auth-foreground`; `headerSubtitle` 13px, interlineado 1.55 y `text-auth-muted`, con margen inferior 22px.
  - Inputs (`formFieldInput` y `otpCodeFieldInput`): altura 40px, radio 12px, borde `1px solid --auth-field-border`, fondo `--auth-field`, texto 13px `--auth-foreground` y placeholder `--auth-placeholder`; en foco borde `--auth-focus` y anillo `0 0 0 3px --auth-focus-ring` sin outline por defecto. `otpCodeFieldInput` usa texto 15px en negrita y `otpCodeFieldInputs` separación de 8px.
  - Labels (`formFieldLabel`): 11px, negrita, `--auth-label`, margen inferior 7px. Hint: 10px `--auth-hint`. Error de campo: 11px `text-destructive`. Botón de mostrar/ocultar contraseña: `--auth-hint` con hover `--auth-foreground` y foco visible.
  - Botón primario (`formButtonPrimary`): ancho completo, altura 42px, radio 12px, fondo `--auth-primary`, texto blanco 13px en negrita, sombra `shadow-auth-primary`, hover `--auth-primary-hover`; deshabilitado con opacidad reducida, `cursor-not-allowed` y sin hover; foco visible con outline 3px `--auth-focus` y offset 2px.
  - Botones sociales (`socialButtonsBlockButton`, `socialButtonsBlockButtonText`): ancho completo, altura 40px, radio 12px, fondo `--auth-card`, borde `--auth-field-border`, texto 13px seminegrita `--auth-foreground`, hover borde `--auth-focus` y foco visible 3px/offset 2px; se conservan los iconos de proveedor.
  - `lastAuthenticationStrategyBadge`: píldora oscura `bg-auth-ink` con texto blanco 9px en negrita, `rounded-full` y padding compacto, posicionada sobre la esquina superior derecha del botón social sin desplazar el layout.
  - Separador (`dividerRow`, `dividerLine`, `dividerText`): líneas `--auth-field-border`, texto 10px `--auth-hint`.
  - Footer (`footer`, `footerAction`, `footerActionText`, `footerActionLink`, `footerItem`): sin fondo ni borde propios; texto 11px `--auth-muted`; enlaces en negrita `--auth-primary`, hover `--auth-primary-hover` y foco visible.
  - Pasos intermedios: `identityPreview` con fondo `--auth-field`, borde `--auth-field-border`, radio 12px y texto `--auth-foreground`; `identityPreviewText` 13px; `identityPreviewEditButton`, `formResendCodeLink` y `formButtonReset` en `--auth-primary`; `backLink` en `--auth-muted`; todos con hover y foco visible. Alertas (`alert`, `alertText`) sin fondo ni borde, texto 11px `text-destructive`, conservando el icono de alerta de Clerk.
- El diseño de auth es único e idéntico con o sin `.dark` en `<html>`: fondo teal, tarjeta blanca y mismos colores de Clerk en ambos casos.
- La UI nueva de auth queda en inglés. Los archivos nuevos o modificados de auth no contienen valores hex; todos los colores salen de `var(--auth-*)`, utilidades semánticas existentes (`text-destructive`) o las palabras clave `white` y `transparent`.

**Out of scope (for future specs):**

- Rediseñar `HomePage` (`/`) o convertir `/` en la landing del mockup.
- Cambiar `onboarding-page.tsx`, la marca `c`, los tokens `--ob-*` o cualquier pantalla fuera de auth.
- Rebrand completo de la app a Ping-u fuera de las pantallas de auth.
- Variante dark del layout de auth o nuevos tokens en `.dark`.
- Formularios propios con `useSignIn`/`useSignUp`, campos personalizados o control propio de pasos.
- Cambiar validación, contraseñas, OTP, OAuth, passkeys, teléfono, MFA, métodos de autenticación o la configuración del dashboard de Clerk.
- Traducir la UI al español o cambiar textos de Clerk fuera de las cuatro claves ya existentes.
- Copy que prometa llamadas o cifrado de extremo a extremo; icono de candado en el footer.
- Instalar `@clerk/localizations` u otra dependencia; tocar `package.json`.
- Modificar rutas, splat, `redirect_url`, redirects de `ClerkProvider`, guards, `AuthLayout`, `router.tsx` o `clerk-provider.tsx`.
- Importar `references/landing.png`, `references/icon.html` u otros mockups en la app o en el build.
- Tests automatizados (el repo no tiene runner) y cambios en backend.

## Data model

Esta feature no introduce datos, schemas Zod, estado ni persistencia nuevos. Reutiliza el estado de sesión de Clerk y sustituye el uso de tokens `ob-*` en auth por tokens `auth-*`.

```ts
// src/features/auth/components/ping-u-logo.tsx
export const PingULogo: (props: { className?: string }) => ReactElement
// SVG inline viewBox="0 0 190 220" (path + circle con var(--dot)) + wordmark "Ping-u"

// src/features/auth/components/auth-shell.tsx
export type AuthMode = "sign-in" | "sign-up"
export const AuthShell: (
  props: PropsWithChildren<{ mode: AuthMode }>
) => ReactElement

// src/features/auth/components/auth-card.tsx
export const AuthCard: (
  props: PropsWithChildren<{ mode: AuthMode }>
) => ReactElement
```

Tokens nuevos en `src/index.css` (solo `:root`, sin override en `.dark`):

| Token CSS                | Valor                                  | Uso                                                        |
| ------------------------ | -------------------------------------- | ---------------------------------------------------------- |
| `--auth-bg`              | `#087f78`                              | Fondo teal de la página y punto del logo sobre teal        |
| `--auth-ink`             | `#0c1c22`                              | Titular oscuro, burbuja oscura, CTA superior, badge        |
| `--auth-ink-hover`       | `#152b31`                              | Hover del CTA superior                                     |
| `--auth-on-bg`           | `#ffffff`                              | Titular blanco, logo blanco, texto sobre teal, foco en teal |
| `--auth-on-bg-soft`      | `rgba(255,255,255,0.86)`               | Subtítulo del panel                                        |
| `--auth-on-bg-faint`     | `rgba(255,255,255,0.55)`               | Footer compacto                                            |
| `--auth-dot`             | `rgba(255,255,255,0.07)`               | Patrón de puntos del fondo                                 |
| `--auth-ring`            | `rgba(255,255,255,0.10)`               | Anillos concéntricos decorativos                           |
| `--auth-bubble-bg`       | `rgba(255,255,255,0.16)`               | Burbuja de puntos                                         |
| `--auth-bubble-dot`      | `rgba(255,255,255,0.75)`               | Puntos de la burbuja decorativa                            |
| `--auth-card`            | `#ffffff`                              | Fondo de la tarjeta y de botones sociales                  |
| `--auth-card-border`     | `#e9f0f0`                              | Borde de la tarjeta                                        |
| `--auth-card-shadow`     | `0 30px 80px rgba(3,42,40,0.35)`       | Sombra de la tarjeta (`shadow-auth`)                       |
| `--auth-foreground`      | `#172b31`                              | Texto principal de la tarjeta e inputs                     |
| `--auth-muted`           | `#829397`                              | Subtítulo de Clerk, footer y enlaces secundarios           |
| `--auth-label`           | `#304449`                              | Labels de campo                                            |
| `--auth-field`           | `#f7fafa`                              | Fondo de inputs y tarjetas intermedios                     |
| `--auth-field-border`    | `#dfe8e8`                              | Borde de inputs, sociales y separador                      |
| `--auth-placeholder`     | `#a5b1b2`                              | Placeholder                                                |
| `--auth-hint`            | `#829397`                              | Hints, texto del separador y botón de mostrar contraseña   |
| `--auth-primary`         | `#087f78`                              | Marca en tarjeta, botón primario y enlaces                 |
| `--auth-primary-hover`   | `#099188`                              | Hover de botón primario y enlaces                          |
| `--auth-primary-shadow`  | `0 10px 22px rgba(8,127,120,0.22)`     | Sombra del botón primario (`shadow-auth-primary`)          |
| `--auth-focus`           | `#087f78`                              | Borde y outline de foco dentro de la tarjeta               |
| `--auth-focus-ring`      | `rgba(8,127,120,0.14)`                 | Anillo de foco de inputs                                    |
| `--auth-pill-bg`         | `#e2f4f1`                              | Fondo de la píldora de vista actual                        |
| `--auth-pill-text`       | `#087f78`                              | Texto de la píldora de vista actual                        |

Mapeo en `@theme inline`: `--color-auth-<nombre>: var(--auth-<nombre>)` para cada token de color, `--shadow-auth: var(--auth-card-shadow)` y `--shadow-auth-primary: var(--auth-primary-shadow)`.

Copy y destinos:

| Ruta              | Componente Clerk | `mode`      | Píldora de tarjeta | CTA superior (destino)      | Título Clerk    | Subtítulo Clerk                                                |
| ----------------- | ---------------- | ----------- | ------------------ | --------------------------- | --------------- | -------------------------------------------------------------- |
| `/auth/sign-in/*` | `<SignIn />`     | `sign-in`   | `Sign in`          | `Create account` (`/auth/sign-up`) | `Welcome back.` | `Sign in to pick up where you left off.`                       |
| `/auth/sign-up/*` | `<SignUp />`     | `sign-up`   | `Create account`   | `Sign in` (`/auth/sign-in`)        | `Make yourself at home.` | `Create your account to start conversations with your people.` |

Copy del panel de marketing (igual en ambas rutas):

- Titular: `Your people,` (blanco) / `one ping away.` (tinta oscura).
- Subtítulo: `Messages and groups in one app.` / `Fast, direct, and quiet.`.
- Burbujas: `Did the package arrive?`, `Just now. Ping.` y tres puntos.
- Footer: `© 2026 Ping-u`.

Jerarquía visual dentro de la tarjeta, de arriba abajo:

1. Cabecera propia: `PingULogo` a la izquierda y píldora de vista actual a la derecha.
2. Cabecera de Clerk (`headerTitle` + `headerSubtitle`) con el copy de la tabla o el del paso intermedio.
3. Cuerpo del componente Clerk: botones sociales, separador, campos, alertas y botón primario.
4. Footer de Clerk con el enlace a la otra vista.

## Implementation plan

1. **Tokens `auth-*`.** Añadir los tokens de la tabla en `:root` de `src/index.css` y su mapeo en `@theme inline` sin tocar `--ob-*`, tokens shadcn ni el orden de `@layer`/`@import`. Manual: `npm run build` y `npm run lint` pasan; onboarding y el resto de pantallas se ven igual.
2. **Logo Ping-u y tarjeta.** Crear `PingULogo` con el SVG inline de `references/icon.html` y reescribir `AuthCard` como tarjeta blanca de 430px, radio 28px, padding 32px, con cabecera de logo + píldora según `mode`. Pasar `mode` desde `sign-in-page.tsx` y `sign-up-page.tsx`. Manual: `npm run build` y `npm run lint` pasan; ambas rutas muestran la nueva tarjeta con su píldora correcta y los flujos de Clerk siguen funcionando.
3. **Shell tipo landing.** Crear `AuthShell` con fondo teal, patrón de puntos, anillos, barra superior con CTA alterno, panel de marketing con titular/subtítulo/burbujas, columna derecha con `AuthCard` y footer `© 2026 Ping-u`, y comportamiento responsive que oculta barra y panel por debajo de 1024px. Migrar `sign-in-page.tsx` y `sign-up-page.tsx` de `AuthCard` a `AuthShell`. Manual: `npm run build` y `npm run lint` pasan; a 1440px se ve el layout del mockup, el CTA superior navega entre `/auth/sign-in` y `/auth/sign-up`, y a 375px solo se ve la tarjeta centrada sin scroll horizontal.
4. **Appearance con tokens `auth-*` y medidas del mockup.** Reescribir `clerkAuthAppearance` con los tokens `auth-*`, alturas 40px (inputs y sociales) y 42px (primario), radios 12px, cabecera 30px, badge oscuro de último uso, separador, footer, OTP, alertas y estados de foco/hover/deshabilitado. Manual: `npm run build` y `npm run lint` pasan; `/auth/sign-in` y `/auth/sign-up` muestran una sola tarjeta, los controles tienen las medidas y colores nuevos y los pasos intermedios siguen siendo legibles.
5. **Ajuste fino, responsive y tema.** Revisar con Playwright en modo ligero (pocos selectores concretos, propiedades numéricas puntuales y capturas mínimas) `/auth/sign-in` y `/auth/sign-up` a 1440px, 1024px, 768px y 375px, con y sin `.dark` en `<html>`, un paso intermedio (recuperar contraseña o código de verificación) y un error de validación; corregir restos de estilos de Clerk, overflow, foco o badge hasta que todo coincida con los criterios de aceptación. Manual: `npm run build` y `npm run lint`.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Existen `src/features/auth/components/ping-u-logo.tsx` y `src/features/auth/components/auth-shell.tsx` con las exportaciones `PingULogo`, `AuthShell` y `AuthMode`; `AuthCard` acepta `mode`.
- [ ] `src/index.css` conserva `@layer theme, base, clerk, components, utilities;` antes de `@import "tailwindcss"`, declara todos los tokens `--auth-*` en `:root` sin override en `.dark`, y los expone en `@theme inline`; los tokens `--ob-*` no cambian de valor.
- [ ] Sin sesión, `/auth/sign-in` a 1440×900 muestra fondo teal `#087f78`, `PingULogo` blanco arriba a la izquierda, CTA oscuro `Create account` con icono `ArrowRight` arriba a la derecha, panel de marketing a la izquierda y tarjeta blanca de 430px a la derecha.
- [ ] El panel de marketing muestra `Your people,` en blanco, `one ping away.` en `#0c1c22`, `Messages and groups in one app.`, `Fast, direct, and quiet.`, las burbujas `Did the package arrive?` y `Just now. Ping.` y la burbuja de tres puntos; no contiene las palabras `calls` ni `encrypted`.
- [ ] El titular del panel es un `<p>` y el único `<h1>` de la página es el `headerTitle` de Clerk.
- [ ] El CTA superior de `/auth/sign-in` dice `Create account` y navega a `/auth/sign-up`; el de `/auth/sign-up` dice `Sign in` y navega a `/auth/sign-in`; ambos tienen foco visible con outline de 3px.
- [ ] La cabecera de la tarjeta muestra el icono Ping-u teal junto al wordmark `Ping-u` y la píldora `Sign in` en `/auth/sign-in` o `Create account` en `/auth/sign-up`; la píldora no es un botón ni un enlace y no recibe foco.
- [ ] El footer de la página dice exactamente `© 2026 Ping-u`, no muestra icono de candado ni texto de cifrado, y queda alineado a la derecha en escritorio y centrado en móvil.
- [ ] `PingULogo` renderiza un SVG inline con `viewBox="0 0 190 220"`, el `path` y el `circle` del icono de `references/icon.html`, sin `<img>` ni archivos de assets nuevos.
- [ ] La tarjeta mide como máximo 430px de ancho, tiene radio 28px, fondo `#ffffff`, borde `--auth-card-border`, sombra `--auth-card-shadow` y padding 32px; por debajo de 480px usa padding 24px 20px.
- [ ] En `/auth/sign-in` el título visible es `Welcome back.` y el subtítulo `Sign in to pick up where you left off.`; en `/auth/sign-up` son `Make yourself at home.` y `Create your account to start conversations with your people.`.
- [ ] `headerTitle` mide 30px, usa negrita, tracking negativo y `--auth-foreground`; `headerSubtitle` mide 13px y usa `--auth-muted`; los pasos intermedios de Clerk muestran sus títulos e instrucciones por defecto con el mismo estilo.
- [ ] Solo hay una tarjeta visible: `rootBox`, `cardBox`, `card` y `footer` de Clerk tienen fondo transparente, sin borde, sin sombra y sin padding propio en el paso inicial y en pasos intermedios.
- [ ] Los inputs de Clerk miden 40px de alto, usan fondo `--auth-field`, borde `--auth-field-border`, radio 12px, texto 13px `--auth-foreground` y placeholder `--auth-placeholder`.
- [ ] Al enfocar un input de Clerk, el borde pasa a `--auth-focus` y aparece un anillo de 3px con `--auth-focus-ring`, sin outline por defecto.
- [ ] Los labels miden 11px, son negrita y usan `--auth-label`; los hints usan `--auth-hint` a 10px; los errores de campo usan 11px `text-destructive`.
- [ ] El botón primario de Clerk mide 42px de alto, ancho completo, radio 12px, fondo `#087f78`, texto blanco 13px en negrita, sombra `--auth-primary-shadow`, hover `#099188` y foco visible con outline de 3px y offset de 2px; deshabilitado muestra opacidad reducida, `cursor-not-allowed` y no cambia de fondo en hover.
- [ ] Si la instancia de Clerk tiene proveedores sociales habilitados, los botones sociales miden 40px de alto, ancho completo, radio 12px, fondo `--auth-card`, borde `--auth-field-border`, texto 13px seminegrita `--auth-foreground`, conservan el icono del proveedor y muestran hover de borde `--auth-focus` y foco visible.
- [ ] Si Clerk muestra la insignia de último método usado, se ve como píldora oscura `--auth-ink` con texto blanco de 9px en negrita sobre la esquina superior derecha del botón social, sin desplazar el layout.
- [ ] El separador usa líneas `--auth-field-border` y texto 10px `--auth-hint`; el footer de Clerk no tiene fondo ni borde propios, su texto usa 11px `--auth-muted` y sus enlaces son negrita `--auth-primary` con hover `--auth-primary-hover` y foco visible.
- [ ] En un paso intermedio, `identityPreview` usa fondo `--auth-field`, borde `--auth-field-border` y radio 12px; los inputs OTP miden 40px de alto con foco `--auth-focus`; los enlaces de reenvío, volver y reinicio usan `--auth-primary`/`--auth-muted` con foco visible.
- [ ] Las alertas de error de Clerk se muestran sin fondo ni borde, con texto 11px `text-destructive` y su icono.
- [ ] Por debajo de 1024px no se muestran la barra superior ni el panel de marketing; la tarjeta queda centrada sobre fondo teal con padding de página 16px, el footer debajo centrado y sin scroll horizontal a 375px.
- [ ] Con `.dark` presente en `<html>`, los colores calculados de fondo de página, tarjeta, inputs, botón primario y texto de auth son idénticos a los del tema claro.
- [ ] Ningún método de autenticación se oculta ni se añade; tras sign in o sign up correcto el destino sigue siendo `/` si el perfil existe y `/onboarding` si no existe.
- [ ] La tipografía calculada dentro de la tarjeta es Geist Variable y no hay peticiones nuevas a fuentes externas.
- [ ] Los archivos nuevos o modificados de auth no contienen valores hex; todos los colores salen de `var(--auth-*)`, `text-destructive` o las palabras clave `white` y `transparent`.
- [ ] No se modifican `onboarding-page.tsx`, `src/index.css` más allá de los tokens `--auth-*` y su mapeo, `router.tsx`, `auth-layout.tsx`, `home-page.tsx`, `clerk-provider.tsx`, `clerk-localization.ts`, guards, features de profile/api, `package.json`, backend ni specs anteriores.

## Decisions

- **Sí:** layout completo tipo landing solo en `/auth/sign-in/*` y `/auth/sign-up/*` (panel de marketing teal a la izquierda, tarjeta a la derecha, barra superior con CTA y footer). `HomePage` y onboarding quedan fuera; la landing de `/` merece su propia spec si llega.
- **Sí:** marca `Ping-u` solo en auth, con icono SVG inline copiado de `references/icon.html` y wordmark de texto; onboarding y `HomePage` conservan la marca `c` actual. Evita un rebrand global no pedido y no añade assets ni dependencias.
- **Sí:** copy de auth en inglés, respetando la convención del repo. Se mantienen las cuatro claves de `clerkAuthLocalization` (títulos y subtítulos) y el resto de textos sigue siendo el inglés por defecto de Clerk; no se traduce la UI al español.
- **Sí:** un único diseño teal fiel al mockup en light y dark. Los tokens `--auth-*` viven solo en `:root`; auth no cambia con `.dark`, evitando una variante dark no diseñada.
- **Sí:** tokens `--auth-*` nuevos en `src/index.css` en lugar de reutilizar o extender `--ob-*`. Aísla el rediseño de auth, no altera onboarding y permite que los archivos de auth no contengan hex.
- **Sí:** mantener Clerk prebuilt con `appearance` y `localization`. Conserva gratis todos los flujos (OTP, recuperar contraseña, segundo factor, OAuth) y el contrato de SPEC 01, 02 y 07.
- **Sí:** mismo panel de marketing en ambas rutas y CTA superior alterno (`Create account` en sign-in, `Sign in` en sign-up) que navega a la otra ruta. La píldora de la tarjeta es solo indicador de la vista actual (`Sign in` / `Create account`), no un enlace duplicado.
- **Sí:** en móvil (<1024px) se ocultan barra superior y panel de marketing y queda la tarjeta centrada sobre fondo teal con footer compacto. Prioriza el formulario y evita scroll horizontal.
- **Sí:** alturas de control como el mockup (~40px: inputs y sociales 40px, primario 42px), aunque sean algo menores que los 44/46px de SPEC 07. Se acepta para replicar la densidad de `landing.png`, manteniendo foco visible y áreas clickeables de ancho completo.
- **Sí:** copy del panel adaptado sin claims falsos: se omiten `calls` y `End-to-end encrypted` porque la app todavía no los ofrece; el footer queda como `© 2026 Ping-u` sin icono de candado. Titular y burbujas se traducen al inglés de forma fiel.
- **Sí:** `lastAuthenticationStrategyBadge` estilizado como píldora oscura cuando Clerk lo muestre; no se controla desde la app qué proveedor o método lo recibe.
- **No:** formularios propios, campos personalizados o traducción al español.
- **No:** variante dark de auth, tokens nuevos en `.dark`, cambio de tokens `--ob-*`, rebrand de onboarding/HomePage, assets de imagen nuevos, `@clerk/localizations`, tests automatizados o cambios de backend.

## Risks

| Risk                                                                                                                                     | Mitigation                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El tema `shadcn` de Clerk aplica variantes `dark:` cuando `<html>` tiene `.dark`, alterando colores dentro de la tarjeta blanca           | Todos los overrides de `clerkAuthAppearance` usan clases `auth-*` con `!` donde compita con el tema; se verifica con estilos calculados en Playwright con y sin `.dark` y hay un criterio de aceptación explícito de invariancia. |
| Controles de 40/42px quedan por debajo de los 44/46px de SPEC 07 y de algunas recomendaciones táctiles                                     | Decisión explícita del usuario para replicar el mockup; se conservan ancho completo, foco visible 3px/offset 2px y textos legibles, y los enlaces/CTA mantienen padding suficiente.                                              |
| `lastAuthenticationStrategyBadge` se posiciona distinto según la versión de Clerk y podría solaparse o desplazar el botón social          | Se estiliza con posicionamiento absoluto dentro del botón; si la versión instalada no lo permite, se deja como píldora oscura en línea sin romper el layout. Se verifica con Playwright en `/auth/sign-in` y `/auth/sign-up`.     |
| Títulos de pasos intermedios más largos (p. ej. `Verify your email`) a 30px pueden ocupar varias líneas o desbordar a 375px             | Se revisan un paso intermedio a 375px y 1440px; el bloque de cabecera de Clerk mantiene `w-full` y el texto envuelve sin overflow.                                                                                                |
| El copy del panel (titular blanco + tinta oscura sobre teal) o el footer tenue pueden tener contraste insuficiente                       | Se usan los valores del mockup y tokens dedicados; se revisa contraste en ambos anchos y se ajusta `--auth-on-bg-soft`/`--auth-on-bg-faint` si es necesario antes de cerrar.                                                     |
| Clases Tailwind nuevas de `clerk-appearance.ts` no se generan si se escriben de forma dinámica                                                 | Todos los overrides se escriben como cadenas literales en `clerk-appearance.ts`; nada de plantillas ni concatenaciones.                                                                                                            |
| El layout de dos columnas con titular grande provoca scroll horizontal o solapamiento con la tarjeta en anchos intermedios (1024–1280px) | El grid usa `minmax(0, 1fr) 430px`, el titular `clamp()` y la página `overflow-hidden`; se revisan 1024px, 1280px y 1440px en Playwright antes de cerrar.                                                                        |
| Duplicación visual entre `AuthCard` y el shell de onboarding                                                                               | Es deliberada: auth usa tokens `auth-*` y onboarding `ob-*`; onboarding no se toca y un cambio de tokens `ob-*` no afecta a auth. Si el shell se repite en más pantallas, se extraerá en su propia spec.                         |

## What is **not** in this spec

- Rediseñar `HomePage` (`/`) o añadir la landing del mockup como página pública.
- Rebrand completo a Ping-u fuera de auth ni cambios en onboarding o `--ob-*`.
- Variante dark del diseño de auth.
- Formularios propios, cambios de flujos, validación o métodos de Clerk.
- Traducción de la UI al español o cambios en textos de Clerk fuera de las cuatro claves existentes.
- Copy de llamadas o cifrado de extremo a extremo, icono de candado en el footer.
- Instalar `@clerk/localizations`, añadir dependencias o tocar `package.json`.
- Cambios en rutas, guards, redirects, `AuthLayout`, `router.tsx`, `clerk-provider.tsx` o `HomePage`.
- Tests automatizados o cambios de backend.

Cada uno de esos puntos, si se aborda, va en su propia spec.
