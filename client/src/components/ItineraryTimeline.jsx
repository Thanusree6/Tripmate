import {
  Hotel,
  Coffee,
  Utensils,
  Moon,
  MapPin,
  Navigation,
  Star,
  Clock,
  Bookmark,
  Trash2,
  BookmarkCheck,
} from 'lucide-react';
import {
  formatINR,
  getDayColor,
  getDayDate,
  ITEM_TYPE_META,
} from '../utils/format';

const TYPE_ICONS = {
  hotel: Hotel,
  breakfast: Coffee,
  lunch: Utensils,
  dinner: Moon,
  attraction: MapPin,
  transport: Navigation,
};

export default function ItineraryTimeline({
  trip,
  selectedDay,
  onSelectDay,
  onFocusItem,
  onBookmarkItem,
  onRemoveItem,
  savedPlaceNames,
}) {
  const days =
    selectedDay > 0
      ? [selectedDay]
      : Array.from({ length: trip.numDays }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => onSelectDay(0)}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition border ${
            selectedDay === 0
              ? 'bg-teal-600 text-slate-950 border-teal-600'
              : 'bg-surface text-ink-700 border-sand-200 hover:bg-surface-hover'
          }`}
        >
          All {trip.numDays} Days
        </button>
        {Array.from({ length: trip.numDays }, (_, i) => i + 1).map((day) => {
          const color = getDayColor(day);
          const active = selectedDay === day;
          const dateShort = getDayDate(trip.startDate, day);
          return (
            <button
              key={day}
              onClick={() => onSelectDay(day)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition border flex items-center gap-2 ${
                active
                  ? 'text-white border-transparent shadow-soft'
                  : 'bg-surface text-ink-700 border-sand-200 hover:bg-surface-hover'
              }`}
              style={active ? { backgroundColor: color } : undefined}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: active ? '#fff' : color }}
              />
              Day {day}
              {dateShort && (
                <span className={`text-xs font-normal ${active ? 'text-white/85' : 'text-ink-400'}`}>
                  {dateShort}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Day Cards */}
      {days.map((day) => {
        const color = getDayColor(day);
        const dayItems = (trip.items || [])
          .filter((i) => i.dayNumber === day)
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        const dayCost = dayItems.reduce((sum, i) => sum + Number(i.estimatedCost || 0), 0);

        return (
          <section
            key={day}
            className="bg-surface rounded-3xl border border-sand-200 shadow-soft overflow-hidden"
          >
            <div
              className="px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-sand-200"
              style={{ borderLeft: `5px solid ${color}` }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: color }}
                  >
                    Day {day}
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-ink-900">
                    {getDayDate(trip.startDate, day) || `Day ${day} Schedule`}
                  </h3>
                </div>
                <p className="text-xs text-ink-500 mt-0.5">
                  Stops grouped by proximity to reduce travel time
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[11px] text-ink-400 font-medium">Day Total</div>
                <div className="font-display font-bold text-sm sm:text-base text-ink-900 tabular-nums">
                  {formatINR(dayCost)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-sand-200/70">
              {dayItems.map((item, idx) => {
                const Icon = TYPE_ICONS[item.itemType] || MapPin;
                const meta = ITEM_TYPE_META[item.itemType] || ITEM_TYPE_META.attraction;
                const isSaved = savedPlaceNames?.has(item.name.toLowerCase());

                return (
                  <div
                    key={`${day}-${item.itemType}-${idx}-${item.name}`}
                    className="p-4 sm:px-6 hover:bg-surface-hover/80 transition flex gap-3.5 sm:gap-4 group"
                  >
                    <div
                      className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center text-white shadow-sm mt-0.5"
                      style={{
                        backgroundColor: item.itemType === 'transport' ? '#64748B' : color,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${meta.badge}`}
                            >
                              {meta.label}
                            </span>
                            {['breakfast', 'lunch', 'dinner'].includes(item.itemType) &&
                              item.dietaryTag && (
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                    item.dietaryTag === 'veg'
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                      : item.dietaryTag === 'non-veg'
                                      ? 'bg-red-500/15 text-red-300 border-red-500/30'
                                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      item.dietaryTag === 'veg'
                                        ? 'bg-emerald-600'
                                        : item.dietaryTag === 'non-veg'
                                        ? 'bg-red-600'
                                        : 'bg-amber-500'
                                    }`}
                                  />
                                  {item.dietaryTag === 'veg'
                                    ? 'Veg'
                                    : item.dietaryTag === 'non-veg'
                                    ? 'Non-Veg'
                                    : 'Veg & Non-Veg'}
                                </span>
                              )}
                            {item.rating && (
                              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-400">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {item.rating}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onFocusItem && onFocusItem(item)}
                            className="font-display font-bold text-ink-900 text-left mt-1 hover:text-teal-600 transition block"
                          >
                            {item.name}
                          </button>
                          {item.address && (
                            <p className="text-xs text-ink-500 truncate">{item.address}</p>
                          )}
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-sm text-ink-900 tabular-nums">
                            {item.estimatedCost > 0 ? formatINR(item.estimatedCost) : 'Free'}
                          </div>
                          {item.priceRange && item.estimatedCost > 0 && (
                            <div className="text-[10.5px] text-ink-400">{item.priceRange}</div>
                          )}
                        </div>
                      </div>

                      {item.description && (
                        <p className="text-xs text-ink-500 mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-ink-500">
                          {item.timings && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {item.timings}
                            </span>
                          )}
                          {item.notes && (
                            <span className="text-ink-400 italic">{item.notes}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          {item.itemType !== 'transport' && (
                            <button
                              type="button"
                              onClick={() => onBookmarkItem(item)}
                              disabled={isSaved}
                              className={`p-1.5 rounded-lg text-xs transition ${
                                isSaved
                                  ? 'text-teal-700 bg-teal-50'
                                  : 'text-ink-400 hover:text-teal-700 hover:bg-teal-50'
                              }`}
                              title={isSaved ? 'Saved' : 'Save place'}
                            >
                              {isSaved ? (
                                <BookmarkCheck className="w-4 h-4" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </button>
                          )}
                          {item.itemType === 'attraction' && onRemoveItem && (
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item)}
                              className="p-1.5 rounded-lg text-ink-400 hover:text-red-600 hover:bg-red-50 transition"
                              title="Remove stop"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
