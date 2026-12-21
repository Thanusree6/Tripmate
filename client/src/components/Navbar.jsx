import { Compass, Mic, BookmarkCheck, LogOut, User, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrip } from '../context/TripContext';

export default function Navbar({ page, onNavigate }) {
  const { user, logout, setAuthModalOpen } = useAuth();
  const { activeTrip, savedTrips, setVoiceOpen, systemStatus } = useTrip();

  return (
    <header className="sticky top-0 z-40 bg-sand-50/90 backdrop-blur-md border-b border-sand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-soft group-hover:bg-teal-800 transition">
            <Compass className="w-5 h-5" />
          </div>
          <div className="text-left leading-tight">
            <div className="font-display font-extrabold text-lg text-ink-900 tracking-tight">
              TripMate <span className="text-teal-700">AI</span>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[10px] font-medium text-ink-500">
              <Sparkles className="w-2.5 h-2.5 text-coral-500" />
              {systemStatus.aiMode === 'gemini' ? 'Live Gemini AI' : 'Demo AI Mode'}
            </div>
          </div>
        </button>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-surface border border-sand-200 rounded-full p-1 shadow-soft">
          <button
            onClick={() => onNavigate('home')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              page === 'home'
                ? 'bg-teal-600 text-slate-950 font-semibold'
                : 'text-ink-700 hover:bg-surface-hover'
            }`}
          >
            Plan Trip
          </button>
          {activeTrip && (
            <button
              onClick={() => onNavigate('planner')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                page === 'planner'
                  ? 'bg-teal-600 text-slate-950 font-semibold'
                  : 'text-ink-700 hover:bg-surface-hover'
              }`}
            >
              Itinerary
            </button>
          )}
          <button
            onClick={() => onNavigate('saved')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition flex items-center gap-1.5 ${
              page === 'saved'
                ? 'bg-teal-600 text-slate-950 font-semibold'
                : 'text-ink-700 hover:bg-surface-hover'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            My Trips
            {savedTrips.length > 0 && (
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                  page === 'saved' ? 'bg-slate-950/20 text-slate-950' : 'bg-sand-200 text-ink-700'
                }`}
              >
                {savedTrips.length}
              </span>
            )}
          </button>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVoiceOpen(true)}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full bg-coral-500 hover:bg-coral-600 text-white text-sm font-semibold shadow-soft transition"
            title="Open Voice Assistant (English, Telugu, Hindi)"
          >
            <Mic className="w-4 h-4" />
            <span className="hidden sm:inline">Voice AI</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 pl-1">
              <button
                onClick={() => onNavigate('saved')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-sand-200 hover:border-teal-600 transition text-sm"
              >
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-900 font-bold text-xs flex items-center justify-center">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:inline font-medium text-ink-900 max-w-[100px] truncate">
                  {user.name}
                </span>
              </button>
              <button
                onClick={logout}
                className="p-2 rounded-full text-ink-500 hover:text-coral-500 hover:bg-coral-50 transition"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface border border-sand-200 hover:border-teal-600 text-ink-900 text-sm font-semibold transition"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Log in</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex md:hidden items-center justify-center gap-2 px-4 pb-2.5">
        <button
          onClick={() => onNavigate('home')}
          className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition ${
            page === 'home' ? 'bg-teal-600 text-slate-950' : 'bg-surface border border-sand-200 text-ink-700'
          }`}
        >
          Plan
        </button>
        {activeTrip && (
          <button
            onClick={() => onNavigate('planner')}
            className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition ${
              page === 'planner' ? 'bg-teal-600 text-slate-950' : 'bg-surface border border-sand-200 text-ink-700'
            }`}
          >
            Itinerary
          </button>
        )}
        <button
          onClick={() => onNavigate('saved')}
          className={`flex-1 py-1.5 rounded-full text-xs font-semibold transition ${
            page === 'saved' ? 'bg-teal-600 text-slate-950' : 'bg-surface border border-sand-200 text-ink-700'
          }`}
        >
          Saved ({savedTrips.length})
        </button>
      </div>
    </header>
  );
}
