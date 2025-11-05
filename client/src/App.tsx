import { useEffect, useState } from 'react'
import { login, signup, me, listTransactions, createTransaction, uploadCsv } from './api'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Goals from './pages/Goals'
import Insights from './pages/Insights'
import Simulation from './pages/Simulation'
import Navbar from './components/Navbar'

export default function App() {
	const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
	const [page, setPage] = useState<'login' | 'signup' | 'dashboard' | 'goals' | 'insights' | 'simulate'>(() => (token ? 'dashboard' : 'login'))
	const [userEmail, setUserEmail] = useState<string>('')
	const [userId, setUserId] = useState<number | null>(null)
	const [loading, setLoading] = useState<boolean>(false)
	const [error, setError] = useState<string | null>(null)
	const [dark, setDark] = useState<boolean>(() => document.documentElement.classList.contains('dark'))

	useEffect(() => {
		if (!token) return
		setLoading(true)
		setError(null)
		me(token).then((u) => {
			setUserEmail(u.email)
			setUserId(u.id)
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

	useEffect(() => {
		if (dark) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark')
	}, [dark])

	;(window as any).setPage = setPage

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

	if (page === 'goals') return <>
		<Navbar userEmail={userEmail} onLogout={handleLogout} dark={dark} toggleDark={() => setDark(d => !d)} />
		<Goals token={token!} goBack={() => setPage('dashboard')} />
	</>
	if (page === 'insights') return <>
		<Navbar userEmail={userEmail} onLogout={handleLogout} dark={dark} toggleDark={() => setDark(d => !d)} />
		<Insights token={token!} userId={String(userId)} goBack={() => setPage('dashboard')} />
	</>
	if (page === 'simulate') return <>
		<Navbar userEmail={userEmail} onLogout={handleLogout} dark={dark} toggleDark={() => setDark(d => !d)} />
		<Simulation userId={String(userId)} goBack={() => setPage('dashboard')} />
	</>

	return <>
		<Navbar userEmail={userEmail} onLogout={handleLogout} dark={dark} toggleDark={() => setDark(d => !d)} />
		<Dashboard token={token!} userEmail={userEmail} onLogout={handleLogout} setPage={setPage} />
	</>
}
