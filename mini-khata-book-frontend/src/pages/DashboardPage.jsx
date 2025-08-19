import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Card, Col, Row } from '../components/UI.jsx'

export default function DashboardPage() {
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')
	const [totals, setTotals] = useState({ totalCredits: 0, totalPayments: 0, outstanding: 0 })
	const [week, setWeek] = useState([])

	useEffect(() => {
		async function fetchData(){
			try {
				const res = await axios.get('/dashboard')
				setTotals(res.data.totals)
				setWeek(res.data.week)
			} catch (e) {
				setError('Failed to load')
			} finally {
				setLoading(false)
			}
		}
		fetchData()
	}, [])

	return (
		<Col>
			<Row style={{ gap: 16, flexWrap: 'wrap' }}>
				<StatCard title="Total Credits" value={`₹ ${Number(totals.totalCredits).toFixed(2)}`} color="var(--accent-yellow)" />
				<StatCard title="Total Payments" value={`₹ ${Number(totals.totalPayments).toFixed(2)}`} color="var(--accent-blue)" />
				<StatCard title="Outstanding" value={`₹ ${Number(totals.outstanding).toFixed(2)}`} color="var(--primary)" invert />
			</Row>
			<Card>
				<h3 style={{ marginTop: 0 }}>This Week</h3>
				<div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', alignItems: 'end', gap: 12, height: 180 }}>
					{week.map((d, i) => (
						<div key={i} style={{ display: 'grid', gap: 6, justifyItems: 'center' }}>
							<div style={{ display: 'grid', gap: 6, width: '100%' }}>
								<div style={{ height: Math.min(160, d.credit), background: 'var(--primary)', borderRadius: 10 }} />
								<div style={{ height: Math.min(160, d.payment), background: 'var(--accent-blue)', borderRadius: 10 }} />
							</div>
							<small style={{ opacity: .8 }}>{new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}</small>
						</div>
					))}
				</div>
			</Card>
		</Col>
	)
}

function StatCard({ title, value, color, invert }) {
	return (
		<Card style={{ minWidth: 220, background: invert ? color : 'var(--card)', color: invert ? 'white' : 'inherit' }}>
			<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
				<div style={{ width: 48, height: 48, borderRadius: 16, background: color, display: 'grid', placeItems: 'center', fontWeight: 900 }}>💰</div>
				<div>
					<div style={{ fontSize: 12, opacity: .9 }}>{title}</div>
					<div style={{ fontWeight: 900, fontSize: 22 }}>{value}</div>
				</div>
			</div>
		</Card>
	)
}

