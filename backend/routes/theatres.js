const express = require('express');
const db      = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /theatres
// Λίστα όλων των θεάτρων (με προαιρετικό φίλτρο αναζήτησης)
router.get('/', async (req, res) => {
  const { search, location } = req.query;

  let query  = 'SELECT * FROM theatres WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND name LIKE ?';
    params.push(`%${search}%`);
  }
  if (location) {
    query += ' AND location LIKE ?';
    params.push(`%${location}%`);
  }

  query += ' ORDER BY name ASC';

  try {
    const [rows] = await db.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// GET /theatres/:id
// Λεπτομέρειες συγκεκριμένου θεάτρου
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM theatres WHERE theatre_id = ?', [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Θέατρο δεν βρέθηκε' });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

module.exports = router;
