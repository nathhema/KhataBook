import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { Card, Col, Row, Input } from '../components/UI.jsx'

export default function CustomersPage() {
	const [customers, setCustomers] = useState([])
	const [query, setQuery] = useState('')
	const [form, setForm] = useState({ name: '', phone: '', address: '' })

	async function load() {
		const res = await axios.get('/customers')
		setCustomers(res.data)
	}

	useEffect(() => { load() }, [])

	async function addCustomer(e) {
		e.preventDefault()
		const res = await axios.post('/customers', form)
		setCustomers(prev => [res.data, ...prev])
		setForm({ name: '', phone: '', address: '' })
	}

	async function delCustomer(id) {
		if (!confirm('Delete this customer and all transactions?')) return
		await axios.delete(`/customers/${id}`)
		setCustomers(prev => prev.filter(c => c.id !== id))
	}

	const filtered = useMemo(() => customers.filter(c =>
		[c.name, c.phone, c.address].join(' ').toLowerCase().includes(query.toLowerCase())
	), [customers, query])

	return (
		<Col>
			<Card>
				<form onSubmit={addCustomer} style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
					<Input label="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} required />
					<Input label="Phone" value={form.phone} onChange={e=>setForm({ ...form, phone: e.target.value })} />
					<Input label="Address" value={form.address} onChange={e=>setForm({ ...form, address: e.target.value })} />
					<button className="btn" style={{ alignSelf: 'end', height: 48 }}>Add</button>
				</form>
			</Card>
			<Row style={{ justifyContent: 'space-between' }}>
				<h3>Customers</h3>
				<div style={{ width: 260 }}>
					<Input label="Search" value={query} onChange={e=>setQuery(e.target.value)} />
				</div>
			</Row>
			<div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>
				{filtered.map(c => (
					<CustomerCard key={c.id} customer={c} onDelete={() => delCustomer(c.id)} onUpdated={(updated) => setCustomers(prev => prev.map(x => x.id === updated.id ? updated : x))} />
				))}
			</div>
		</Col>
	)
}

function CustomerCard({ customer, onDelete, onUpdated }) {
	const [editing, setEditing] = useState(false)
	const [form, setForm] = useState({ name: customer.name, phone: customer.phone, address: customer.address })

	async function save() {
		const res = await axios.put(`/customers/${customer.id}`, form)
		onUpdated(res.data)
		setEditing(false)
	}

	return (
		<Card style={{ position: 'relative' }}>
			<Col>
				<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
						<div style={{ width: 44, height: 44, borderRadius: 16, background: 'var(--accent-blue)', display: 'grid', placeItems: 'center', fontWeight: 900 }}>{customer.name[0]}</div>
						<div>
							<div style={{ fontWeight: 900 }}>{customer.name}</div>
							<small style={{ opacity: .8 }}>{customer.phone}</small>
						</div>
					</div>
					<Row>
						<button className="btn" onClick={() => setEditing(e => !e)} style={{ background: 'var(--accent-yellow)', color: '#333' }}>{editing ? 'Cancel' : 'Edit'}</button>
						<button className="btn" onClick={onDelete} style={{ background: 'var(--primary)' }}>Delete</button>
					</Row>
				</div>
				{editing ? (
					<form onSubmit={(e) => { e.preventDefault(); save() }} style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
						<Input label="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} />
						<Input label="Phone" value={form.phone} onChange={e=>setForm({ ...form, phone: e.target.value })} />
						<Input label="Address" value={form.address} onChange={e=>setForm({ ...form, address: e.target.value })} />
						<button className="btn" style={{ alignSelf: 'end', height: 44 }}>Save</button>
					</form>
				) : (
					<>
						<p style={{ margin: 0, opacity: .8 }}>{customer.address}</p>
						<Row>
							<Link className="btn" to={`/customers/${customer.id}`} style={{ background: 'var(--accent-yellow)', color: '#333' }}>Open</Link>
						</Row>
					</>
				)}
			</Col>
		</Card>
	)
}

