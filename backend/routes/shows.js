const express = require('express');
const db      = require('../config/db');

const router = express.Router();

// GET /shows
// Λίστα παραστάσεων με φίλτρα: theatreId, title, date
router.get('/', async (req, res) => {
  const { theatreId, title, date } = req.query;

  let query = `
    SELECT s.*, t.name AS theatre_name, t.location AS theatre_location
    FROM shows s
    JOIN theatres t ON s.theatre_id = t.theatre_id
    WHERE 1=1
  `;
  const params = [];

  if (theatreId) {
    query += ' AND s.theatre_id = ?';
    params.push(theatreId);
  }
  if (title) {
    query += ' AND s.title LIKE ?';
    params.push(`%${title}%`);
  }
  if (date) {
    // Παραστάσεις που έχουν showtime σε αυτή την ημερομηνία
    query += ` AND s.show_id IN (
      SELECT DISTINCT show_id FROM showtimes WHERE show_date = ?
    )`;
    params.push(date);
  }

  query += ' ORDER BY s.title ASC';

  try {
    const [rows] = await db.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// GET /shows/:id
// Λεπτομέρειες παράστασης
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, t.name AS theatre_name, t.location AS theatre_location
       FROM shows s
       JOIN theatres t ON s.theatre_id = t.theatre_id
       WHERE s.show_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Παράσταση δεν βρέθηκε' });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

module.exports = router;
