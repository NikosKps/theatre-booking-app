const express      = require('express');
const cors         = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ──────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ─────────────────────────────
app.use('/auth',         require('./routes/auth'));
app.use('/theatres',     require('./routes/theatres'));
app.use('/shows',        require('./routes/shows'));
app.use('/showtimes',    require('./routes/showtimes'));
app.use('/seats',        require('./routes/seats'));
app.use('/reservations', require('./routes/reservations'));

// Alias για /user/reservations (απαίτηση εκφώνησης)
app.use('/user/reservations', require('./routes/reservations'));

// ─── Health check ────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Theatre Booking API is running 🎭' });
});

// ─── 404 handler ────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} δεν βρέθηκε` });
});

// ─── Global error handler ────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Εσωτερικό σφάλμα διακομιστή' });
});

// ─── Start server ────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🎭 Theatre API listening on http://localhost:${PORT}`);
});
