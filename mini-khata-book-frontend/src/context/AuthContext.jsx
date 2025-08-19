import React, { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'

axios.defaults.baseURL = '/api'
axios.defaults.withCredentials = true

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null)

	useEffect(() => {
		// Try to ping backend to keep session or infer user from localStorage
		const stored = localStorage.getItem('mini-khata-user')
		if (stored) setUser(JSON.parse(stored))
	}, [])

	async function login(email, password) {
		const res = await axios.post('/login', { email, password })
		setUser(res.data)
		localStorage.setItem('mini-khata-user', JSON.stringify(res.data))
		return res.data
	}

	async function signup(name, email, password) {
		const res = await axios.post('/signup', { name, email, password })
		setUser(res.data)
		localStorage.setItem('mini-khata-user', JSON.stringify(res.data))
		return res.data
	}

	async function logout() {
		await axios.post('/logout')
		setUser(null)
		localStorage.removeItem('mini-khata-user')
	}

	return (
		<AuthContext.Provider value={{ user, login, signup, logout }}>
			{children}
		</AuthContext.Provider>
	)
}

export function useAuth() {
	return useContext(AuthContext)
}

