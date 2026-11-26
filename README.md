# Proyecto Deportes Evento 7B 🏅

Plataforma web integral para la gestión, promoción, descarga de rutas GPS (`.gpx`) e inscripción de atletas a carreras y eventos multideportivos (**Running, Triatlón y Ciclismo**).

Este MVP está desarrollado con **React 18 + Vite + Tailwind CSS**, operando de forma inmediata con una capa de persistencia reactiva en `localStorage` pre-cargada con datos semilla en JSON, y estructurado con `@supabase/supabase-js` para conmutar a una base de datos **PostgreSQL en Supabase** mediante variables de entorno sin cambiar los componentes visuales.

---

## 🚀 Características Principales del MVP

1. **Inicio de Sesión y Registro con Selector de Rol (`Atleta` / `Organizador`)**:
   - Autenticación inmediata y registro de nuevas cuentas.
   - Botones de **Acceso Rápido Demo (1 Clic)** y conmutador de rol en la barra superior para evaluar ambos flujos durante revisiones técnicas o pruebas UAT.
2. **Directorio Principal de Eventos Deportivos**:
   - Filtros dinámicos por disciplina (`Running`, `Triatlón`, `Ciclismo`, `Todos`) con contadores en vivo.
   - Buscador en tiempo real por título del evento, sede, ciudad o palabras clave.
   - Indicadores visuales de cupo ocupado, costo en MXN, distancia y descarga rápida de `.gpx`.
3. **Vista de Detalle del Evento y Generador `.GPX` Funcional**:
   - Ficha técnica completa: fecha, hora de salida, lugar, costo, distancia, desnivel positivo y datos SPEI.
   - **Descarga funcional de archivo `.gpx` (GPX 1.1 XML estándar)** con metadatos, *waypoints* de puntos de control y *trackpoints* con altimetría (msnm) compatibles con Garmin, Strava, Coros y Komoot.
4. **Formulario de Inscripción y Folio Oficial de Confirmación**:
   - Selección de subcategoría/distancia, talla de playera (`XS`, `S`, `M`, `L`, `XL`), tipo de sangre y contacto de emergencia.
   - Captura de datos de transferencia bancaria SPEI (banco emisor y clave de rastreo).
   - **Carga de imagen de comprobante de pago** con vista previa instantánea (`FileReader` Base64 / Supabase Storage Ready) y botón de autocompletado de comprobante SPEI de ejemplo.
   - Emisión de **Folio único de confirmación** (formato `7B-2026-XXXXXX`) con opción de copiado al portapapeles.
5. **Panel de Organizador**:
   - **Creación de nuevos eventos deportivos** con publicación inmediata en el directorio y generación automática de su ruta `.gpx`.
   - **Módulo de auditoría de comprobantes**: inspección visual del comprobante en ventana modal y botones para **Aprobar** o **Rechazar** inscripciones con actualización de KPIs financieros en tiempo real.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| **Frontend Core** | React 18.3 + Vite 5 | Renderizado reactivo SPA y empaquetado de alto rendimiento |
| **Estilos & UI** | Tailwind CSS 3.4 + Lucide React | Diseño moderno adaptable (Responsive Dark Sport UI) e iconografía |
| **Persistencia Local** | LocalStorage + JSON Seed (`initialEvents.json`) | Funcionamiento inmediato *Zero-Config* sin requerir servidor activo |
| **Backend / BaaS** | Supabase (`@supabase/supabase-js`) | Cliente PostgreSQL, Auth y Storage listo para producción |
| **Geolocalización** | Generador XML GPX 1.1 (`gpxGenerator.js`) | Descarga nativa en navegador de rutas deportivas `.gpx` |

---

## 📦 Requisitos e Instalación Local

### Prerrequisitos
- **Node.js** `>= 18.0.0` (probado en Node v20 / v22 / v24)
- **npm** `>= 9.0.0`

### Pasos de Instalación

```bash
# 1. Clonar el repositorio o ubicarse en la carpeta del proyecto
cd proyecto-deportes-7b

# 2. Instalar dependencias
npm install

# 3. (Opcional) Copiar archivo de variables de entorno
cp .env.example .env

# 4. Iniciar servidor de desarrollo Vite
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

---

## 🔐 Configuración de Variables de Entorno (`.env.example`) para Supabase

Por defecto, la aplicación corre en modo **LocalStorage MVP** (`VITE_USE_SUPABASE=false`) para que funcione de inmediato al descargarla. Para conectarla a tu proyecto real en **Supabase**, crea un archivo `.env` en la raíz basado en `.env.example`:

```dotenv
# Cambia a "true" cuando hayas ejecutado docs/schema.sql en tu proyecto de Supabase
VITE_USE_SUPABASE=false

# URL y Anon Key de tu proyecto en Supabase (Project Settings -> API)
VITE_SUPABASE_URL=https://tu-proyecto-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tu-anon-key-de-ejemplo

# Buckets de Supabase Storage para comprobantes y archivos GPX
VITE_STORAGE_BUCKET_COMPROBANTES=comprobantes-pago
VITE_STORAGE_BUCKET_RUTAS=rutas-gpx
```

### Inicialización de la Base de Datos en Supabase
1. Crea un nuevo proyecto en [Supabase](https://supabase.com/).
2. Abre el **SQL Editor** en el panel de Supabase.
3. Copia y ejecuta íntegramente el contenido de [`docs/schema.sql`](./docs/schema.sql).
4. En `.env`, cambia `VITE_USE_SUPABASE=true` y coloca tu `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

---

## 🌐 Pasos de Despliegue en Render y Vercel

### Opción 1: Despliegue en Render (Recomendado — Blueprint `render.yaml` incluido)

El repositorio ya incluye el archivo [`render.yaml`](./render.yaml) preconfigurado para desplegarse como **Static Site** en Render:

1. Ingresa a tu cuenta en [dashboard.render.com](https://dashboard.render.com/).
2. Haz clic en **New +** → **Static Site** (o **Blueprint** para que lea automáticamente `render.yaml`).
3. Conecta tu repositorio de GitHub: `pablini31/proyecto-deportes-7b`.
4. Si eliges **Static Site** manual, utiliza estos parámetros:
   - **Name**: `proyecto-deportes-7b`
   - **Branch**: `main`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
5. (Opcional) En **Environment Variables**, puedes definir `VITE_USE_SUPABASE=false` (o `true` junto con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`).
6. En **Redirects/Rewrites**, el archivo `render.yaml` ya configura la regla SPA (`/*` → `/index.html` con `Rewrite`).
7. Haz clic en **Create Static Site**. En ~1 minuto tendrás tu URL pública `https://proyecto-deportes-7b.onrender.com`.

---

### Opción 2: Despliegue en Vercel

El proyecto también está listo para desplegarse como aplicación estática SPA en **Vercel**:

#### Desde el Dashboard de Vercel (GitHub / GitLab)
1. Sube este repositorio a tu cuenta de GitHub.
2. Ingresa a [vercel.com/new](https://vercel.com/new) e importa el repositorio `proyecto-deportes-7b`.
3. Vercel detectará automáticamente **Vite** como *Framework Preset*:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. En la sección **Environment Variables**, agrega las variables de `.env.example` (`VITE_USE_SUPABASE`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
5. Haz clic en **Deploy**. En menos de 60 segundos tendrás tu URL de producción (`https://proyecto-deportes-7b.vercel.app`).

#### Desde la Terminal con Vercel CLI
```bash
npm i -g vercel
npm run build
vercel --prod
```

---

## 📚 Documentación de Cierre Incluida

Dentro del directorio [`docs/`](./docs/) se encuentra toda la documentación formal de ingeniería y entrega del proyecto:

- [`docs/schema.sql`](./docs/schema.sql): Script DDL/DML completo para PostgreSQL / Supabase (tablas `usuarios`, `eventos`, `inscripciones`, índices, triggers, políticas RLS y datos semilla).
- [`docs/diccionario_datos.md`](./docs/diccionario_datos.md): Diccionario de datos detallado con columnas, tipos de datos, llaves primarias/foráneas, restricciones y descripciones.
- [`docs/pruebas_uat.md`](./docs/pruebas_uat.md): Matriz con 8 casos de prueba de aceptación de usuario (UAT) ejecutados y aprobados.
- [`docs/manual_usuario.md`](./docs/manual_usuario.md): Manual paso a paso para Atletas y Organizadores con marcadores `[CAPTURA AQUÍ]`.
