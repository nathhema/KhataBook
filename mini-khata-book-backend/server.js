import express from 'express';
import session from 'express-session';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { dbPool } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use(
	session({
		secret: process.env.SESSION_SECRET || 'mini-khata-secret',
		resave: false,
		saveUninitialized: false,
		cookie: { secure: false, maxAge: 1000 * 60 * 60 * 24 * 7 },
	})
);

function requireAuth(req, res, next) {
	if (req.session && req.session.userId) {
		return next();
	}
	return res.status(401).json({ message: 'Unauthorized' });
}

app.get('/', (req, res) => {
	res.json({ status: 'Mini Khata Book API running' });
});

// Auth
app.post('/signup', async (req, res) => {
	const { name, email, password } = req.body;
	if (!name || !email || !password) {
		return res.status(400).json({ message: 'Missing fields' });
	}
	try {
		const [existing] = await dbPool.query('SELECT id FROM users WHERE email = ?', [email]);
		if (existing.length) {
			return res.status(400).json({ message: 'Email already registered' });
		}
		const [result] = await dbPool.query(
			'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
			[name, email, password]
		);
		req.session.userId = result.insertId;
		req.session.userName = name;
		return res.json({ id: result.insertId, name, email });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.post('/login', async (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) {
		return res.status(400).json({ message: 'Missing fields' });
	}
	try {
		const [rows] = await dbPool.query(
			'SELECT id, name, email FROM users WHERE email = ? AND password = ? LIMIT 1',
			[email, password]
		);
		if (!rows.length) {
			return res.status(401).json({ message: 'Invalid credentials' });
		}
		const user = rows[0];
		req.session.userId = user.id;
		req.session.userName = user.name;
		return res.json(user);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.post('/logout', (req, res) => {
	req.session.destroy(() => {
		res.clearCookie('connect.sid');
		res.json({ message: 'Logged out' });
	});
});

// Customers
app.get('/customers', requireAuth, async (req, res) => {
	try {
		const [rows] = await dbPool.query(
			'SELECT id, name, phone, address FROM customers WHERE userId = ? ORDER BY name ASC',
			[req.session.userId]
		);
		return res.json(rows);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.post('/customers', requireAuth, async (req, res) => {
	const { name, phone, address } = req.body;
	if (!name) {
		return res.status(400).json({ message: 'Name is required' });
	}
	try {
		const [result] = await dbPool.query(
			'INSERT INTO customers (userId, name, phone, address) VALUES (?, ?, ?, ?)',
			[req.session.userId, name, phone || '', address || '']
		);
		return res.json({ id: result.insertId, name, phone: phone || '', address: address || '' });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.put('/customers/:id', requireAuth, async (req, res) => {
	const { id } = req.params;
	const { name, phone, address } = req.body;
	try {
		const [own] = await dbPool.query('SELECT id FROM customers WHERE id = ? AND userId = ? LIMIT 1', [id, req.session.userId]);
		if (!own.length) return res.status(404).json({ message: 'Customer not found' });
		await dbPool.query('UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?', [name, phone, address, id]);
		return res.json({ id: Number(id), name, phone, address });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.delete('/customers/:id', requireAuth, async (req, res) => {
	const { id } = req.params;
	try {
		const [own] = await dbPool.query('SELECT id FROM customers WHERE id = ? AND userId = ? LIMIT 1', [id, req.session.userId]);
		if (!own.length) return res.status(404).json({ message: 'Customer not found' });
		await dbPool.query('DELETE FROM transactions WHERE customerId = ?', [id]);
		await dbPool.query('DELETE FROM customers WHERE id = ?', [id]);
		return res.json({ success: true });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

// Transactions
app.get('/transactions/:customerId', requireAuth, async (req, res) => {
	const { customerId } = req.params;
	try {
		const [own] = await dbPool.query('SELECT id FROM customers WHERE id = ? AND userId = ? LIMIT 1', [customerId, req.session.userId]);
		if (!own.length) return res.status(404).json({ message: 'Customer not found' });
		const [rows] = await dbPool.query(
			'SELECT id, customerId, type, amount, date FROM transactions WHERE customerId = ? ORDER BY date DESC, id DESC',
			[customerId]
		);
		return res.json(rows);
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

app.post('/transactions', requireAuth, async (req, res) => {
	const { customerId, type, amount, date } = req.body;
	if (!customerId || !type || !amount) {
		return res.status(400).json({ message: 'Missing fields' });
	}
	if (!['credit', 'payment'].includes(type)) {
		return res.status(400).json({ message: 'Invalid type' });
	}
	const numericAmount = parseFloat(amount);
	if (Number.isNaN(numericAmount) || numericAmount <= 0) {
		return res.status(400).json({ message: 'Invalid amount' });
	}
	try {
		const [own] = await dbPool.query('SELECT id FROM customers WHERE id = ? AND userId = ? LIMIT 1', [customerId, req.session.userId]);
		if (!own.length) return res.status(404).json({ message: 'Customer not found' });
		const [result] = await dbPool.query(
			'INSERT INTO transactions (customerId, type, amount, date) VALUES (?, ?, ?, ?)',
			[customerId, type, numericAmount, date ? new Date(date) : new Date()]
		);
		return res.json({ id: result.insertId, customerId, type, amount: numericAmount, date: date ? new Date(date) : new Date() });
	} catch (err) {
		console.error(err);
		return res.status(500).json({ message: 'Server error' });
	}
});

// Dashboard metrics
app.get('/dashboard', requireAuth, async (req, res) => {
	try {
		// Totals
		const [totalsRows] = await dbPool.query(
			`SELECT 
				SUM(CASE WHEN t.type = 'credit' THEN t.amount ELSE 0 END) AS totalCredits,
				SUM(CASE WHEN t.type = 'payment' THEN t.amount ELSE 0 END) AS totalPayments
			 FROM transactions t
			 JOIN customers c ON c.id = t.customerId
			 WHERE c.userId = ?`,
			[req.session.userId]
		)
		const totals = totalsRows[0] || { totalCredits: 0, totalPayments: 0 }
		const outstanding = Number(totals.totalCredits || 0) - Number(totals.totalPayments || 0)

		// Last 7 days
		const [weekRows] = await dbPool.query(
			`SELECT DATE(t.date) as d,
				SUM(CASE WHEN t.type='credit' THEN t.amount ELSE 0 END) as credit,
				SUM(CASE WHEN t.type='payment' THEN t.amount ELSE 0 END) as payment
			 FROM transactions t
			 JOIN customers c ON c.id = t.customerId
			 WHERE c.userId = ? AND DATE(t.date) >= (CURDATE() - INTERVAL 6 DAY)
			 GROUP BY DATE(t.date)
			 ORDER BY d ASC`,
			[req.session.userId]
		)

		// Ensure all 7 days present
		const today = new Date()
		const days = []
		for (let i = 6; i >= 0; i--) {
			const day = new Date(today)
			day.setDate(today.getDate() - i)
			const iso = day.toISOString().slice(0,10)
			const row = weekRows.find(r => r.d && new Date(r.d).toISOString().slice(0,10) === iso)
			days.push({ date: iso, credit: Number(row?.credit || 0), payment: Number(row?.payment || 0) })
		}

		return res.json({
			totals: {
				totalCredits: Number(totals.totalCredits || 0),
				totalPayments: Number(totals.totalPayments || 0),
				outstanding: Number(outstanding || 0)
			},
			week: days
		})
	} catch (err) {
		console.error(err)
		return res.status(500).json({ message: 'Server error' })
	}
})

app.listen(PORT, () => {
	console.log(`API listening on http://localhost:${PORT}`);
});

