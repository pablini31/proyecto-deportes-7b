-- =============================================================================
-- PROYECTO DEPORTES EVENTO 7B
-- Script SQL Completo para PostgreSQL 15+ / Supabase
-- Tablas principales: usuarios, eventos, inscripciones
-- =============================================================================

-- Habilitar extensión para generación de UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. TIPOS ENUMERADOS Y DOMINIOS
-- =============================================================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rol_usuario_enum') THEN
        CREATE TYPE rol_usuario_enum AS ENUM ('atleta', 'organizador');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'categoria_deporte_enum') THEN
        CREATE TYPE categoria_deporte_enum AS ENUM ('Running', 'Triatlón', 'Ciclismo');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'talla_playera_enum') THEN
        CREATE TYPE talla_playera_enum AS ENUM ('XS', 'S', 'M', 'L', 'XL');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_pago_enum') THEN
        CREATE TYPE estado_pago_enum AS ENUM ('pendiente', 'aprobado', 'rechazado');
    END IF;
END$$;

-- =============================================================================
-- 2. TABLA: usuarios
-- Almacena atletas competidores y organizadores de eventos deportivos.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash TEXT,
    rol rol_usuario_enum NOT NULL DEFAULT 'atleta',
    telefono VARCHAR(30),
    club VARCHAR(120) DEFAULT 'Atleta Independiente 7B',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_email ON public.usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON public.usuarios(rol);

-- =============================================================================
-- 3. TABLA: eventos
-- Catálogo de carreras y eventos multideportivos (Running, Triatlón, Ciclismo).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.eventos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_evento VARCHAR(32) UNIQUE NOT NULL,
    titulo VARCHAR(180) NOT NULL,
    categoria categoria_deporte_enum NOT NULL DEFAULT 'Running',
    subcategorias JSONB NOT NULL DEFAULT '["General"]'::jsonb,
    fecha DATE NOT NULL,
    hora TIME NOT NULL DEFAULT '07:00:00',
    lugar VARCHAR(220) NOT NULL,
    costo NUMERIC(10, 2) NOT NULL CHECK (costo >= 0),
    cupo_maximo INTEGER NOT NULL DEFAULT 500 CHECK (cupo_maximo > 0),
    inscritos_actuales INTEGER NOT NULL DEFAULT 0 CHECK (inscritos_actuales >= 0),
    distancia_km NUMERIC(6, 2) NOT NULL DEFAULT 10.00,
    desnivel_m INTEGER NOT NULL DEFAULT 100,
    descripcion TEXT NOT NULL,
    imagen_url TEXT,
    gpx_nombre VARCHAR(160) NOT NULL,
    gpx_storage_url TEXT,
    puntos_ruta JSONB NOT NULL DEFAULT '[]'::jsonb,
    banco_destino VARCHAR(100) NOT NULL DEFAULT 'BBVA México',
    cuenta_clabe VARCHAR(18) NOT NULL DEFAULT '012180001234567895',
    beneficiario VARCHAR(160) NOT NULL DEFAULT 'PROYECTO DEPORTES EVENTO 7B A.C.',
    organizador_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE RESTRICT,
    publicado BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eventos_categoria ON public.eventos(categoria);
CREATE INDEX IF NOT EXISTS idx_eventos_fecha ON public.eventos(fecha);
CREATE INDEX IF NOT EXISTS idx_eventos_organizador ON public.eventos(organizador_id);

-- =============================================================================
-- 4. TABLA: inscripciones
-- Registro de atletas en eventos, tallas, referencias SPEI, comprobante y folio.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.inscripciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    folio VARCHAR(24) NOT NULL UNIQUE,
    evento_id UUID NOT NULL REFERENCES public.eventos(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
    atleta_nombre VARCHAR(120) NOT NULL,
    atleta_email VARCHAR(160) NOT NULL,
    atleta_telefono VARCHAR(30) NOT NULL,
    subcategoria VARCHAR(100) NOT NULL,
    talla_playera talla_playera_enum NOT NULL DEFAULT 'M',
    tipo_sangre VARCHAR(5) DEFAULT 'O+',
    contacto_emergencia VARCHAR(160),
    banco_origen VARCHAR(100) NOT NULL,
    referencia_bancaria VARCHAR(80) NOT NULL,
    monto_pagado NUMERIC(10, 2) NOT NULL CHECK (monto_pagado >= 0),
    comprobante_nombre VARCHAR(180) NOT NULL,
    comprobante_url TEXT NOT NULL,
    estado_pago estado_pago_enum NOT NULL DEFAULT 'pendiente',
    notas_organizador TEXT,
    revisado_por UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
    fecha_inscripcion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_revision TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_inscripciones_folio ON public.inscripciones(folio);
CREATE INDEX IF NOT EXISTS idx_inscripciones_evento ON public.inscripciones(evento_id);
CREATE INDEX IF NOT EXISTS idx_inscripciones_usuario ON public.inscripciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_inscripciones_estado_pago ON public.inscripciones(estado_pago);

-- =============================================================================
-- 5. TRIGGERS AUTOMÁTICOS (TIMESTAMPS Y CONTEO DE INSCRITOS)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.fn_actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.actualizado_en = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_usuarios_updated_at ON public.usuarios;
CREATE TRIGGER trg_usuarios_updated_at
BEFORE UPDATE ON public.usuarios
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

DROP TRIGGER IF EXISTS trg_eventos_updated_at ON public.eventos;
CREATE TRIGGER trg_eventos_updated_at
BEFORE UPDATE ON public.eventos
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

-- Trigger para incrementar el contador de inscritos_actuales al crear una inscripción
CREATE OR REPLACE FUNCTION public.fn_incrementar_inscritos_evento()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.eventos
    SET inscritos_actuales = LEAST(cupo_maximo, inscritos_actuales + 1)
    WHERE id = NEW.evento_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_incrementar_inscritos ON public.inscripciones;
CREATE TRIGGER trg_incrementar_inscritos
AFTER INSERT ON public.inscripciones
FOR EACH ROW EXECUTE FUNCTION public.fn_incrementar_inscritos_evento();

-- =============================================================================
-- 6. POLÍTICAS DE SEGURIDAD ROW LEVEL SECURITY (RLS) PARA SUPABASE
-- =============================================================================
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inscripciones ENABLE ROW LEVEL SECURITY;

-- Lectura pública de eventos publicados
CREATE POLICY "Eventos visibles para todos"
ON public.eventos FOR SELECT
USING (publicado = TRUE);

-- Organizadores pueden insertar y actualizar eventos
CREATE POLICY "Organizadores gestionan eventos"
ON public.eventos FOR ALL
USING (TRUE)
WITH CHECK (TRUE);

-- Usuarios pueden consultar y registrar su perfil
CREATE POLICY "Acceso perfiles usuarios"
ON public.usuarios FOR ALL
USING (TRUE)
WITH CHECK (TRUE);

-- Atletas pueden crear inscripciones y Organizadores pueden auditarlas
CREATE POLICY "Gestion integral de inscripciones"
ON public.inscripciones FOR ALL
USING (TRUE)
WITH CHECK (TRUE);

-- =============================================================================
-- 7. DATOS SEMILLA INICIALES (SEED DATA)
-- =============================================================================
INSERT INTO public.usuarios (id, nombre, email, rol, telefono, club)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'Valeria Mendoza Ríos', 'atleta@evento7b.mx', 'atleta', '55 4123 8910', 'Corredores del Valle 7B'),
    ('22222222-2222-2222-2222-222222222222', 'Carlos Ibáñez (Director 7B)', 'organizador@evento7b.mx', 'organizador', '55 8890 1122', 'Comité Organizador 7B')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.eventos (
    id, codigo_evento, titulo, categoria, subcategorias, fecha, hora, lugar,
    costo, cupo_maximo, inscritos_actuales, distancia_km, desnivel_m,
    descripcion, gpx_nombre, organizador_id
)
VALUES
    (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
        'evt-7b-001',
        'Maratón Nocturno Ciudad 7B 2026',
        'Running',
        '["5K Recreativo", "10K Competitivo", "21K Medio Maratón", "42K Maratón Completo"]'::jsonb,
        '2026-11-15',
        '19:30:00',
        'Circuito Estadio Olímpico & Paseo Reforma, CDMX',
        650.00,
        1200,
        842,
        21.00,
        240,
        'Corre bajo las luces de la ciudad en el evento insignia de Proyecto Deportes Evento 7B.',
        'ruta-maraton-nocturno-7b.gpx',
        '22222222-2222-2222-2222-222222222222'
    ),
    (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
        'evt-7b-002',
        'Triatlón Costa Esmeralda Sprint & Olímpico',
        'Triatlón',
        '["Sprint (750m / 20K / 5K)", "Olímpico (1.5K / 40K / 10K)", "Relevos Mixtos"]'::jsonb,
        '2026-12-06',
        '06:30:00',
        'Bahía Azul & Boulevard Costero, Veracruz',
        1850.00,
        500,
        389,
        51.50,
        180,
        'Natación en aguas abiertas certificadas, ciclismo en boulevard cerrado y carrera frente al mar.',
        'ruta-triatlon-costa-esmeralda-7b.gpx',
        '22222222-2222-2222-2222-222222222222'
    ),
    (
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
        'evt-7b-003',
        'Gran Fondo Sierra Madre 120K',
        'Ciclismo',
        '["Medio Fondo 75K", "Gran Fondo 120K", "Categoría Élite / Master"]'::jsonb,
        '2027-01-24',
        '07:00:00',
        'Valle de Santiago - Parque Nacional Cumbres, Nuevo León',
        1350.00,
        800,
        615,
        120.00,
        1950,
        'Clásica de ciclismo de ruta con puertos de montaña cronometrados KOM/QOM y jersey Aero oficial.',
        'ruta-gran-fondo-sierra-madre-7b.gpx',
        '22222222-2222-2222-2222-222222222222'
    )
ON CONFLICT (codigo_evento) DO NOTHING;
