const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

const healthRoute = require('./routes/health');
const plansRoute = require('./routes/plans');
const sessionsRoute = require('./routes/sessions');
const trainersRoute = require('./routes/trainers');

const app = express();

app.use(express.json());

// Enable CORS for local dev frontend
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ origin: 'http://localhost:5173' }));
}

// API routes
app.use('/api/health', healthRoute);
app.use('/api/plans', plansRoute);
app.use('/api/sessions', sessionsRoute);
app.use('/api/trainers', trainersRoute);

// In production serve static built client and SPA fallback
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));

    app.get('*', (req, res, next) => {
      if (req.method !== 'GET') return next();
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    console.warn('Production static files not found at', distPath);
  }
}

// Export app for tests
module.exports = app;

// If run directly, start server
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server listening on port ${port} (env=${process.env.NODE_ENV || 'development'})`);
  });
}
