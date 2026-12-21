/**
 * Proximity sorting (Haversine nearest-neighbor) and strict INR budget balancer.
 */

export function haversineKm(lat1, lng1, lat2, lng2) {
  if (
    lat1 == null ||
    lng1 == null ||
    lat2 == null ||
    lng2 == null ||
    Number.isNaN(lat1) ||
    Number.isNaN(lng1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lng2)
  ) {
    return Infinity;
  }
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function nearestNeighborOrder(items, anchor) {
  if (items.length <= 1) return items;
  const remaining = [...items];
  const ordered = [];
  let current = anchor && anchor.lat != null && anchor.lng != null ? anchor : remaining.shift();
  if (!anchor || anchor.lat == null || anchor.lng == null) {
    ordered.push(current);
  }
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(current.lat, current.lng, remaining[i].lat, remaining[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    current = next;
  }
  return ordered;
}

export function groupAndSortDayItems(items, numDays) {
  const result = [];
  for (let day = 1; day <= numDays; day++) {
    const dayItems = items.filter((item) => Number(item.dayNumber) === day);
    const hotels = dayItems.filter((i) => i.itemType === 'hotel');
    const breakfast = dayItems.filter((i) => i.itemType === 'breakfast');
    const lunch = dayItems.filter((i) => i.itemType === 'lunch');
    const dinner = dayItems.filter((i) => i.itemType === 'dinner');
    const transport = dayItems.filter((i) => i.itemType === 'transport');
    const attractions = dayItems.filter((i) => i.itemType === 'attraction');

    const anchor = hotels[0] || breakfast[0] || attractions[0] || null;
    const sortedAttractions = nearestNeighborOrder(attractions, anchor);

    // Split attractions into morning (before lunch) and afternoon (after lunch)
    const morningCount = Math.ceil(sortedAttractions.length / 2);
    const morningSpots = sortedAttractions.slice(0, morningCount);
    const afternoonSpots = sortedAttractions.slice(morningCount);

    const ordered = [
      ...hotels,
      ...breakfast,
      ...morningSpots,
      ...lunch,
      ...afternoonSpots,
      ...dinner,
      ...transport,
    ];

    ordered.forEach((item, idx) => {
      result.push({
        ...item,
        dayNumber: day,
        sortOrder: idx,
        estimatedCost: Math.max(0, Math.round(Number(item.estimatedCost || 0))),
      });
    });
  }
  return result;
}

export function calculateBreakdown(items) {
  const breakdown = { stay: 0, food: 0, travel: 0, activities: 0 };
  for (const item of items) {
    const cost = Math.max(0, Math.round(Number(item.estimatedCost || 0)));
    if (item.itemType === 'hotel') breakdown.stay += cost;
    else if (['breakfast', 'lunch', 'dinner'].includes(item.itemType)) breakdown.food += cost;
    else if (item.itemType === 'transport') breakdown.travel += cost;
    else breakdown.activities += cost;
  }
  return breakdown;
}

export function enforceBudget(trip) {
  const totalBudget = Math.max(1000, Math.round(Number(trip.totalBudget)));
  let items = groupAndSortDayItems(trip.items || [], Number(trip.numDays));

  // Ensure each day has at least a local transport entry if no transport exists at all
  const hasTransport = items.some((i) => i.itemType === 'transport');
  if (!hasTransport && Number(trip.numDays) > 0) {
    const dailyTravelAllowance = Math.round((totalBudget * 0.14) / Number(trip.numDays) / 50) * 50;
    const center = computeCenter(items, trip.center);
    for (let day = 1; day <= Number(trip.numDays); day++) {
      items.push({
        dayNumber: day,
        itemType: 'transport',
        sortOrder: 99,
        name: `Day ${day} Local Transport`,
        description: 'Auto-rickshaws, scooter rental, or cab transfers between nearby stops.',
        address: trip.destination,
        lat: center.lat,
        lng: center.lng,
        rating: null,
        priceRange: `₹${dailyTravelAllowance}/day`,
        estimatedCost: dailyTravelAllowance,
        timings: 'Flexible',
        durationMins: 60,
        notes: 'Grouped stops minimize travel distance and fuel cost.',
      });
    }
    items = groupAndSortDayItems(items, Number(trip.numDays));
  }

  let breakdown = calculateBreakdown(items);
  let sum = breakdown.stay + breakdown.food + breakdown.travel + breakdown.activities;

  // Target <= 98% of budget to keep a tiny safety buffer, strictly never exceeding totalBudget
  const targetCap = Math.floor(totalBudget * 0.98);
  if (sum > totalBudget && sum > 0) {
    const ratio = targetCap / sum;
    items = items.map((item) => {
      const scaled = Math.floor((Number(item.estimatedCost || 0) * ratio) / 10) * 10;
      return {
        ...item,
        estimatedCost: Math.max(0, scaled),
      };
    });
    breakdown = calculateBreakdown(items);
    sum = breakdown.stay + breakdown.food + breakdown.travel + breakdown.activities;

    // Final safeguard if rounding pushed over budget
    if (sum > totalBudget) {
      let overflow = sum - totalBudget;
      for (const item of items) {
        if (overflow <= 0) break;
        if (item.estimatedCost > 0) {
          const reduce = Math.min(item.estimatedCost, overflow);
          item.estimatedCost -= reduce;
          overflow -= reduce;
        }
      }
      breakdown = calculateBreakdown(items);
    }
  }

  const center = computeCenter(items, trip.center);

  return {
    ...trip,
    totalBudget,
    currency: 'INR',
    budgetBreakdown: breakdown,
    center,
    items,
  };
}

export function computeCenter(items, fallbackCenter) {
  const valid = (items || []).filter(
    (i) => typeof i.lat === 'number' && typeof i.lng === 'number' && Number.isFinite(i.lat) && Number.isFinite(i.lng)
  );
  if (valid.length === 0) {
    return fallbackCenter && fallbackCenter.lat != null && fallbackCenter.lng != null
      ? fallbackCenter
      : { lat: 15.4909, lng: 73.8278 };
  }
  const lat = valid.reduce((acc, i) => acc + i.lat, 0) / valid.length;
  const lng = valid.reduce((acc, i) => acc + i.lng, 0) / valid.length;
  return {
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
  };
}

export function estimateRouteDistanceKm(items) {
  const byDay = {};
  for (const item of items || []) {
    if (item.itemType === 'transport') continue;
    if (item.lat == null || item.lng == null) continue;
    if (!byDay[item.dayNumber]) byDay[item.dayNumber] = [];
    byDay[item.dayNumber].push(item);
  }
  let total = 0;
  for (const list of Object.values(byDay)) {
    const sorted = [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    for (let i = 1; i < sorted.length; i++) {
      const d = haversineKm(sorted[i - 1].lat, sorted[i - 1].lng, sorted[i].lat, sorted[i].lng);
      if (Number.isFinite(d)) total += d;
    }
  }
  return Number(total.toFixed(1));
}
