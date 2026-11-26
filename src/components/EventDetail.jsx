import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Download,
  CheckCircle2,
  Mountain,
  Users,
  ShieldCheck,
  Navigation,
  CreditCard,
  Award,
  Sparkles,
} from 'lucide-react';
import { downloadEventGpx } from '../utils/gpxGenerator';

export default function EventDetail({ event, onBack, onStartRegistration }) {
  const [gpxDownloaded, setGpxDownloaded] = useState('');

  if (!event) return null;

  const handleDownloadGpx = () => {
    const filename = downloadEventGpx(event);
    setGpxDownloaded(filename);
    setTimeout(() => setGpxDownloaded(''), 4000);
  };

  const waypoints =
    Array.isArray(event.puntos_ruta) && event.puntos_ruta.length > 0
      ? event.puntos_ruta
      : [
          { lat: 19.427, lon: -99.1677, ele: 2240, name: `Salida - ${event.titulo}` },
          { lat: 19.4235, lon: -99.1742, ele: 2252, name: 'Punto de Control Intermedio' },
          { lat: 19.427, lon: -99.1677, ele: 2240, name: `Meta Oficial - ${event.titulo}` },
        ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Botón Volver */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-bold text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al Directorio de Eventos</span>
        </button>

        <span className="text-xs text-slate-400">
          ID Evento: <code className="text-indigo-400 font-mono">{event.id}</code>
        </span>
      </div>

      {/* Hero del Evento */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 ring-1 ring-slate-800 shadow-2xl">
        <div className="relative h-72 sm:h-80 w-full">
          <img
            src={event.imagen_url}
            alt={event.titulo}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-lime-400 px-3 py-1 text-xs font-extrabold uppercase text-slate-950">
                  {event.categoria}
                </span>
                <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
                  Organiza: {event.organizador_nombre || 'Comité Atlético 7B'}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
                {event.titulo}
              </h1>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-200">
                <MapPin className="h-4 w-4 text-lime-400 shrink-0" />
                <span>{event.lugar}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl bg-slate-950/90 px-5 py-3 ring-1 ring-slate-800 backdrop-blur-md">
                <p className="text-xs text-slate-400">Cuota de Recuperación</p>
                <p className="text-2xl font-extrabold text-lime-400">
                  ${Number(event.costo).toLocaleString('es-MX')}{' '}
                  <span className="text-xs font-semibold text-slate-400">MXN</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onStartRegistration(event)}
                className="flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
              >
                <Sparkles className="h-4 w-4 text-lime-300" />
                <span>Inscribirse Ahora</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contenido Detallado */}
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12">
          {/* Columna Principal */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="text-lg font-extrabold text-white">Convocatoria y Descripción</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{event.descripcion}</p>
            </div>

            {/* Distancias / Categorías */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Categorías y Distancias Disponibles
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {(event.subcategorias || ['General']).map((sub, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-slate-800"
                  >
                    <Award className="h-4 w-4 text-indigo-400" />
                    <span>{sub}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tarjeta Interactiva de Ruta GPX */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-950 via-slate-950 to-indigo-950/40 p-6 ring-1 ring-indigo-500/30">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-400">
                    <Navigation className="h-3.5 w-3.5" />
                    Telemetría GPS & Altimetría Oficial
                  </span>
                  <h3 className="mt-1 text-base font-extrabold text-white">
                    Archivo de Ruta GPX 1.1 ({event.gpx_nombre || 'ruta-oficial-7b.gpx'})
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Compatible con relojes Garmin, Coros, Suunto, Apple Watch, Strava y ciclocomputadores.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadGpx}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-lime-500 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-lime-500/20 hover:bg-lime-400 transition-all"
                >
                  <Download className="h-4 w-4" />
                  <span>Descargar Ruta .GPX</span>
                </button>
              </div>

              {gpxDownloaded && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Archivo <strong>{gpxDownloaded}</strong> generado y descargado correctamente.
                  </span>
                </div>
              )}

              {/* Puntos de Control del Track GPX */}
              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <p className="text-xs font-bold text-slate-300 mb-3">
                  Puntos de Control (Waypoints en el archivo GPX):
                </p>
                <div className="space-y-2">
                  {waypoints.map((pt, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-slate-900/90 px-3.5 py-2 text-xs ring-1 ring-slate-800"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">
                          {idx + 1}
                        </span>
                        <span className="font-semibold text-white">{pt.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                        <span>
                          {pt.lat.toFixed(4)}, {pt.lon.toFixed(4)}
                        </span>
                        <span className="rounded bg-slate-950 px-2 py-0.5 text-lime-300">
                          {pt.ele} msnm
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Columna Lateral de Ficha Técnica */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-slate-950 p-6 ring-1 ring-slate-800 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
                Ficha Técnica del Evento
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900 p-3.5 ring-1 ring-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Fecha</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">{event.fecha}</p>
                </div>

                <div className="rounded-xl bg-slate-900 p-3.5 ring-1 ring-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Hora de Salida</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">{event.hora} hrs</p>
                </div>

                <div className="rounded-xl bg-slate-900 p-3.5 ring-1 ring-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Mountain className="h-3.5 w-3.5 text-lime-400" />
                    <span>Distancia / Desnivel</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">
                    {event.distancia_km} km • +{event.desnivel_m || 200}m
                  </p>
                </div>

                <div className="rounded-xl bg-slate-900 p-3.5 ring-1 ring-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Users className="h-3.5 w-3.5 text-lime-400" />
                    <span>Disponibilidad</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-white">
                    {event.cupo_maximo - (event.inscritos_actuales || 0)} lugares libres
                  </p>
                </div>
              </div>

              {/* Datos bancarios para transferencia */}
              <div className="rounded-xl bg-indigo-950/30 p-4 ring-1 ring-indigo-500/30">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <CreditCard className="h-4 w-4" />
                  <span>Datos Bancarios para Inscripción (SPEI)</span>
                </div>
                <div className="mt-2.5 space-y-1 text-xs text-slate-300">
                  <p>
                    <span className="text-slate-400">Banco:</span>{' '}
                    <strong className="text-white">{event.banco_destino || 'BBVA México'}</strong>
                  </p>
                  <p>
                    <span className="text-slate-400">CLABE:</span>{' '}
                    <code className="font-mono text-lime-300">
                      {event.cuenta_clabe || '012180001234567895'}
                    </code>
                  </p>
                  <p>
                    <span className="text-slate-400">Beneficiario:</span>{' '}
                    <strong className="text-white">
                      {event.beneficiario || 'PROYECTO DEPORTES EVENTO 7B A.C.'}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => onStartRegistration(event)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Ir al Formulario de Inscripción</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
