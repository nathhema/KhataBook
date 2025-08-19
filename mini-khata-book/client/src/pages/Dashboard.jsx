import { useEffect, useState } from 'react'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [summary, setSummary] = useState({ totalCredits: 0, totalPayments: 0, outstanding: 0 })
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    async function load() {
      const { data } = await axios.get('/summary')
      setSummary(data)
      // Fake weekly data for now; can be replaced with API later
      const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
      setChartData(days.map((d, i) => ({ day: d, credit: Math.round(Math.random()*1000), payment: Math.round(Math.random()*800) })))
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard title="Total Credits" value={`₹ ${summary.totalCredits.toFixed(2)}`} color="bg-accentYellow"/>
        <SummaryCard title="Total Payments" value={`₹ ${summary.totalPayments.toFixed(2)}`} color="bg-accentBlue"/>
        <SummaryCard title="Outstanding" value={`₹ ${summary.outstanding.toFixed(2)}`} color="bg-primary text-white"/>
      </div>
      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-3">Weekly Transactions</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="day"/>
              <YAxis/>
              <Tooltip/>
              <Bar dataKey="credit" fill="#DD2E3B" radius={[8,8,0,0]} />
              <Bar dataKey="payment" fill="#B3E5FC" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ title, value, color }) {
  return (
    <div className={`card ${color} shadow-puffy`}>
      <div className="text-sm opacity-70">{title}</div>
      <div className="text-3xl font-extrabold">{value}</div>
    </div>
  )
}

