import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Card, Col, Row, Input, Select } from '../components/UI.jsx'

export default function CustomerDetailPage() {
	const { id } = useParams()
	const [customer, setCustomer] = useState(null)
	const [transactions, setTransactions] = useState([])
	const [form, setForm] = useState({ type: 'credit', amount: '', date: new Date().toISOString().slice(0,10) })

	async function load() {
		const customers = (await axios.get('/customers')).data
		const c = customers.find(x => String(x.id) === String(id))
		setCustomer(c)
		const tx = (await axios.get(`/transactions/${id}`)).data
		setTransactions(tx)
	}

	useEffect(() => { load() }, [id])

	const balance = useMemo(() => {
		return transactions.reduce((acc, t) => acc + (t.type === 'credit' ? t.amount : -t.amount), 0)
	}, [transactions])

	async function addTx(e) {
		e.preventDefault()
		const payload = { ...form, amount: Number(form.amount), customerId: Number(id) }
		const res = await axios.post('/transactions', payload)
		setTransactions(prev => [res.data, ...prev])
		setForm({ type: 'credit', amount: '', date: new Date().toISOString().slice(0,10) })
	}

	if (!customer) return <div>Loading...</div>

	return (
		<Col>
			<Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
				<Row>
					<div style={{ width: 56, height: 56, borderRadius: 18, background: 'var(--accent-yellow)', display: 'grid', placeItems: 'center', fontWeight: 900 }}>{customer.name[0]}</div>
					<Col>
						<h2 style={{ margin: 0 }}>{customer.name}</h2>
						<small style={{ opacity: .8 }}>{customer.phone} · {customer.address}</small>
					</Col>
				</Row>
				<Card style={{ minWidth: 220, background: balance >= 0 ? 'var(--accent-yellow)' : 'var(--primary)', color: balance >= 0 ? 'inherit' : 'white' }}>
					<div style={{ fontSize: 12, opacity: .9 }}>Balance</div>
					<div style={{ fontWeight: 900, fontSize: 24 }}>₹ {balance.toFixed(2)}</div>
				</Card>
			</Row>

			<Card>
				<form onSubmit={addTx} style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
					<Select label="Type" value={form.type} onChange={e=>setForm({ ...form, type: e.target.value })}>
						<option value="credit">Credit (owed)</option>
						<option value="payment">Payment (paid)</option>
					</Select>
					<Input label="Amount" type="number" step="0.01" min="0" value={form.amount} onChange={e=>setForm({ ...form, amount: e.target.value })} required />
					<Input label="Date" type="date" value={form.date} onChange={e=>setForm({ ...form, date: e.target.value })} />
					<button className="btn" style={{ alignSelf: 'end', height: 48 }}>Add Transaction</button>
				</form>
			</Card>

			<Col>
				<h3>Transactions</h3>
				<div style={{ display: 'grid', gap: 12 }}>
					{transactions.map(t => (
						<Card key={t.id} style={{ background: t.type === 'credit' ? 'var(--accent-yellow)' : 'var(--accent-blue)' }}>
							<Row style={{ justifyContent: 'space-between' }}>
								<div style={{ fontWeight: 900 }}>{t.type === 'credit' ? 'Credit' : 'Payment'}</div>
								<div>₹ {Number(t.amount).toFixed(2)}</div>
							</Row>
							<small style={{ opacity: .8 }}>{new Date(t.date).toLocaleString()}</small>
						</Card>
					))}
				</div>
			</Col>
		</Col>
	)
}

