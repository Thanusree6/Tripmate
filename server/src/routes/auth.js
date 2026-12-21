import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getStore } from '../db/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { loginSchema, registerSchema, validateBody } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, preferredLanguage } = req.validatedBody;
    const store = getStore();
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({ name, email, passwordHash, preferredLanguage });
    const token = signToken(user);
    return res.status(201).json({ user, token });
  })
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.validatedBody;
    const store = getStore();
    const userRow = await store.findUserByEmail(email);
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      preferredLanguage: userRow.preferred_language,
      createdAt: userRow.created_at,
    };
    const token = signToken(user);
    return res.json({ user, token });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const store = getStore();
    const user = await store.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user });
  })
);

export default router;
