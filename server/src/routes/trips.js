import { Router } from 'express';
import { getStore } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { saveTripSchema, validateBody } from '../middleware/validate.js';
import { enforceBudget } from '../services/budgetService.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const trips = await getStore().listTripsByUser(req.user.id);
    return res.json({ trips });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const tripId = Number(req.params.id);
    if (!Number.isInteger(tripId) || tripId <= 0) {
      return res.status(400).json({ error: 'Invalid trip ID.' });
    }
    const trip = await getStore().getTripById(tripId, req.user.id);
    if (!trip) {
      return res.status(404).json({ error: 'Trip not found.' });
    }
    return res.json({ trip });
  })
);

router.post(
  '/',
  validateBody(saveTripSchema),
  asyncHandler(async (req, res) => {
    const balanced = enforceBudget(req.validatedBody);
    const saved = await getStore().createTrip(req.user.id, balanced);
    return res.status(201).json({ trip: saved });
  })
);

router.put(
  '/:id',
  validateBody(saveTripSchema),
  asyncHandler(async (req, res) => {
    const tripId = Number(req.params.id);
    if (!Number.isInteger(tripId) || tripId <= 0) {
      return res.status(400).json({ error: 'Invalid trip ID.' });
    }
    const balanced = enforceBudget(req.validatedBody);
    const updated = await getStore().updateTrip(tripId, req.user.id, balanced);
    if (!updated) {
      return res.status(404).json({ error: 'Trip not found.' });
    }
    return res.json({ trip: updated });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const tripId = Number(req.params.id);
    if (!Number.isInteger(tripId) || tripId <= 0) {
      return res.status(400).json({ error: 'Invalid trip ID.' });
    }
    const deleted = await getStore().deleteTrip(tripId, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Trip not found.' });
    }
    return res.json({ deleted: true, id: tripId });
  })
);

export default router;
