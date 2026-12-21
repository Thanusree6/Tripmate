import { Router } from 'express';
import { getStore } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { savedPlaceSchema, validateBody } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const places = await getStore().listSavedPlaces(req.user.id);
    return res.json({ places });
  })
);

router.post(
  '/',
  validateBody(savedPlaceSchema),
  asyncHandler(async (req, res) => {
    const place = await getStore().createSavedPlace(req.user.id, req.validatedBody);
    return res.status(201).json({ place });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const placeId = Number(req.params.id);
    if (!Number.isInteger(placeId) || placeId <= 0) {
      return res.status(400).json({ error: 'Invalid place ID.' });
    }
    const deleted = await getStore().deleteSavedPlace(placeId, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Saved place not found.' });
    }
    return res.json({ deleted: true, id: placeId });
  })
);

export default router;
