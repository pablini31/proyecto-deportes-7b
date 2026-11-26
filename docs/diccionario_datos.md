# Diccionario de Datos — Proyecto Deportes Evento 7B

Este documento describe la estructura relacional de la base de datos PostgreSQL / Supabase definida en [`docs/schema.sql`](./schema.sql), incluyendo todas las columnas, tipos de datos, restricciones, llaves primarias (`PK`) y llaves foráneas (`FK`).

---

## 1. Tabla: `usuarios`
Almacena las cuentas de los usuarios registrados en la plataforma, diferenciando su nivel de acceso mediante el selector de rol (`atleta` u `organizador`).

| Columna | Tipo de Dato (PostgreSQL) | Llave / Índice | Nulo | Valor por Defecto | Descripción |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | **PK** | No | `gen_random_uuid()` | Identificador único universal del usuario. |
| `auth_user_id` | `UUID` | **FK**, `UNIQUE` | Sí | `NULL` | Referencia opcional a `auth.users(id)` de Supabase Auth. |
| `nombre` | `VARCHAR(120)` | — | No | — | Nombre completo del atleta o director organizador. |
| `email` | `VARCHAR(160)` | `UNIQUE`, `INDEX` | No | — | Correo electrónico de acceso único en la plataforma. |
| `password_hash` | `TEXT` | — | Sí | `NULL` | Hash de contraseña (cuando no se delega a Supabase Auth). |
| `rol` | `rol_usuario_enum` | `INDEX` | No | `'atleta'` | Rol dentro del sistema: `'atleta'` u `'organizador'`. |
| `telefono` | `VARCHAR(30)` | — | Sí | `NULL` | Número telefónico móvil de contacto. |
| `club` | `VARCHAR(120)` | — | Sí | `'Atleta Independiente 7B'` | Nombre del club deportivo, equipo o comité organizador. |
| `activo` | `BOOLEAN` | — | No | `TRUE` | Indica si la cuenta se encuentra habilitada. |
| `creado_en` | `TIMESTAMPTZ` | — | No | `NOW()` | Fecha y hora exacta de creación del registro. |
| `actualizado_en` | `TIMESTAMPTZ` | — | No | `NOW()` | Fecha y hora de última modificación (actualizado por trigger). |

---

## 2. Tabla: `eventos`
Catálogo maestro de carreras y competencias multideportivas (`Running`, `Triatlón`, `Ciclismo`), información bancaria SPEI y telemetría de ruta `.gpx`.

| Columna | Tipo de Dato (PostgreSQL) | Llave / Índice | Nulo | Valor por Defecto | Descripción |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | **PK** | No | `gen_random_uuid()` | Identificador único universal del evento deportivo. |
| `codigo_evento` | `VARCHAR(32)` | `UNIQUE` | No | — | Código legible del evento (ej. `evt-7b-001`). |
| `titulo` | `VARCHAR(180)` | — | No | — | Nombre comercial oficial de la carrera o evento. |
| `categoria` | `categoria_deporte_enum` | `INDEX` | No | `'Running'` | Disciplina deportiva: `'Running'`, `'Triatlón'` o `'Ciclismo'`. |
| `subcategorias` | `JSONB` | — | No | `'["General"]'` | Arreglo JSON con distancias o ramas disponibles (ej. `["5K", "10K", "21K"]`). |
| `fecha` | `DATE` | `INDEX` | No | — | Fecha programada para la realización del evento. |
| `hora` | `TIME` | — | No | `'07:00:00'` | Hora oficial del disparo de salida. |
| `lugar` | `VARCHAR(220)` | — | No | — | Ubicación geográfica, sede, circuito y ciudad del evento. |
| `costo` | `NUMERIC(10, 2)` | `CHECK (>= 0)` | No | — | Cuota de inscripción en pesos mexicanos (MXN). |
| `cupo_maximo` | `INTEGER` | `CHECK (> 0)` | No | `500` | Límite máximo de atletas permitidos en el evento. |
| `inscritos_actuales` | `INTEGER` | `CHECK (>= 0)` | No | `0` | Total acumulado de atletas inscritos (actualizado vía trigger). |
| `distancia_km` | `NUMERIC(6, 2)` | — | No | `10.00` | Distancia principal del recorrido en kilómetros. |
| `desnivel_m` | `INTEGER` | — | No | `100` | Desnivel positivo acumulado en metros (`m+`). |
| `descripcion` | `TEXT` | — | No | — | Convocatoria detallada, beneficios del kit y servicios en ruta. |
| `imagen_url` | `TEXT` | — | Sí | `NULL` | URL de la fotografía o cartel oficial del evento. |
| `gpx_nombre` | `VARCHAR(160)` | — | No | — | Nombre del archivo descargable de ruta (ej. `ruta-maraton-7b.gpx`). |
| `gpx_storage_url` | `TEXT` | — | Sí | `NULL` | URL del archivo `.gpx` en el bucket `rutas-gpx` de Supabase Storage. |
| `puntos_ruta` | `JSONB` | — | No | `'[]'` | Arreglo JSON de coordenadas (`lat`, `lon`, `ele`, `name`) para generar el XML GPX 1.1. |
| `banco_destino` | `VARCHAR(100)` | — | No | `'BBVA México'` | Institución bancaria receptora de las transferencias SPEI. |
| `cuenta_clabe` | `VARCHAR(18)` | — | No | `'012180001234567895'` | CLABE interbancaria de 18 dígitos para el depósito de inscripción. |
| `beneficiario` | `VARCHAR(160)` | — | No | `'PROYECTO DEPORTES EVENTO 7B A.C.'` | Razón social o titular de la cuenta bancaria receptora. |
| `organizador_id` | `UUID` | **FK**, `INDEX` | No | — | Llave foránea que referencia a `usuarios(id)` con rol `'organizador'`. |
| `publicado` | `BOOLEAN` | — | No | `TRUE` | Define si el evento es visible en el directorio público. |
| `creado_en` | `TIMESTAMPTZ` | — | No | `NOW()` | Fecha y hora de creación del evento. |
| `actualizado_en` | `TIMESTAMPTZ` | — | No | `NOW()` | Fecha y hora de última modificación del evento. |

---

## 3. Tabla: `inscripciones`
Registra las solicitudes de inscripción de los atletas, su talla de playera, referencia de transferencia bancaria, imagen del comprobante y el estado de auditoría por parte del organizador.

| Columna | Tipo de Dato (PostgreSQL) | Llave / Índice | Nulo | Valor por Defecto | Descripción |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | **PK** | No | `gen_random_uuid()` | Identificador único universal de la inscripción. |
| `folio` | `VARCHAR(24)` | `UNIQUE`, `INDEX` | No | — | Folio único de confirmación entregado al atleta (ej. `7B-2026-849201`). |
| `evento_id` | `UUID` | **FK**, `INDEX` | No | — | Llave foránea hacia `eventos(id)` (`ON DELETE CASCADE`). |
| `usuario_id` | `UUID` | **FK**, `INDEX` | No | — | Llave foránea hacia `usuarios(id)` del atleta inscrito. |
| `atleta_nombre` | `VARCHAR(120)` | — | No | — | Nombre completo del atleta tal como aparecerá en su dorsal. |
| `atleta_email` | `VARCHAR(160)` | — | No | — | Correo electrónico para envío de confirmación y resultados. |
| `atleta_telefono` | `VARCHAR(30)` | — | No | — | Teléfono de contacto del competidor. |
| `subcategoria` | `VARCHAR(100)` | — | No | — | Distancia o subcategoría elegida (ej. `21K Medio Maratón`). |
| `talla_playera` | `talla_playera_enum` | — | No | `'M'` | Talla de playera o jersey conmemorativo: `'XS'`, `'S'`, `'M'`, `'L'`, `'XL'`. |
| `tipo_sangre` | `VARCHAR(5)` | — | Sí | `'O+'` | Grupo sanguíneo y factor Rh para ficha médica de emergencia. |
| `contacto_emergencia` | `VARCHAR(160)` | — | Sí | `NULL` | Nombre y teléfono de contacto en caso de emergencia médica. |
| `banco_origen` | `VARCHAR(100)` | — | No | — | Banco emisor desde el cual el atleta realizó la transferencia. |
| `referencia_bancaria` | `VARCHAR(80)` | — | No | — | Clave de rastreo SPEI o número de referencia bancaria. |
| `monto_pagado` | `NUMERIC(10, 2)` | `CHECK (>= 0)` | No | — | Monto transferido en MXN correspondiente al costo del evento. |
| `comprobante_nombre` | `VARCHAR(180)` | — | No | — | Nombre original del archivo de imagen subido como comprobante. |
| `comprobante_url` | `TEXT` | — | No | — | URL del comprobante en Supabase Storage o DataURL Base64 en modo local. |
| `estado_pago` | `estado_pago_enum` | `INDEX` | No | `'pendiente'` | Estado de validación del comprobante: `'pendiente'`, `'aprobado'`, `'rechazado'`. |
| `notas_organizador` | `TEXT` | — | Sí | `NULL` | Observaciones registradas por el organizador al aprobar o rechazar. |
| `revisado_por` | `UUID` | **FK** | Sí | `NULL` | Llave foránea opcional a `usuarios(id)` del organizador que dictaminó el pago. |
| `fecha_inscripcion` | `TIMESTAMPTZ` | — | No | `NOW()` | Fecha y hora exacta en que el atleta completó el formulario. |
| `fecha_revision` | `TIMESTAMPTZ` | — | Sí | `NULL` | Fecha y hora en que el organizador aprobó o rechazó el comprobante. |

---

## 4. Resumen de Relaciones de Integridad Referencial

1. **`usuarios (1) ─── (N) eventos`**: Un usuario con rol `organizador` puede publicar múltiples eventos deportivos (`eventos.organizador_id -> usuarios.id`).
2. **`eventos (1) ─── (N) inscripciones`**: Un evento deportivo recibe múltiples inscripciones de atletas (`inscripciones.evento_id -> eventos.id`).
3. **`usuarios (1) ─── (N) inscripciones`**: Un usuario con rol `atleta` puede inscribirse en múltiples eventos y consultar todos sus folios (`inscripciones.usuario_id -> usuarios.id`).
