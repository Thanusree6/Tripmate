import { useState } from 'react';
import {
  MapPin,
  Calendar,
  IndianRupee,
  Users,
  Sparkles,
  Mic,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { daysBetweenInclusive } from '../utils/format';

const QUICK_DESTINATIONS = ['Goa', 'Jaipur', 'Kerala', 'Manali', 'Hyderabad'];

export default function TripForm({ onGenerated }) {
  const { form, setForm, isGenerating, generateTrip, setVoiceOpen } = useTrip();
  const [error, setError] = useState('');

  const numDays = daysBetweenInclusive(form.startDate, form.endDate);

  const handleChange = (field, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.destination.trim()) {
      setError('Please enter a destination (e.g., Goa, Jaipur, Kerala).');
      return;
    }
    if (!form.startDate || !form.endDate) {
      setError('Please choose both start and end dates.');
      return;
    }
    if (numDays < 1) {
      setError('End date must be on or after the start date.');
      return;
    }
    if (numDays > 7) {
      setError('TripMate AI plans trips up to 7 days long. Please shorten the date range.');
      return;
    }
    const budgetNum = Number(form.budget);
    if (!budgetNum || budgetNum < 2000) {
      setError('Please enter a realistic total budget (at least ₹2,000).');
      return;
    }
    const travNum = Number(form.travelers);
    if (!travNum || travNum < 1 || travNum > 20) {
      setError('Number of travelers must be between 1 and 20.');
      return;
    }

    try {
      await generateTrip(form);
      if (onGenerated) onGenerated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface rounded-3xl border border-sand-200 shadow-card p-6 sm:p-8 space-y-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-ink-900">
            Design your trip
          </h2>
          <p className="text-sm text-ink-500 mt-0.5">
            Type details below or speak hands-free with Voice AI.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setVoiceOpen(true)}
          className="shrink-0 w-11 h-11 rounded-2xl bg-coral-50 hover:bg-coral-100 text-coral-500 flex items-center justify-center border border-coral-500/30 transition"
          title="Fill using Voice AI (EN / తెలుగు / हिन्दी)"
        >
          <Mic className="w-5 h-5" />
        </button>
      </div>

      {/* Destination */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
          Destination
        </label>
        <div className="relative">
          <MapPin className="w-4 h-4 text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={form.destination}
            onChange={(e) => handleChange('destination', e.target.value)}
            placeholder="Where do you want to go? (e.g., Goa)"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 transition text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_DESTINATIONS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleChange('destination', city)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                form.destination.toLowerCase() === city.toLowerCase()
                  ? 'bg-teal-700 text-white'
                  : 'bg-sand-100 text-ink-700 hover:bg-sand-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Start Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => handleChange('startDate', e.target.value)}
              className="w-full pl-10 pr-3 py-3 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 text-sm"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              End Date
            </label>
            {numDays > 0 && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  numDays <= 7
                    ? 'bg-teal-50 text-teal-900 border border-teal-600/30'
                    : 'bg-red-500/15 text-red-300 border border-red-500/30'
                }`}
              >
                {numDays} day{numDays > 1 ? 's' : ''} {numDays > 7 ? '(max 7)' : ''}
              </span>
            )}
          </div>
          <div className="relative">
            <Calendar className="w-4 h-4 text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={form.endDate}
              min={form.startDate}
              onChange={(e) => handleChange('endDate', e.target.value)}
              className="w-full pl-10 pr-3 py-3 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Budget & Travelers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Total Budget (INR)
          </label>
          <div className="relative">
            <IndianRupee className="w-4 h-4 text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min={2000}
              step={500}
              value={form.budget}
              onChange={(e) => handleChange('budget', e.target.value)}
              placeholder="e.g., 30000"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 text-sm"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
            Travelers
          </label>
          <div className="relative">
            <Users className="w-4 h-4 text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="number"
              min={1}
              max={20}
              value={form.travelers}
              onChange={(e) => handleChange('travelers', e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Food Preference: Veg / Non-Veg / Both */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
          Food Preference
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: 'veg', label: 'Pure Veg', dot: 'bg-emerald-600' },
            { value: 'non-veg', label: 'Non-Veg', dot: 'bg-red-600' },
            { value: 'both', label: 'Both', dot: 'bg-amber-500' },
          ].map((opt) => {
            const active = (form.dietaryPreference || 'both') === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleChange('dietaryPreference', opt.value)}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition flex items-center justify-center gap-2 ${
                  active
                    ? 'bg-teal-700 text-white border-teal-700 shadow-soft'
                    : 'bg-sand-50 text-ink-700 border-sand-200 hover:bg-sand-100'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full border border-white/80 ${opt.dot}`}
                />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferences (Optional) */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-ink-500">
          Vibe or Preferences <span className="normal-case font-normal text-ink-400">(optional)</span>
        </label>
        <input
          type="text"
          value={form.preferences}
          onChange={(e) => handleChange('preferences', e.target.value)}
          placeholder="e.g., beaches, local street food, vegetarian, relaxed pace"
          className="w-full px-4 py-2.5 rounded-xl bg-sand-50 border border-sand-200 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 text-sm"
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isGenerating}
        className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-70 text-white font-display font-bold text-base shadow-soft transition flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Crafting your itinerary…
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate AI Itinerary
          </>
        )}
      </button>
    </form>
  );
}
