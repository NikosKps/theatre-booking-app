const express = require('express');
const db      = require('../config/db');

const router = express.Router();

// GET /seats?showtimeId=X&category=standard
// Διαθεσιμότητα θέσεων για συγκεκριμένο showtime
router.get('/', async (req, res) => {
  const { showtimeId, category } = req.query;

  if (!showtimeId) return res.status(400).json({ error: 'Απαιτείται showtimeId' });

  try {
    // Βρες το theatre_id μέσω showtime → show → theatre
    const [showtimeRows] = await db.query(
      `SELECT s.theatre_id FROM showtimes st
       JOIN shows s ON st.show_id = s.show_id
       WHERE st.showtime_id = ?`,
      [showtimeId]
    );
    if (showtimeRows.length === 0) return res.status(404).json({ error: 'Showtime δεν βρέθηκε' });

    const { theatre_id } = showtimeRows[0];

    let query = `
      SELECT
        se.*,
        CASE WHEN r.reservation_id IS NOT NULL THEN 'reserved' ELSE 'available' END AS availability
      FROM seats se
      LEFT JOIN reservations r
        ON r.seat_id = se.seat_id
        AND r.showtime_id = ?
        AND r.status = 'confirmed'
      WHERE se.theatre_id = ?
    `;
    const params = [showtimeId, theatre_id];

    if (category) {
      query += ' AND se.category = ?';
      params.push(category);
    }

    query += ' ORDER BY se.seat_row ASC, se.seat_number ASC';

    const [seats] = await db.query(query, params);
    return res.json(seats);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

module.exports = router;
