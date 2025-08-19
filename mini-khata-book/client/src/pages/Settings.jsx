import { useEffect, useState } from 'react'

export default function Settings() {
  const [shop, setShop] = useState(() => JSON.parse(localStorage.getItem('shop') || '{"name":"","phone":"","currency":"₹"}'))
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')

  useEffect(() => { localStorage.setItem('shop', JSON.stringify(shop)) }, [shop])
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-2">Shop Profile</h2>
        <div className="space-y-3">
          <input className="p-3 rounded-2xl border w-full" placeholder="Shop Name" value={shop.name} onChange={e=>setShop({...shop, name:e.target.value})} />
          <input className="p-3 rounded-2xl border w-full" placeholder="Phone" value={shop.phone} onChange={e=>setShop({...shop, phone:e.target.value})} />
          <input className="p-3 rounded-2xl border w-full" placeholder="Currency Symbol" value={shop.currency} onChange={e=>setShop({...shop, currency:e.target.value})} />
        </div>
      </div>
      <div className="card bg-white dark:bg-slate-800">
        <h2 className="font-bold text-xl mb-2">Appearance</h2>
        <div className="flex items-center gap-3">
          <button className={`btn ${theme==='light'?'btn-primary':'btn-outline'}`} onClick={()=>setTheme('light')}>Light</button>
          <button className={`btn ${theme==='dark'?'btn-primary':'btn-outline'}`} onClick={()=>setTheme('dark')}>Dark</button>
        </div>
      </div>
    </div>
  )
}

