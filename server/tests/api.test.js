const { test, before, after } = require('node:test');
const assert = require('assert');
const supertest = require('supertest');
const path = require('path');
const fs = require('fs');
const os = require('os');

let app;
let dbFile;

before(() => {
  // Use a temp DB so tests do not affect local development DB
  dbFile = path.join(os.tmpdir(), `gym_test_db_${Date.now()}.sqlite`);
  process.env.DATABASE_FILE = dbFile;
  process.env.NODE_ENV = 'test';
  // require app after setting env var
  app = require('../src/index');
});

after(() => {
  try {
    if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
  } catch (err) {
    // ignore
  }
});

test('GET /api/health returns ok', async () => {
  const res = await supertest(app).get('/api/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: 'ok' });
});

test('GET /api/plans returns plans array with expected fields', async () => {
  const res = await supertest(app).get('/api/plans');
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length > 0, 'seeded plans expected');
  const p = res.body[0];
  assert.ok('id' in p && 'name' in p && 'price_cents' in p && 'billing_cycle' in p);
});

test('GET /api/sessions returns upcoming sessions with expected shape', async () => {
  const res = await supertest(app).get('/api/sessions');
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length > 0, 'seeded sessions expected');
  const s = res.body[0];
  assert.ok('id' in s && 'class_type' in s && 'start_time' in s && 'spots_left' in s);
});
