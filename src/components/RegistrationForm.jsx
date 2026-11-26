import React, { useState } from 'react';
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
  CreditCard,
  Shirt,
  Award,
  User,
  Mail,
  Phone,
  HeartPulse,
  Copy,
  Check,
  Sparkles,
  FileImage,
  Calendar,
  MapPin,
} from 'lucide-react';

const SHIRT_SIZES = [
  { id: 'XS', label: 'XS (Extra Chica)' },
  { id: 'S', label: 'S (Chica)' },
  { id: 'M', label: 'M (Mediana)' },
  { id: 'L', label: 'L (Grande)' },
  { id: 'XL', label: 'XL (Extra Grande)' },
];

const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export default function RegistrationForm({
  event,
  currentUser,
  onBack,
  onSubmitRegistration,
  onGoToMyRegistrations,
}) {
  const [subcategoria, setSubcategoria] = useState(event?.subcategorias?.[0] || 'General');
  const [tallaPlayera, setTallaPlayera] = useState('M');
  const [tipoSangre, setTipoSangre] = useState('O+');
  const [atletaNombre, setAtletaNombre] = useState(currentUser?.nombre || '');
  const [atletaEmail, setAtletaEmail] = useState(currentUser?.email || '');
  const [atletaTelefono, setAtletaTelefono] = useState(currentUser?.telefono || '55 4123 8910');
  const [contactoEmergencia, setContactoEmergencia] = useState('Familiar Directo - 55 9876 5432');
  const [bancoOrigen, setBancoOrigen] = useState('BBVA México');
  const [referenciaBancaria, setReferenciaBancaria] = useState('');
  const [comprobanteNombre, setComprobanteNombre] = useState('');
  const [comprobantePreview, setComprobantePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRegistration, setConfirmedRegistration] = useState(null);
  const [copiedFolio, setCopiedFolio] = useState(false);

  if (!event) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setComprobanteNombre(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setComprobantePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleReceipt = () => {
    const svgReceipt =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="500" height="300" viewBox="0 0 500 300">
  <rect width="500" height="300" rx="16" fill="#0f172a"/>
  <rect x="16" y="16" width="468" height="268" rx="12" fill="#1e293b" stroke="#4f46e5" stroke-width="2"/>
  <text x="34" y="54" fill="#a5b4fc" font-family="Arial, sans-serif" font-size="16" font-weight="bold">COMPROBANTE SPEI - BANCA MÓVIL 7B</text>
  <text x="34" y="88" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="13">Evento: ${event.titulo}</text>
  <text x="34" y="116" fill="#94a3b8" font-family="Arial, sans-serif" font-size="13">Cuenta Destino: ${event.cuenta_clabe || '012180001234567895'}</text>
  <text x="34" y="148" fill="#84cc16" font-family="Arial, sans-serif" font-size="20" font-weight="bold">Importe: $${Number(event.costo).toLocaleString('es-MX')}.00 MXN</text>
  <text x="34" y="182" fill="#38bdf8" font-family="Arial, sans-serif" font-size="13">Referencia SPEI: ${referenciaBancaria || '7BSPEI20268819'}</text>
  <text x="34" y="212" fill="#cbd5e1" font-family="Arial, sans-serif" font-size="12">Ordenante: ${atletaNombre || 'Atleta 7B'}</text>
  <rect x="34" y="232" width="190" height="30" rx="6" fill="#065f46"/>
  <text x="48" y="252" fill="#a7f3d0" font-family="Arial, sans-serif" font-size="12" font-weight="bold">TRANSFERENCIA APLICADA</text>
</svg>`);

    setComprobanteNombre(`comprobante_spei_${event.id}.png`);
    setComprobantePreview(svgReceipt);
    if (!referenciaBancaria) {
      setReferenciaBancaria('7BSPEI20268819');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await onSubmitRegistration({
        atleta_nombre: atletaNombre,
        atleta_email: atletaEmail,
        atleta_telefono: atletaTelefono,
        subcategoria,
        talla_playera: tallaPlayera,
        tipo_sangre: tipoSangre,
        contacto_emergencia: contactoEmergencia,
        banco_origen: bancoOrigen,
        referencia_bancaria: referenciaBancaria,
        comprobante_nombre: comprobanteNombre || 'comprobante_spei_7b.png',
        comprobante_url: comprobantePreview || undefined,
      });
      setConfirmedRegistration(created);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyFolio = () => {
    if (!confirmedRegistration?.folio) return;
    navigator.clipboard?.writeText(confirmedRegistration.folio);
    setCopiedFolio(true);
    setTimeout(() => setCopiedFolio(false), 2500);
  };

  // Vista de Folio de Confirmación al terminar la inscripción
  if (confirmedRegistration) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <div className="overflow-hidden rounded-3xl bg-slate-900 ring-2 ring-lime-400/60 shadow-2xl">
          <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lime-400/20 text-lime-400 ring-1 ring-lime-400/40">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <span className="mt-4 inline-block rounded-full bg-lime-400/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-lime-300">
              Solicitud de Inscripción Registrada
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
              ¡Tu lugar ha sido pre-asignado!
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
              Conserva tu folio oficial para recoger tu paquete de competidor y consultar el estado
              de validación de tu comprobante.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Caja de Folio Destacada */}
            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-slate-950 p-5 ring-1 ring-slate-800 sm:flex-row">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Folio Oficial de Confirmación
                </p>
                <p className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold tracking-wider text-lime-400">
                  {confirmedRegistration.folio}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyFolio}
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-slate-200 ring-1 ring-slate-700 hover:bg-slate-800 transition-colors"
              >
                {copiedFolio ? (
                  <>
                    <Check className="h-4 w-4 text-lime-400" />
                    <span className="text-lime-400">Folio Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-indigo-400" />
                    <span>Copiar Folio</span>
                  </>
                )}
              </button>
            </div>

            {/* Resumen de la Inscripción */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Evento Deportivo</p>
                <p className="mt-1 font-bold text-white text-sm">
                  {confirmedRegistration.evento_titulo}
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Atleta Competidor</p>
                <p className="mt-1 font-bold text-white text-sm">
                  {confirmedRegistration.atleta_nombre}
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Categoría / Distancia</p>
                <p className="mt-1 font-bold text-indigo-300">{confirmedRegistration.subcategoria}</p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Talla de Playera / Jersey</p>
                <p className="mt-1 font-bold text-lime-300">
                  Talla {confirmedRegistration.talla_playera}
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Referencia Bancaria SPEI</p>
                <p className="mt-1 font-mono font-bold text-white">
                  {confirmedRegistration.referencia_bancaria} ({confirmedRegistration.banco_origen})
                </p>
              </div>
              <div className="rounded-xl bg-slate-950/70 p-3.5 ring-1 ring-slate-800">
                <p className="text-slate-400">Estatus del Comprobante</p>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                  En revisión por Organizador
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row pt-2">
              <button
                type="button"
                onClick={onGoToMyRegistrations}
                className="flex-1 rounded-xl bg-indigo-600 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
              >
                Ver Mis Folios e Inscripciones
              </button>
              <button
                type="button"
                onClick={onBack}
                className="rounded-xl bg-slate-950 px-6 py-3.5 text-xs sm:text-sm font-bold text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 transition-all"
              >
                Volver al Evento
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs sm:text-sm font-bold text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Volver al detalle de {event.titulo}</span>
      </button>

      <div className="overflow-hidden rounded-3xl bg-slate-900 ring-1 ring-slate-800 shadow-2xl">
        {/* Cabecera del Formulario */}
        <div className="border-b border-slate-800 bg-slate-950/60 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">
                Formulario Oficial de Inscripción • Paso Único
              </span>
              <h1 className="mt-1 text-2xl font-extrabold text-white">{event.titulo}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                  {event.fecha}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-lime-400" />
                  {event.lugar}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900 px-4 py-3 text-right ring-1 ring-slate-800">
              <p className="text-[11px] text-slate-400">Total a Transferir</p>
              <p className="text-xl font-extrabold text-lime-400">
                ${Number(event.costo).toLocaleString('es-MX')} MXN
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
          {/* Sección 1: Datos del Atleta */}
          <div>
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
              <User className="h-4 w-4 text-indigo-400" />
              <span>1. Datos del Atleta Competidor</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={atletaNombre}
                  onChange={(e) => setAtletaNombre(e.target.value)}
                  placeholder="Nombre y Apellidos"
                  className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Correo Electrónico *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={atletaEmail}
                    onChange={(e) => setAtletaEmail(e.target.value)}
                    placeholder="atleta@correo.mx"
                    className="w-full rounded-xl bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Teléfono Móvil *
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={atletaTelefono}
                    onChange={(e) => setAtletaTelefono(e.target.value)}
                    placeholder="55 1234 5678"
                    className="w-full rounded-xl bg-slate-950 pl-10 pr-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sección 2: Categoría, Talla de Playera y Datos Médicos */}
          <div className="border-t border-slate-800 pt-6">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
              <Shirt className="h-4 w-4 text-lime-400" />
              <span>2. Categoría, Talla de Playera y Seguridad</span>
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Categoría / Distancia a Competir *
                </label>
                <div className="relative">
                  <Award className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-indigo-400" />
                  <select
                    value={subcategoria}
                    onChange={(e) => setSubcategoria(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm font-semibold text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {(event.subcategorias || ['Categoría Libre General']).map((sub, i) => (
                      <option key={i} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Tipo de Sangre & Contacto de Emergencia
                </label>
                <div className="flex gap-2">
                  <select
                    value={tipoSangre}
                    onChange={(e) => setTipoSangre(e.target.value)}
                    className="w-24 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-bold text-rose-400 ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {BLOOD_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1">
                    <HeartPulse className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-rose-400" />
                    <input
                      type="text"
                      value={contactoEmergencia}
                      onChange={(e) => setContactoEmergencia(e.target.value)}
                      placeholder="Nombre y Teléfono de emergencia"
                      className="w-full rounded-xl bg-slate-950 pl-9 pr-3 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Selector visual de Talla de Playera */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Selecciona tu Talla de Playera / Jersey Oficial *
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {SHIRT_SIZES.map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => setTallaPlayera(size.id)}
                    className={`rounded-xl py-2.5 px-3 text-center text-xs font-bold transition-all ${
                      tallaPlayera === size.id
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-400 shadow-md'
                        : 'bg-slate-950 text-slate-400 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sección 3: Datos de Transferencia Bancaria y Comprobante */}
          <div className="border-t border-slate-800 pt-6">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
              <CreditCard className="h-4 w-4 text-indigo-400" />
              <span>3. Datos de Transferencia Bancaria y Comprobante</span>
            </h2>

            {/* Instrucciones bancarias del evento */}
            <div className="mt-3 rounded-2xl bg-slate-950 p-4 ring-1 ring-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-indigo-300">
                  Cuenta Destino Oficial: {event.banco_destino || 'BBVA México'}
                </p>
                <p className="mt-0.5 text-slate-400">
                  CLABE Interbancaria:{' '}
                  <code className="font-mono font-bold text-lime-300">
                    {event.cuenta_clabe || '012180001234567895'}
                  </code>{' '}
                  • Beneficiario: {event.beneficiario || 'PROYECTO DEPORTES EVENTO 7B A.C.'}
                </p>
              </div>
              <span className="rounded-lg bg-lime-400/15 px-3 py-1.5 font-extrabold text-lime-300">
                Monto: ${Number(event.costo).toLocaleString('es-MX')} MXN
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Banco Emisor (Desde donde transferiste) *
                </label>
                <select
                  value={bancoOrigen}
                  onChange={(e) => setBancoOrigen(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="BBVA México">BBVA México</option>
                  <option value="Banco Santander">Banco Santander</option>
                  <option value="Banorte">Banorte</option>
                  <option value="Citibanamex">Citibanamex</option>
                  <option value="HSBC">HSBC</option>
                  <option value="Scotiabank">Scotiabank</option>
                  <option value="Banco Azteca / Nu / Spin">Banco Azteca / Nu / Spin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Clave de Rastreo o Referencia Bancaria SPEI *
                </label>
                <input
                  type="text"
                  required
                  value={referenciaBancaria}
                  onChange={(e) => setReferenciaBancaria(e.target.value)}
                  placeholder="Ej. SPEI-7B9920184"
                  className="w-full rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Carga de Imagen del Comprobante */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Subir Imagen del Comprobante de Pago (PNG, JPG, WEBP) *
                </label>
                <button
                  type="button"
                  onClick={handleLoadSampleReceipt}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-400 hover:text-lime-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Cargar comprobante SPEI de ejemplo</span>
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-12 items-center">
                <label className="sm:col-span-7 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/70 p-6 text-center hover:border-indigo-500 hover:bg-slate-950 transition-all">
                  <Upload className="h-8 w-8 text-indigo-400" />
                  <span className="mt-2 text-xs font-bold text-white">
                    {comprobanteNombre
                      ? `Archivo seleccionado: ${comprobanteNombre}`
                      : 'Haz clic para seleccionar imagen de tu comprobante'}
                  </span>
                  <span className="mt-1 text-[11px] text-slate-400">
                    Soporta capturas de pantalla de banca móvil (PNG o JPG)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                <div className="sm:col-span-5 flex h-36 flex-col items-center justify-center overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-slate-800 p-2">
                  {comprobantePreview ? (
                    <img
                      src={comprobantePreview}
                      alt="Vista previa comprobante"
                      className="h-full w-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="text-center text-xs text-slate-500 flex flex-col items-center gap-1.5">
                      <FileImage className="h-7 w-7 text-slate-600" />
                      <span>Vista previa del comprobante</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-slate-800 pt-6">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto rounded-xl bg-slate-950 px-6 py-3.5 text-xs font-bold text-slate-300 ring-1 ring-slate-800 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-lime-500 px-8 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-lime-500/20 hover:bg-lime-400 transition-all"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirmar Inscripción y Generar Folio</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
