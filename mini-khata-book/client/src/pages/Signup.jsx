import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setError('')
    try {
      const { data } = await axios.post('/signup', { name, email, password })
      localStorage.setItem('user', JSON.stringify(data))
      navigate('/')
    } catch (err) {
      setError(err?.response?.data?.message || 'Signup failed')
    }
  }

  return (
    <div className="max-w-md mx-auto mt-16 card bg-white dark:bg-slate-800">
      <h1 className="text-3xl font-extrabold mb-4 text-primary">Create your shop 🎉</h1>
      {error && <div className="mb-3 text-red-600">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input className="w-full p-3 rounded-2xl border" placeholder="Shop Owner Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full p-3 rounded-2xl border" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full p-3 rounded-2xl border" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="btn btn-primary w-full">Sign up</button>
      </form>
      <p className="mt-3">Have an account? <Link to="/login" className="text-primary font-semibold">Login</Link></p>
    </div>
  )
}

