const express = require('express');
const db      = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Όλα τα endpoints κρατήσεων απαιτούν αυθεντικοποίηση
router.use(authenticateToken);

// ─────────────────────────────────────────
// POST /reservations
// Δημιουργία νέας κράτησης (υποστηρίζει πολλές θέσεις)
// Body: { showtime_id, seat_ids: [1, 2, ...] }
// ─────────────────────────────────────────
router.post('/', async (req, res) => {
  const { showtime_id, seat_ids } = req.body;
  const user_id = req.user.user_id;

  if (!showtime_id || !seat_ids || !Array.isArray(seat_ids) || seat_ids.length === 0) {
    return res.status(400).json({ error: 'Απαιτούνται showtime_id και seat_ids (array)' });
  }

  // Χρήση transaction για αποτροπή race conditions
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Κλείδωμα γραμμών για έλεγχο διαθεσιμότητας (SELECT ... FOR UPDATE)
    const placeholders = seat_ids.map(() => '?').join(',');
    const [conflicting] = await connection.query(
      `SELECT seat_id FROM reservations
       WHERE showtime_id = ?
         AND seat_id IN (${placeholders})
         AND status = 'confirmed'
       FOR UPDATE`,
      [showtime_id, ...seat_ids]
    );

    if (conflicting.length > 0) {
      await connection.rollback();
      const takenSeats = conflicting.map(r => r.seat_id);
      return res.status(409).json({
        error: 'Μία ή περισσότερες θέσεις δεν είναι διαθέσιμες',
        taken_seats: takenSeats,
      });
    }

    // Δημιουργία κρατήσεων για κάθε θέση
    const insertValues = seat_ids.map(seat_id => [user_id, showtime_id, seat_id]);
    await connection.query(
      'INSERT INTO reservations (user_id, showtime_id, seat_id) VALUES ?',
      [insertValues]
    );

    await connection.commit();

    // Επιστροφή των νέων κρατήσεων
    const [newReservations] = await db.query(
      `SELECT r.*, st.show_date, st.show_time,
              s.title AS show_title, s.duration,
              t.name AS theatre_name,
              se.seat_row, se.seat_number, se.category, se.price
       FROM reservations r
       JOIN showtimes st ON r.showtime_id = st.showtime_id
       JOIN shows s      ON st.show_id = s.show_id
       JOIN theatres t   ON s.theatre_id = t.theatre_id
       JOIN seats se     ON r.seat_id = se.seat_id
       WHERE r.user_id = ? AND r.showtime_id = ? AND r.seat_id IN (${placeholders})
         AND r.status = 'confirmed'`,
      [user_id, showtime_id, ...seat_ids]
    );

    return res.status(201).json({
      message: 'Κράτηση ολοκληρώθηκε επιτυχώς',
      reservations: newReservations,
    });

  } catch (err) {
    await connection.rollback();
    console.error(err);
    // Unique constraint violation
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Κάποια θέση έχει ήδη κρατηθεί' });
    }
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  } finally {
    connection.release();
  }
});

// ─────────────────────────────────────────
// GET /reservations
// Ιστορικό κρατήσεων του συνδεδεμένου χρήστη
// ─────────────────────────────────────────
router.get('/', async (req, res) => {
  const user_id = req.user.user_id;
  const { status } = req.query; // 'confirmed' | 'cancelled'

  let query = `
    SELECT r.*,
           st.show_date, st.show_time,
           s.title AS show_title, s.duration, s.age_rating,
           t.name AS theatre_name, t.location AS theatre_location,
           se.seat_row, se.seat_number, se.category, se.price
    FROM reservations r
    JOIN showtimes st ON r.showtime_id = st.showtime_id
    JOIN shows s      ON st.show_id = s.show_id
    JOIN theatres t   ON s.theatre_id = t.theatre_id
    JOIN seats se     ON r.seat_id = se.seat_id
    WHERE r.user_id = ?
  `;
  const params = [user_id];

  if (status) {
    query += ' AND r.status = ?';
    params.push(status);
  }

  query += ' ORDER BY st.show_date DESC, st.show_time DESC';

  try {
    const [rows] = await db.query(query, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// ─────────────────────────────────────────
// DELETE /reservations/:id
// Ακύρωση κράτησης (μόνο μελλοντικές)
// ─────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  const user_id = req.user.user_id;
  const reservation_id = req.params.id;

  try {
    // Βρες την κράτηση
    const [rows] = await db.query(
      `SELECT r.*, st.show_date, st.show_time
       FROM reservations r
       JOIN showtimes st ON r.showtime_id = st.showtime_id
       WHERE r.reservation_id = ? AND r.user_id = ?`,
      [reservation_id, user_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Κράτηση δεν βρέθηκε' });
    }

    const reservation = rows[0];

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ error: 'Η κράτηση έχει ήδη ακυρωθεί' });
    }

    // Ακύρωση συγκεκριμένων ή όλων των θέσεων
    // Αν έχει seat_ids στο body, ακύρωσε μόνο αυτές, αλλιώς όλες
    const { seat_ids } = req.body || {};

    if (seat_ids && Array.isArray(seat_ids) && seat_ids.length > 0) {
      const placeholders = seat_ids.map(() => '?').join(',');
      await db.query(
        `UPDATE reservations SET status = 'cancelled' 
         WHERE showtime_id = ? AND user_id = ? AND seat_id IN (${placeholders}) AND status = 'confirmed'`,
        [reservation.showtime_id, user_id, ...seat_ids]
      );
    } else {
      await db.query(
        'UPDATE reservations SET status = ? WHERE showtime_id = ? AND user_id = ? AND status = ?',
        ['cancelled', reservation.showtime_id, user_id, 'confirmed']
      );
    }

    return res.json({ message: 'Κράτηση ακυρώθηκε επιτυχώς' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// ─────────────────────────────────────────
// PUT /reservations/:id
// Τροποποίηση κράτησης (αλλαγή θέσης)
// Body: { new_seat_id }
// ─────────────────────────────────────────
router.put('/:id', async (req, res) => {
  const user_id = req.user.user_id;
  const reservation_id = req.params.id;
  const { new_seat_id } = req.body;

  if (!new_seat_id) return res.status(400).json({ error: 'Απαιτείται new_seat_id' });

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // Βρες την υπάρχουσα κράτηση
    const [rows] = await connection.query(
      `SELECT r.*, st.show_date, st.show_time
       FROM reservations r
       JOIN showtimes st ON r.showtime_id = st.showtime_id
       WHERE r.reservation_id = ? AND r.user_id = ? AND r.status = 'confirmed'`,
      [reservation_id, user_id]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Κράτηση δεν βρέθηκε ή ήδη ακυρωμένη' });
    }

    const reservation = rows[0];
    const showDateTime = new Date(`${reservation.show_date}T${reservation.show_time}`);
    if (showDateTime <= new Date()) {
      await connection.rollback();
      return res.status(400).json({ error: 'Δεν μπορείτε να τροποποιήσετε παρελθοντική κράτηση' });
    }

    // Έλεγχος αν η νέα θέση είναι διαθέσιμη
    const [conflicts] = await connection.query(
      `SELECT reservation_id FROM reservations
       WHERE showtime_id = ? AND seat_id = ? AND status = 'confirmed'
       FOR UPDATE`,
      [reservation.showtime_id, new_seat_id]
    );

    if (conflicts.length > 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'Η νέα θέση δεν είναι διαθέσιμη' });
    }

    await connection.query(
      'UPDATE reservations SET seat_id = ? WHERE reservation_id = ?',
      [new_seat_id, reservation_id]
    );

    await connection.commit();
    return res.json({ message: 'Κράτηση τροποποιήθηκε επιτυχώς' });

  } catch (err) {
    await connection.rollback();
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  } finally {
    connection.release();
  }
});

module.exports = router;

// ─────────────────────────────────────────
// DELETE /reservations/cancelled
// Διαγραφή όλων των ακυρωμένων κρατήσεων χρήστη
// ─────────────────────────────────────────
router.delete('/cancelled/all', async (req, res) => {
  const user_id = req.user.user_id;
  try {
    await db.query(
      "DELETE FROM reservations WHERE user_id = ? AND status = 'cancelled'",
      [user_id]
    );
    return res.json({ message: 'Ιστορικό καθαρίστηκε επιτυχώς' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});