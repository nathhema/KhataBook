import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import { createPool } from 'mysql2/promise';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Database pool
const pool = createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mini_khata_book',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'mini-khata-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

// Initialize tables if not exist
async function initDb() {
  const createUsers = `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
  )`;

  const createCustomers = `CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    address VARCHAR(255),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
  )`;

  const createTransactions = `CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customerId INT NOT NULL,
    type ENUM('credit','payment') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATETIME NOT NULL,
    FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE CASCADE
  )`;

  const conn = await pool.getConnection();
  try {
    await conn.query(createUsers);
    await conn.query(createCustomers);
    await conn.query(createTransactions);
  } finally {
    conn.release();
  }
}

function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.status(401).json({ message: 'Unauthorized' });
}

// Auth routes
app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(400).json({ message: 'Email already registered' });
    const [result] = await pool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, password]);
    req.session.user = { id: result.insertId, name, email };
    res.json({ id: result.insertId, name, email });
  } catch (e) {
    res.status(500).json({ message: 'Server error', error: String(e) });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing fields' });
  try {
    const [rows] = await pool.query('SELECT id, name, email FROM users WHERE email = ? AND password = ?', [email, password]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    req.session.user = user;
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: 'Server error', error: String(e) });
  }
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ message: 'Logged out' });
  });
});

// Customers
app.get('/customers', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE userId = ? ORDER BY id DESC', [req.session.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

app.post('/customers', requireAuth, async (req, res) => {
  const { name, phone, address } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  try {
    const [result] = await pool.query('INSERT INTO customers (userId, name, phone, address) VALUES (?, ?, ?, ?)', [req.session.user.id, name, phone || '', address || '']);
    res.json({ id: result.insertId, userId: req.session.user.id, name, phone, address });
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

app.put('/customers/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { name, phone, address } = req.body;
  try {
    await pool.query('UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ? AND userId = ?', [name, phone, address, id, req.session.user.id]);
    res.json({ id: Number(id), name, phone, address });
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

app.delete('/customers/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM customers WHERE id = ? AND userId = ?', [id, req.session.user.id]);
    res.json({ id: Number(id) });
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

// Transactions
app.get('/transactions/:customerId', requireAuth, async (req, res) => {
  const { customerId } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM transactions WHERE customerId = ? ORDER BY date DESC, id DESC', [customerId]);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

app.post('/transactions', requireAuth, async (req, res) => {
  const { customerId, type, amount, date } = req.body;
  if (!customerId || !type || !amount) return res.status(400).json({ message: 'Missing fields' });
  if (!['credit', 'payment'].includes(type)) return res.status(400).json({ message: 'Invalid type' });
  try {
    const txDate = date ? new Date(date) : new Date();
    const [result] = await pool.query('INSERT INTO transactions (customerId, type, amount, date) VALUES (?, ?, ?, ?)', [customerId, type, amount, txDate]);
    res.json({ id: result.insertId, customerId, type, amount, date: txDate });
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

// Dashboard summary
app.get('/summary', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        SUM(CASE WHEN t.type = 'credit' THEN t.amount ELSE 0 END) AS totalCredits,
        SUM(CASE WHEN t.type = 'payment' THEN t.amount ELSE 0 END) AS totalPayments
      FROM transactions t
      JOIN customers c ON c.id = t.customerId
      WHERE c.userId = ?
    `, [req.session.user.id]);
    const totals = rows[0] || { totalCredits: 0, totalPayments: 0 };
    const outstanding = Number(totals.totalCredits || 0) - Number(totals.totalPayments || 0);
    res.json({ totalCredits: Number(totals.totalCredits || 0), totalPayments: Number(totals.totalPayments || 0), outstanding });
  } catch (e) { res.status(500).json({ message: 'Server error', error: String(e) }); }
});

// Health
app.get('/health', (_req, res) => res.json({ ok: true }));

initDb().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}).catch(err => {
  console.error('Failed to init DB', err);
  process.exit(1);
});

export default app;

