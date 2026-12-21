import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, RotateCcw } from 'lucide-react';
import { getDayColor, formatINR, ITEM_TYPE_META } from '../utils/format';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TILE_PROVIDERS = [
  {
    id: 'osm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  {
    id: 'esri',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri',
  },
];

export default function TripMap({ trip, selectedDay, focusedItem, onSelectDay }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const layerGroupRef = useRef(null);
  const markerMapRef = useRef(new Map());
  const boundsRef = useRef(null);

  const [darkMapStyle, setDarkMapStyle] = useState(true);
  const [providerIdx, setProviderIdx] = useState(0);
  const [tileError, setTileError] = useState(false);

  // Initialize Leaflet map once + attach ResizeObserver so hidden/resized tabs render properly
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter =
      trip?.center?.lat != null && trip?.center?.lng != null
        ? [trip.center.lat, trip.center.lng]
        : [15.4909, 73.8278];

    const map = L.map(el, {
      center: initialCenter,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    });
    resizeObserver.observe(el);

    setTimeout(() => map.invalidateSize(), 150);
    setTimeout(() => map.invalidateSize(), 450);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Load / switch tile provider with automatic fallback if primary provider errors
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const provider = TILE_PROVIDERS[providerIdx] || TILE_PROVIDERS[0];
    let errorCount = 0;

    const layer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      maxZoom: 19,
      crossOrigin: true,
    });

    layer.on('tileload', () => {
      setTileError(false);
    });

    layer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount >= 4) {
        if (providerIdx < TILE_PROVIDERS.length - 1) {
          setProviderIdx((idx) => idx + 1);
        } else {
          setTileError(true);
        }
      }
    });

    layer.addTo(map);
    layer.bringToBack();
    tileLayerRef.current = layer;
  }, [providerIdx]);

  // Re-draw markers and day-wise routes whenever trip or selectedDay changes
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerGroupRef.current;
    if (!map || !layer || !trip) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    const bounds = [];
    const daysToDraw =
      selectedDay > 0
        ? [selectedDay]
        : Array.from({ length: trip.numDays }, (_, i) => i + 1);

    for (const day of daysToDraw) {
      const color = getDayColor(day);
      const dayItems = (trip.items || [])
        .filter(
          (item) =>
            item.dayNumber === day &&
            item.itemType !== 'transport' &&
            item.lat != null &&
            item.lng != null &&
            Number.isFinite(Number(item.lat)) &&
            Number.isFinite(Number(item.lng))
        )
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

      if (dayItems.length === 0) continue;

      const latLngs = dayItems.map((item) => [Number(item.lat), Number(item.lng)]);
      bounds.push(...latLngs);

      // Route polyline connecting stops in order
      if (latLngs.length >= 2) {
        L.polyline(latLngs, {
          color,
          weight: selectedDay > 0 ? 4 : 3,
          opacity: 0.85,
          dashArray: selectedDay > 0 ? undefined : '6 6',
        }).addTo(layer);
      }

      // Numbered markers for each stop
      dayItems.forEach((item, idx) => {
        const lat = Number(item.lat);
        const lng = Number(item.lng);
        const stopNum = idx + 1;

        const icon = L.divIcon({
          className: 'custom-trip-marker',
          html: `<div style="
            width: 30px;
            height: 30px;
            border-radius: 9999px;
            background: ${color};
            color: #fff;
            font-weight: 700;
            font-size: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid #07110D;
            box-shadow: 0 4px 14px rgba(0,0,0,0.65);
            cursor: pointer;
          ">${item.itemType === 'hotel' ? 'H' : stopNum}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -14],
        });

        const typeLabel = ITEM_TYPE_META[item.itemType]?.label || item.itemType;
        const ratingHtml = item.rating
          ? `<span style="color:#fde68a;font-weight:700;">★ ${item.rating}</span>`
          : '';
        const priceText =
          item.priceRange || (item.estimatedCost > 0 ? formatINR(item.estimatedCost) : 'Free Entry');
        const dietHtml =
          ['breakfast', 'lunch', 'dinner'].includes(item.itemType) && item.dietaryTag
            ? `<div><strong>Food Type:</strong> ${item.dietaryTag === 'veg' ? '🟢 Pure Veg' : item.dietaryTag === 'non-veg' ? '🔴 Non-Veg' : '🟡 Veg & Non-Veg'}</div>`
            : '';

        const popupHtml = `
          <div style="font-family:Inter,system-ui,sans-serif;overflow:hidden;background:#0E1C16;color:#ECFDF5;">
            <div style="background:${color};color:#fff;padding:7px 12px;display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">
              <span>Day ${day} • ${escapeHtml(typeLabel)}</span>
              ${ratingHtml ? `<span style="background:rgba(0,0,0,0.28);padding:1px 6px;border-radius:999px;">${ratingHtml}</span>` : ''}
            </div>
            <div style="padding:11px 12px 12px;">
              <div style="font-weight:700;font-size:14px;color:#ECFDF5;line-height:1.25;">${escapeHtml(item.name)}</div>
              ${item.address ? `<div style="font-size:11.5px;color:#7FA995;margin-top:3px;">${escapeHtml(item.address)}</div>` : ''}
              <div style="margin-top:9px;display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:#C6E7D7;">
                ${dietHtml}
                <div><strong>Price:</strong> ${escapeHtml(priceText)}</div>
                ${item.timings ? `<div><strong>Timings:</strong> ${escapeHtml(item.timings)}</div>` : ''}
              </div>
              ${item.description ? `<p style="font-size:11px;color:#7FA995;margin:8px 0 0;line-height:1.4;">${escapeHtml(item.description)}</p>` : ''}
            </div>
          </div>
        `;

        const marker = L.marker([lat, lng], { icon })
          .bindPopup(popupHtml, { maxWidth: 270 })
          .addTo(layer);

        markerMapRef.current.set(`${item.dayNumber}-${item.name}`, marker);
      });
    }

    if (bounds.length > 0) {
      const b = L.latLngBounds(bounds).pad(0.18);
      boundsRef.current = b;
      map.fitBounds(b, { maxZoom: 15 });
    } else if (trip.center?.lat != null && trip.center?.lng != null) {
      map.setView([Number(trip.center.lat), Number(trip.center.lng)], 12);
    }

    setTimeout(() => map.invalidateSize(), 150);
  }, [trip, selectedDay]);

  // Fly to focused item and open its popup
  useEffect(() => {
    if (!focusedItem || !mapRef.current) return;
    const key = `${focusedItem.dayNumber}-${focusedItem.name}`;
    const marker = markerMapRef.current.get(key);
    if (marker) {
      mapRef.current.invalidateSize();
      mapRef.current.flyTo(marker.getLatLng(), 14, { duration: 0.6 });
      setTimeout(() => marker.openPopup(), 350);
    }
  }, [focusedItem]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    map.invalidateSize();
    if (boundsRef.current) {
      map.fitBounds(boundsRef.current, { maxZoom: 15 });
    }
  };

  return (
    <div className="bg-surface rounded-3xl border border-sand-200 shadow-soft overflow-hidden flex flex-col">
      {/* Map Filter Legend Bar */}
      <div className="px-4 py-3 border-b border-sand-200 flex items-center justify-between gap-2 bg-sand-100/80">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => onSelectDay(0)}
            className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition ${
              selectedDay === 0
                ? 'bg-teal-600 text-slate-950'
                : 'bg-surface border border-sand-200 text-ink-700 hover:bg-surface-hover'
            }`}
          >
            All Days
          </button>
          {trip &&
            Array.from({ length: trip.numDays }, (_, i) => i + 1).map((day) => {
              const color = getDayColor(day);
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  onClick={() => onSelectDay(day)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition border ${
                    active
                      ? 'text-white border-transparent'
                      : 'bg-surface border-sand-200 text-ink-700 hover:bg-surface-hover'
                  }`}
                  style={active ? { backgroundColor: color } : undefined}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: active ? '#fff' : color }}
                  />
                  Day {day}
                </button>
              );
            })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setDarkMapStyle((v) => !v)}
            className="p-1.5 rounded-lg bg-surface border border-sand-200 text-ink-700 hover:text-teal-600 transition"
            title={darkMapStyle ? 'Switch to standard map colors' : 'Switch to dark green map'}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            className="p-1.5 rounded-lg bg-surface border border-sand-200 text-ink-700 hover:text-teal-600 transition"
            title="Fit all stops"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div
        className={`relative w-full ${darkMapStyle ? 'leaflet-dark-green' : ''}`}
        style={{ height: '420px', minHeight: '380px' }}
      >
        <div
          ref={containerRef}
          style={{ width: '100%', height: '100%', zIndex: 0 }}
        />
        {tileError && (
          <div className="absolute top-3 left-3 right-3 z-[400] bg-surface/95 border border-sand-300 text-xs text-ink-700 rounded-xl px-3 py-2 flex items-center justify-between gap-2 shadow-soft">
            <span>Map tiles could not load (check internet connection). Markers & routes are still shown.</span>
            <button
              type="button"
              onClick={() => {
                setTileError(false);
                setProviderIdx(0);
              }}
              className="shrink-0 font-bold text-teal-600 hover:underline"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-sand-100 border-t border-sand-200 text-[11px] text-ink-500 flex items-center justify-between flex-wrap gap-2">
        <span>Click any numbered pin for rating, price range & timings.</span>
        <span className="font-medium">H = Hotel • Numbers = Proximity-ordered stops</span>
      </div>
    </div>
  );
}
