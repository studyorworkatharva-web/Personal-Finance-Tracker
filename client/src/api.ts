const AUTH_BASE = import.meta.env.VITE_AUTH_URL || 'http://localhost:8000'
const TX_BASE = import.meta.env.VITE_TX_URL || 'http://localhost:8001'

console.log('API Base URLs:', { AUTH_BASE, TX_BASE })

export type LoginResponse = { access_token: string; token_type: string }

export async function login(email: string, password: string): Promise<LoginResponse> {
	const body = new URLSearchParams()
	body.append('username', email)
	body.append('password', password)
	const res = await fetch(`${AUTH_BASE}/auth/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body,
	})
	if (!res.ok) throw new Error('Login failed')
	return res.json()
}

export async function signup(email: string, password: string) {
	const res = await fetch(`${AUTH_BASE}/auth/signup`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email, password }),
	})
	if (!res.ok) throw new Error('Signup failed')
	return res.json()
}

export async function me(token: string) {
	const res = await fetch(`${AUTH_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
	if (!res.ok) throw new Error('Auth check failed')
	return res.json()
}

export async function listTransactions(token: string) {
	const res = await fetch(`${TX_BASE}/transactions/`, { headers: { Authorization: `Bearer ${token}` } })
	if (!res.ok) throw new Error('Failed to fetch transactions')
	return res.json()
}

export async function createTransaction(token: string, tx: { date: string; description: string; amount: number; category?: string }) {
	const res = await fetch(`${TX_BASE}/transactions/`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
		body: JSON.stringify(tx),
	})
	if (!res.ok) throw new Error('Failed to create transaction')
	return res.json()
}

export async function uploadCsv(token: string, file: File) {
	const form = new FormData()
	form.append('file', file)
	const res = await fetch(`${TX_BASE}/transactions/upload-csv`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${token}` },
		body: form,
	})
	if (!res.ok) throw new Error('Failed to upload CSV')
	return res.json()
}
