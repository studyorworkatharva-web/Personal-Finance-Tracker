import { useEffect, useState } from 'react'
import { login, signup, me, listTransactions, createTransaction, uploadCsv } from './api'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'

export default function App() {
	const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
	const [page, setPage] = useState<'login' | 'signup' | 'dashboard'>(() => (token ? 'dashboard' : 'login'))
	const [userEmail, setUserEmail] = useState<string>('')
	const [loading, setLoading] = useState<boolean>(false)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (!token) return
		setLoading(true)
		setError(null)
		me(token).then((u) => {
			setUserEmail(u.email)
			setLoading(false)
		}).catch((err) => {
			console.error('Auth check failed:', err)
			setError('Failed to connect to server')
			setToken(null)
			localStorage.removeItem('token')
			setPage('login')
			setLoading(false)
		})
	}, [token])

	const handleLogin = async (email: string, password: string) => {
		const res = await login(email, password)
		localStorage.setItem('token', res.access_token)
		setToken(res.access_token)
		setPage('dashboard')
	}

	const handleSignup = async (email: string, password: string) => {
		await signup(email, password)
		await handleLogin(email, password)
	}

	const handleLogout = () => {
		localStorage.removeItem('token')
		setToken(null)
		setUserEmail('')
		setPage('login')
	}

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<div className="text-lg">Loading...</div>
					{error && <div className="text-red-600 mt-2">{error}</div>}
				</div>
			</div>
		)
	}

	if (page === 'login') return <Login onLogin={handleLogin} goSignup={() => setPage('signup')} />
	if (page === 'signup') return <Signup onSignup={handleSignup} goLogin={() => setPage('login')} />

	return <Dashboard token={token!} userEmail={userEmail} onLogout={handleLogout} />
}
