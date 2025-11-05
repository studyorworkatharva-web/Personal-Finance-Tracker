const AUTH_BASE = import.meta.env.VITE_AUTH_URL || 'http://localhost:8000'
const TX_BASE = import.meta.env.VITE_TX_URL || 'http://localhost:8001'
const AI_BASE = import.meta.env.VITE_AI_URL || 'http://localhost:8002'

console.log('API Base URLs:', { AUTH_BASE, TX_BASE, AI_BASE })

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

export async function listTransactions(token: string, days?: number) {
    const url = new URL(`${TX_BASE}/transactions/`)
    if (days && days > 0) url.searchParams.set('days', String(days))
    const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } })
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

// Goals
export async function listGoals(token: string) {
    const res = await fetch(`${TX_BASE}/goals/`, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error('Failed to fetch goals')
    return res.json()
}

export async function createGoal(token: string, goal: { title: string; target_amount: number; current_amount?: number; deadline?: string }) {
    const res = await fetch(`${TX_BASE}/goals/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(goal),
    })
    if (!res.ok) throw new Error('Failed to create goal')
    return res.json()
}

export async function updateGoal(token: string, id: number, updates: any) {
    const res = await fetch(`${TX_BASE}/goals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(updates),
    })
    if (!res.ok) throw new Error('Failed to update goal')
    return res.json()
}

export async function deleteGoal(token: string, id: number) {
    const res = await fetch(`${TX_BASE}/goals/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error('Failed to delete goal')
}

// Insights
export async function listInsights(token: string) {
    const res = await fetch(`${TX_BASE}/insights/`, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error('Failed to fetch insights')
    return res.json()
}

export async function generateInsights(userId: string, timeframeDays = 30, focus?: string, noCache?: boolean, transactions?: any[]) {
    const res = await fetch(`${AI_BASE}/ai/insights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, timeframe_days: timeframeDays, focus, no_cache: !!noCache, transactions }),
    })
    if (!res.ok) throw new Error('Failed to generate insights')
    return res.json()
}

// Simulation
export async function simulate(input: { user_id: string; monthly_income: number; monthly_expenses: number; change_income_pct: number; change_expenses_pct: number; months: number }) {
    const res = await fetch(`${AI_BASE}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
    })
    if (!res.ok) throw new Error('Failed to simulate scenario')
    return res.json()
}

export async function saveInsights(token: string, items: { title: string; detail: string; impact_score: number }[]) {
    const res = await fetch(`${TX_BASE}/insights/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(items),
    })
    if (!res.ok) throw new Error('Failed to save insights')
    return res.json()
}

// Badges
export async function listBadges(token: string) {
    const res = await fetch(`${TX_BASE}/badges/`, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error('Failed to fetch badges')
    return res.json()
}
