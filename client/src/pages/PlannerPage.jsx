import { useMemo, useState } from 'react';
import {
  Save,
  FileDown,
  Mic,
  ArrowLeft,
  Calendar,
  Users,
  IndianRupee,
  Route,
  Loader2,
  Check,
  Pencil,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useAuth } from '../context/AuthContext';
import { exportTripToPdf } from '../services/pdfExport';
import { formatINR, formatShortDate } from '../utils/format';
import ItineraryTimeline from '../components/ItineraryTimeline';
import TripMap from '../components/TripMap';
import BudgetBreakdown from '../components/BudgetBreakdown';

export default function PlannerPage({ onNavigate }) {
  const {
    activeTrip,
    setActiveTrip,
    tripMeta,
    selectedDay,
    setSelectedDay,
    saveActiveTrip,
    isSaving,
    isModifying,
    setVoiceOpen,
    bookmarkPlace,
    savedPlaces,
    showToast,
  } = useTrip();
  const { user, setAuthModalOpen } = useAuth();

  const [focusedItem, setFocusedItem] = useState(null);
  const [mobileTab, setMobileTab] = useState('itinerary'); // 'itinerary' | 'map' | 'budget'
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  const savedPlaceNames = useMemo(
    () => new Set((savedPlaces || []).map((p) => (p.name || '').toLowerCase())),
    [savedPlaces]
  );

  if (!activeTrip) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display font-bold text-2xl text-ink-900">No trip generated yet</h2>
        <p className="text-ink-500 text-sm">
          Enter your destination, dates, and budget or speak with Voice AI to create your first itinerary.
        </p>
        <button
          onClick={() => onNavigate('home')}
          className="px-6 py-3 rounded-full bg-teal-700 text-white font-semibold text-sm hover:bg-teal-800 transition"
        >
          Plan a New Trip
        </button>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      showToast('Please sign in to save your trip.', 'info');
      setAuthModalOpen(true);
      return;
    }
    try {
      await saveActiveTrip();
    } catch {
      // handled by context toast
    }
  };

  const handleBookmark = async (item) => {
    if (!user) {
      showToast('Please sign in to save favorite places.', 'info');
      setAuthModalOpen(true);
      return;
    }
    await bookmarkPlace(item);
  };

  const handleRemoveStop = (target) => {
    const remaining = activeTrip.items.filter(
      (i) => !(i.dayNumber === target.dayNumber && i.name === target.name && i.itemType === target.itemType)
    );
    const breakdown = { stay: 0, food: 0, travel: 0, activities: 0 };
    for (const item of remaining) {
      const c = Number(item.estimatedCost || 0);
      if (item.itemType === 'hotel') breakdown.stay += c;
      else if (['breakfast', 'lunch', 'dinner'].includes(item.itemType)) breakdown.food += c;
      else if (item.itemType === 'transport') breakdown.travel += c;
      else breakdown.activities += c;
    }
    setActiveTrip({ ...activeTrip, items: remaining, budgetBreakdown: breakdown });
    showToast(`Removed ${target.name}. Save trip to persist changes.`, 'info');
  };

  const handleTitleSave = () => {
    const clean = titleDraft.trim();
    if (clean) {
      setActiveTrip({ ...activeTrip, title: clean });
    }
    setEditingTitle(false);
  };

  const handleFocusOnMap = (item) => {
    setFocusedItem({ ...item, _ts: Date.now() });
    setSelectedDay(item.dayNumber);
    if (window.innerWidth < 1024) {
      setMobileTab('map');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-surface rounded-3xl border border-sand-200 shadow-soft p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-teal-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Planner Form
            </button>

            {editingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                  autoFocus
                  className="font-display font-bold text-xl sm:text-2xl text-ink-900 bg-sand-50 border border-teal-600 rounded-xl px-3 py-1 focus:outline-none"
                />
                <button
                  onClick={handleTitleSave}
                  className="p-2 rounded-xl bg-teal-700 text-white"
                  title="Save title"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-ink-900 tracking-tight">
                  {activeTrip.title}
                </h1>
                <button
                  onClick={() => {
                    setTitleDraft(activeTrip.title);
                    setEditingTitle(true);
                  }}
                  className="p-1.5 rounded-lg text-ink-400 hover:text-ink-900 hover:bg-sand-100 transition"
                  title="Rename trip"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}

            {activeTrip.summary && (
              <p className="text-sm text-ink-500 max-w-2xl">{activeTrip.summary}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-ink-700">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Calendar className="w-3.5 h-3.5 text-teal-700" />
                {formatShortDate(activeTrip.startDate)} – {formatShortDate(activeTrip.endDate)}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100">
                <Users className="w-3.5 h-3.5 text-teal-700" />
                {activeTrip.travelers} Traveler{activeTrip.travelers > 1 ? 's' : ''}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 tabular-nums">
                <IndianRupee className="w-3.5 h-3.5 text-teal-700" />
                Budget {formatINR(activeTrip.totalBudget)}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                  activeTrip.dietaryPreference === 'veg'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : activeTrip.dietaryPreference === 'non-veg'
                    ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeTrip.dietaryPreference === 'veg'
                      ? 'bg-emerald-600'
                      : activeTrip.dietaryPreference === 'non-veg'
                      ? 'bg-red-600'
                      : 'bg-amber-500'
                  }`}
                />
                {activeTrip.dietaryPreference === 'veg'
                  ? 'Pure Veg'
                  : activeTrip.dietaryPreference === 'non-veg'
                  ? 'Non-Veg'
                  : 'Veg & Non-Veg'}
              </span>
              {tripMeta?.estimatedDistanceKm > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-900 border border-teal-600/30">
                  <Route className="w-3.5 h-3.5 text-teal-600" />~{tripMeta.estimatedDistanceKm} km route
                </span>
              )}
              {isModifying && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coral-50 text-coral-500 border border-coral-500/30">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating via AI…
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => setVoiceOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-sm font-semibold transition shadow-soft"
            >
              <Mic className="w-4 h-4" />
              Modify by Voice
            </button>
            <button
              onClick={() => exportTripToPdf(activeTrip)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sand-100 hover:bg-surface-hover border border-sand-200 text-ink-900 text-sm font-semibold transition"
            >
              <FileDown className="w-4 h-4 text-teal-600" />
              Export PDF
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition shadow-soft disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {activeTrip.id ? 'Save Changes' : 'Save Trip'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="flex lg:hidden bg-surface border border-sand-200 rounded-2xl p-1 gap-1 shadow-soft">
        {[
          { id: 'itinerary', label: 'Itinerary' },
          { id: 'map', label: 'Interactive Map' },
          { id: 'budget', label: 'Budget' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setMobileTab(t.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
              mobileTab === t.id
                ? 'bg-teal-600 text-slate-950'
                : 'text-ink-700 hover:bg-surface-hover'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`lg:col-span-7 ${
            mobileTab === 'itinerary' ? 'block' : 'hidden lg:block'
          }`}
        >
          <ItineraryTimeline
            trip={activeTrip}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onFocusItem={handleFocusOnMap}
            onBookmarkItem={handleBookmark}
            onRemoveItem={handleRemoveStop}
            savedPlaceNames={savedPlaceNames}
          />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-6">
          <div className={mobileTab === 'map' ? 'block' : 'hidden lg:block'}>
            <TripMap
              trip={activeTrip}
              selectedDay={selectedDay}
              focusedItem={focusedItem}
              onSelectDay={setSelectedDay}
            />
          </div>
          <div className={mobileTab === 'budget' ? 'block' : 'hidden lg:block'}>
            <BudgetBreakdown trip={activeTrip} />
          </div>
        </div>
      </div>
    </div>
  );
}
