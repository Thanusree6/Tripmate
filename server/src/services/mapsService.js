import { env } from '../config/env.js';

/**
 * Optional Google Places API enrichment for itinerary places.
 * Uses Leaflet + OpenStreetMap client-side by default when GOOGLE_MAPS_API_KEY is unset.
 */
export function isGoogleMapsConfigured() {
  return Boolean(env.googleMapsApiKey && env.googleMapsApiKey.length > 10);
}

export async function enrichPlaceWithGoogle(name, destination) {
  if (!isGoogleMapsConfigured()) return null;

  try {
    const query = encodeURIComponent(`${name}, ${destination}`);
    const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=${encodeURIComponent(
      env.googleMapsApiKey
    )}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const top = data.results?.[0];
    if (!top) return null;
    return {
      lat: top.geometry?.location?.lat ?? null,
      lng: top.geometry?.location?.lng ?? null,
      rating: top.rating ?? null,
      address: top.formatted_address ?? '',
    };
  } catch {
    return null;
  }
}
