import React from 'react'

export function Card({ children, style }) {
	return (
		<div style={{
			background: 'var(--card)',
			borderRadius: 20,
			boxShadow: '0 12px 0 rgba(0,0,0,.12)',
			padding: 16,
			border: '3px solid rgba(0,0,0,.08)',
			...style
		}}>
			{children}
		</div>
	)
}

export function Input({ label, ...props }) {
	return (
		<label style={{ display: 'grid', gap: 6, fontWeight: 700 }}>
			<span style={{ fontSize: 12, opacity: .8 }}>{label}</span>
			<input {...props} style={{
				padding: '12px 14px',
				borderRadius: 14,
				border: '2px solid rgba(0,0,0,.12)',
				outline: 'none',
				background: 'var(--secondary)',
			}} />
		</label>
	)
}

export function Select({ label, children, ...props }) {
	return (
		<label style={{ display: 'grid', gap: 6, fontWeight: 700 }}>
			<span style={{ fontSize: 12, opacity: .8 }}>{label}</span>
			<select {...props} style={{
				padding: '12px 14px',
				borderRadius: 14,
				border: '2px solid rgba(0,0,0,.12)',
				outline: 'none',
				background: 'var(--secondary)',
			}}>
				{children}
			</select>
		</label>
	)
}

export function Row({ children, style }) {
	return <div style={{ display: 'flex', gap: 12, alignItems: 'center', ...style }}>{children}</div>
}

export function Col({ children, style }) {
	return <div style={{ display: 'grid', gap: 12, ...style }}>{children}</div>
}

