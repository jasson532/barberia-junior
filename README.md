# JUNIOR Barber Club

Agenda de citas para barbería. Web app mobile-first: el cliente reserva desde un enlace y
cada barbero administra su propia agenda, horarios y métricas.

Nombre y marca son provisionales, pensados para reemplazarse sin tocar la lógica
(`src/modules/shared/components/atoms/Logo` y los tokens de color en `src/styles/global.scss`).

## Stack

| Pieza           | Elección                                                      |
| --------------- | ------------------------------------------------------------- |
| Build           | Vite 8 + React 19 + TypeScript 7                              |
| Estado          | Redux Toolkit, un slice por módulo                            |
| Rutas           | React Router 7, `routes.tsx` por módulo con lazy loading      |
| Estilos         | SCSS por componente + tokens en variables CSS                 |
| Datos           | Supabase (PostgreSQL + Auth + RLS + pg_cron)                  |
| Gráficas        | Recharts                                                      |

La arquitectura sigue el power `react-power-simple`: módulos por dominio de negocio,
diseño atómico, singletons para infraestructura y `shared` sin lógica de negocio.

## Puesta en marcha

### 1. Crear el proyecto en Supabase

En [supabase.com](https://supabase.com) crea un proyecto nuevo y anota:

| Valor               | Dónde está                                       |
| ------------------- | ------------------------------------------------ |
| **Project URL**     | Settings → Data API                              |
| **Publishable key** | Settings → API Keys → *Publishable key*          |

Además hace falta `VITE_SITE_URL` con el dominio público. Ver la sección de SEO.

Supabase renombró las llaves: la *publishable key* (`sb_publishable_…`) sustituye a la
antigua `anon` key, y la *secret key* (`sb_secret_…`) sustituye a `service_role`. El cliente
acepta ambos formatos; la secret key nunca va en el frontend.

### 2. Ejecutar las migraciones

En el **SQL Editor** de Supabase, pega y ejecuta los archivos de
`supabase/migrations/` **en orden numérico**:

| Archivo               | Qué hace                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `0001_schema.sql`     | Tablas, tipos, índices y la restricción anti-solapamiento          |
| `0002_functions.sql`  | Disponibilidad y reserva vía RPC                                   |
| `0003_rls.sql`        | Row Level Security y permisos por rol                              |
| `0004_seed.sql`       | Configuración del negocio y el primer barbero                      |
| `0005_cron.sql`       | Cierre automático de citas vencidas (requiere habilitar `pg_cron`) |

Para `0005` hay que activar antes la extensión en **Database → Extensions → pg_cron**.

### 3. Dar acceso al panel

1. **Authentication → Users → Add user**: correo y contraseña, marcando el correo como
   confirmado.
2. Vincula esa cuenta con el barbero ejecutando el `update` que está comentado al final de
   `0004_seed.sql`, reemplazando el correo.

Sin este paso la cuenta entra a Supabase pero no al panel: `barbers.auth_user_id` es lo que
une ambos mundos.

### 4. Configurar y arrancar

```bash
cp .env.example .env.local   # pega ahí la URL y la publishable key
npm install
npm run dev
```

Si faltan las credenciales la app muestra una pantalla de configuración en vez de fallar.

## Despliegue en Vercel

Variables de entorno del proyecto en Vercel:

| Variable | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | URL del proyecto de Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` |
| `VITE_SITE_URL` | URL pública completa, sin barra final |

`vercel.json` reescribe cualquier ruta a `index.html`. Sin eso, todo lo que no sea `/` da
404 al entrar directo o al recargar, porque el enrutado lo resuelve el navegador. Vercel
comprueba el sistema de archivos antes de aplicar reescrituras, así que los assets se siguen
sirviendo tal cual.

También fija el caché: los archivos de `/assets` llevan hash en el nombre y se cachean un
año; `index.html` no se cachea, porque es quien apunta a esos archivos y si queda cacheado
un despliegue nuevo no llega al usuario.

## Scripts

| Comando           | Para qué                        |
| ----------------- | ------------------------------- |
| `npm run dev`     | Servidor de desarrollo          |
| `npm run build`   | Typecheck y build de producción |
| `npm run preview` | Sirve el build                  |
| `npm run lint`    | oxlint                          |

## Rutas

| Ruta                              | Quién           | Qué                                      |
| --------------------------------- | --------------- | ---------------------------------------- |
| `/`                               | Público         | Portada: reservar o entrar como barbero  |
| `/reservar`                       | Público         | Flujo de reserva                         |
| `/reservar?barbero=<id>`          | Público         | Entra con un barbero preseleccionado     |
| `/reservar?t=<token>`             | Público         | Prellena los datos desde WhatsApp        |
| `/reservar/confirmada/:id`        | Público         | Confirmación                             |
| `/admin/login`                    | Barbero         | Acceso al panel                          |
| `/admin/agenda`                   | Barbero         | Citas, estados y valor adicional         |
| `/admin/disponibilidad`           | Barbero         | Duración, horario semanal y bloqueos     |
| `/admin/dashboard`                | Barbero         | Métricas, tabla y gráfica comparativa    |
| `/admin/barberos`                 | Dueño           | Crear, editar, desactivar y eliminar     |

## Registro del cliente

El flujo de reserva empieza identificando a quién reserva: nombre y celular. El celular es
la clave del cliente (`clients.phone` es único), así que identifica a la persona entre
visitas.

La identidad queda guardada en el dispositivo (`localStorage`, clave `bj-client-v1`, caduca
al año), de modo que quien ya reservó entra directo a elegir su hora y la hoja de
confirmación solo le muestra sus datos para que los revise. El botón **No soy yo** la borra,
porque varias personas comparten un mismo teléfono.

**Lo guardado en el dispositivo no es una credencial.** Cualquiera puede editarlo desde el
navegador, así que cada reserva sigue enviando nombre y celular a `create_booking`, que los
revalida en el servidor y hace el `upsert` sobre `clients`. El almacenamiento local solo
evita volver a teclear.

**No existe un endpoint que busque clientes por celular**, y es deliberado: recibir un
número y devolver el nombre permitiría a cualquiera ir probando números para cosechar la
lista de clientes del negocio, o confirmar si una persona concreta se corta ahí. Como
consecuencia, un cliente que entra desde otro dispositivo escribe sus datos de nuevo; el
`upsert` por celular evita que se duplique su ficha.

## SEO y tarjeta al compartir

`index.html` lleva el título, la descripción, el canonical, Open Graph, Twitter Card, los
iconos de instalación y datos estructurados `HairSalon` con una `ReserveAction` apuntando a
`/reservar`.

### `VITE_SITE_URL` es obligatoria

```
VITE_SITE_URL=https://barberia-junior.vercel.app
```

URL completa, con `https://` y **sin barra final**.

Los rastreadores de WhatsApp y Facebook **no resuelven rutas relativas**: con
`og:image="/og-image.png"` la tarjeta sale sin imagen. Por eso el dominio se inyecta en el
build con `%VITE_SITE_URL%` y de ahí salen también `robots.txt` y `sitemap.xml`, que exigen
URL absoluta.

**El build falla si falta o si no tiene formato de URL.** Un valor como `barberia-junior`
no produce ningún error visible pero genera un canonical, un sitemap y un `og:image`
inválidos. Un aviso no bastaba: en los registros de un despliegue pasa desapercibido.

### Archivos

| Archivo | Qué es | Generado |
| --- | --- | --- |
| `public/og-image.png` | Imagen al compartir, 1200×630 | A mano, desde `tools/og-image.html` |
| `public/favicon.svg` | Icono de pestaña | A mano |
| `public/apple-touch-icon.png` | Icono al añadir a la pantalla de inicio, 180×180 | Desde el favicon |
| `public/icon-192.png`, `icon-512.png` | Iconos del manifest | Desde el favicon |
| `public/site.webmanifest` | Instalación como app, con atajos a Reservar y Mis citas | A mano |
| `dist/robots.txt`, `dist/sitemap.xml` | Indexación | En el build, por el plugin `bj-seo-files` |

`robots.txt` bloquea `/admin` y `/mis-citas`: el panel no aporta nada a un buscador y
`/mis-citas` muestra datos de una persona.

### Regenerar la imagen y los iconos

La marca es **provisional**. Cuando lleguen el logo y el nombre definitivos, se editan
`tools/og-image.html` y `public/favicon.svg`, y se vuelve a exportar:

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# Imagen social (1200x630)
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --virtual-time-budget=6000 \
  --screenshot="$PWD/public/og-image.png" "file://$PWD/tools/og-image.html"
```

Se renderiza en HTML y no en SVG porque un SVG incrustado como imagen no carga fuentes
externas, y Bebas Neue no se aplicaría.

### Pendiente

- **Dirección, teléfono y coordenadas** en los datos estructurados. Sin dirección el negocio
  no aparece en el mapa de Google.
- **Meta por ruta.** Hoy todas las rutas comparten las de `index.html`, porque es una SPA sin
  renderizado en servidor. Para `/` y `/reservar` basta; si se quieren tarjetas distintas por
  página hace falta prerenderizado.

## Historial del cliente

En `/mis-citas` se consultan las citas de un celular, separadas en próximas y anteriores. Es
**solo lectura**: cancelar lo hace el barbero desde la agenda.

### La consulta no tiene autenticación

Decisión de producto tomada por el dueño del negocio. `get_appointments_by_phone` recibe un
celular y devuelve el nombre de esa persona, sus citas, sus horarios y lo que ha pagado.

**Escribir un número no prueba que sea propio**, así que cualquiera que conozca o adivine un
celular puede consultar ese historial. No es un descuido: se evaluó la alternativa y se
eligió esta a cambio de que el historial funcione desde cualquier dispositivo y muestre todas
las citas, incluidas las anteriores a la función.

La columna `appointments.access_token` (migración 0006) se conserva sin uso. Es la base para
exigir prueba de identidad cuando se conecte WhatsApp: ahí el webhook de Meta sí acredita
quién es el dueño del número, y bastará con cambiar la autorización de la consulta sin tocar
la interfaz.

## Cómo se decide la disponibilidad

Las franjas no se guardan: se calculan. `compute_day_slots(barbero, día)` aplica en orden:

1. **Horario semanal** (`barber_working_hours`). Si el día está apagado, no existe.
2. **Día libre completo** (`barber_time_off` sin horas) para esa fecha.
3. **Bloqueos recurrentes** (`barber_breaks`), como el almuerzo. `weekday` en `NULL` aplica
   a toda la semana.
4. **Bloqueos puntuales** (`barber_time_off` con horas), por ejemplo un evento.
5. **Citas existentes** y franjas ya pasadas, que quedan marcadas como ocupadas.

Cambiar la duración de la cita reorganiza la grilla completa, pero no mueve las citas ya
reservadas.

## Seguridad

El visitante anónimo nunca consulta las tablas. Solo puede:

- leer el negocio y los barberos activos (columnas limitadas por `GRANT`),
- invocar `get_open_days`, `get_day_slots` y `create_booking`.

Los nombres y teléfonos de los clientes no salen de la base por esa vía. `create_booking`
revalida la franja en el servidor antes de insertar, y una restricción de exclusión
(`appointments_no_overlap`) resuelve la carrera entre dos personas que reservan la misma
franja a la vez: una gana, la otra recibe `FRANJA_NO_DISPONIBLE`.

Un barbero autenticado administra solo su agenda; el rol `owner` ve todo. Lo impone la RLS,
no la interfaz.

La `anon` key es pública por diseño. La `service_role` key **nunca** va en el frontend.

## Estados de la cita

`registrada → atendida` lo hace solo un job de `pg_cron` cada 5 minutos, cuando la hora de
la cita ya terminó. El panel también lo dispara al abrirse para no mostrar estados vencidos.
El barbero puede pasar una cita a `cancelada` si el cliente no llegó, o reactivarla.

Una cita cancelada libera la franja.

## Desactivar o eliminar un barbero

No son lo mismo y la diferencia importa:

- **Desactivar** lo retira de la pantalla de reserva pero conserva sus citas, así que sus
  números siguen contando en las métricas. Es lo correcto en casi todos los casos.
- **Eliminar** borra también su horario, sus bloqueos y sus excepciones, porque esas tablas
  están declaradas con `on delete cascade`.

La llave foránea de `appointments.barber_id` es `on delete restrict` a propósito: un barbero
con historial no se puede borrar, porque hacerlo falsearía las ganancias. El panel consulta
cuántas citas tiene antes de pedir confirmación y, si tiene alguna, desactiva el botón y
explica por qué. Tampoco se puede eliminar la propia cuenta ni al único dueño.

## Integración con WhatsApp

Pendiente, pero el flujo ya está preparado.

Un enlace plano de WhatsApp (`wa.me`, perfil, estado) **no** transmite el teléfono del
remitente al navegador. Con la **Cloud API de WhatsApp Business** sí se conoce: el webhook de
Meta entrega el número en `messages[].from`. El bot arma entonces un enlace por persona:

```
https://<app>/reservar?t=<payload-base64url>.<firma>
```

`parseWhatsAppToken` (en `src/modules/shared/utils/whatsappToken.ts`) decodifica el payload
`{ phone, name?, exp }` y prellena el formulario. **La firma debe validarse en el servidor**
cuando se conecte la integración; mientras tanto el prellenado es una comodidad, no una
credencial, y el usuario puede corregirlo.

## Pendiente

- Validación de la firma del token de WhatsApp (requiere un endpoint o Edge Function).
- Envío de la confirmación y los recordatorios por WhatsApp.
- Alta de credenciales de barbero desde el panel (hoy se hace en Supabase porque crear
  usuarios exige la `service_role` key).
- Cancelación por parte del cliente.
- Pruebas unitarias.
