const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
require('dotenv').config();

const router = express.Router();

// ─────────────────────────────────────────
// POST /register
// Εγγραφή νέου χρήστη
// ─────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Απαιτούνται name, email και password' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Το password πρέπει να έχει τουλάχιστον 6 χαρακτήρες' });
  }

  try {
    // Έλεγχος αν το email υπάρχει ήδη
    const [existing] = await db.query(
      'SELECT user_id FROM users WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Το email χρησιμοποιείται ήδη' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    const token = generateToken({ user_id: result.insertId, email, role: 'user' });

    return res.status(201).json({
      message: 'Εγγραφή επιτυχής',
      user: { user_id: result.insertId, name, email, role: 'user' },
      token,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// ─────────────────────────────────────────
// POST /login
// Σύνδεση χρήστη - επιστρέφει JWT
// ─────────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Απαιτούνται email και password' });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE email = ?', [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Λάθος email ή password' });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Λάθος email ή password' });
    }

    const token        = generateToken({ user_id: user.user_id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ user_id: user.user_id });

    return res.json({
      message: 'Σύνδεση επιτυχής',
      user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role },
      token,
      refreshToken,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// ─────────────────────────────────────────
// POST /refresh
// Ανανέωση access token με refresh token
// ─────────────────────────────────────────
router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Απαιτείται refresh token' });
  }

  jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Μη έγκυρο refresh token' });
    }

    try {
      const [rows] = await db.query(
        'SELECT user_id, email, role FROM users WHERE user_id = ?', [decoded.user_id]
      );
      if (rows.length === 0) return res.status(403).json({ error: 'Χρήστης δεν βρέθηκε' });

      const user  = rows[0];
      const token = generateToken({ user_id: user.user_id, email: user.email, role: user.role });

      return res.json({ token });
    } catch (err) {
      return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
    }
  });
});

// ─────────────────────────────────────────
// GET /me
// Στοιχεία συνδεδεμένου χρήστη
// ─────────────────────────────────────────
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT user_id, name, email, role, created_at FROM users WHERE user_id = ?',
      [req.user.user_id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Χρήστης δεν βρέθηκε' });
    return res.json(rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Σφάλμα διακομιστή' });
  }
});

// ─── Helpers ───────────────────────────
function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function generateRefreshToken(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
}

module.exports = router;
