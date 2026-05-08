const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware: Ελέγχει αν το request έχει έγκυρο JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Απαιτείται token εξουσιοδότησης' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Μη έγκυρο ή ληγμένο token' });
    }
    req.user = user; // { user_id, email, role }
    next();
  });
};

// Middleware: Ελέγχει αν ο χρήστης είναι admin
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Απαιτούνται δικαιώματα διαχειριστή' });
  }
  next();
};

module.exports = { authenticateToken, requireAdmin };
