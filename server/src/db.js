const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DEFAULT_DB = './data/db.sqlite';

function ensureDir(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const dbFile = process.env.DATABASE_FILE || DEFAULT_DB;
ensureDir(dbFile);

const schemaPath = path.join(__dirname, '..', 'db', 'schema.sql');
const seedPath = path.join(__dirname, '..', 'db', 'seed.sql');

const dbExisted = fs.existsSync(dbFile);
const db = new Database(dbFile);

// Ensure foreign keys are enforced
try {
  db.pragma('foreign_keys = ON');
} catch (err) {
  console.error('Failed to set PRAGMA foreign_keys = ON', err);
}

if (!dbExisted) {
  // Run schema and then seed
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  if (fs.existsSync(seedPath)) {
    const seed = fs.readFileSync(seedPath, 'utf8');
    db.exec(seed);
  }
}

// Prepared helpers
const getAllPlansStmt = db.prepare('SELECT id, name, price_cents, billing_cycle, benefits, active FROM membership_plans WHERE active=1 ORDER BY id');

const getSessionsBase = `
SELECT
  cs.id as id,
  cs.start_time as start_time,
  cs.end_time as end_time,
  cs.capacity as capacity_override,
  cs.location as location,
  cs.status as status,
  ct.id as class_type_id,
  ct.name as class_type_name,
  ct.duration_minutes as duration_minutes,
  ct.default_capacity as default_capacity,
  u.id as trainer_id,
  u.name as trainer_name,
  u.photo_url as trainer_photo
FROM class_sessions cs
JOIN class_types ct ON ct.id = cs.class_type_id
LEFT JOIN users u ON u.id = cs.trainer_id
WHERE cs.status = 'scheduled'`;

function buildSessionsQuery(filters) {
  const parts = [getSessionsBase];
  const params = {};
  if (filters) {
    if (filters.from) {
      parts.push('AND cs.start_time >= @from');
      params.from = filters.from;
    }
    if (filters.to) {
      parts.push('AND cs.start_time <= @to');
      params.to = filters.to;
    }
    if (filters.class_type_id) {
      parts.push('AND cs.class_type_id = @class_type_id');
      params.class_type_id = filters.class_type_id;
    }
    if (filters.trainer_id) {
      parts.push('AND cs.trainer_id = @trainer_id');
      params.trainer_id = filters.trainer_id;
    }
  }
  parts.push('ORDER BY cs.start_time ASC');
  return { sql: parts.join('\n'), params };
}

function mapSessionRow(row) {
  // compute capacity and spots left
  const capacity = row.capacity_override !== null ? row.capacity_override : row.default_capacity;
  const bookingsCount = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE session_id = ? AND status = 'booked'").get(row.id).c;
  const waitlistCount = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE session_id = ? AND status = 'waitlist'").get(row.id).c;
  const spots_left = capacity - bookingsCount;
  return {
    id: row.id,
    class_type: { id: row.class_type_id, name: row.class_type_name, duration_minutes: row.duration_minutes },
    start_time: row.start_time,
    end_time: row.end_time,
    trainer: row.trainer_id ? { id: row.trainer_id, name: row.trainer_name, photo_url: row.trainer_photo } : null,
    capacity,
    spots_left: spots_left >= 0 ? spots_left : 0,
    status: row.status,
    location: row.location,
    waitlist_count: waitlistCount
  };
}

function getAllPlans() {
  return getAllPlansStmt.all();
}

function getSessions(filters) {
  const { sql, params } = buildSessionsQuery(filters);
  const stmt = db.prepare(sql);
  const rows = stmt.all(params);
  return rows.map(mapSessionRow);
}

function getSessionById(id) {
  const stmt = db.prepare(getSessionsBase + ' AND cs.id = @id');
  const row = stmt.get({ id });
  if (!row) return null;
  const mapped = mapSessionRow(row);
  // booking summary
  const bookings_count = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE session_id = ? AND status = 'booked'").get(id).c;
  const waitlist_count = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE session_id = ? AND status = 'waitlist'").get(id).c;
  mapped.bookings_count = bookings_count;
  mapped.waitlist_count = waitlist_count;
  return mapped;
}

function getTrainers() {
  const stmt = db.prepare(`
    SELECT u.id as id, u.name as name, u.photo_url as photo_url, tp.title as title, tp.specialties as specialties, tp.short_bio as short_bio
    FROM users u
    LEFT JOIN trainer_profiles tp ON tp.user_id = u.id
    WHERE u.role = 'trainer'
    ORDER BY u.name
  `);
  return stmt.all().map(r => ({ id: r.id, name: r.name, photo_url: r.photo_url, title: r.title, specialties: r.specialties, short_bio: r.short_bio }));
}

module.exports = {
  db,
  getAllPlans,
  getSessions,
  getSessionById,
  getTrainers
};
