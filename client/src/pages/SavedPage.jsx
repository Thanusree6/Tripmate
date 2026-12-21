import {
  MapPin,
  Calendar,
  Users,
  Trash2,
  ExternalLink,
  FileDown,
  Bookmark,
  Star,
  Clock,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrip } from '../context/TripContext';
import { formatINR, formatShortDate } from '../utils/format';
import { exportTripToPdf } from '../services/pdfExport';

export default function SavedPage({ onNavigate }) {
  const { user, setAuthModalOpen } = useAuth();
  const {
    savedTrips,
    savedPlaces,
    setActiveTrip,
    setSelectedDay,
    deleteSavedTrip,
    removeSavedPlace,
  } = useTrip();

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto border border-teal-600/30">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="font-display font-extrabold text-2xl text-ink-900">
          Sign in to access My Trips
        </h2>
        <p className="text-sm text-ink-500">
          Save itineraries, edit plans anytime, and bookmark your favorite restaurants and attractions.
        </p>
        <button
          onClick={() => setAuthModalOpen(true)}
          className="px-6 py-3 rounded-full bg-teal-700 hover:bg-teal-800 text-white font-display font-bold text-sm transition shadow-soft"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const handleOpenTrip = (trip) => {
    setActiveTrip(trip);
    setSelectedDay(0);
    onNavigate('planner');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Saved Trips Section */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-ink-900">My Saved Trips</h1>
            <p className="text-sm text-ink-500 mt-1">
              Revisit, update, export to PDF, or delete your planned itineraries.
            </p>
          </div>
          <button
            onClick={() => onNavigate('home')}
            className="shrink-0 px-4 py-2 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition"
          >
            + Plan New Trip
          </button>
        </div>

        {savedTrips.length === 0 ? (
          <div className="bg-surface rounded-3xl border border-sand-200 p-10 text-center space-y-2">
            <p className="font-display font-bold text-ink-900">No saved trips yet</p>
            <p className="text-sm text-ink-500">
              Generate an itinerary and click “Save Trip” to keep it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedTrips.map((trip) => {
              const b = trip.budgetBreakdown || {};
              const spent = (b.stay || 0) + (b.food || 0) + (b.travel || 0) + (b.activities || 0);
              return (
                <article
                  key={trip.id}
                  className="bg-surface rounded-3xl border border-sand-200 shadow-soft hover:shadow-card transition p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-900 border border-teal-600/30 text-xs font-bold">
                        <MapPin className="w-3 h-3 text-teal-600" /> {trip.destination}
                      </span>
                      <span className="text-xs font-semibold text-ink-400">
                        {trip.numDays} day{trip.numDays > 1 ? 's' : ''}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-ink-900 leading-snug">
                      {trip.title}
                    </h3>

                    <div className="flex flex-wrap gap-3 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatShortDate(trip.startDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {trip.travelers}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-sand-100 flex items-center justify-between text-xs">
                      <span className="text-ink-500">Est. Total / Budget</span>
                      <span className="font-bold text-ink-900 tabular-nums">
                        {formatINR(spent)} / {formatINR(trip.totalBudget)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleOpenTrip(trip)}
                      className="flex-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open & Edit
                    </button>
                    <button
                      onClick={() => exportTripToPdf(trip)}
                      className="p-2 rounded-xl border border-sand-200 hover:bg-surface-hover text-teal-600 transition"
                      title="Export PDF"
                    >
                      <FileDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteSavedTrip(trip.id)}
                      className="p-2 rounded-xl border border-sand-200 hover:bg-red-500/15 text-ink-400 hover:text-red-400 transition"
                      title="Delete trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Places Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-coral-500" />
          <h2 className="font-display font-bold text-2xl text-ink-900">Saved Places</h2>
        </div>

        {savedPlaces.length === 0 ? (
          <div className="bg-surface rounded-3xl border border-sand-200 p-8 text-center text-sm text-ink-500">
            Bookmark hotels, restaurants, or attractions inside any itinerary to keep a personal bucket list.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPlaces.map((place) => (
              <div
                key={place.id}
                className="bg-surface rounded-2xl border border-sand-200 shadow-soft p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sand-100 text-ink-700">
                      {place.category}
                    </span>
                    <span className="text-xs text-teal-600 font-semibold">{place.destination}</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-ink-900 truncate">
                    {place.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-500">
                    {place.rating && (
                      <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {place.rating}
                      </span>
                    )}
                    {place.timings && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {place.timings}
                      </span>
                    )}
                    {place.priceRange && <span>{place.priceRange}</span>}
                  </div>
                </div>
                <button
                  onClick={() => removeSavedPlace(place.id)}
                  className="p-1.5 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
                  title="Remove saved place"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
