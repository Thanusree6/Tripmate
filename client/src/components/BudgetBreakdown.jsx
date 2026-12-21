import { CheckCircle2, Hotel, Utensils, Navigation, Ticket, AlertTriangle } from 'lucide-react';
import { formatINR } from '../utils/format';

const CATEGORIES = [
  { key: 'stay', label: 'Stay', icon: Hotel, color: '#4F46E5', barClass: 'bg-indigo-600' },
  { key: 'food', label: 'Food', icon: Utensils, color: '#E06D44', barClass: 'bg-coral-500' },
  { key: 'travel', label: 'Travel', icon: Navigation, color: '#0284C7', barClass: 'bg-sky-600' },
  { key: 'activities', label: 'Activities', icon: Ticket, color: '#0D9488', barClass: 'bg-teal-600' },
];

export default function BudgetBreakdown({ trip }) {
  const b = trip?.budgetBreakdown || { stay: 0, food: 0, travel: 0, activities: 0 };
  const totalBudget = Math.max(1, Number(trip?.totalBudget || 0));
  const totalSpent = b.stay + b.food + b.travel + b.activities;
  const remaining = totalBudget - totalSpent;
  const withinBudget = remaining >= 0;
  const pctUsed = Math.min(100, Math.round((totalSpent / totalBudget) * 100));
  const perPerson = Math.round(totalSpent / Math.max(1, trip?.travelers || 1));

  // Build CSS conic-gradient for a crisp zero-dependency donut chart
  let cursor = 0;
  const segments = CATEGORIES.map((cat) => {
    const val = b[cat.key] || 0;
    const deg = totalSpent > 0 ? (val / totalSpent) * 360 : 90;
    const start = cursor;
    cursor += deg;
    return `${cat.color} ${start.toFixed(1)}deg ${cursor.toFixed(1)}deg`;
  }).join(', ');

  return (
    <div className="bg-surface rounded-3xl border border-sand-200 shadow-soft p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-lg text-ink-900">
            Budget Breakdown
          </h3>
          <p className="text-xs text-ink-500 mt-0.5">
            {formatINR(perPerson)} per traveler • {trip.numDays} day{trip.numDays > 1 ? 's' : ''}
          </p>
        </div>
        {withinBudget ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" /> Within Budget
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30">
            <AlertTriangle className="w-3.5 h-3.5" /> Over by {formatINR(Math.abs(remaining))}
          </span>
        )}
      </div>

      {/* Donut Summary */}
      <div className="flex items-center gap-5">
        <div
          className="w-28 h-28 rounded-full shrink-0 relative flex items-center justify-center"
          style={{
            background: totalSpent > 0 ? `conic-gradient(${segments})` : '#1E2A3D',
          }}
        >
          <div className="w-20 h-20 rounded-full bg-surface flex flex-col items-center justify-center shadow-inner">
            <span className="text-lg font-display font-extrabold text-ink-900 tabular-nums leading-none">
              {pctUsed}%
            </span>
            <span className="text-[10px] font-medium text-ink-500 mt-0.5">used</span>
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-ink-400">
              Estimated Total
            </div>
            <div className="text-2xl font-display font-extrabold text-ink-900 tabular-nums">
              {formatINR(totalSpent)}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-sand-200 pt-2">
            <span className="text-ink-500">Target Budget</span>
            <span className="font-semibold text-ink-900 tabular-nums">{formatINR(totalBudget)}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-500">Buffer Left</span>
            <span
              className={`font-bold tabular-nums ${
                withinBudget ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {withinBudget ? formatINR(remaining) : `-${formatINR(Math.abs(remaining))}`}
            </span>
          </div>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="space-y-3 pt-1">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const val = b[cat.key] || 0;
          const pct = Math.round((val / totalBudget) * 100);
          return (
            <div key={cat.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-ink-700">
                  <Icon className="w-3.5 h-3.5" style={{ color: cat.color }} />
                  {cat.label}
                </span>
                <span className="tabular-nums font-bold text-ink-900">
                  {formatINR(val)}{' '}
                  <span className="text-ink-400 font-normal">({pct}%)</span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-sand-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${cat.barClass} transition-all duration-500`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
