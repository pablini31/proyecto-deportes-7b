import initialEvents from '../data/initialEvents.json';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEYS = {
  USERS: 'deportes7b_usuarios_v1',
  SESSION: 'deportes7b_sesion_v1',
  EVENTS: 'deportes7b_eventos_v1',
  REGISTRATIONS: 'deportes7b_inscripciones_v1',
};

// Recibo SVG en Base64 para datos semilla de demostración
const DEMO_RECEIPT_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
  <rect width="480" height="300" rx="16" fill="#0f172a"/>
  <rect x="16" y="16" width="448" height="268" rx="12" fill="#1e293b" stroke="#334155" stroke-width="2"/>
  <text x="36" y="54" fill="#818cf8" font-family="Arial, sans-serif" font-size="16" font-weight="bold">SPEI - COMPROBANTE DE TRANSFERENCIA</text>
  <line x1="36" y1="68" x2="444" y2="68" stroke="#334155" stroke-width="1"/>
  <text x="36" y="98" fill="#94a3b8" font-family="Arial, sans-serif" font-size="13">Beneficiario: PROYECTO DEPORTES EVENTO 7B A.C.</text>
  <text x="36" y="124" fill="#94a3b8" font-family="Arial, sans-serif" font-size="13">Banco Destino: BBVA México (CLABE 012180001234567895)</text>
  <text x="36" y="150" fill="#f8fafc" font-family="Arial, sans-serif" font-size="18" font-weight="bold">Importe Pagado: $650.00 MXN</text>
  <text x="36" y="180" fill="#34d399" font-family="Arial, sans-serif" font-size="13" font-weight="bold">Clave de Rastreo: 7B2026SPEI994812</text>
  <text x="36" y="206" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="12">Concepto: INSCRIPCION MARATON NOCTURNO 7B</text>
  <rect x="36" y="226" width="170" height="32" rx="6" fill="#065f46"/>
  <text x="50" y="247" fill="#a7f3d0" font-family="Arial, sans-serif" font-size="12" font-weight="bold">OPERACIÓN LIQUIDADA</text>
</svg>`);

const DEFAULT_USERS = [
  {
    id: 'usr-atleta-01',
    nombre: 'Valeria Mendoza Ríos',
    email: 'atleta@evento7b.mx',
    password: 'demo123',
    rol: 'atleta',
    club: 'Corredores del Valle 7B',
    telefono: '55 4123 8910',
    creado_en: '2026-10-01T10:00:00Z',
  },
  {
    id: 'usr-org-01',
    nombre: 'Carlos Ibáñez (Director 7B)',
    email: 'organizador@evento7b.mx',
    password: 'demo123',
    rol: 'organizador',
    club: 'Comité Organizador 7B',
    telefono: '55 8890 1122',
    creado_en: '2026-10-01T09:00:00Z',
  },
];

const DEFAULT_REGISTRATIONS = [
  {
    id: 'ins-7b-1001',
    folio: '7B-2026-849201',
    evento_id: 'evt-7b-001',
    evento_titulo: 'Maratón Nocturno Ciudad 7B 2026',
    evento_categoria: 'Running',
    evento_fecha: '2026-11-15',
    evento_lugar: 'Circuito Estadio Olímpico & Paseo Reforma, CDMX',
    usuario_id: 'usr-atleta-01',
    atleta_nombre: 'Valeria Mendoza Ríos',
    atleta_email: 'atleta@evento7b.mx',
    atleta_telefono: '55 4123 8910',
    subcategoria: '21K Medio Maratón',
    talla_playera: 'M',
    tipo_sangre: 'O+',
    contacto_emergencia: ' Roberto Mendoza (55 3910 2211)',
    banco_origen: 'BBVA México',
    referencia_bancaria: '7B2026SPEI994812',
    monto_pagado: 650,
    comprobante_nombre: 'comprobante_spei_valeria.png',
    comprobante_url: DEMO_RECEIPT_DATA_URL,
    estado_pago: 'pendiente',
    notas_organizador: '',
    fecha_inscripcion: '2026-10-20T14:22:00Z',
  },
  {
    id: 'ins-7b-1002',
    folio: '7B-2026-512390',
    evento_id: 'evt-7b-002',
    evento_titulo: 'Triatlón Costa Esmeralda Sprint & Olímpico',
    evento_categoria: 'Triatlón',
    evento_fecha: '2026-12-06',
    evento_lugar: 'Bahía Azul & Boulevard Costero, Veracruz',
    usuario_id: 'usr-atleta-02',
    atleta_nombre: 'Diego Santamaría Ochoa',
    atleta_email: 'diego.tri@atletas.mx',
    atleta_telefono: '229 145 7781',
    subcategoria: 'Olímpico (1.5K / 40K / 10K)',
    talla_playera: 'L',
    tipo_sangre: 'A+',
    contacto_emergencia: 'Elena Ochoa (229 998 2201)',
    banco_origen: 'Banamex',
    referencia_bancaria: 'SPEI8831044',
    monto_pagado: 1850,
    comprobante_nombre: 'transferencia_triatlon_diego.jpg',
    comprobante_url: DEMO_RECEIPT_DATA_URL,
    estado_pago: 'aprobado',
    notas_organizador: 'Transferencia verificada en estado de cuenta Santander.',
    fecha_inscripcion: '2026-10-19T18:05:00Z',
  },
];

export function initializeLocalDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.EVENTS)) {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(initialEvents));
  }
  if (!localStorage.getItem(STORAGE_KEYS.REGISTRATIONS)) {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(DEFAULT_REGISTRATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SESSION)) {
    // Iniciar por defecto con el perfil de Atleta para exploración inmediata,
    // permitiendo cambiar o cerrar sesión desde la barra superior.
    const defaultUser = DEFAULT_USERS[0];
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(defaultUser));
  }
}

export function resetDemoData() {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(initialEvents));
  localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(DEFAULT_REGISTRATIONS));
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(DEFAULT_USERS[0]));
  return {
    user: DEFAULT_USERS[0],
    events: initialEvents,
    registrations: DEFAULT_REGISTRATIONS,
  };
}

// ============================================================================
// 1. AUTENTICACIÓN Y GESTIÓN DE SESIÓN (LocalStorage + Supabase Ready)
// ============================================================================

export function getCurrentSessionUser() {
  initializeLocalDatabase();
  const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function loginUser({ email, password, rol }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('email', email.trim().toLowerCase())
      .single();
    if (error || !data) {
      throw new Error('Credenciales no encontradas en Supabase.');
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data));
    return data;
  }

  initializeLocalDatabase();
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const cleanEmail = email.trim().toLowerCase();

  let found = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (found) {
    if (rol && found.rol !== rol) {
      found = { ...found, rol };
      const updatedUsers = users.map((u) => (u.id === found.id ? found : u));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
    }
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(found));
    return found;
  }

  // Si el usuario ingresa un correo nuevo en Login rápido, creamos su sesión con el rol elegido
  if (!password || password.length < 3) {
    throw new Error('Ingresa una contraseña válida (mínimo 3 caracteres).');
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    nombre: cleanEmail.split('@')[0].replace(/[._-]/g, ' '),
    email: cleanEmail,
    rol: rol || 'atleta',
    club: rol === 'organizador' ? 'Comité Organizador 7B' : 'Atleta Independiente 7B',
    telefono: '55 0000 0000',
    creado_en: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(newUser));
  return newUser;
}

export async function registerUser({ nombre, email, password, rol, telefono, club }) {
  if (!nombre || !email || !password) {
    throw new Error('Completa todos los campos obligatorios.');
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    password,
    rol: rol || 'atleta',
    telefono: telefono?.trim() || '55 0000 0000',
    club:
      club?.trim() ||
      (rol === 'organizador' ? 'Comité Organizador 7B' : 'Equipo Atlético 7B'),
    creado_en: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('usuarios').insert([newUser]).select().single();
    if (error) throw new Error(error.message);
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(data));
    return data;
  }

  initializeLocalDatabase();
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const existingIndex = users.findIndex((u) => u.email.toLowerCase() === newUser.email);

  if (existingIndex >= 0) {
    users[existingIndex] = { ...users[existingIndex], ...newUser };
  } else {
    users.push(newUser);
  }

  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(newUser));
  return newUser;
}

export function quickSwitchRole(targetRole) {
  initializeLocalDatabase();
  const targetUser =
    targetRole === 'organizador' ? DEFAULT_USERS[1] : DEFAULT_USERS[0];
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(targetUser));
  return targetUser;
}

export function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

// ============================================================================
// 2. EVENTOS DEPORTIVOS (Directorio, Detalle y Creación)
// ============================================================================

export async function getEvents() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('eventos')
      .select('*')
      .order('fecha', { ascending: true });
    if (!error && data) return data;
  }

  initializeLocalDatabase();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || '[]');
}

export async function createEvent(eventPayload, currentUser) {
  const cleanCosto = Number(eventPayload.costo) || 0;
  const cleanCupo = Number(eventPayload.cupo_maximo) || 300;
  const cleanDistancia = Number(eventPayload.distancia_km) || 10;

  const subcategoriasList = Array.isArray(eventPayload.subcategorias)
    ? eventPayload.subcategorias
    : String(eventPayload.subcategorias || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const defaultImagesByCategory = {
    Running:
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80',
    Triatlón:
      'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1200&q=80',
    Ciclismo:
      'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=1200&q=80',
  };

  const newEvent = {
    id: `evt-7b-${Date.now().toString().slice(-4)}`,
    titulo: eventPayload.titulo.trim(),
    categoria: eventPayload.categoria || 'Running',
    subcategorias:
      subcategoriasList.length > 0
        ? subcategoriasList
        : [`${cleanDistancia}K General`, 'Categoría Libre', 'Categoría Master'],
    fecha: eventPayload.fecha,
    hora: eventPayload.hora || '07:00',
    lugar: eventPayload.lugar.trim(),
    costo: cleanCosto,
    cupo_maximo: cleanCupo,
    inscritos_actuales: 1,
    distancia_km: cleanDistancia,
    desnivel_m: Number(eventPayload.desnivel_m) || 150,
    organizador_id: currentUser?.id || 'usr-org-01',
    organizador_nombre: currentUser?.nombre || 'Comité Atlético 7B',
    imagen_url:
      eventPayload.imagen_url?.trim() ||
      defaultImagesByCategory[eventPayload.categoria] ||
      defaultImagesByCategory.Running,
    descripcion:
      eventPayload.descripcion?.trim() ||
      'Evento oficial certificado por Proyecto Deportes Evento 7B. Incluye kit de competidor, medalla, hidratación en ruta y cronometraje electrónico.',
    banco_destino: eventPayload.banco_destino?.trim() || 'BBVA México',
    cuenta_clabe: eventPayload.cuenta_clabe?.trim() || '012180001234567895',
    beneficiario: 'PROYECTO DEPORTES EVENTO 7B A.C.',
    gpx_nombre:
      eventPayload.gpx_nombre ||
      `ruta-${eventPayload.titulo
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}.gpx`,
    puntos_ruta: [
      { lat: 19.427, lon: -99.1677, ele: 2240, name: `Salida - ${eventPayload.titulo}` },
      { lat: 19.422, lon: -99.178, ele: 2260, name: `Punto Intermedio (${cleanDistancia / 2}K)` },
      { lat: 19.427, lon: -99.1677, ele: 2240, name: `Meta - ${eventPayload.titulo}` },
    ],
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('eventos').insert([newEvent]).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  initializeLocalDatabase();
  const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || '[]');
  const updated = [newEvent, ...events];
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(updated));
  return newEvent;
}

// ============================================================================
// 3. INSCRIPCIONES Y APROBACIÓN DE COMPROBANTES
// ============================================================================

export function generateConfirmationFolio() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `7B-${year}-${randomDigits}`;
}

export async function getRegistrations() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('inscripciones')
      .select('*')
      .order('fecha_inscripcion', { ascending: false });
    if (!error && data) return data;
  }

  initializeLocalDatabase();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATIONS) || '[]');
}

export async function createRegistration(payload, event, currentUser) {
  const folio = generateConfirmationFolio();

  const newReg = {
    id: `ins-7b-${Date.now()}`,
    folio,
    evento_id: event.id,
    evento_titulo: event.titulo,
    evento_categoria: event.categoria,
    evento_fecha: event.fecha,
    evento_lugar: event.lugar,
    usuario_id: currentUser?.id || 'usr-atleta-invitado',
    atleta_nombre: payload.atleta_nombre?.trim() || currentUser?.nombre || 'Atleta 7B',
    atleta_email: payload.atleta_email?.trim() || currentUser?.email || 'atleta@evento7b.mx',
    atleta_telefono: payload.atleta_telefono?.trim() || currentUser?.telefono || '55 0000 0000',
    subcategoria: payload.subcategoria || event.subcategorias?.[0] || 'General',
    talla_playera: payload.talla_playera || 'M',
    tipo_sangre: payload.tipo_sangre || 'O+',
    contacto_emergencia: payload.contacto_emergencia || 'Familiar directo',
    banco_origen: payload.banco_origen || 'BBVA México',
    referencia_bancaria: payload.referencia_bancaria?.trim() || `SPEI-${Date.now().toString().slice(-6)}`,
    monto_pagado: Number(event.costo) || 0,
    comprobante_nombre: payload.comprobante_nombre || 'comprobante_transferencia.png',
    comprobante_url: payload.comprobante_url || DEMO_RECEIPT_DATA_URL,
    estado_pago: 'pendiente',
    notas_organizador: '',
    fecha_inscripcion: new Date().toISOString(),
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('inscripciones').insert([newReg]).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  initializeLocalDatabase();
  const registrations = JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATIONS) || '[]');
  const updatedRegs = [newReg, ...registrations];
  localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updatedRegs));

  // Incrementar contador de inscritos en el evento
  const events = JSON.parse(localStorage.getItem(STORAGE_KEYS.EVENTS) || '[]');
  const updatedEvents = events.map((ev) =>
    ev.id === event.id
      ? { ...ev, inscritos_actuales: Math.min(ev.cupo_maximo, (ev.inscritos_actuales || 0) + 1) }
      : ev
  );
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(updatedEvents));

  return newReg;
}

export async function updateRegistrationStatus(registrationId, nuevoEstado, notas = '') {
  if (!['aprobado', 'rechazado', 'pendiente'].includes(nuevoEstado)) {
    throw new Error('Estado de inscripción inválido');
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('inscripciones')
      .update({ estado_pago: nuevoEstado, notas_organizador: notas })
      .eq('id', registrationId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  initializeLocalDatabase();
  const registrations = JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATIONS) || '[]');
  let updatedItem = null;

  const updatedList = registrations.map((reg) => {
    if (reg.id === registrationId) {
      updatedItem = {
        ...reg,
        estado_pago: nuevoEstado,
        notas_organizador: notas || reg.notas_organizador,
        fecha_revision: new Date().toISOString(),
      };
      return updatedItem;
    }
    return reg;
  });

  localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(updatedList));
  return updatedItem;
}
