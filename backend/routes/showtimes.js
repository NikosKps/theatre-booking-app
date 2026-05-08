const express = require('express');
const db      = require('../config/db');

const router = express.Router();

// GET /showtimes?showId=X
// Διαθέσιμες ημερομηνίες/ώρες για συγκεκριμένη παράσταση
router.get('/', async (req, res) => {
  const { showId } = req.query;

  if (!showId) return res.status(400).json({ error: 'Απαιτείται showId' });

  try {
    const [rows] = await db.query(
      `SELECT st.*, s.title AS show_title, s.duration
       FROM showtimes st
       JOIN shows s ON st.show_id = s.show_id
       WHERE st.show_id = ?
         AND st.show_date >= CURDATE()
       ORDER BY st.show_date ASC, st.show_time ASC`,
      [showId]
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// GET /showtimes/:id
// Λεπτομέρειες showtime
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT st.*, s.title AS show_title, s.duration, s.age_rating,
              t.name AS theatre_name, t.location AS theatre_location
       FROM showtimes st
       JOIN shows s ON st.show_id = s.show_id
       JOIN theatres t ON s.theatre_id = t.theatre_id
       WHERE st.showtime_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Showtime δεν βρέθηκε' });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

module.exports = router;
