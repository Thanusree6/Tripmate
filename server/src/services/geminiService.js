import { env } from '../config/env.js';
import { enforceBudget } from './budgetService.js';
import {
  fallbackGenerateItinerary,
  fallbackModifyItinerary,
  fallbackParseIntent,
} from './fallbackAi.js';

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey.length > 10);
}

async function callGeminiJson(systemInstruction, userPrompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.geminiModel
  )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 300)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Empty response from Gemini API');
  }
  return JSON.parse(rawText);
}

export async function parseVoiceIntent(params) {
  if (!isGeminiConfigured()) {
    return fallbackParseIntent(params);
  }

  const today = new Date().toISOString().slice(0, 10);
  const langName = params.language === 'te' ? 'Telugu' : params.language === 'hi' ? 'Hindi' : 'English';

  const systemInstruction = `You are TripMate AI's multilingual voice travel assistant.
Today's date is ${today}. Respond strictly as JSON.
Extract travel planning fields from the user's speech/text (which may be in English, Telugu, or Hindi).
Also detect if the user is asking to modify an existing active itinerary.`;

  const userPrompt = JSON.stringify({
    transcript: params.transcript,
    preferredResponseLanguage: langName,
    hasActiveTrip: Boolean(params.hasActiveTrip),
    currentForm: params.currentForm || {},
    requiredOutputSchema: {
      action: '"fill_form" | "generate" | "modify"',
      extracted: {
        destination: 'string (empty if unknown)',
        startDate: 'YYYY-MM-DD (empty if unknown; resolve relative/month-day dates to upcoming dates)',
        endDate: 'YYYY-MM-DD (empty if unknown; max 7 days inclusive from startDate)',
        budget: 'number in INR (null if unknown)',
        travelers: 'integer >= 1 (null if unknown)',
        dietaryPreference: '"veg" | "non-veg" | "both" (default "both" if not mentioned)',
      },
      missingFields: 'array of missing keys among ["destination","startDate","endDate","budget","travelers"]',
      followUpQuestion: `friendly concise spoken response in ${langName} asking for missing details OR confirming all details are ready`,
      modificationInstruction: 'string if action is "modify"',
    },
  });

  try {
    const parsed = await callGeminiJson(systemInstruction, userPrompt);
    return {
      ...parsed,
      extracted: {
        destination: parsed.extracted?.destination || params.currentForm?.destination || '',
        startDate: parsed.extracted?.startDate || params.currentForm?.startDate || '',
        endDate: parsed.extracted?.endDate || params.currentForm?.endDate || '',
        budget: parsed.extracted?.budget ?? params.currentForm?.budget ?? null,
        travelers: parsed.extracted?.travelers ?? params.currentForm?.travelers ?? null,
        dietaryPreference: parsed.extracted?.dietaryPreference || params.currentForm?.dietaryPreference || 'both',
      },
      missingFields: Array.isArray(parsed.missingFields) ? parsed.missingFields : [],
      aiSource: 'gemini',
    };
  } catch (err) {
    console.warn('[Gemini parseIntent fallback]', err.message);
    return fallbackParseIntent(params);
  }
}

export async function generateItinerary(params) {
  if (!isGeminiConfigured()) {
    return fallbackGenerateItinerary(params);
  }

  const start = new Date(`${params.startDate}T00:00:00Z`);
  const end = new Date(`${params.endDate}T00:00:00Z`);
  const numDays = Math.min(7, Math.max(1, Math.floor((end - start) / 86400000) + 1));

  const dietInstruction =
    params.dietaryPreference === 'veg'
      ? 'STRICT PURE VEGETARIAN ONLY — every breakfast, lunch, and dinner MUST be a pure-veg or vegetarian-friendly restaurant with veg dishes.'
      : params.dietaryPreference === 'non-veg'
      ? 'NON-VEG PREFERRED — prioritize authentic local non-veg/seafood/biryani restaurants for lunch and dinner.'
      : 'MIXED (BOTH VEG & NON-VEG) — include popular local restaurants offering both vegetarian and non-vegetarian dishes.';

  const systemInstruction = `You are TripMate AI, an expert India & international travel planner.
Generate realistic, proximity-grouped day-by-day itineraries with REAL place names, accurate lat/lng coordinates, realistic ratings (3.8–4.9), timings, and INR costs for the specified number of travelers.
DIETARY REQUIREMENT: ${dietInstruction}
CRITICAL:
- Keep the sum of ALL estimatedCost values across all days <= totalBudget (${params.budget} INR).
- Group attractions within each day by geographic proximity to minimize travel time.
- Include for EVERY day: 1 hotel, 1 breakfast, 1 lunch, 1 dinner, 2–3 attractions, and 1 local transport entry.
- Set dietaryTag to "veg", "non-veg", or "both" on breakfast/lunch/dinner items.
- Respond strictly as valid JSON matching the requested schema.`;

  const userPrompt = JSON.stringify({
    destination: params.destination,
    startDate: params.startDate,
    endDate: params.endDate,
    numDays,
    travelers: params.travelers,
    dietaryPreference: params.dietaryPreference || 'both',
    totalBudgetINR: params.budget,
    preferences: params.preferences || '',
    outputSchema: {
      title: 'string',
      destination: 'string',
      summary: 'string (2 sentences)',
      center: { lat: 'number', lng: 'number' },
      items: [
        {
          dayNumber: 'integer 1..numDays',
          itemType: '"hotel" | "breakfast" | "lunch" | "dinner" | "attraction" | "transport"',
          sortOrder: 'integer',
          name: 'string',
          description: 'string',
          address: 'string',
          lat: 'number (real latitude)',
          lng: 'number (real longitude)',
          rating: 'number 1..5 or null',
          priceRange: 'string e.g. "₹1,200 – ₹1,800" or "Free Entry"',
          estimatedCost: 'number in INR for ALL travelers combined',
          timings: 'string e.g. "9:00 AM – 5:30 PM"',
          durationMins: 'integer or null',
          dietaryTag: '"veg" | "non-veg" | "both" | null (for meals)',
          notes: 'string',
        },
      ],
    },
  });

  try {
    const raw = await callGeminiJson(systemInstruction, userPrompt);
    if (!Array.isArray(raw.items) || raw.items.length === 0) {
      throw new Error('Gemini returned empty itinerary items');
    }
    const trip = {
      title: raw.title || `${numDays}-Day ${params.destination} Trip`,
      destination: raw.destination || params.destination,
      startDate: params.startDate,
      endDate: params.endDate,
      numDays,
      travelers: params.travelers,
      dietaryPreference: params.dietaryPreference || 'both',
      totalBudget: params.budget,
      currency: 'INR',
      center: raw.center || null,
      summary: raw.summary || `A curated ${numDays}-day trip to ${params.destination}.`,
      aiSource: 'gemini',
      items: raw.items,
    };
    return enforceBudget(trip);
  } catch (err) {
    console.warn('[Gemini generateItinerary fallback]', err.message);
    return fallbackGenerateItinerary(params);
  }
}

export async function modifyItinerary(params) {
  if (!isGeminiConfigured()) {
    return fallbackModifyItinerary(params);
  }

  const langName = params.language === 'te' ? 'Telugu' : params.language === 'hi' ? 'Hindi' : 'English';

  const systemInstruction = `You are TripMate AI modifying an existing travel itinerary based on a user's voice/text request.
Preserve unaffected days and items. Make realistic, accurate edits with real lat/lng coordinates.
Ensure total estimatedCost stays <= totalBudget (${params.trip.totalBudget} INR).
Respond strictly as valid JSON.`;

  const userPrompt = JSON.stringify({
    instruction: params.instruction,
    replyLanguage: langName,
    currentTrip: params.trip,
    outputSchema: {
      message: `brief friendly confirmation in ${langName} describing what changed`,
      items: 'updated full array of itinerary items with the same item schema',
    },
  });

  try {
    const raw = await callGeminiJson(systemInstruction, userPrompt);
    if (!Array.isArray(raw.items) || raw.items.length === 0) {
      throw new Error('Gemini returned empty modified items');
    }
    const updated = enforceBudget({
      ...params.trip,
      items: raw.items,
      aiSource: 'gemini',
    });
    return {
      trip: updated,
      message: raw.message || 'Updated your itinerary.',
      aiSource: 'gemini',
    };
  } catch (err) {
    console.warn('[Gemini modifyItinerary fallback]', err.message);
    return fallbackModifyItinerary(params);
  }
}
