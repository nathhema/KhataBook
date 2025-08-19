import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import CustomersPage from './pages/CustomersPage.jsx'
import CustomerDetailPage from './pages/CustomerDetailPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import Shell from './components/Shell.jsx'

function PrivateRoute({ children }) {
	const { user } = useAuth()
	if (!user) return <Navigate to="/login" replace />
	return children
}

export default function App() {
	return (
		<AuthProvider>
			<Routes>
				<Route path="/login" element={<LoginPage />} />
				<Route path="/signup" element={<SignupPage />} />
				<Route path="/" element={<PrivateRoute><Shell /></PrivateRoute>}>
					<Route index element={<DashboardPage />} />
					<Route path="customers" element={<CustomersPage />} />
					<Route path="customers/:id" element={<CustomerDetailPage />} />
					<Route path="settings" element={<SettingsPage />} />
				</Route>
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</AuthProvider>
	)
}

