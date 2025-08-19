import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

export default function CustomerDetail() {
  const { id } = useParams()
  const [customer, setCustomer] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [form, setForm] = useState({ type: 'credit', amount: '' })

  useEffect(() => {
    async function load() {
      const { data: customers } = await axios.get('/customers')
      const c = customers.find(c => String(c.id) === String(id))
      setCustomer(c)
      const { data: txs } = await axios.get(`/transactions/${id}`)
      setTransactions(txs)
    }
    load()
  }, [id])

  const balance = useMemo(() => {
    let credit = 0, payment = 0
    for (const t of transactions) {
      if (t.type === 'credit') credit += Number(t.amount)
      else payment += Number(t.amount)
    }
    return credit - payment
  }, [transactions])

  async function addTx(e) {
    e.preventDefault()
    const payload = { customerId: Number(id), type: form.type, amount: Number(form.amount) }
    const { data } = await axios.post('/transactions', payload)
    setTransactions([data, ...transactions])
    setForm({ type: 'credit', amount: '' })
  }

  if (!customer) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl font-extrabold">{customer.name}</div>
          <div className="opacity-70">{customer.phone} • {customer.address}</div>
        </div>
        <div className="card bg-accentYellow text-2xl font-extrabold">Balance: ₹ {balance.toFixed(2)}</div>
      </div>

      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-2">Add Transaction</h2>
        <form onSubmit={addTx} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select className="p-3 rounded-2xl border" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}>
            <option value="credit">Credit (owed)</option>
            <option value="payment">Payment (paid)</option>
          </select>
          <input className="p-3 rounded-2xl border" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form, amount:e.target.value})} required />
          <div></div>
          <button className="btn btn-primary">Add</button>
        </form>
      </div>

      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-3">Transactions</h2>
        <div className="space-y-3">
          {transactions.map(t => (
            <div key={t.id} className="flex items-center justify-between p-3 rounded-2xl border">
              <div className="flex items-center gap-3">
                <span className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type==='credit'?'bg-primary text-white':'bg-accentBlue'}`}>{t.type==='credit'?'➕':'✅'}</span>
                <div className="font-semibold capitalize">{t.type}</div>
              </div>
              <div className="font-extrabold">₹ {Number(t.amount).toFixed(2)}</div>
              <div className="opacity-60">{new Date(t.date).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

