import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  generateTripSchema,
  modifyTripSchema,
  parseIntentSchema,
  validateBody,
} from '../middleware/validate.js';
import {
  generateItinerary,
  isGeminiConfigured,
  modifyItinerary,
  parseVoiceIntent,
} from '../services/geminiService.js';
import { estimateRouteDistanceKm } from '../services/budgetService.js';
import { enrichPlaceWithGoogle, isGoogleMapsConfigured } from '../services/mapsService.js';

const router = Router();

router.get('/status', (_req, res) => {
  res.json({
    aiMode: isGeminiConfigured() ? 'gemini' : 'demo',
    mapsMode: isGoogleMapsConfigured() ? 'google' : 'osm',
  });
});

router.post(
  '/parse-intent',
  validateBody(parseIntentSchema),
  asyncHandler(async (req, res) => {
    const result = await parseVoiceIntent(req.validatedBody);
    return res.json(result);
  })
);

router.post(
  '/generate',
  validateBody(generateTripSchema),
  asyncHandler(async (req, res) => {
    const trip = await generateItinerary(req.validatedBody);

    // Optionally enrich attraction coordinates via Google Places if API key is configured
    if (isGoogleMapsConfigured() && Array.isArray(trip.items)) {
      const enrichTargets = trip.items.filter((i) => i.itemType === 'attraction').slice(0, 6);
      await Promise.all(
        enrichTargets.map(async (item) => {
          const enriched = await enrichPlaceWithGoogle(item.name, trip.destination);
          if (enriched) {
            if (enriched.lat != null && enriched.lng != null) {
              item.lat = enriched.lat;
              item.lng = enriched.lng;
            }
            if (enriched.rating != null) item.rating = enriched.rating;
            if (enriched.address) item.address = enriched.address;
          }
        })
      );
    }

    return res.json({
      trip,
      meta: {
        estimatedDistanceKm: estimateRouteDistanceKm(trip.items),
        aiSource: trip.aiSource,
      },
    });
  })
);

router.post(
  '/modify',
  validateBody(modifyTripSchema),
  asyncHandler(async (req, res) => {
    const result = await modifyItinerary(req.validatedBody);
    return res.json({
      ...result,
      meta: {
        estimatedDistanceKm: estimateRouteDistanceKm(result.trip.items),
        aiSource: result.aiSource,
      },
    });
  })
);

export default router;
