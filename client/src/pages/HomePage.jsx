import { Mic, Map, Wallet, Globe2, ArrowRight } from 'lucide-react';
import TripForm from '../components/TripForm';
import { useTrip } from '../context/TripContext';

export default function HomePage({ onNavigate }) {
  const { setVoiceOpen, activeTrip, systemStatus } = useTrip();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Editorial Hero */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-600/30 text-teal-900 text-xs font-semibold">
            <Globe2 className="w-3.5 h-3.5 text-teal-600" />
            Voice-first planner • English, తెలుగు & हिन्दी
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-ink-900 tracking-tight leading-[1.08]">
            Just speak your trip.{' '}
            <span className="text-teal-600">We map every stop</span> within your budget.
          </h1>

          <p className="text-base sm:text-lg text-ink-500 leading-relaxed max-w-xl">
            Tell TripMate AI where you want to go, your dates, and budget in INR. Get a
            day-by-day proximity-grouped itinerary with hotels, meals, live route maps,
            and instant voice edits.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setVoiceOpen(true)}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-coral-500 hover:bg-coral-600 text-white font-display font-bold text-sm shadow-soft transition"
            >
              <Mic className="w-4 h-4" />
              Try Voice Planning
            </button>
            {activeTrip && (
              <button
                onClick={() => onNavigate('planner')}
                className="flex items-center gap-2 px-5 py-3.5 rounded-full bg-surface hover:bg-surface-hover border border-sand-200 text-ink-900 font-semibold text-sm transition"
              >
                Resume {activeTrip.destination} Trip
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Example Voice Prompt Card */}
          <button
            onClick={() => setVoiceOpen(true)}
            className="w-full max-w-lg text-left bg-surface rounded-2xl border border-sand-200 p-4 shadow-soft hover:border-coral-500/50 transition group"
          >
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-coral-500 mb-1">
              <Mic className="w-3.5 h-3.5" /> Try saying
            </div>
            <p className="text-sm font-medium text-ink-900 italic">
              “Plan 5 days in Goa under 30,000 from Jan 10 for 2 people pure veg”
            </p>
            <p className="text-xs text-ink-400 mt-1 group-hover:text-teal-600 transition">
              Or modify later: “Replace day 2 hotel with a cheaper one” →
            </p>
          </button>

          {/* Key Highlights */}
          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-sand-200 max-w-lg">
            <div>
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-2">
                <Map className="w-4 h-4" />
              </div>
              <div className="font-display font-bold text-xs text-ink-900">Smart Routes</div>
              <div className="text-[11px] text-ink-500">Grouped nearby</div>
            </div>
            <div>
              <div className="w-8 h-8 rounded-lg bg-coral-50 text-coral-500 flex items-center justify-center mb-2">
                <Wallet className="w-4 h-4" />
              </div>
              <div className="font-display font-bold text-xs text-ink-900">Budget Guard</div>
              <div className="text-[11px] text-ink-500">Always in INR</div>
            </div>
            <div>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-300 flex items-center justify-center mb-2">
                <Mic className="w-4 h-4" />
              </div>
              <div className="font-display font-bold text-xs text-ink-900">Voice Edits</div>
              <div className="text-[11px] text-ink-500">EN / TE / HI</div>
            </div>
          </div>
        </div>

        {/* Right Planner Form */}
        <div className="lg:col-span-6">
          <TripForm onGenerated={() => onNavigate('planner')} />
          {systemStatus.aiMode === 'demo' && (
            <p className="text-center text-[11.5px] text-ink-400 mt-3">
              Running in Demo AI mode — add <code className="px-1 py-0.5 rounded bg-sand-200/70 text-ink-700">GEMINI_API_KEY</code> in <code className="px-1 py-0.5 rounded bg-sand-200/70 text-ink-700">server/.env</code> for live Gemini responses.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
