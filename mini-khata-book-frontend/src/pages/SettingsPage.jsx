import React, { useEffect, useState } from 'react'
import { Card, Col, Input, Row } from '../components/UI.jsx'

export default function SettingsPage() {
	const [settings, setSettings] = useState({ shopName: '', phone: '', currency: 'INR' })
	const [theme, setTheme] = useState(() => localStorage.getItem('mini-khata-theme') || 'light')

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme)
		localStorage.setItem('mini-khata-theme', theme)
	}, [theme])

	function save(e) {
		e.preventDefault()
		localStorage.setItem('mini-khata-settings', JSON.stringify(settings))
		alert('Saved!')
	}

	useEffect(() => {
		const stored = localStorage.getItem('mini-khata-settings')
		if (stored) setSettings(JSON.parse(stored))
	}, [])

	return (
		<Col>
			<Row style={{ justifyContent: 'space-between' }}>
				<h2>Settings</h2>
				<button className="btn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
					{theme === 'light' ? 'Dark Mode 🌙' : 'Light Mode ☀️'}
				</button>
			</Row>
			<Card>
				<form onSubmit={save} style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
					<Input label="Shop Name" value={settings.shopName} onChange={e=>setSettings({ ...settings, shopName: e.target.value })} />
					<Input label="Phone" value={settings.phone} onChange={e=>setSettings({ ...settings, phone: e.target.value })} />
					<Input label="Currency" value={settings.currency} onChange={e=>setSettings({ ...settings, currency: e.target.value })} />
					<button className="btn" style={{ alignSelf: 'end', height: 48 }}>Save</button>
				</form>
			</Card>
		</Col>
	)
}

