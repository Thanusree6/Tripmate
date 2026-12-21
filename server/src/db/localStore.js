import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'local-db.json');

const EMPTY_DB = {
  counters: { users: 1, trips: 1, items: 1, savedPlaces: 1 },
  users: [],
  trips: [],
  itineraryItems: [],
  savedPlaces: [],
};

let writeChain = Promise.resolve();

async function readDb() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return structuredClone(EMPTY_DB);
    }
    throw err;
  }
}

async function writeDb(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function withLock(fn) {
  const next = writeChain.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  writeChain = next.catch(() => {});
  return next;
}

export const localStore = {
  mode: 'local',

  async ping() {
    await readDb();
    return true;
  },

  async findUserByEmail(email) {
    const db = await readDb();
    return db.users.find((u) => u.email === email.toLowerCase()) || null;
  },

  async findUserById(id) {
    const db = await readDb();
    const u = db.users.find((user) => user.id === Number(id));
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      preferredLanguage: u.preferred_language,
      createdAt: u.created_at,
    };
  },

  async createUser({ name, email, passwordHash, preferredLanguage = 'en' }) {
    return withLock((db) => {
      const id = db.counters.users++;
      const now = new Date().toISOString();
      const user = {
        id,
        name,
        email: email.toLowerCase(),
        password_hash: passwordHash,
        preferred_language: preferredLanguage,
        created_at: now,
      };
      db.users.push(user);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferred_language,
        createdAt: user.created_at,
      };
    });
  },

  async listTripsByUser(userId) {
    const db = await readDb();
    return db.trips
      .filter((t) => t.userId === Number(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((t) => ({
        ...t,
        items: db.itineraryItems
          .filter((item) => item.tripId === t.id)
          .sort((a, b) => a.dayNumber - b.dayNumber || a.sortOrder - b.sortOrder),
      }));
  },

  async getTripById(tripId, userId) {
    const db = await readDb();
    const trip = db.trips.find((t) => t.id === Number(tripId) && t.userId === Number(userId));
    if (!trip) return null;
    return {
      ...trip,
      items: db.itineraryItems
        .filter((item) => item.tripId === trip.id)
        .sort((a, b) => a.dayNumber - b.dayNumber || a.sortOrder - b.sortOrder),
    };
  },

  async createTrip(userId, trip) {
    return withLock((db) => {
      const tripId = db.counters.trips++;
      const now = new Date().toISOString();
      const record = {
        id: tripId,
        userId: Number(userId),
        title: trip.title,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        numDays: Number(trip.numDays),
        travelers: Number(trip.travelers),
        dietaryPreference: trip.dietaryPreference || 'both',
        totalBudget: Number(trip.totalBudget),
        currency: trip.currency || 'INR',
        budgetBreakdown: {
          stay: Number(trip.budgetBreakdown?.stay ?? 0),
          food: Number(trip.budgetBreakdown?.food ?? 0),
          travel: Number(trip.budgetBreakdown?.travel ?? 0),
          activities: Number(trip.budgetBreakdown?.activities ?? 0),
        },
        center: {
          lat: trip.center?.lat ?? null,
          lng: trip.center?.lng ?? null,
        },
        summary: trip.summary || '',
        aiSource: trip.aiSource || 'gemini',
        createdAt: now,
        updatedAt: now,
      };
      db.trips.push(record);

      const items = (trip.items || []).map((item) => ({
        id: db.counters.items++,
        tripId,
        dayNumber: Number(item.dayNumber),
        itemType: item.itemType,
        sortOrder: Number(item.sortOrder ?? 0),
        name: item.name,
        description: item.description || '',
        address: item.address || '',
        lat: item.lat ?? null,
        lng: item.lng ?? null,
        rating: item.rating ?? null,
        priceRange: item.priceRange || '',
        estimatedCost: Number(item.estimatedCost ?? 0),
        timings: item.timings || '',
        durationMins: item.durationMins ?? null,
        dietaryTag: item.dietaryTag || null,
        notes: item.notes || '',
      }));
      db.itineraryItems.push(...items);

      return { ...record, items };
    });
  },

  async updateTrip(tripId, userId, trip) {
    return withLock((db) => {
      const idx = db.trips.findIndex(
        (t) => t.id === Number(tripId) && t.userId === Number(userId)
      );
      if (idx === -1) return null;

      const updated = {
        ...db.trips[idx],
        title: trip.title,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate,
        numDays: Number(trip.numDays),
        travelers: Number(trip.travelers),
        dietaryPreference: trip.dietaryPreference || 'both',
        totalBudget: Number(trip.totalBudget),
        currency: trip.currency || 'INR',
        budgetBreakdown: {
          stay: Number(trip.budgetBreakdown?.stay ?? 0),
          food: Number(trip.budgetBreakdown?.food ?? 0),
          travel: Number(trip.budgetBreakdown?.travel ?? 0),
          activities: Number(trip.budgetBreakdown?.activities ?? 0),
        },
        center: {
          lat: trip.center?.lat ?? null,
          lng: trip.center?.lng ?? null,
        },
        summary: trip.summary || '',
        aiSource: trip.aiSource || db.trips[idx].aiSource,
        updatedAt: new Date().toISOString(),
      };
      db.trips[idx] = updated;

      let items;
      if (Array.isArray(trip.items)) {
        db.itineraryItems = db.itineraryItems.filter((item) => item.tripId !== Number(tripId));
        items = trip.items.map((item) => ({
          id: db.counters.items++,
          tripId: Number(tripId),
          dayNumber: Number(item.dayNumber),
          itemType: item.itemType,
          sortOrder: Number(item.sortOrder ?? 0),
          name: item.name,
          description: item.description || '',
          address: item.address || '',
          lat: item.lat ?? null,
          lng: item.lng ?? null,
          rating: item.rating ?? null,
          priceRange: item.priceRange || '',
          estimatedCost: Number(item.estimatedCost ?? 0),
          timings: item.timings || '',
          durationMins: item.durationMins ?? null,
          notes: item.notes || '',
        }));
        db.itineraryItems.push(...items);
      } else {
        items = db.itineraryItems
          .filter((item) => item.tripId === Number(tripId))
          .sort((a, b) => a.dayNumber - b.dayNumber || a.sortOrder - b.sortOrder);
      }

      return { ...updated, items };
    });
  },

  async deleteTrip(tripId, userId) {
    return withLock((db) => {
      const idx = db.trips.findIndex(
        (t) => t.id === Number(tripId) && t.userId === Number(userId)
      );
      if (idx === -1) return false;
      db.trips.splice(idx, 1);
      db.itineraryItems = db.itineraryItems.filter((i) => i.tripId !== Number(tripId));
      return true;
    });
  },

  async listSavedPlaces(userId) {
    const db = await readDb();
    return db.savedPlaces
      .filter((p) => p.userId === Number(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createSavedPlace(userId, place) {
    return withLock((db) => {
      const record = {
        id: db.counters.savedPlaces++,
        userId: Number(userId),
        tripId: place.tripId ? Number(place.tripId) : null,
        name: place.name,
        category: place.category || 'attraction',
        destination: place.destination,
        address: place.address || '',
        lat: place.lat ?? null,
        lng: place.lng ?? null,
        rating: place.rating ?? null,
        priceRange: place.priceRange || '',
        timings: place.timings || '',
        notes: place.notes || '',
        createdAt: new Date().toISOString(),
      };
      db.savedPlaces.push(record);
      return record;
    });
  },

  async deleteSavedPlace(placeId, userId) {
    return withLock((db) => {
      const idx = db.savedPlaces.findIndex(
        (p) => p.id === Number(placeId) && p.userId === Number(userId)
      );
      if (idx === -1) return false;
      db.savedPlaces.splice(idx, 1);
      return true;
    });
  },

  async close() {
    return true;
  },
};
