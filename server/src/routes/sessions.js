const express = require('express');
const router = express.Router();
const db = require('../db');
const { sanitizeInt } = require('../validation');

router.get('/', (req, res) => {
  try {
    const filters = {};
    if (req.query.from) filters.from = req.query.from;
    if (req.query.to) filters.to = req.query.to;
    if (req.query.class_type_id) filters.class_type_id = sanitizeInt(req.query.class_type_id);
    if (req.query.trainer_id) filters.trainer_id = sanitizeInt(req.query.trainer_id);
    const sessions = db.getSessions(filters);
    res.json(sessions);
  } catch (err) {
    console.error('Error fetching sessions', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const id = sanitizeInt(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid id' });
    const session = db.getSessionById(id);
    if (!session) return res.status(404).json({ error: 'Not found' });
    res.json({ session, bookings_count: session.bookings_count, spots_left: session.spots_left, waitlist_count: session.waitlist_count });
  } catch (err) {
    console.error('Error fetching session', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

module.exports = router;
