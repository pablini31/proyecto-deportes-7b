import React from 'react';
import {
  Ticket,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  Shirt,
  CreditCard,
  ArrowRight,
} from 'lucide-react';

export default function MyRegistrations({ registrations, currentUser, onExploreEvents }) {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-slate-900 p-6 sm:p-8 ring-1 ring-slate-800 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-400">
            <Ticket className="h-4 w-4" />
            Historial de Inscripciones y Folios
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
            Mis Folios de Confirmación 7B
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Consulta el estado de validación de tus comprobantes bancarios y descarga tu pase de
            entrega de kit.
          </p>
        </div>

        <button
          type="button"
          onClick={onExploreEvents}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
        >
          <span>Inscribirme a otro Evento</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {registrations.length === 0 ? (
        <div className="rounded-3xl bg-slate-900/70 p-12 text-center ring-1 ring-slate-800">
          <p className="text-base font-bold text-white">Aún no tienes inscripciones registradas</p>
          <p className="mt-1 text-xs text-slate-400">
            Explora el directorio de eventos y completa tu registro para obtener tu folio oficial.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="rounded-3xl bg-slate-900 p-6 ring-1 ring-slate-800 flex flex-col justify-between gap-6 md:flex-row md:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-xl bg-slate-950 px-3 py-1 font-mono text-sm font-extrabold text-lime-400 ring-1 ring-slate-800">
                    Folio: {reg.folio}
                  </span>

                  {reg.estado_pago === 'aprobado' && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-500/40">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Comprobante Aprobado
                    </span>
                  )}
                  {reg.estado_pago === 'pendiente' && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-amber-500/40">
                      <Clock className="h-3.5 w-3.5" />
                      En Validación por Organizador
                    </span>
                  )}
                  {reg.estado_pago === 'rechazado' && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-extrabold text-rose-300 ring-1 ring-rose-500/40">
                      <XCircle className="h-3.5 w-3.5" />
                      Comprobante Rechazado
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-extrabold text-white">{reg.evento_titulo}</h2>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    {reg.evento_fecha}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-lime-400" />
                    {reg.evento_lugar}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
                  <span className="rounded-lg bg-slate-950 px-3 py-1 text-slate-300 ring-1 ring-slate-800">
                    Atleta: <strong>{reg.atleta_nombre}</strong>
                  </span>
                  <span className="rounded-lg bg-slate-950 px-3 py-1 text-indigo-300 ring-1 ring-slate-800">
                    Categoría: <strong>{reg.subcategoria}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1 text-lime-300 ring-1 ring-slate-800">
                    <Shirt className="h-3.5 w-3.5" />
                    Talla {reg.talla_playera}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1 font-mono text-slate-300 ring-1 ring-slate-800">
                    <CreditCard className="h-3.5 w-3.5 text-indigo-400" />
                    {reg.referencia_bancaria}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 border-t border-slate-800 pt-4 md:border-t-0 md:pt-0">
                <img
                  src={reg.comprobante_url}
                  alt="Miniatura comprobante"
                  className="h-20 w-28 rounded-xl bg-slate-950 object-cover ring-1 ring-slate-800"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
