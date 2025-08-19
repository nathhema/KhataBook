import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Shell() {
	const { user, logout } = useAuth()
	const navigate = useNavigate()

	async function handleLogout() {
		await logout()
		navigate('/login')
	}

	return (
		<div style={{ minHeight: '100%', display: 'grid', gridTemplateRows: 'auto 1fr' }}>
			<header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
					<div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-yellow)', display: 'grid', placeItems: 'center', boxShadow: '0 6px 0 rgba(0,0,0,.1)' }}>
						<span style={{ fontWeight: 900, color: 'var(--primary)' }}>₹</span>
					</div>
					<div>
						<div style={{ fontWeight: 900, letterSpacing: .2 }}>Mini Khata Book</div>
						<div style={{ fontSize: 12, opacity: .7 }}>Hi, {user?.name}</div>
					</div>
				</div>
				<nav style={{ display: 'flex', gap: 8 }}>
					<NavLink className="btn" to="/">Dashboard</NavLink>
					<NavLink className="btn" to="/customers">Customers</NavLink>
					<NavLink className="btn" to="/settings">Settings</NavLink>
					<button className="btn" onClick={handleLogout}>Logout</button>
				</nav>
			</header>
			<main style={{ padding: 20 }}>
				<Outlet />
			</main>
		</div>
	)
}

