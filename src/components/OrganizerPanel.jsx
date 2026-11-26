import React, { useState } from 'react';
import {
  ShieldCheck,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Calendar,
  MapPin,
  DollarSign,
  Users,
  FileCheck2,
  Sparkles,
} from 'lucide-react';

export default function OrganizerPanel({
  events,
  registrations,
  currentUser,
  onCreateEvent,
  onUpdateRegistrationStatus,
  onSelectEvent,
}) {
  const [activeTab, setActiveTab] = useState('comprobantes'); // 'comprobantes' | 'crear-evento'
  const [statusFilter, setStatusFilter] = useState('todos'); // 'todos' | 'pendiente' | 'aprobado' | 'rechazado'
  const [selectedReceiptModal, setSelectedReceiptModal] = useState(null);

  // Estado del formulario de Nuevo Evento
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('Running');
  const [subcategorias, setSubcategorias] = useState('5K Recreativo, 10K Competitivo, 21K Medio Maratón');
  const [fecha, setFecha] = useState('2027-05-16');
  const [hora, setHora] = useState('07:00');
  const [lugar, setLugar] = useState('');
  const [costo, setCosto] = useState(750);
  const [cupoMaximo, setCupoMaximo] = useState(500);
  const [distanciaKm, setDistanciaKm] = useState(21);
  const [desnivelM, setDesnivelM] = useState(280);
  const [bancoDestino, setBancoDestino] = useState('BBVA México');
  const [cuentaClabe, setCuentaClabe] = useState('012180001234567895');
  const [imagenUrl, setImagenUrl] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [createdBanner, setCreatedBanner] = useState('');

  const pendingCount = registrations.filter((r) => r.estado_pago === 'pendiente').length;
  const approvedCount = registrations.filter((r) => r.estado_pago === 'aprobado').length;
  const totalRecaudado = registrations
    .filter((r) => r.estado_pago === 'aprobado')
    .reduce((acc, item) => acc + (Number(item.monto_pagado) || 0), 0);

  const filteredRegistrations = registrations.filter((reg) => {
    if (statusFilter === 'todos') return true;
    return reg.estado_pago === statusFilter;
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const created = await onCreateEvent({
      titulo,
      categoria,
      subcategorias,
      fecha,
      hora,
      lugar,
      costo,
      cupo_maximo: cupoMaximo,
      distancia_km: distanciaKm,
      desnivel_m: desnivelM,
      banco_destino: bancoDestino,
      cuenta_clabe: cuentaClabe,
      imagen_url: imagenUrl,
      descripcion,
    });

    setCreatedBanner(`Evento "${created.titulo}" publicado con éxito en el directorio y con ruta .GPX generada.`);
    setTitulo('');
    setLugar('');
    setDescripcion('');
    setTimeout(() => setCreatedBanner(''), 5000);
  };

  const handleFillSampleEvent = () => {
    setTitulo('Serial Ciclismo & Duatlón Autódromo 7B');
    setCategoria('Ciclismo');
    setSubcategorias('Criterium 45K, Gran Fondo 90K, Duatlón Sprint');
    setFecha('2027-06-20');
    setHora('06:45');
    setLugar('Autódromo Hermanos Rodríguez, Ciudad de México');
    setCosto(1150);
    setCupoMaximo(700);
    setDistanciaKm(90);
    setDesnivelM(320);
    setDescripcion(
      'Rueda a máxima velocidad en pista de asfalto cerrado con cronometraje por transponder activo, abastecimiento neutro y medalla oficial Evento 7B.'
    );
  };

  const getStatusBadge = (estado) => {
    switch (estado) {
      case 'aprobado':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-500/40">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Aprobado
          </span>
        );
      case 'rechazado':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-extrabold text-rose-300 ring-1 ring-rose-500/40">
            <XCircle className="h-3.5 w-3.5" />
            Rechazado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-amber-500/40">
            <Clock className="h-3.5 w-3.5" />
            Pendiente
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Encabezado y KPIs del Organizador */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 sm:p-8 ring-1 ring-slate-800 shadow-2xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-lime-400/15 px-3.5 py-1 text-xs font-extrabold text-lime-300 ring-1 ring-lime-400/30">
              <ShieldCheck className="h-4 w-4" />
              <span>CENTRO DE CONTROL DEL ORGANIZADOR 7B</span>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
              Gestión de Eventos y Auditoría de Comprobantes
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              Sesión activa: <strong className="text-white">{currentUser?.nombre}</strong> • Aprueba
              o rechaza transferencias SPEI y publica nuevas convocatorias deportivas.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-950/90 p-4 ring-1 ring-slate-800">
              <p className="text-xs text-slate-400">Por Revisar</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-400">{pendingCount}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/90 p-4 ring-1 ring-slate-800">
              <p className="text-xs text-slate-400">Aprobadas</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-400">{approvedCount}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/90 p-4 ring-1 ring-slate-800">
              <p className="text-xs text-slate-400">Recaudación</p>
              <p className="mt-1 text-lg sm:text-xl font-extrabold text-lime-400">
                ${totalRecaudado.toLocaleString('es-MX')}
              </p>
            </div>
          </div>
        </div>

        {/* Pestañas del Panel Organizador */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-800/80 pt-5">
          <button
            type="button"
            onClick={() => setActiveTab('comprobantes')}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all ${
              activeTab === 'comprobantes'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>Aprobar / Rechazar Comprobantes ({registrations.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('crear-evento')}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all ${
              activeTab === 'crear-evento'
                ? 'bg-lime-500 text-slate-950 shadow-lg shadow-lime-500/20'
                : 'bg-slate-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Crear Nuevo Evento Deportivo</span>
          </button>
        </div>
      </div>

      {/* TAB 1: APROBACIÓN / RECHAZO DE COMPROBANTES */}
      {activeTab === 'comprobantes' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 ring-1 ring-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {['todos', 'pendiente', 'aprobado', 'rechazado'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold capitalize transition-all ${
                    statusFilter === st
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 ring-1 ring-slate-800 hover:text-white'
                  }`}
                >
                  {st === 'todos' ? 'Todos los Folios' : st}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400">
              Mostrando <strong>{filteredRegistrations.length}</strong> inscripciones registradas
            </p>
          </div>

          <div className="grid gap-4">
            {filteredRegistrations.map((reg) => (
              <div
                key={reg.id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-slate-900/95 p-5 ring-1 ring-slate-800 lg:flex-row lg:items-center"
              >
                {/* Datos de folio y atleta */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-slate-950 px-2.5 py-1 font-mono text-xs font-extrabold text-lime-400 ring-1 ring-slate-800">
                      {reg.folio}
                    </span>
                    {getStatusBadge(reg.estado_pago)}
                    <span className="text-xs font-semibold text-indigo-300">
                      {reg.evento_titulo}
                    </span>
                  </div>

                  <p className="text-sm font-extrabold text-white">
                    {reg.atleta_nombre}{' '}
                    <span className="font-normal text-xs text-slate-400">
                      ({reg.atleta_email} • Tel: {reg.atleta_telefono})
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span className="rounded-md bg-slate-950 px-2.5 py-0.5 ring-1 ring-slate-800">
                      Distancia: <strong>{reg.subcategoria}</strong>
                    </span>
                    <span className="rounded-md bg-slate-950 px-2.5 py-0.5 ring-1 ring-slate-800">
                      Playera: <strong>Talla {reg.talla_playera}</strong>
                    </span>
                    <span className="rounded-md bg-slate-950 px-2.5 py-0.5 ring-1 ring-slate-800">
                      Banco: <strong>{reg.banco_origen}</strong>
                    </span>
                    <span className="rounded-md bg-slate-950 px-2.5 py-0.5 font-mono text-indigo-300 ring-1 ring-slate-800">
                      Ref: {reg.referencia_bancaria}
                    </span>
                    <span className="font-extrabold text-lime-400">
                      ${Number(reg.monto_pagado).toLocaleString('es-MX')} MXN
                    </span>
                  </div>
                </div>

                {/* Miniatura de comprobante y botones Aprobar / Rechazar */}
                <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-3 lg:border-t-0 lg:pt-0">
                  <button
                    type="button"
                    onClick={() => setSelectedReceiptModal(reg)}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2.5 text-xs font-bold text-slate-200 ring-1 ring-slate-700 hover:bg-slate-800 transition-colors"
                  >
                    <Eye className="h-4 w-4 text-indigo-400" />
                    <span>Ver Comprobante</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegistrationStatus(
                        reg.id,
                        'aprobado',
                        'Comprobante SPEI validado por Comité Organizador 7B.'
                      )
                    }
                    disabled={reg.estado_pago === 'aprobado'}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
                      reg.estado_pago === 'aprobado'
                        ? 'bg-emerald-500/20 text-emerald-400 opacity-60 cursor-not-allowed'
                        : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Aprobar Pago</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegistrationStatus(
                        reg.id,
                        'rechazado',
                        'Referencia SPEI o imagen ilegible. Favor de verificar.'
                      )
                    }
                    disabled={reg.estado_pago === 'rechazado'}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${
                      reg.estado_pago === 'rechazado'
                        ? 'bg-rose-500/20 text-rose-400 opacity-60 cursor-not-allowed'
                        : 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/20'
                    }`}
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Rechazar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CREAR NUEVO EVENTO DEPORTIVO */}
      {activeTab === 'crear-evento' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-3xl bg-slate-900 p-6 sm:p-8 ring-1 ring-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  Publicar Nuevo Evento Multideportivo
                </h2>
                <p className="text-xs text-slate-400">
                  El sistema generará automáticamente su ficha técnica y su archivo de ruta .GPX.
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillSampleEvent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 px-3.5 py-2 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30 hover:bg-indigo-500/25"
              >
                <Sparkles className="h-3.5 w-3.5 text-lime-400" />
                <span>Autocompletar Evento Demo</span>
              </button>
            </div>

            {createdBanner && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-500/15 p-4 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{createdBanner}</span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Nombre Oficial del Evento *
                  </label>
                  <input
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Medio Maratón Internacional 7B"
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Disciplina / Categoría *
                  </label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-bold text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Running">Running</option>
                    <option value="Triatlón">Triatlón</option>
                    <option value="Ciclismo">Ciclismo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Fecha del Evento *
                  </label>
                  <input
                    type="date"
                    required
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Hora de Arranque *
                  </label>
                  <input
                    type="time"
                    required
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Costo de Inscripción (MXN) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={costo}
                    onChange={(e) => setCosto(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-bold text-lime-400 ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Sede / Lugar de Salida y Meta *
                </label>
                <input
                  type="text"
                  required
                  value={lugar}
                  onChange={(e) => setLugar(e.target.value)}
                  placeholder="Ej. Parque Fundidora, Monterrey, N.L."
                  className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Distancia Principal (KM)
                  </label>
                  <input
                    type="number"
                    value={distanciaKm}
                    onChange={(e) => setDistanciaKm(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Desnivel Positivo (m+)
                  </label>
                  <input
                    type="number"
                    value={desnivelM}
                    onChange={(e) => setDesnivelM(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Cupo Máximo de Atletas
                  </label>
                  <input
                    type="number"
                    value={cupoMaximo}
                    onChange={(e) => setCupoMaximo(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Subcategorías / Distancias (separadas por coma)
                </label>
                <input
                  type="text"
                  value={subcategorias}
                  onChange={(e) => setSubcategorias(e.target.value)}
                  placeholder="5K, 10K, 21K"
                  className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Banco Receptor SPEI
                  </label>
                  <input
                    type="text"
                    value={bancoDestino}
                    onChange={(e) => setBancoDestino(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    CLABE Interbancaria (18 dígitos)
                  </label>
                  <input
                    type="text"
                    value={cuentaClabe}
                    onChange={(e) => setCuentaClabe(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-lime-300 ring-1 ring-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Descripción y Derechos del Competidor *
                </label>
                <textarea
                  rows={3}
                  required
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Describe el recorrido, kit de corredor, hidratación y premiación..."
                  className="w-full rounded-xl bg-slate-950 p-3.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-lime-500 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-lime-500/20 hover:bg-lime-400 transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Publicar Evento en el Directorio 7B</span>
              </button>
            </form>
          </div>

          {/* Lista Rápida de Eventos Activos */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl bg-slate-900 p-6 ring-1 ring-slate-800">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                Eventos Activos en Plataforma ({events.length})
              </h3>
              <div className="mt-4 space-y-3">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className="cursor-pointer rounded-2xl bg-slate-950 p-3.5 ring-1 ring-slate-800 hover:ring-indigo-500 transition-all"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-400">{ev.categoria}</span>
                      <span className="font-extrabold text-lime-400">${ev.costo} MXN</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-white line-clamp-1">{ev.titulo}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {ev.fecha}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {ev.inscritos_actuales}/{ev.cupo_maximo}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Inspeccionar Imagen del Comprobante */}
      {selectedReceiptModal && (
        <div
          onClick={() => setSelectedReceiptModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-slate-900 p-6 ring-1 ring-slate-700 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="text-xs font-bold uppercase text-indigo-400">
                  Auditoría de Comprobante Bancario
                </p>
                <h3 className="text-base font-extrabold text-white">
                  Folio {selectedReceiptModal.folio} • {selectedReceiptModal.atleta_nombre}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptModal(null)}
                className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-slate-300 hover:text-white"
              >
                Cerrar
              </button>
            </div>

            <div className="rounded-2xl bg-slate-950 p-3 ring-1 ring-slate-800">
              <img
                src={selectedReceiptModal.comprobante_url}
                alt="Comprobante SPEI"
                className="max-h-72 w-full object-contain rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-950 p-3 ring-1 ring-slate-800">
                <span className="text-slate-400">Banco Emisor:</span>
                <p className="font-bold text-white">{selectedReceiptModal.banco_origen}</p>
              </div>
              <div className="rounded-xl bg-slate-950 p-3 ring-1 ring-slate-800">
                <span className="text-slate-400">Referencia SPEI:</span>
                <p className="font-mono font-bold text-lime-400">
                  {selectedReceiptModal.referencia_bancaria}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateRegistrationStatus(selectedReceiptModal.id, 'rechazado');
                  setSelectedReceiptModal(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-rose-500"
              >
                Rechazar Comprobante
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateRegistrationStatus(selectedReceiptModal.id, 'aprobado');
                  setSelectedReceiptModal(null);
                }}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                Aprobar Inscripción
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
