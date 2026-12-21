import { z } from 'zod';

export function daysBetweenInclusive(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  preferredLanguage: z.enum(['en', 'te', 'hi']).optional().default('en'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const generateTripSchema = z
  .object({
    destination: z.string().trim().min(2, 'Destination is required').max(150),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be YYYY-MM-DD'),
    budget: z.coerce.number().min(2000, 'Budget must be at least ₹2,000').max(10000000),
    travelers: z.coerce.number().int().min(1, 'At least 1 traveler is required').max(20),
    dietaryPreference: z.enum(['veg', 'non-veg', 'both']).optional().default('both'),
    language: z.enum(['en', 'te', 'hi']).optional().default('en'),
    preferences: z.string().trim().max(300).optional().default(''),
  })
  .superRefine((data, ctx) => {
    const days = daysBetweenInclusive(data.startDate, data.endDate);
    if (days < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'End date must be on or after the start date.',
        path: ['endDate'],
      });
    } else if (days > 7) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Trips can be up to 7 days long.',
        path: ['endDate'],
      });
    }
  });

export const parseIntentSchema = z.object({
  transcript: z.string().trim().min(1, 'Please speak or type a request').max(1000),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
  currentForm: z
    .object({
      destination: z.string().optional().default(''),
      startDate: z.string().optional().default(''),
      endDate: z.string().optional().default(''),
      budget: z.union([z.number(), z.string(), z.null()]).optional(),
      travelers: z.union([z.number(), z.string(), z.null()]).optional(),
      dietaryPreference: z.enum(['veg', 'non-veg', 'both']).optional().default('both'),
    })
    .optional(),
  hasActiveTrip: z.boolean().optional().default(false),
});

export const modifyTripSchema = z.object({
  instruction: z.string().trim().min(2, 'Please provide a modification instruction').max(600),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
  trip: z.object({
    title: z.string().optional(),
    destination: z.string().min(1),
    startDate: z.string(),
    endDate: z.string(),
    numDays: z.coerce.number().int().min(1).max(7),
    travelers: z.coerce.number().int().min(1).max(20),
    dietaryPreference: z.enum(['veg', 'non-veg', 'both']).optional().default('both'),
    totalBudget: z.coerce.number().min(1000),
    currency: z.string().optional().default('INR'),
    budgetBreakdown: z.object({
      stay: z.coerce.number(),
      food: z.coerce.number(),
      travel: z.coerce.number(),
      activities: z.coerce.number(),
    }),
    center: z
      .object({
        lat: z.number().nullable().optional(),
        lng: z.number().nullable().optional(),
      })
      .optional(),
    summary: z.string().optional().default(''),
    aiSource: z.string().optional().default('gemini'),
    items: z.array(z.any()),
  }),
});

export const saveTripSchema = z.object({
  title: z.string().trim().min(1).max(200),
  destination: z.string().trim().min(1).max(150),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  numDays: z.coerce.number().int().min(1).max(7),
  travelers: z.coerce.number().int().min(1).max(20),
  totalBudget: z.coerce.number().min(1000),
  currency: z.string().optional().default('INR'),
  budgetBreakdown: z.object({
    stay: z.coerce.number().min(0),
    food: z.coerce.number().min(0),
    travel: z.coerce.number().min(0),
    activities: z.coerce.number().min(0),
  }),
  center: z
    .object({
      lat: z.number().nullable().optional(),
      lng: z.number().nullable().optional(),
    })
    .optional(),
  summary: z.string().optional().default(''),
  aiSource: z.string().optional().default('gemini'),
  items: z.array(
    z.object({
      dayNumber: z.coerce.number().int().min(1).max(7),
      itemType: z.enum(['hotel', 'breakfast', 'lunch', 'dinner', 'attraction', 'transport']),
      sortOrder: z.coerce.number().int().min(0).optional().default(0),
      name: z.string().trim().min(1).max(200),
      description: z.string().optional().default(''),
      address: z.string().optional().default(''),
      lat: z.coerce.number().nullable().optional(),
      lng: z.coerce.number().nullable().optional(),
      rating: z.coerce.number().min(0).max(5).nullable().optional(),
      priceRange: z.string().optional().default(''),
      estimatedCost: z.coerce.number().min(0).optional().default(0),
      timings: z.string().optional().default(''),
      durationMins: z.coerce.number().int().min(0).nullable().optional(),
      dietaryTag: z.enum(['veg', 'non-veg', 'both']).nullable().optional(),
      notes: z.string().optional().default(''),
    })
  ),
});

export const savedPlaceSchema = z.object({
  tripId: z.coerce.number().int().positive().nullable().optional(),
  name: z.string().trim().min(1).max(200),
  category: z.string().trim().max(60).optional().default('attraction'),
  destination: z.string().trim().min(1).max(150),
  address: z.string().optional().default(''),
  lat: z.coerce.number().nullable().optional(),
  lng: z.coerce.number().nullable().optional(),
  rating: z.coerce.number().min(0).max(5).nullable().optional(),
  priceRange: z.string().optional().default(''),
  timings: z.string().optional().default(''),
  notes: z.string().optional().default(''),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: result.error.issues[0]?.message || 'Validation failed',
        details: result.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    req.validatedBody = result.data;
    return next();
  };
}
