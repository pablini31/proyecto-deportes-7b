import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthView from './components/AuthView';
import EventDirectory from './components/EventDirectory';
import EventDetail from './components/EventDetail';
import RegistrationForm from './components/RegistrationForm';
import OrganizerPanel from './components/OrganizerPanel';
import MyRegistrations from './components/MyRegistrations';
import {
  initializeLocalDatabase,
  getCurrentSessionUser,
  loginUser,
  registerUser,
  quickSwitchRole,
  logoutUser,
  getEvents,
  createEvent,
  getRegistrations,
  createRegistration,
  updateRegistrationStatus,
  resetDemoData,
} from './services/dataService';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [activeView, setActiveView] = useState('directorio'); // 'auth' | 'directorio' | 'detalle' | 'inscripcion' | 'organizador' | 'mis-inscripciones'
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3800);
  };

  const loadAllData = async () => {
    initializeLocalDatabase();
    const sessionUser = getCurrentSessionUser();
    setCurrentUser(sessionUser);

    const [loadedEvents, loadedRegs] = await Promise.all([
      getEvents(),
      getRegistrations(),
    ]);
    setEvents(loadedEvents);
    setRegistrations(loadedRegs);
    if (!selectedEvent && loadedEvents.length > 0) {
      setSelectedEvent(loadedEvents[0]);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleLogin = async (credentials) => {
    const user = await loginUser(credentials);
    setCurrentUser(user);
    showToast(`Bienvenido(a) ${user.nombre} (${user.rol.toUpperCase()})`);
    setActiveView(user.rol === 'organizador' ? 'organizador' : 'directorio');
  };

  const handleRegister = async (payload) => {
    const user = await registerUser(payload);
    setCurrentUser(user);
    showToast(`Cuenta creada para ${user.nombre} (${user.rol.toUpperCase()})`);
    setActiveView(user.rol === 'organizador' ? 'organizador' : 'directorio');
  };

  const handleQuickRoleSwitch = (targetRole) => {
    const user = quickSwitchRole(targetRole);
    setCurrentUser(user);
    showToast(`Modo activo cambiado a: ${user.rol.toUpperCase()} (${user.nombre})`);
    if (targetRole === 'organizador') {
      setActiveView('organizador');
    } else if (activeView === 'organizador' || activeView === 'auth') {
      setActiveView('directorio');
    }
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setActiveView('auth');
    showToast('Sesión cerrada. Selecciona tu rol para ingresar.');
  };

  const handleResetDemo = () => {
    const restored = resetDemoData();
    setCurrentUser(restored.user);
    setEvents(restored.events);
    setRegistrations(restored.registrations);
    setSelectedEvent(restored.events[0]);
    setActiveView('directorio');
    showToast('Datos de demostración restaurados al estado inicial.');
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setActiveView('detalle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartRegistration = (event) => {
    setSelectedEvent(event);
    setActiveView('inscripcion');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateRegistration = async (formPayload) => {
    const created = await createRegistration(formPayload, selectedEvent, currentUser);
    const [updatedEvents, updatedRegs] = await Promise.all([
      getEvents(),
      getRegistrations(),
    ]);
    setEvents(updatedEvents);
    setRegistrations(updatedRegs);
    showToast(`Inscripción confirmada con Folio ${created.folio}`);
    return created;
  };

  const handleCreateEvent = async (eventPayload) => {
    const created = await createEvent(eventPayload, currentUser);
    const updatedEvents = await getEvents();
    setEvents(updatedEvents);
    showToast(`Nuevo evento "${created.titulo}" publicado.`);
    return created;
  };

  const handleUpdateRegistrationStatus = async (regId, nuevoEstado, notas) => {
    const updated = await updateRegistrationStatus(regId, nuevoEstado, notas);
    const updatedRegs = await getRegistrations();
    setRegistrations(updatedRegs);
    showToast(
      `Folio ${updated?.folio || ''} marcado como ${nuevoEstado.toUpperCase()}.`
    );
  };

  const pendingRegistrationsCount = registrations.filter(
    (r) => r.estado_pago === 'pendiente'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickRoleSwitch={handleQuickRoleSwitch}
        onLogout={handleLogout}
        onResetDemo={handleResetDemo}
        pendingCount={pendingRegistrationsCount}
      />

      {/* Notificación flotante */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-indigo-600 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-2xl shadow-indigo-950 ring-1 ring-indigo-400">
          {toastMessage}
        </div>
      )}

      {/* Contenido Principal */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeView === 'auth' && (
          <AuthView
            currentUser={currentUser}
            onLogin={handleLogin}
            onRegister={handleRegister}
            onQuickRole={handleQuickRoleSwitch}
          />
        )}

        {activeView === 'directorio' && (
          <EventDirectory
            events={events}
            currentUser={currentUser}
            onSelectEvent={handleSelectEvent}
            onRegisterDirect={handleStartRegistration}
            onGoToOrganizer={() => setActiveView('organizador')}
          />
        )}

        {activeView === 'detalle' && (
          <EventDetail
            event={selectedEvent || events[0]}
            onBack={() => setActiveView('directorio')}
            onStartRegistration={handleStartRegistration}
          />
        )}

        {activeView === 'inscripcion' && (
          <RegistrationForm
            event={selectedEvent || events[0]}
            currentUser={currentUser}
            onBack={() => setActiveView('detalle')}
            onSubmitRegistration={handleCreateRegistration}
            onGoToMyRegistrations={() => setActiveView('mis-inscripciones')}
          />
        )}

        {activeView === 'organizador' && (
          <OrganizerPanel
            events={events}
            registrations={registrations}
            currentUser={currentUser}
            onCreateEvent={handleCreateEvent}
            onUpdateRegistrationStatus={handleUpdateRegistrationStatus}
            onSelectEvent={handleSelectEvent}
          />
        )}

        {activeView === 'mis-inscripciones' && (
          <MyRegistrations
            registrations={registrations}
            currentUser={currentUser}
            onExploreEvents={() => setActiveView('directorio')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="text-slate-300">Proyecto Deportes Evento 7B</strong> • MVP React +
            Vite + Tailwind CSS (Estructurado para PostgreSQL / Supabase)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('directorio')}
              className="hover:text-slate-300"
            >
              Directorio
            </button>
            <button
              type="button"
              onClick={() => setActiveView('organizador')}
              className="hover:text-slate-300"
            >
              Panel Organizador
            </button>
            <button
              type="button"
              onClick={() => setActiveView('auth')}
              className="hover:text-slate-300"
            >
              Cambiar Rol
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
