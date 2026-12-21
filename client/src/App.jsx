import { useState } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { TripProvider, useTrip } from './context/TripContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import VoiceAssistant from './components/VoiceAssistant';
import HomePage from './pages/HomePage';
import PlannerPage from './pages/PlannerPage';
import SavedPage from './pages/SavedPage';

function ToastBanner() {
  const { toast } = useTrip();
  if (!toast) return null;

  const styles =
    toast.type === 'success'
      ? 'bg-emerald-950 text-emerald-100 border-emerald-600/50'
      : toast.type === 'error'
      ? 'bg-red-950 text-red-100 border-red-600/50'
      : 'bg-surface-elevated text-ink-900 border-sand-300';

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
      ? AlertCircle
      : Info;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-4 w-full max-w-md pointer-events-none">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-float text-sm font-medium ${styles}`}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

function AppShell() {
  const [page, setPage] = useState('home');

  return (
    <div className="min-h-screen flex flex-col bg-sand-50">
      <Navbar page={page} onNavigate={setPage} />
      <ToastBanner />

      <main className="flex-1 pb-24">
        {page === 'home' && <HomePage onNavigate={setPage} />}
        {page === 'planner' && <PlannerPage onNavigate={setPage} />}
        {page === 'saved' && <SavedPage onNavigate={setPage} />}
      </main>

      <footer className="border-t border-sand-200 bg-sand-100/60 py-5 text-center text-xs text-ink-500">
        TripMate AI • Voice-first travel planning with React, Express, MySQL, Leaflet & Gemini API
      </footer>

      <VoiceAssistant onNavigatePlanner={() => setPage('planner')} />
      <AuthModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TripProvider>
        <AppShell />
      </TripProvider>
    </AuthProvider>
  );
}
