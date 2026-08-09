const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  try {
    const plans = db.getAllPlans();
    res.json(plans);
  } catch (err) {
    console.error('Error fetching plans', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

module.exports = router;
