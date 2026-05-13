const jwt = require('jsonwebtoken');

// Ensure you have a secret key. In production, this should be in .env
const JWT_SECRET = process.env.JWT_SECRET || 'puntoco_secret_key_123';

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(403).json({ error: 'No se proporcionó un token de autorización' });
  }

  const token = authHeader.split(' ')[1]; // Format: "Bearer <token>"
  if (!token) {
    return res.status(403).json({ error: 'Formato de token inválido' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido o expirado' });
    }
    req.user = decoded;
    next();
  });
}

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email }, 
    JWT_SECRET, 
    { expiresIn: '24h' }
  );
}

module.exports = { verifyToken, generateToken, JWT_SECRET };
