import React, { useState, useMemo } from 'react';
import {
  Search,
  Calendar,
  MapPin,
  Download,
  ArrowUpRight,
  Flame,
  Waves,
  Bike,
  Filter,
  Users,
  Mountain,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import { downloadEventGpx } from '../utils/gpxGenerator';

const CATEGORIES = [
  { id: 'Todas', label: 'Todos los Eventos', icon: Filter },
  { id: 'Running', label: 'Running & Trail', icon: Flame },
  { id: 'Triatlón', label: 'Triatlón', icon: Waves },
  { id: 'Ciclismo', label: 'Ciclismo', icon: Bike },
];

export default function EventDirectory({
  events,
  currentUser,
  onSelectEvent,
  onRegisterDirect,
  onGoToOrganizer,
}) {
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadedId, setDownloadedId] = useState(null);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesCat =
        selectedCategory === 'Todas' ||
        ev.categoria.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ev.titulo.toLowerCase().includes(q) ||
        ev.lugar.toLowerCase().includes(q) ||
        ev.categoria.toLowerCase().includes(q) ||
        (ev.descripcion && ev.descripcion.toLowerCase().includes(q));

      return matchesCat && matchesQuery;
    });
  }, [events, selectedCategory, searchQuery]);

  const handleQuickGpx = (e, event) => {
    e.stopPropagation();
    downloadEventGpx(event);
    setDownloadedId(event.id);
    setTimeout(() => setDownloadedId(null), 2500);
  };

  const getCategoryBadgeStyle = (categoria) => {
    switch (categoria) {
      case 'Running':
        return 'bg-orange-500/20 text-orange-300 ring-orange-500/40';
      case 'Triatlón':
        return 'bg-cyan-500/20 text-cyan-300 ring-cyan-500/40';
      case 'Ciclismo':
        return 'bg-lime-500/20 text-lime-300 ring-lime-500/40';
      default:
        return 'bg-indigo-500/20 text-indigo-300 ring-indigo-500/40';
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 p-6 sm:p-10 ring-1 ring-slate-800 shadow-2xl">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
              <span>TEMPORADA OFICIAL 2026 / 2027</span>
              <span className="h-1.5 w-1.5 rounded-full bg-lime-400"></span>
              <span>INSCRIPCIONES ABIERTAS</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Calendario Nacional{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-lime-400 bg-clip-text text-transparent">
                Evento 7B
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300">
              Encuentra tu próximo desafío en Running, Triatlón o Ciclismo. Descarga la altimetría
              en formato <span className="text-lime-400 font-semibold">.GPX</span> y asegura tu
              número de competidor con validación digital.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {currentUser?.rol === 'organizador' && (
              <button
                type="button"
                onClick={onGoToOrganizer}
                className="flex items-center gap-2 rounded-2xl bg-lime-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-lime-500/20 hover:bg-lime-400 transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Publicar Nuevo Evento</span>
              </button>
            )}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-950/80 p-3.5 ring-1 ring-slate-800 text-center">
              <div className="px-3">
                <p className="text-xl font-extrabold text-white">{events.length}</p>
                <p className="text-[11px] text-slate-400">Eventos</p>
              </div>
              <div className="border-x border-slate-800 px-3">
                <p className="text-xl font-extrabold text-lime-400">100%</p>
                <p className="text-[11px] text-slate-400">Rutas GPX</p>
              </div>
              <div className="px-3">
                <p className="text-xl font-extrabold text-indigo-400">3</p>
                <p className="text-[11px] text-slate-400">Disciplinas</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Barra de Filtros por Categoría y Buscador */}
      <section className="flex flex-col gap-4 rounded-2xl bg-slate-900/90 p-4 ring-1 ring-slate-800 lg:flex-row lg:items-center lg:justify-between">
        {/* Botones de Categoría */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            const count =
              cat.id === 'Todas'
                ? events.length
                : events.filter((e) => e.categoria.toLowerCase() === cat.id.toLowerCase()).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-400'
                    : 'bg-slate-950 text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-lime-300' : 'text-slate-400'}`} />
                <span>{cat.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    active ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Buscador en tiempo real */}
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, sede o disciplina..."
            className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-xs font-bold text-slate-400 hover:text-white"
            >
              Limpiar
            </button>
          )}
        </div>
      </section>

      {/* Grid de Tarjetas de Eventos */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-3xl bg-slate-900/60 p-12 text-center ring-1 ring-slate-800">
          <p className="text-lg font-bold text-white">
            No se encontraron eventos con los filtros seleccionados
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Prueba cambiando la categoría o limpiando el término de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Todas');
              setSearchQuery('');
            }}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Ver todos los eventos
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => {
            const ocupacionPct = Math.min(
              100,
              Math.round(((event.inscritos_actuales || 0) / (event.cupo_maximo || 100)) * 100)
            );

            return (
              <article
                key={event.id}
                onClick={() => onSelectEvent(event)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl bg-slate-900/90 ring-1 ring-slate-800 transition-all hover:-translate-y-1 hover:ring-indigo-500/60 hover:shadow-2xl hover:shadow-indigo-950/50"
              >
                {/* Imagen y Badges */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                  <img
                    src={event.imagen_url}
                    alt={event.titulo}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ring-1 backdrop-blur-md ${getCategoryBadgeStyle(
                        event.categoria
                      )}`}
                    >
                      {event.categoria}
                    </span>
                  </div>

                  <div className="absolute right-3.5 top-3.5 rounded-xl bg-slate-950/85 px-3 py-1.5 text-right ring-1 ring-slate-700/80 backdrop-blur-md">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">Inscripción</p>
                    <p className="text-sm font-extrabold text-lime-400">
                      ${Number(event.costo).toLocaleString('es-MX')} MXN
                    </p>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-slate-200">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                      {event.fecha} • {event.hora} hrs
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-lime-300">
                      <Mountain className="h-3.5 w-3.5" />
                      {event.distancia_km}K
                    </span>
                  </div>
                </div>

                {/* Contenido de la tarjeta */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                      {event.titulo}
                    </h2>

                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400 line-clamp-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                      <span>{event.lugar}</span>
                    </p>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300 line-clamp-2">
                      {event.descripcion}
                    </p>

                    {/* Subcategorías */}
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {(event.subcategorias || []).slice(0, 3).map((sub, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-slate-950 px-2 py-0.5 text-[11px] font-medium text-slate-300 ring-1 ring-slate-800"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Barra de cupo y botones de acción */}
                  <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3 text-indigo-400" />
                          Cupo: {event.inscritos_actuales} / {event.cupo_maximo} atletas
                        </span>
                        <span className="font-bold text-slate-300">{ocupacionPct}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-lime-400"
                          style={{ width: `${ocupacionPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleQuickGpx(e, event)}
                        title="Descargar archivo de ruta .GPX"
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2.5 text-xs font-bold text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-lime-300 transition-colors"
                      >
                        {downloadedId === event.id ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-lime-400" />
                            <span className="text-lime-400">GPX Listo</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5 text-indigo-400" />
                            <span>.GPX</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectEvent(event);
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600/20 px-3 py-2.5 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/40 hover:bg-indigo-600 hover:text-white transition-all"
                      >
                        <span>Ver Detalle</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRegisterDirect(event);
                        }}
                        className="rounded-xl bg-lime-500 px-3.5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-lime-400 transition-all"
                      >
                        Inscribirse
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
