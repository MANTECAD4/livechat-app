````
# LiveChat

Aplicación de **mensajería instantánea** estilo WhatsApp: los usuarios pueden
escribir en un canal general común, crear grupos y mantener chats privados
uno a uno, con los mensajes llegando en tiempo real.

## Estado del proyecto

🚧 En desarrollo. Actualmente el repositorio contiene solo el scaffold de
Vite + React + TypeScript (`src/App.tsx` es todavía la plantilla por defecto);
la funcionalidad de mensajería aún no está implementada.

## Descripción

LiveChat reúne tres tipos de conversación en una sola lista:

| Tipo              | Descripción                                                                                                                                                     |
| :---------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Canal general** | Conversación única y **obligatoria**: todos los usuarios registrados pertenecen a él automáticamente desde que se registran. No se puede abandonar ni eliminar. |
| **Grupo**         | Conversación creada por un usuario con un nombre y un conjunto de miembros elegidos al crearla.                                                                 |
| **Privado (1-1)** | Conversación directa entre exactamente dos usuarios.                                                                                                            |

## Funcionalidades objetivo (MVP)

- [ ] Cuentas de usuario con identidad visible (nombre/imagen).
- [ ] Canal general obligatorio con todos los usuarios.
- [ ] Creación de grupos con nombre y miembros seleccionados.
- [ ] Chats privados uno a uno entre dos usuarios.
- [ ] Envío y recepción de mensajes en tiempo real.
- [ ] Lista de conversaciones con el último mensaje y ordenación por actividad.
- [ ] Historial de mensajes persistido por conversación.

> Las funcionalidades que no estén marcadas en esta lista todavía no existen
> en el código.

## Modelo conceptual

- **Usuario**: cuenta registrada; pertenece siempre al canal general.
- **Conversación**: tiene un tipo (`general`, `grupo` o `privada`), un nombre
  (en grupos y en el canal general) y un conjunto de miembros.
- **Mensaje**: pertenece a una conversación, tiene un autor, un texto y una
  fecha de envío.

### Reglas de negocio

1. Existe **un único canal general**, creado por el sistema, del que ningún
   usuario puede salir ni que ningún usuario puede borrar.
2. Todo usuario nuevo entra automáticamente en el canal general.
3. Una conversación **privada** tiene siempre exactamente dos miembros.
4. Un **grupo** lo crea un usuario y solo pertenecen a él los miembros
   elegidos al crearlo (más quien lo crea).

## Stack actual

| Tecnología | Versión (en `package.json`) |
| :--------- | :-------------------------- |
| React      | ^19.3.1                     |
| TypeScript | ~6.0.3                      |
| Vite       | ^8.4.3                      |
| ESLint     | ^10.17.0                    |

## Requisitos

- Node.js 22 (probado con v22.20.0)
- npm 11 (probado con 11.6.1)

## Inicio rápido

```bash
npm install
npm run dev
````

La aplicación de desarrollo queda disponible en
<http://localhost:5173> por defecto.

## Scripts disponibles

| Script            | Descripción                                                                  |
| :---------------- | :--------------------------------------------------------------------------- |
| `npm run dev`     | Levanta el servidor de desarrollo de Vite con HMR.                           |
| `npm run build`   | Comprueba los tipos (`tsc -b`) y genera la versión de producción en `dist/`. |
| `npm run lint`    | Ejecuta ESLint sobre el proyecto.                                            |
| `npm run preview` | Sirve localmente la versión de producción generada.                          |

No hay script de tests definido todavía.

## Estructura prevista

Manejo de modulos por features, siguiendo especificamente el planteamiento de bulletproof react:

```
livechat-app/
├── src/
|   ├── app/            # routes, root app component, providers, router config
|   ├── assets/         # static files: images, fonts
|   ├── components/     # shared components used across the whole app
|   ├── config/         # global config, exported env variables
|   ├── features/       # feature-based modules, most code lives here
|   ├── hooks/          # shared hooks
|   ├── lib/            # reusable libraries, preconfigured for the app
|   ├── testing/        # test utilities and mocks
|   ├── types/          # shared types
|   └── utils/          # shared utility functions
├── index.html
├── vite.config.ts    # Vite + plugin de React (con React Compiler)
├── tsconfig.json
├── eslint.config.js
└── package.json
```

Feature:

```
src/features/awesome-feature/
├── api/            # API request declarations and hooks for this feature
├── assets/         # static files scoped to this feature
├── components/     # components scoped to this feature
├── hooks/          # hooks scoped to this feature
├── stores/         # state stores scoped to this feature
├── types/          # types used within this feature
└── utils/          # utility functions for this feature
```

## Decisiones pendientes

Antes de implementar el MVP aún hay que decidir:

- **Backend manejo de peticiones**: api restful con Express.js
- **Backend en tiempo real**: servicio de websockets con WS
- **Autenticación**: correo/contraseña, proveedores OAuth o acceso demo.
- **Persistencia**: dónde se guardan usuarios, conversaciones y mensajes.
- Funciones posteriores a evaluar: adjuntos, notificaciones, presencia
  («en línea»), reacciones y edición/borrado de mensajes.

## Roadmap orientativo

1. Definir el backend en tiempo real y la autenticación.
2. Modelo de datos: usuarios, conversaciones (general/grupo/privada) y mensajes.
3. Interfaz: lista de conversaciones + vista de chat.
4. Conectar el envío/recepción en tiempo real y la persistencia.
5. Pulido: estados de lectura, notificaciones y responsive.

# React + TypeScript + Vite + shadcn/ui

This is a template for a new Vite project with React, TypeScript, and shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `src/components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button"
```
