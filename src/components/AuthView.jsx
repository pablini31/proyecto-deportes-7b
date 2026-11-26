import React, { useState } from 'react';
import {
  User,
  Shield,
  Mail,
  Lock,
  Phone,
  Users,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  KeyRound,
} from 'lucide-react';

export default function AuthView({ currentUser, onLogin, onRegister, onQuickRole }) {
  const [mode, setMode] = useState('login'); // 'login' | 'registro'
  const [rol, setRol] = useState(currentUser?.rol || 'atleta');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState(
    rol === 'organizador' ? 'organizador@evento7b.mx' : 'atleta@evento7b.mx'
  );
  const [password, setPassword] = useState('demo123');
  const [telefono, setTelefono] = useState('55 4123 8910');
  const [club, setClub] = useState('Corredores del Valle 7B');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (selectedRole) => {
    setRol(selectedRole);
    setErrorMsg('');
    if (mode === 'login') {
      setEmail(selectedRole === 'organizador' ? 'organizador@evento7b.mx' : 'atleta@evento7b.mx');
      setPassword('demo123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin({ email, password, rol });
      } else {
        await onRegister({ nombre, email, password, rol, telefono, club });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Ocurrió un error al procesar la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl py-6">
      <div className="grid gap-8 lg:grid-cols-12 items-stretch">
        {/* Columna Informativa Izquierda */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-900 p-8 ring-1 ring-indigo-500/30 shadow-2xl">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-lime-400/15 px-3.5 py-1 text-xs font-bold text-lime-300 ring-1 ring-lime-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              Plataforma Oficial Evento 7B
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Tu Ecosistema Multideportivo
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Gestiona tus inscripciones a carreras de ruta, triatlones y gran fondo ciclista. Descarga
              archivos GPS <code className="text-lime-300 font-mono">.gpx</code> verificados y recibe
              tu folio oficial al instante.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl bg-slate-950/60 p-4 ring-1 ring-slate-800">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Perfil Atleta</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Explora el directorio, descarga rutas GPX, sube tu comprobante SPEI y obtén tu folio
                    de confirmación.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl bg-slate-950/60 p-4 ring-1 ring-slate-800">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime-500/20 text-lime-400">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Perfil Organizador</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Publica nuevos eventos deportivos, audita imágenes de comprobantes bancarios y
                    aprueba o rechaza inscripciones.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Botones de Acceso Rápido 1-Clic para Evaluación */}
          <div className="mt-8 border-t border-slate-800 pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-lime-400" />
              Acceso Rápido Demo (1 Clic):
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onQuickRole('atleta')}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600/20 px-3 py-2.5 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/40 hover:bg-indigo-600 hover:text-white transition-all"
              >
                <User className="h-4 w-4" />
                Entrar como Atleta
              </button>
              <button
                type="button"
                onClick={() => onQuickRole('organizador')}
                className="flex items-center justify-center gap-2 rounded-xl bg-lime-500/20 px-3 py-2.5 text-xs font-bold text-lime-300 ring-1 ring-lime-500/40 hover:bg-lime-500 hover:text-slate-950 transition-all"
              >
                <Shield className="h-4 w-4" />
                Entrar Organizador
              </button>
            </div>
          </div>
        </div>

        {/* Columna Formulario Derecha */}
        <div className="lg:col-span-7 rounded-3xl bg-slate-900/90 p-8 ring-1 ring-slate-800 shadow-2xl">
          {/* Tabs Login / Registro */}
          <div className="flex rounded-2xl bg-slate-950 p-1.5 ring-1 ring-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-all ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('registro');
                setErrorMsg('');
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition-all ${
                mode === 'registro'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Crear Cuenta Nueva
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Selector de Rol Obligatorio */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                1. Selecciona tu Rol en la Plataforma
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleChange('atleta')}
                  className={`flex flex-col items-start rounded-2xl p-4 text-left transition-all ${
                    rol === 'atleta'
                      ? 'bg-indigo-600/20 ring-2 ring-indigo-500 text-white'
                      : 'bg-slate-950/70 ring-1 ring-slate-800 text-slate-400 hover:bg-slate-950'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <User
                      className={`h-5 w-5 ${
                        rol === 'atleta' ? 'text-indigo-400' : 'text-slate-500'
                      }`}
                    />
                    {rol === 'atleta' && <CheckCircle2 className="h-4 w-4 text-indigo-400" />}
                  </div>
                  <span className="mt-2.5 text-sm font-bold text-white">Atleta Competidor</span>
                  <span className="mt-0.5 text-[11px] text-slate-400">
                    Inscribirse a eventos y descargar rutas .GPX
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleChange('organizador')}
                  className={`flex flex-col items-start rounded-2xl p-4 text-left transition-all ${
                    rol === 'organizador'
                      ? 'bg-lime-500/15 ring-2 ring-lime-400 text-white'
                      : 'bg-slate-950/70 ring-1 ring-slate-800 text-slate-400 hover:bg-slate-950'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Shield
                      className={`h-5 w-5 ${
                        rol === 'organizador' ? 'text-lime-400' : 'text-slate-500'
                      }`}
                    />
                    {rol === 'organizador' && <CheckCircle2 className="h-4 w-4 text-lime-400" />}
                  </div>
                  <span className="mt-2.5 text-sm font-bold text-white">Organizador 7B</span>
                  <span className="mt-0.5 text-[11px] text-slate-400">
                    Crear eventos y aprobar comprobantes de pago
                  </span>
                </button>
              </div>
            </div>

            {mode === 'registro' && (
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nombre Completo *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Alejandro Morales Vega"
                    className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Correo Electrónico *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@ejemplo.mx"
                  className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contraseña *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {mode === 'registro' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Teléfono de Contacto
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="55 1234 5678"
                      className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {rol === 'organizador' ? 'Organización / Comité' : 'Club o Equipo Deportivo'}
                  </label>
                  <div className="relative">
                    <Users className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={club}
                      onChange={(e) => setClub(e.target.value)}
                      placeholder="Club Atlético 7B"
                      className="w-full rounded-xl bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white ring-1 ring-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/15 p-3.5 text-xs font-semibold text-rose-300 ring-1 ring-rose-500/30">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold shadow-lg transition-all ${
                rol === 'organizador'
                  ? 'bg-lime-500 text-slate-950 hover:bg-lime-400 shadow-lime-500/20'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-600/30'
              }`}
            >
              <span>
                {mode === 'login'
                  ? `Iniciar Sesión como ${rol === 'organizador' ? 'Organizador' : 'Atleta'}`
                  : `Completar Registro como ${rol === 'organizador' ? 'Organizador' : 'Atleta'}`}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
