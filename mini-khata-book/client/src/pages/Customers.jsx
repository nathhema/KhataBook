import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', address: '' })

  async function load() {
    const { data } = await axios.get('/customers')
    setCustomers(data)
  }
  useEffect(() => { load() }, [])

  async function addCustomer(e) {
    e.preventDefault()
    const { data } = await axios.post('/customers', form)
    setForm({ name: '', phone: '', address: '' })
    setCustomers([data, ...customers])
  }

  async function removeCustomer(id) {
    await axios.delete(`/customers/${id}`)
    setCustomers(customers.filter(c => c.id !== id))
  }

  const filtered = useMemo(() => customers.filter(c => [c.name, c.phone, c.address].join(' ').toLowerCase().includes(query.toLowerCase())), [customers, query])

  return (
    <div className="space-y-6">
      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-2">Add Customer</h2>
        <form onSubmit={addCustomer} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input className="p-3 rounded-2xl border" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
          <input className="p-3 rounded-2xl border" placeholder="Phone" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})} />
          <input className="p-3 rounded-2xl border" placeholder="Address" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} />
          <button className="btn btn-primary">Add</button>
        </form>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">Customers</h2>
        <input className="p-3 rounded-2xl border" placeholder="Search..." value={query} onChange={e=>setQuery(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(c => (
          <div key={c.id} className="card bg-white dark:bg-slate-800 relative">
            <div className="absolute -top-3 -left-3 bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center shadow-puffy">👤</div>
            <div className="text-lg font-bold">{c.name}</div>
            <div className="opacity-70">{c.phone}</div>
            <div className="opacity-70">{c.address}</div>
            <div className="mt-3 flex gap-2">
              <Link to={`/customers/${c.id}`} className="btn btn-outline">View</Link>
              <button className="btn" onClick={() => removeCustomer(c.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

