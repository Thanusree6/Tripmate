import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      decimalNumbers: true,
    });
  }
  return pool;
}

function mapItemRow(row) {
  return {
    id: row.id,
    tripId: row.trip_id,
    dayNumber: row.day_number,
    itemType: row.item_type,
    sortOrder: row.sort_order,
    name: row.name,
    description: row.description || '',
    address: row.address || '',
    lat: row.lat !== null ? Number(row.lat) : null,
    lng: row.lng !== null ? Number(row.lng) : null,
    rating: row.rating !== null ? Number(row.rating) : null,
    priceRange: row.price_range || '',
    estimatedCost: Number(row.estimated_cost || 0),
    timings: row.timings || '',
    durationMins: row.duration_mins !== null ? Number(row.duration_mins) : null,
    dietaryTag: row.dietary_tag || null,
    notes: row.notes || '',
  };
}

function formatDate(val) {
  if (!val) return '';
  if (typeof val === 'string') return val.slice(0, 10);
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val);
}

function mapTripRow(row, items = []) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    destination: row.destination,
    startDate: formatDate(row.start_date),
    endDate: formatDate(row.end_date),
    numDays: Number(row.num_days),
    travelers: Number(row.travelers),
    dietaryPreference: row.dietary_preference || 'both',
    totalBudget: Number(row.total_budget),
    currency: row.currency || 'INR',
    budgetBreakdown: {
      stay: Number(row.budget_stay || 0),
      food: Number(row.budget_food || 0),
      travel: Number(row.budget_travel || 0),
      activities: Number(row.budget_activities || 0),
    },
    center: {
      lat: row.center_lat !== null ? Number(row.center_lat) : null,
      lng: row.center_lng !== null ? Number(row.center_lng) : null,
    },
    summary: row.summary || '',
    aiSource: row.ai_source || 'gemini',
    items,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSavedPlaceRow(row) {
  return {
    id: row.id,
    userId: row.user_id,
    tripId: row.trip_id,
    name: row.name,
    category: row.category,
    destination: row.destination,
    address: row.address || '',
    lat: row.lat !== null ? Number(row.lat) : null,
    lng: row.lng !== null ? Number(row.lng) : null,
    rating: row.rating !== null ? Number(row.rating) : null,
    priceRange: row.price_range || '',
    timings: row.timings || '',
    notes: row.notes || '',
    createdAt: row.created_at,
  };
}

export const mysqlStore = {
  mode: 'mysql',

  async ping() {
    const p = getPool();
    await p.query('SELECT 1');
    return true;
  },

  async findUserByEmail(email) {
    const [rows] = await getPool().execute(
      'SELECT id, name, email, password_hash, preferred_language, created_at FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase()]
    );
    return rows[0] || null;
  },

  async findUserById(id) {
    const [rows] = await getPool().execute(
      'SELECT id, name, email, preferred_language, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    if (!rows[0]) return null;
    const u = rows[0];
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      preferredLanguage: u.preferred_language,
      createdAt: u.created_at,
    };
  },

  async createUser({ name, email, passwordHash, preferredLanguage = 'en' }) {
    const [result] = await getPool().execute(
      'INSERT INTO users (name, email, password_hash, preferred_language) VALUES (?, ?, ?, ?)',
      [name, email.toLowerCase(), passwordHash, preferredLanguage]
    );
    return this.findUserById(result.insertId);
  },

  async listTripsByUser(userId) {
    const [tripRows] = await getPool().execute(
      'SELECT * FROM trips WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    if (tripRows.length === 0) return [];

    const ids = tripRows.map((t) => t.id);
    const placeholders = ids.map(() => '?').join(',');
    const [itemRows] = await getPool().execute(
      `SELECT * FROM itinerary_items WHERE trip_id IN (${placeholders}) ORDER BY day_number ASC, sort_order ASC`,
      ids
    );
    const byTrip = new Map();
    for (const row of itemRows) {
      const list = byTrip.get(row.trip_id) || [];
      list.push(mapItemRow(row));
      byTrip.set(row.trip_id, list);
    }
    return tripRows.map((t) => mapTripRow(t, byTrip.get(t.id) || []));
  },

  async getTripById(tripId, userId) {
    const [tripRows] = await getPool().execute(
      'SELECT * FROM trips WHERE id = ? AND user_id = ? LIMIT 1',
      [tripId, userId]
    );
    if (!tripRows[0]) return null;
    const [itemRows] = await getPool().execute(
      'SELECT * FROM itinerary_items WHERE trip_id = ? ORDER BY day_number ASC, sort_order ASC',
      [tripId]
    );
    return mapTripRow(tripRows[0], itemRows.map(mapItemRow));
  },

  async createTrip(userId, trip) {
    const conn = await getPool().getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO trips (
          user_id, title, destination, start_date, end_date, num_days, travelers, dietary_preference,
          total_budget, currency, budget_stay, budget_food, budget_travel, budget_activities,
          center_lat, center_lng, summary, ai_source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          trip.title,
          trip.destination,
          trip.startDate,
          trip.endDate,
          trip.numDays,
          trip.travelers,
          trip.dietaryPreference || 'both',
          trip.totalBudget,
          trip.currency || 'INR',
          trip.budgetBreakdown?.stay ?? 0,
          trip.budgetBreakdown?.food ?? 0,
          trip.budgetBreakdown?.travel ?? 0,
          trip.budgetBreakdown?.activities ?? 0,
          trip.center?.lat ?? null,
          trip.center?.lng ?? null,
          trip.summary || '',
          trip.aiSource || 'gemini',
        ]
      );
      const tripId = result.insertId;
      if (Array.isArray(trip.items) && trip.items.length > 0) {
        for (const item of trip.items) {
          await conn.execute(
            `INSERT INTO itinerary_items (
              trip_id, day_number, item_type, sort_order, name, description,
              address, lat, lng, rating, price_range, estimated_cost, timings, duration_mins, dietary_tag, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              tripId,
              item.dayNumber,
              item.itemType,
              item.sortOrder ?? 0,
              item.name,
              item.description || '',
              item.address || '',
              item.lat ?? null,
              item.lng ?? null,
              item.rating ?? null,
              item.priceRange || '',
              item.estimatedCost ?? 0,
              item.timings || '',
              item.durationMins ?? null,
              item.dietaryTag || null,
              item.notes || '',
            ]
          );
        }
      }
      await conn.commit();
      return this.getTripById(tripId, userId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateTrip(tripId, userId, trip) {
    const conn = await getPool().getConnection();
    try {
      await conn.beginTransaction();
      const [check] = await conn.execute(
        'SELECT id FROM trips WHERE id = ? AND user_id = ? LIMIT 1',
        [tripId, userId]
      );
      if (!check[0]) {
        await conn.rollback();
        return null;
      }

      await conn.execute(
        `UPDATE trips SET
          title = ?, destination = ?, start_date = ?, end_date = ?, num_days = ?,
          travelers = ?, dietary_preference = ?, total_budget = ?, currency = ?,
          budget_stay = ?, budget_food = ?, budget_travel = ?, budget_activities = ?,
          center_lat = ?, center_lng = ?, summary = ?, ai_source = ?
        WHERE id = ? AND user_id = ?`,
        [
          trip.title,
          trip.destination,
          trip.startDate,
          trip.endDate,
          trip.numDays,
          trip.travelers,
          trip.dietaryPreference || 'both',
          trip.totalBudget,
          trip.currency || 'INR',
          trip.budgetBreakdown?.stay ?? 0,
          trip.budgetBreakdown?.food ?? 0,
          trip.budgetBreakdown?.travel ?? 0,
          trip.budgetBreakdown?.activities ?? 0,
          trip.center?.lat ?? null,
          trip.center?.lng ?? null,
          trip.summary || '',
          trip.aiSource || 'gemini',
          tripId,
          userId,
        ]
      );

      if (Array.isArray(trip.items)) {
        await conn.execute('DELETE FROM itinerary_items WHERE trip_id = ?', [tripId]);
        for (const item of trip.items) {
          await conn.execute(
            `INSERT INTO itinerary_items (
              trip_id, day_number, item_type, sort_order, name, description,
              address, lat, lng, rating, price_range, estimated_cost, timings, duration_mins, dietary_tag, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              tripId,
              item.dayNumber,
              item.itemType,
              item.sortOrder ?? 0,
              item.name,
              item.description || '',
              item.address || '',
              item.lat ?? null,
              item.lng ?? null,
              item.rating ?? null,
              item.priceRange || '',
              item.estimatedCost ?? 0,
              item.timings || '',
              item.durationMins ?? null,
              item.dietaryTag || null,
              item.notes || '',
            ]
          );
        }
      }
      await conn.commit();
      return this.getTripById(tripId, userId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async deleteTrip(tripId, userId) {
    const [result] = await getPool().execute(
      'DELETE FROM trips WHERE id = ? AND user_id = ?',
      [tripId, userId]
    );
    return result.affectedRows > 0;
  },

  async listSavedPlaces(userId) {
    const [rows] = await getPool().execute(
      'SELECT * FROM saved_places WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows.map(mapSavedPlaceRow);
  },

  async createSavedPlace(userId, place) {
    const [result] = await getPool().execute(
      `INSERT INTO saved_places (
        user_id, trip_id, name, category, destination, address, lat, lng, rating, price_range, timings, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        place.tripId || null,
        place.name,
        place.category || 'attraction',
        place.destination,
        place.address || '',
        place.lat ?? null,
        place.lng ?? null,
        place.rating ?? null,
        place.priceRange || '',
        place.timings || '',
        place.notes || '',
      ]
    );
    const [rows] = await getPool().execute('SELECT * FROM saved_places WHERE id = ?', [
      result.insertId,
    ]);
    return mapSavedPlaceRow(rows[0]);
  },

  async deleteSavedPlace(placeId, userId) {
    const [result] = await getPool().execute(
      'DELETE FROM saved_places WHERE id = ? AND user_id = ?',
      [placeId, userId]
    );
    return result.affectedRows > 0;
  },

  async close() {
    if (pool) {
      await pool.end();
      pool = null;
    }
  },
};
