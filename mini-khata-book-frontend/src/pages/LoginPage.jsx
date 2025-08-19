import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Card, Input, Col, Row } from '../components/UI.jsx'

export default function LoginPage() {
	const { login } = useAuth()
	const navigate = useNavigate()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)

	async function handleSubmit(e) {
		e.preventDefault()
		setError('')
		setLoading(true)
		try {
			await login(email, password)
			navigate('/')
		} catch (err) {
			setError(err?.response?.data?.message || 'Login failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 20 }}>
			<Card style={{ width: 360, background: 'linear-gradient(180deg, var(--accent-blue), var(--card))' }}>
				<Col>
					<h2 style={{ margin: 0 }}>Welcome back 👋</h2>
					<p style={{ margin: 0, opacity: .8 }}>Login to your mini ledger</p>
					<form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
						<Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
						<Input label="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
						{error && <div style={{ color: 'var(--primary)', fontWeight: 700 }}>{error}</div>}
						<button className="btn" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
					</form>
					<Row style={{ justifyContent: 'space-between' }}>
						<span>New here?</span>
						<Link to="/signup" className="btn" style={{ background: 'var(--accent-yellow)', color: '#333' }}>Create account</Link>
					</Row>
				</Col>
			</Card>
		</div>
	)
}

