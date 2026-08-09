const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const trainers = db.getTrainers();
    res.json(trainers);
  } catch (err) {
    console.error('Error fetching trainers', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

module.exports = router;
