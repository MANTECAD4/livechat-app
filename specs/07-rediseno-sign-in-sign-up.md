# SPEC 07 — Rediseño de las vistas de sign in y sign up

> **Status:** Approved
> **Depends on:** SPEC 01, SPEC 02, SPEC 06
> **Date:** 2026-12-23
> **Objective:** Rediseñar `/auth/sign-in/*` y `/auth/sign-up/*` para que `<SignIn />` y `<SignUp />` de Clerk vivan dentro de la misma tarjeta `ob-*` de onboarding, conservando todos los flujos y contratos de Clerk.

## Por qué existe este spec

SPEC 01 y SPEC 02 montan los componentes prebuilt `SignIn` y `SignUp` de Clerk con el tema `shadcn` dentro de un `div` centrado genérico. SPEC 06 introdujo los tokens `--ob-*` y la tarjeta centrada de onboarding (marca `c`, título, lede, inputs de 44px y botón teal de 46px), pero las vistas de autenticación siguen teniendo el aspecto genérico de shadcn. Esta spec envuelve ambos componentes en una tarjeta `AuthCard` idéntica a la de onboarding, neutraliza la tarjeta interna de Clerk para que solo se vea una, re-estiliza todos los estados de Clerk con los tokens `ob-*` existentes mediante el prop `appearance` por página, y cambia solo los títulos y subtítulos del primer paso con `localization` parcial. No se reimplementan formularios ni se alteran los flujos de autenticación.

## Scope

**In:**

- Crear `src/features/auth/components/auth-card.tsx` exportando `AuthCard` (solo `PropsWithChildren`, sin lógica): el mismo shell de SPEC 06 — página centrada sobre `--ob-canvas` y tarjeta `ob-*` con la marca decorativa `c`. Lo usan `SignInPage` y `SignUpPage`; `onboarding-page.tsx` no se modifica.
- Crear `src/features/auth/utils/clerk-appearance.ts` exportando `clerkAuthAppearance` (tipo `Appearance` de `@clerk/ui`, dependencia directa ya instalada): `variables` mapeadas a tokens `ob-*` y `elements` con overrides para todos los estados de Clerk.
- Crear `src/features/auth/utils/clerk-localization.ts` exportando `clerkAuthLocalization` con solo las cuatro claves de título/subtítulo del primer paso de `SignIn` y `SignUp`.
- Añadir `localization={clerkAuthLocalization}` a `ClerkProvider` en `src/app/providers/clerk-provider.tsx`. El resto de props (incluidos `appearance={{ theme: shadcn, cssLayerName: "clerk" }}`, router y redirects) quedan intactos.
- En `src/features/auth/components/sign-in-page.tsx`, envolver `<SignIn routing="path" path="/auth/sign-in" appearance={clerkAuthAppearance} />` en `<AuthCard>` y eliminar el contenedor anterior.
- En `src/features/auth/components/sign-up-page.tsx`, envolver `<SignUp routing="path" path="/auth/sign-up" appearance={clerkAuthAppearance} />` en `<AuthCard>` y eliminar el contenedor anterior.
- Estructura y estilos de `AuthCard`, idénticos a la tarjeta de SPEC 06:
  - Página: `min-h-screen`, fondo `--ob-canvas`, contenido centrado, padding 28px en escritorio y 14px por debajo de 480px.
  - Tarjeta: ancho `min(440px, 100%)`, padding 30px (25px 21px por debajo de 480px), radio 22px, fondo `--ob-card`, borde `--ob-card-border`, sombra `--ob-shadow`, texto `--ob-foreground`.
  - Marca: cuadro de 42×42, radio 14px, fondo `--ob-primary`, letra `c` minúscula en blanco, `aria-hidden="true"`, margen inferior 19px. Es el único elemento propio antes del componente de Clerk.
  - Sin cabecera, título, lede, nota de privacidad, botón de cerrar, toast ni fondo desenfocado propios: el contenido visible sale de Clerk.
- Una sola tarjeta visible: los elementos de Clerk que dibujan caja (`rootBox`, `cardBox`, `card`, `footer`) quedan sin fondo, sin borde, sin sombra y sin padding propio; `logoBox` y `logoImage` se ocultan; `main` y `form` ocupan el 100% sin padding extra. El padding visible es el de la tarjeta `ob-*`.
- Cabecera de Clerk estilizada como la de onboarding y visible en todos los pasos (`headerTitle` 24px, negrita, tracking negativo, color `--ob-foreground`; `headerSubtitle` 13px, interlineado 1.55, color `--ob-muted`). Los pasos intermedios (verificación de email/código, recuperar contraseña, segundo factor, etc.) conservan sus títulos e instrucciones por defecto.
- `clerkAuthLocalization` solo sobrescribe:
  - `signIn.start.title`: "Welcome back."
  - `signIn.start.subtitle`: "Sign in to pick up where you left off."
  - `signUp.start.title`: "Make yourself at home."
  - `signUp.start.subtitle`: "Create your account to start conversations with your people."
  - El resto de textos de Clerk (botones, errores, enlaces, "Don't have an account? Sign up", "Already have an account? Sign in", pasos intermedios) siguen siendo los de Clerk en inglés.
- `variables` de `clerkAuthAppearance` (sin valores hex; referencias a variables CSS y palabras clave):
  - `colorPrimary: var(--ob-primary)`, `colorPrimaryForeground: white`, `colorBackground: transparent`, `colorShadow: transparent`.
  - `colorForeground: var(--ob-foreground)`, `colorMutedForeground: var(--ob-muted)`, `colorMuted: var(--ob-field)`.
  - `colorBorder: var(--ob-field-border)`, `colorInput: var(--ob-field)`, `colorInputForeground: var(--ob-foreground)`, `colorRing: var(--ob-focus)`.
  - `colorNeutral: var(--ob-foreground)`, `colorDanger: var(--destructive)`, `colorSuccess: var(--ob-primary)`.
  - `borderRadius: 11px`, `fontFamily: var(--font-sans)`, `fontSize: 13px`, `fontWeight: { normal: 400, medium: 500, semibold: 600, bold: 700 }`.
- `elements` de `clerkAuthAppearance`, como cadenas literales de clases Tailwind (nada de concatenación dinámica):
  - Inputs (`formFieldInput`, así como los campos OTP): altura 44px, radio 11px, borde `1px solid --ob-field-border`, fondo `--ob-field`, texto 13px `--ob-foreground`, placeholder `--ob-placeholder`; en foco borde `--ob-focus` y anillo `0 0 0 3px var(--ob-focus-ring)` sin outline por defecto.
  - Labels (`formFieldLabel`): 11px, negrita, color `--ob-label`, margen inferior 7px. Hint (`formFieldHintText`): 10px `--ob-hint`. Error de campo (`formFieldErrorText`): 11px `text-destructive`. Botón de mostrar/ocultar contraseña (`formFieldInputShowPasswordButton`): `--ob-hint`, hover `--ob-foreground`.
  - Botón primario (`formButtonPrimary`): ancho completo, altura 46px, radio 12px, fondo `--ob-primary`, texto blanco 13px en negrita, hover `--ob-primary-hover`, deshabilitado con opacidad reducida, `cursor-not-allowed` y sin hover; foco visible con outline 3px `--ob-focus` y offset 2px.
  - Botones sociales (`socialButtonsBlockButton` y `socialButtonsBlockButtonText`): ancho completo, altura 44px, radio 11px, borde `--ob-field-border`, fondo `--ob-field`, texto 13px seminegrita `--ob-foreground`, hover borde `--ob-focus`, foco visible con outline 3px `--ob-focus` y offset 2px. Los iconos de proveedor se conservan.
  - Separador (`dividerRow`, `dividerLine`, `dividerText`): líneas `--ob-field-border`, texto 10px `--ob-hint`.
  - Footer (`footer`, `footerAction`, `footerActionText`, `footerActionLink`, `footerItem`): sin fondo ni borde propios; texto 11px `--ob-muted`; enlaces en negrita `--ob-primary`, hover `--ob-primary-hover`, foco visible `--ob-focus`.
  - Pasos intermedios: `identityPreview` con fondo `--ob-field`, borde `--ob-field-border`, radio 11px y texto `--ob-foreground`; `identityPreviewText` 13px; `identityPreviewEditButton` en `--ob-primary`; `otpCodeFieldInput` de 44px de alto, fondo `--ob-field`, borde `--ob-field-border`, radio 11px, texto 15px en negrita `--ob-foreground` y foco `--ob-focus` con anillo; `otpCodeFieldInputs` con separación de 8px; `formResendCodeLink`, `backLink` y `formButtonReset` en `--ob-primary` o `--ob-muted` con hover y foco `--ob-focus`.
  - Alertas (`alert`, `alertText`): sin fondo ni borde, texto 11px `text-destructive`. El icono de alerta de Clerk se conserva.
- Foco visible en todos los controles interactivos de Clerk en ambos temas, y transiciones de color suaves donde Clerk lo permita.
- Sin valores hex en los archivos nuevos de auth: los colores salen de tokens `ob-*` vía `var(--ob-*)` o utilidades semánticas (`text-destructive`), más las palabras clave CSS `white` y `transparent`.
- Light y dark salen de los tokens `ob-*` existentes (`.dark` los sobrescribe); no se añaden tokens en `src/index.css`.

**Out of scope (for future specs):**

- Formularios de auth propios con `useSignIn`/`useSignUp`, campos personalizados o control propio de pasos.
- Cambios en validación, contraseñas, OTP, OAuth, passkeys, teléfono, MFA o cualquier flujo gestionado por Clerk.
- Ocultar o desactivar métodos de autenticación o tocar la configuración del dashboard de Clerk.
- Traducir la UI al español o cambiar cualquier texto de Clerk fuera de las cuatro claves listadas.
- Instalar `@clerk/localizations` u otra dependencia; cambiar `package.json`.
- Modificar rutas, splat, `redirect_url`, redirects de `ClerkProvider`, guards, `AuthLayout`, `router.tsx` o `HomePage`.
- Tocar `onboarding-page.tsx`, `src/index.css`, tokens `ob-*`, tema global `shadcn` de Clerk o `cssLayerName: "clerk"`.
- Backdrop desenfocado tipo shell de chat, botón de cerrar, toast, nota de privacidad o selector de avatar en las vistas de auth.
- Tests automatizados (el repo no tiene runner).
- Cambios en backend.

## Data model

Esta feature no introduce datos, schemas Zod, estado ni persistencia nuevos. Reutiliza los tokens `--ob-*` de SPEC 06 y el estado de sesión de Clerk.

```ts
// src/features/auth/components/auth-card.tsx
export const AuthCard: (props: PropsWithChildren) => ReactElement
// shell: página + tarjeta ob-* + marca "c" (aria-hidden="true")

// src/features/auth/utils/clerk-appearance.ts
import type { Appearance } from "@clerk/ui"
export const clerkAuthAppearance: Appearance

// src/features/auth/utils/clerk-localization.ts
export const clerkAuthLocalization = {
  signIn: {
    start: {
      title: "Welcome back.",
      subtitle: "Sign in to pick up where you left off.",
    },
  },
  signUp: {
    start: {
      title: "Make yourself at home.",
      subtitle: "Create your account to start conversations with your people.",
    },
  },
}
```

Pantallas y copy inicial:

| Ruta              | Componente Clerk | `path`          | Título inicial           | Lede inicial                                                   |
| ----------------- | ---------------- | --------------- | ------------------------ | -------------------------------------------------------------- |
| `/auth/sign-in/*` | `<SignIn />`     | `/auth/sign-in` | "Welcome back."          | "Sign in to pick up where you left off."                       |
| `/auth/sign-up/*` | `<SignUp />`     | `/auth/sign-up` | "Make yourself at home." | "Create your account to start conversations with your people." |

Jerarquía visual dentro de la tarjeta, de arriba abajo:

1. Marca `c` de `AuthCard` (42×42, `aria-hidden="true"`).
2. Cabecera de Clerk (`headerTitle` + `headerSubtitle`) con el copy de la tabla o el del paso intermedio correspondiente.
3. Cuerpo del componente Clerk: botones sociales si existen, separador, campos, alertas y botón primario.
4. Footer de Clerk con el enlace a la otra vista.

## Implementation plan

1. **Localización del primer paso.** Crear `src/features/auth/utils/clerk-localization.ts` con las cuatro claves y añadir `localization={clerkAuthLocalization}` a `ClerkProvider` sin tocar el resto de props. Manual: `npm run build` y `npm run lint` pasan; `/auth/sign-in` muestra "Welcome back." y `/auth/sign-up` muestra "Make yourself at home.".
2. **Tarjeta compartida.** Crear `AuthCard` en `src/features/auth/components/auth-card.tsx` y usarla en `sign-in-page.tsx` y `sign-up-page.tsx` para envolver los componentes de Clerk existentes, manteniendo `routing="path"` y `path`. Manual: `npm run build` y `npm run lint` pasan; ambas rutas muestran canvas `ob-*`, tarjeta con marca `c` y los flujos de Clerk siguen funcionando.
3. **Appearance con tokens `ob-*`.** Crear `src/features/auth/utils/clerk-appearance.ts` con las `variables` y los `elements` acordados, y pasar `appearance={clerkAuthAppearance}` a `<SignIn />` y `<SignUp />`. Manual: `npm run build` y `npm run lint` pasan; en `/auth/sign-in` y `/auth/sign-up` solo se ve una tarjeta y los controles tienen medidas y colores `ob-*` en light y dark.
4. **Estados intermedios, foco y responsive.** Ajustar los overrides de cabecera, alertas, OTP, enlaces, botones sociales, footer y estados de foco/hover/disabled hasta que todos los pasos visibles sean coherentes. Manual: `npm run build` y `npm run lint`; revisar con Playwright `/auth/sign-in` y `/auth/sign-up` a 1280px, 440px y 375px, en light y dark, incluido al menos un paso intermedio (código de verificación o recuperar contraseña) y un error de validación. Para no agotar contexto, la revisión con Playwright se hace en modo ligero:
   - Consultar solo 3–5 selectores concretos por tanda y propiedades numéricas puntuales (`height`, `backgroundColor`, `borderRadius`, `boxShadow`, `outline`, `padding`), no volcar `outerHTML`, el árbol de accesibilidad completo ni el CSSOM.
   - Sacar pocas capturas, reutilizarlas entre estados y leer solo las imprescindibles; el resto se comprueba con estilos calculados.
   - Dividir la verificación en tandas cortas (por ruta, ancho o tema) y corregir solo los restos visibles que aparezcan antes de pasar a la siguiente.

## Acceptance criteria

- [ ] `npm run build` termina sin errores.
- [ ] `npm run lint` termina sin errores.
- [ ] Existen `src/features/auth/components/auth-card.tsx`, `src/features/auth/utils/clerk-appearance.ts` y `src/features/auth/utils/clerk-localization.ts` con las exportaciones `AuthCard`, `clerkAuthAppearance` y `clerkAuthLocalization`.
- [ ] `clerk-provider.tsx` conserva `appearance={{ theme: shadcn, cssLayerName: "clerk" }}`, `routerPush`, `routerReplace`, `signInUrl="/auth/sign-in"`, `signUpUrl="/auth/sign-up"`, `signInFallbackRedirectUrl="/"` y `signUpFallbackRedirectUrl="/"`, y solo añade `localization={clerkAuthLocalization}`.
- [ ] `package.json` no añade dependencias ni `@clerk/localizations`.
- [ ] Sin sesión, `/auth/sign-in` renderiza una página sobre `#f4f8f7` en light y `#0d191b` en dark, con una tarjeta centrada de ancho máximo 440px, fondo `#ffffff` en light y `#142326` en dark, radio 22px, borde y sombra `ob-*`.
- [ ] La tarjeta muestra la marca `c` de 42×42 con fondo `#087f78`, `aria-hidden="true"`, y no muestra ningún otro logo ni marca propia.
- [ ] En `/auth/sign-in` el título visible es exactamente "Welcome back." y el subtítulo "Sign in to pick up where you left off.".
- [ ] En `/auth/sign-up` el título visible es exactamente "Make yourself at home." y el subtítulo "Create your account to start conversations with your people.".
- [ ] Los pasos intermedios de Clerk muestran sus títulos e instrucciones por defecto (por ejemplo "Verify your email") con el mismo estilo de `headerTitle`/`headerSubtitle`; no se oculta la cabecera de Clerk.
- [ ] El título de la cabecera mide 24px, usa negrita, tracking negativo y color `--ob-foreground`; el subtítulo mide 13px y usa `--ob-muted`, en ambos temas.
- [ ] Solo hay una tarjeta visible: `rootBox`, `cardBox`, `card` y `footer` de Clerk tienen fondo transparente, sin borde, sin sombra y sin padding propio; no se ve doble borde ni doble tarjeta en el paso inicial ni en pasos intermedios.
- [ ] En escritorio la página usa 28px de padding y la tarjeta 30px; a 375px de ancho la página usa 14px y la tarjeta 25px verticales y 21px horizontales, sin scroll horizontal.
- [ ] Los inputs de Clerk miden 44px de alto, usan fondo `--ob-field`, borde `--ob-field-border`, radio 11px, texto 13px `--ob-foreground` y placeholder `--ob-placeholder`.
- [ ] Al enfocar un input de Clerk en light o dark, el borde pasa a `--ob-focus` y aparece un anillo de 3px con `--ob-focus-ring`, sin outline por defecto.
- [ ] Los labels de Clerk miden 11px, son negrita y usan `--ob-label`; los hints usan `--ob-hint` a 10px; los errores de campo usan 11px `text-destructive`.
- [ ] El botón primario de Clerk mide 46px de alto, ancho completo, radio 12px, fondo `#087f78`, texto blanco 13px en negrita, hover `#099188`, y foco visible con outline de 3px y offset de 2px; deshabilitado muestra opacidad reducida, `cursor-not-allowed` y no cambia de fondo en hover.
- [ ] Si la instancia de Clerk tiene proveedores sociales habilitados, los botones sociales miden 44px de alto, ancho completo, radio 11px, fondo `--ob-field`, borde `--ob-field-border`, texto 13px seminegrita `--ob-foreground`, conservan el icono del proveedor y muestran foco visible `--ob-focus`.
- [ ] El separador entre sociales y formulario usa líneas `--ob-field-border` y texto 10px `--ob-hint`.
- [ ] El footer de Clerk no tiene fondo ni borde propios; el texto usa 11px `--ob-muted` y los enlaces "Sign up" / "Sign in" son negrita `--ob-primary` con hover `--ob-primary-hover`; los enlaces navegan a `/auth/sign-up` y `/auth/sign-in` respectivamente.
- [ ] En un paso intermedio, `identityPreview` usa fondo `--ob-field`, borde `--ob-field-border` y radio 11px; los inputs OTP miden 44px de alto, usan fondo `--ob-field`, borde `--ob-field-border`, radio 11px y foco `--ob-focus`; los enlaces de reenvío y volver usan `--ob-primary`/`--ob-muted` con foco visible.
- [ ] Las alertas de error de Clerk se muestran sin fondo ni borde y con texto 11px `text-destructive`; el icono de alerta se conserva.
- [ ] Ningún método de autenticación se oculta ni se añade: la lista de métodos y los flujos visibles coinciden con los que Clerk mostraba antes de la spec.
- [ ] Tras un sign in o sign up correcto se mantiene el destino de siempre: `/` si el perfil existe y `/onboarding` si sigue sin existir.
- [ ] La tipografía calculada dentro de la tarjeta es Geist Variable y no hay peticiones nuevas a fuentes externas.
- [ ] Los archivos nuevos de auth no contienen valores hex; todos los colores salen de `var(--ob-*)`, `text-destructive` o las palabras clave `white` y `transparent`.
- [ ] No se modifican `onboarding-page.tsx`, `src/index.css`, `router.tsx`, `auth-layout.tsx`, `home-page.tsx`, guards, features de profile/api, backend ni specs anteriores.

## Decisions

- **Sí:** mantener los componentes prebuilt `SignIn` y `SignUp` de Clerk y re-estilizarlos con `appearance`. Conserva gratis todos los flujos (código de verificación, recuperar contraseña, segundo factor, OAuth) y cumple el contrato de SPEC 01 y SPEC 02.
- **Sí:** una tarjeta `AuthCard` compartida solo por las dos vistas de auth. Evita duplicar el shell entre páginas y deja `onboarding-page.tsx` y SPEC 06 sin cambios. Si el shell común evoluciona, se extraerá en su propia spec.
- **Sí:** `appearance` por página usando `var(--ob-*)` existentes. No se toca el tema global de `ClerkProvider`, que sigue disponible para futuros `UserButton` o modales, y light/dark funcionan solos porque las variables CSS se resuelven en tiempo de pintado.
- **Sí:** una sola tarjeta visible. Se neutraliza la caja interna de Clerk (`cardBox`, `card`, `footer`, `rootBox`) para que la tarjeta `ob-*` sea la única superficie con borde, fondo y sombra, igual que en onboarding.
- **Sí:** mantener la cabecera interna de Clerk estilizada como h1/lede de onboarding en todos los pasos. Clerk reutiliza esa cabecera para títulos e instrucciones de pasos intermedios ("Verify your email", "Reset your password"); ocultarla los dejaría sin contexto.
- **Sí:** cambiar los títulos y subtítulos del primer paso con `localization` parcial en `ClerkProvider`. Es la vía documentada, no requiere dependencias nuevas y no afecta a los pasos intermedios. El prop `localization` de Clerk solo existe a nivel de provider, no por componente, por eso se añade en `clerk-provider.tsx`.
- **Sí:** copy aprobado ("Welcome back." / "Sign in to pick up where you left off." para sign in; "Make yourself at home." / "Create your account to start conversations with your people." para sign up). Mantiene el tono de onboarding sin replicar su copy de perfil.
- **Sí:** reutilizar los tokens `--ob-*` y utilidades semánticas existentes (`text-destructive`), como en SPEC 06. No se añaden tokens ni hex en el código de auth.
- **Sí:** estilizar también botones sociales, separador, footer, OTP, alertas, enlaces y estados de foco/hover deshabilitado. Aunque algunos solo aparezcan según la configuración de Clerk, compartir `clerkAuthAppearance` evita pantallas a medio estilizar.
- **No:** formularios propios con `useSignIn`/`useSignUp` o campos personalizados. Sería reimplementar flujos que Clerk ya resuelve y abriría una spec mucho mayor.
- **No:** ocultar el header de Clerk, detectar el paso actual con hooks/selectores CSS o mostrar un título fijo en pasos intermedios. Frágil ante upgrades y peor UX en verificación y recuperación.
- **No:** tocar `src/index.css`, tokens, tema global, onboarding, guards o router. Todo el cambio visual vive en auth y la localización en el provider.
- **No:** `@clerk/localizations`, traducción al español, backdrop del mockup, botón de cerrar, toast, nota de privacidad o tests automatizados.

## Risks

| Risk                                                                                                                          | Mitigation                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Las clases del tema `shadcn` de Clerk (`cardBox: shadow-sm border`, `input: dark:bg-input/30`) pisan los overrides por página | Se sobreescriben los mismos elementos con `className` desde `clerkAuthAppearance`; las utilidades Tailwind van en `@layer utilities`, posterior a `clerk`, y se verifica con estilos calculados en Playwright en ambos temas. |
| `localization` en `ClerkProvider` es global y podría afectar a futuros componentes Clerk                                      | Solo se sobrescriben `signIn.start` y `signUp.start` (título y subtítulo); el resto hereda los textos por defecto de Clerk. Se documenta aquí para futuras specs.                                                             |
| Clerk renderiza clases utilitarias solo si aparecen como literales en el código escaneado por Tailwind v4                     | Todos los `elements` se escriben como cadenas literales en `clerk-appearance.ts`; nada de plantillas ni concatenaciones dinámicas.                                                                                            |
| Algunos estados de Clerk (footer, OTP, alertas, identidad) pueden conservar padding, borde o fondo residual del tema shadcn   | Se revisan explícitamente en Playwright el paso inicial, un error de validación y un paso intermedio (OTP o recuperar contraseña); se añaden overrides de elementos hasta eliminar restos visibles.                           |
| Los nombres de claves de `appearance.elements` y de `localization` pueden cambiar en upgrades de Clerk                        | Se verifica el resultado renderizado con la versión instalada (`@clerk/react` ^6.22.2, `@clerk/ui` ^1.47.6) y los criterios de aceptación cubren los textos y estilos visibles.                                               |
| Cambiar `clerk-provider.tsx` podría alterar redirects o router                                                                | La spec solo permite añadir la prop `localization`; los criterios de aceptación exigen que el resto de props queden intactas y que el destino tras autenticarse no cambie.                                                    |
| Duplicación del shell entre `AuthCard` y `onboarding-page.tsx`                                                                | Es deliberada para no reabrir SPEC 06; ambas tarjetas comparten tokens `ob-*` y clases, así que un cambio de tokens se refleja en las dos. Si el shell se repite en más pantallas, se extraerá en su propia spec.             |
| El fondo oscuro y los tokens `ob-*` en dark podrían dar poco contraste en enlaces o alertas de Clerk                          | Todos los colores salen de tokens con variante light y dark ya aprobados en SPEC 06; se revisa contraste y foco en capturas dark.                                                                                             |

## What is **not** in this spec

- Formularios de autenticación propios ni cambios en flujos, validación u métodos de Clerk.
- Traducción al español o cambios en textos de Clerk fuera de los títulos/subtítulos del primer paso.
- Instalar `@clerk/localizations`, añadir dependencias o tocar `package.json`.
- Cambios en rutas, guards, redirects, `AuthLayout`, `HomePage` o `router.tsx`.
- Cambios en `src/index.css`, tokens `ob-*`, tema global de Clerk u `onboarding-page.tsx`.
- Backdrop desenfocado, botón de cerrar, toast, nota de privacidad o selector de avatar en auth.
- Tests automatizados o cambios de backend.

Cada uno de esos puntos, si se aborda, va en su propia spec.
