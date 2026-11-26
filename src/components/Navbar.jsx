import React from 'react';
import {
  Trophy,
  Calendar,
  ShieldCheck,
  UserCheck,
  LogOut,
  RotateCcw,
  Sparkles,
  Ticket,
  LogIn,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';

export default function Navbar({
  currentUser,
  activeView,
  onNavigate,
  onQuickRoleSwitch,
  onLogout,
  onResetDemo,
  pendingCount,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Marca / Logo */}
        <button
          type="button"
          onClick={() => onNavigate('directorio')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-lime-500 p-0.5 shadow-lg shadow-indigo-500/20 transition-transform group-hover:scale-105">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <Trophy className="h-5 w-5 text-lime-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">
                PROYECTO DEPORTES
              </span>
              <span className="rounded-md bg-lime-400/15 px-2 py-0.5 text-xs font-extrabold tracking-wider text-lime-400 ring-1 ring-lime-400/30">
                EVENTO 7B
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Gestión de Carreras, Triatlón & Ciclismo •{' '}
              <span className="text-indigo-400 font-medium">
                {isSupabaseConfigured ? 'Supabase Cloud' : 'LocalStorage + Supabase Ready'}
              </span>
            </p>
          </div>
        </button>

        {/* Navegación Central */}
        <nav className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-900/90 p-1.5 ring-1 ring-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('directorio')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              activeView === 'directorio' || activeView === 'detalle' || activeView === 'inscripcion'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Directorio Eventos</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('mis-inscripciones')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              activeView === 'mis-inscripciones'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Ticket className="h-4 w-4" />
            <span>Mis Folios</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('organizador')}
            className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              activeView === 'organizador'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-lime-400" />
            <span>Panel Organizador</span>
            {pendingCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-slate-950">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
              activeView === 'auth'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LogIn className="h-4 w-4" />
            <span>Acceso / Rol</span>
          </button>
        </nav>

        {/* Controles de Usuario y Cambio Rápido de Rol */}
        <div className="flex items-center gap-2.5">
          {currentUser ? (
            <div className="flex items-center gap-2 rounded-xl bg-slate-900/90 px-3 py-1.5 ring-1 ring-slate-800">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-white leading-tight">{currentUser.nombre}</p>
                <p className="text-[11px] text-slate-400 leading-tight">{currentUser.email}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onQuickRoleSwitch(currentUser.rol === 'organizador' ? 'atleta' : 'organizador')
                }
                title="Clic para alternar rol de demostración (Atleta / Organizador)"
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wider transition-all ${
                  currentUser.rol === 'organizador'
                    ? 'bg-lime-400/15 text-lime-300 ring-1 ring-lime-400/40 hover:bg-lime-400/25'
                    : 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40 hover:bg-indigo-500/30'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{currentUser.rol === 'organizador' ? 'Organizador' : 'Atleta'}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                title="Cerrar sesión / Ir a pantalla de Login"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span>Iniciar Sesión / Registro</span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetDemo}
            title="Restaurar datos iniciales de demostración"
            className="rounded-xl bg-slate-900 p-2 text-slate-400 ring-1 ring-slate-800 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
