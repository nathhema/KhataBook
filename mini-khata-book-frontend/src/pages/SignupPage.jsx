import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Card, Input, Col, Row } from '../components/UI.jsx'

export default function SignupPage() {
	const { signup } = useAuth()
	const navigate = useNavigate()
	const [name, setName] = useState('')
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)

	async function handleSubmit(e) {
		e.preventDefault()
		setError('')
		setLoading(true)
		try {
			await signup(name, email, password)
			navigate('/')
		} catch (err) {
			setError(err?.response?.data?.message || 'Signup failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 20 }}>
			<Card style={{ width: 400, background: 'linear-gradient(180deg, var(--accent-yellow), var(--card))' }}>
				<Col>
					<h2 style={{ margin: 0 }}>Create account 🎉</h2>
					<p style={{ margin: 0, opacity: .8 }}>Set up your mini ledger</p>
					<form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
						<Input label="Name" value={name} onChange={e=>setName(e.target.value)} required />
						<Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
						<Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
						{error && <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{error}</div>}
						<button className="btn" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
					</form>
					<Row style={{ justifyContent: 'space-between' }}>
						<span>Already have an account?</span>
						<Link to="/login" className="btn" style={{ background: 'var(--accent-blue)', color: '#333' }}>Login</Link>
					</Row>
				</Col>
			</Card>
		</div>
	)
}

