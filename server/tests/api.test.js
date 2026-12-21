import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Run integration tests against isolated local JSON store
process.env.DB_MODE = 'local';
process.env.GEMINI_API_KEY = '';
process.env.JWT_SECRET = 'test-secret-tripmate';

const { initStore, getStore } = await import('../src/db/index.js');
const { createApp } = await import('../src/app.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localDbPath = path.resolve(__dirname, '../data/local-db.json');

let server;
let baseUrl;
let token;
let tripId;
let generatedTrip;

before(async () => {
  await fs.rm(localDbPath, { force: true });
  await initStore();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await getStore().close();
  await fs.rm(localDbPath, { force: true });
});

async function api(route, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('health endpoint returns ok and modes', async () => {
  const { status, data } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
  assert.equal(data.dbMode, 'local');
  assert.equal(data.aiMode, 'demo');
});

test('auth register, duplicate check, login, and /me', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'password123',
      preferredLanguage: 'en',
    },
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.email, 'ananya@example.com');

  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'password123',
    },
  });
  assert.equal(dup.status, 409);

  const login = await api('/api/auth/login', {
    method: 'POST',
    body: { email: 'ananya@example.com', password: 'password123' },
  });
  assert.equal(login.status, 200);
  token = login.data.token;

  const me = await api('/api/auth/me', { auth: true });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.name, 'Ananya');
});

test('AI parse-intent extracts English, Telugu, and Hindi requests', async () => {
  const en = await api('/api/ai/parse-intent', {
    method: 'POST',
    body: {
      transcript: 'Plan 5 days in Goa under 30,000 from Jan 10 for 2 people pure veg',
      language: 'en',
    },
  });
  assert.equal(en.status, 200);
  assert.equal(en.data.extracted.destination, 'Goa');
  assert.equal(en.data.extracted.budget, 30000);
  assert.equal(en.data.extracted.travelers, 2);
  assert.equal(en.data.extracted.dietaryPreference, 'veg');
  assert.ok(en.data.extracted.startDate.endsWith('-01-10'));
  assert.ok(en.data.extracted.endDate.endsWith('-01-14'));
  assert.equal(en.data.action, 'generate');

  const te = await api('/api/ai/parse-intent', {
    method: 'POST',
    body: {
      transcript: 'గోవా కోసం 3 రోజులు 20000 బడ్జెట్‌లో ప్లాన్ చేయి',
      language: 'te',
    },
  });
  assert.equal(te.status, 200);
  assert.equal(te.data.extracted.destination, 'Goa');
  assert.equal(te.data.extracted.budget, 20000);
  assert.ok(te.data.missingFields.includes('travelers'));
  assert.ok(te.data.followUpQuestion.length > 5);

  const hi = await api('/api/ai/parse-intent', {
    method: 'POST',
    body: {
      transcript: 'जयपुर के लिए 4 दिन 25000 में 2 लोग',
      language: 'hi',
    },
  });
  assert.equal(hi.status, 200);
  assert.equal(hi.data.extracted.destination, 'Jaipur');
  assert.equal(hi.data.extracted.budget, 25000);
  assert.equal(hi.data.extracted.travelers, 2);
});

test('AI generate validates max 7 days and keeps total within budget', async () => {
  const tooLong = await api('/api/ai/generate', {
    method: 'POST',
    body: {
      destination: 'Goa',
      startDate: '2027-01-10',
      endDate: '2027-01-20',
      budget: 30000,
      travelers: 2,
    },
  });
  assert.equal(tooLong.status, 400);

  const genVeg = await api('/api/ai/generate', {
    method: 'POST',
    body: {
      destination: 'Goa',
      startDate: '2027-01-10',
      endDate: '2027-01-12',
      budget: 25000,
      travelers: 2,
      dietaryPreference: 'veg',
    },
  });
  assert.equal(genVeg.status, 200);
  assert.equal(genVeg.data.trip.dietaryPreference, 'veg');
  const vegMeals = genVeg.data.trip.items.filter((i) =>
    ['breakfast', 'lunch', 'dinner'].includes(i.itemType)
  );
  assert.ok(vegMeals.every((m) => m.dietaryTag === 'veg'));

  const gen = await api('/api/ai/generate', {
    method: 'POST',
    body: {
      destination: 'Goa',
      startDate: '2027-01-10',
      endDate: '2027-01-14',
      budget: 30000,
      travelers: 2,
      dietaryPreference: 'non-veg',
    },
  });
  assert.equal(gen.status, 200);
  generatedTrip = gen.data.trip;
  assert.equal(generatedTrip.dietaryPreference, 'non-veg');
  assert.equal(generatedTrip.numDays, 5);
  const { stay, food, travel, activities } = generatedTrip.budgetBreakdown;
  const total = stay + food + travel + activities;
  assert.ok(total <= 30000, `Expected total (${total}) <= 30000`);
  assert.ok(generatedTrip.items.some((i) => i.itemType === 'hotel'));
  assert.ok(generatedTrip.items.some((i) => i.itemType === 'breakfast'));
  assert.ok(generatedTrip.items.some((i) => i.itemType === 'lunch'));
  assert.ok(generatedTrip.items.some((i) => i.itemType === 'dinner'));
  assert.ok(generatedTrip.items.some((i) => i.itemType === 'attraction'));
});

test('AI modify replaces day 2 hotel and adds beach on day 3', async () => {
  const oldDay2Hotel = generatedTrip.items.find(
    (i) => i.dayNumber === 2 && i.itemType === 'hotel'
  );
  const mod1 = await api('/api/ai/modify', {
    method: 'POST',
    body: {
      instruction: 'Replace day 2 hotel with a cheaper one',
      language: 'en',
      trip: generatedTrip,
    },
  });
  assert.equal(mod1.status, 200);
  const newDay2Hotel = mod1.data.trip.items.find(
    (i) => i.dayNumber === 2 && i.itemType === 'hotel'
  );
  assert.ok(newDay2Hotel.estimatedCost <= oldDay2Hotel.estimatedCost);

  const day3CountBefore = mod1.data.trip.items.filter(
    (i) => i.dayNumber === 3 && i.itemType === 'attraction'
  ).length;
  const mod2 = await api('/api/ai/modify', {
    method: 'POST',
    body: {
      instruction: 'Add a beach on day 3',
      language: 'en',
      trip: mod1.data.trip,
    },
  });
  assert.equal(mod2.status, 200);
  const day3CountAfter = mod2.data.trip.items.filter(
    (i) => i.dayNumber === 3 && i.itemType === 'attraction'
  ).length;
  assert.equal(day3CountAfter, day3CountBefore + 1);
  generatedTrip = mod2.data.trip;
});

test('trips CRUD and saved places require auth and persist cleanly', async () => {
  const unauth = await api('/api/trips');
  assert.equal(unauth.status, 401);

  const created = await api('/api/trips', {
    method: 'POST',
    auth: true,
    body: generatedTrip,
  });
  assert.equal(created.status, 201);
  tripId = created.data.trip.id;

  const list = await api('/api/trips', { auth: true });
  assert.equal(list.status, 200);
  assert.equal(list.data.trips.length, 1);

  const updated = await api(`/api/trips/${tripId}`, {
    method: 'PUT',
    auth: true,
    body: { ...generatedTrip, title: 'My Updated Goa Trip' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.trip.title, 'My Updated Goa Trip');

  const savedPlace = await api('/api/places', {
    method: 'POST',
    auth: true,
    body: {
      tripId,
      name: 'Fort Aguada',
      category: 'attraction',
      destination: 'Goa',
      lat: 15.492,
      lng: 73.7736,
      rating: 4.5,
      priceRange: '₹50',
      timings: '9:30 AM – 6:00 PM',
    },
  });
  assert.equal(savedPlace.status, 201);

  const placesList = await api('/api/places', { auth: true });
  assert.equal(placesList.status, 200);
  assert.equal(placesList.data.places.length, 1);

  const delPlace = await api(`/api/places/${savedPlace.data.place.id}`, {
    method: 'DELETE',
    auth: true,
  });
  assert.equal(delPlace.status, 200);

  const delTrip = await api(`/api/trips/${tripId}`, {
    method: 'DELETE',
    auth: true,
  });
  assert.equal(delTrip.status, 200);
});
