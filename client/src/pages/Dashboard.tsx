import { useEffect, useMemo, useState } from 'react'
import { createTransaction, listTransactions } from '../api'
import TransactionsTable from '../components/TransactionsTable'
import Badges from '../components/Badges'
import CSVUpload from '../components/CSVUpload'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard({ token, userEmail, onLogout, setPage }: { token: string; userEmail: string; onLogout: () => void; setPage: (p: any) => void }) {
	const [refreshKey, setRefreshKey] = useState(0)
	const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), description: '', amount: '', type: 'expense' as 'expense' | 'income', category: '' })
	const [data, setData] = useState<any[]>([])

	useEffect(() => {
		listTransactions(token).then((rows) => {
			setData(rows)
		})
	}, [token, refreshKey])

	const monthly = useMemo(() => {
		const map: Record<string, number> = {}
		for (const r of data) {
			const key = r.date.slice(0, 7)
			map[key] = (map[key] || 0) + r.amount
		}
		return Object.entries(map)
			.sort(([a], [b]) => (a < b ? -1 : 1))
			.map(([month, total]) => ({ month, total }))
	}, [data])

	const quickAdd = async (e: React.FormEvent) => {
		e.preventDefault()
		const raw = parseFloat(form.amount)
		const amt = form.type === 'expense' ? (raw > 0 ? -raw : raw) : Math.abs(raw)
		await createTransaction(token, { date: form.date, description: form.description, amount: amt, category: form.category || undefined })
		setForm({ date: new Date().toISOString().slice(0, 10), description: '', amount: '', type: 'expense', category: '' })
		setRefreshKey((k) => k + 1)
	}

	return (
		<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
			<div className="border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
				<div className="max-w-6xl mx-auto p-4 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="h-8 w-8 rounded bg-blue-600" />
						<h1 className="text-xl font-semibold tracking-tight">Finance Tracker</h1>
					</div>
					<div className="text-sm flex items-center gap-3">
						<span className="text-slate-600">{userEmail}</span>
						<button onClick={onLogout} className="rounded px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800">Logout</button>
					</div>
				</div>
			</div>

			<div className="max-w-6xl mx-auto p-4 space-y-6">
				<nav className="flex gap-3 text-sm">
					<a href="#insights" onClick={(e) => { e.preventDefault(); setPage('insights') }} className="px-3 py-1.5 rounded border hover:bg-slate-50">Insights</a>
					<a href="#goals" onClick={(e) => { e.preventDefault(); setPage('goals') }} className="px-3 py-1.5 rounded border hover:bg-slate-50">Goals</a>
					<a href="#simulate" onClick={(e) => { e.preventDefault(); setPage('simulate') }} className="px-3 py-1.5 rounded border hover:bg-slate-50">Simulate</a>
				</nav>

			<section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="bg-white rounded shadow p-4 lg:col-span-2">
					<h2 className="font-medium mb-2">Monthly totals</h2>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={monthly}>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis dataKey="month" />
								<YAxis />
								<Tooltip />
								<Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} />
							</LineChart>
						</ResponsiveContainer>
					</div>
				</div>
				<div className="bg-white rounded shadow p-4">
					<h2 className="font-medium mb-2">Quick add</h2>
					<form onSubmit={quickAdd} className="space-y-2">
						<input className="w-full border rounded p-2" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
						<input className="w-full border rounded p-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
						<input className="w-full border rounded p-2" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
						<div className="flex gap-2">
							<select className="border rounded p-2" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
								<option value="expense">Expense</option>
								<option value="income">Income</option>
							</select>
							<input className="flex-1 border rounded p-2" placeholder="Category (optional)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
						</div>
						<button className="w-full bg-blue-600 text-white rounded p-2">Add</button>
					</form>
					<div className="mt-4">
						<h3 className="font-medium mb-2">CSV upload</h3>
						<CSVUpload token={token} onDone={() => setRefreshKey((k) => k + 1)} />
					</div>
				</div>
			</section>

			<section className="bg-white rounded shadow p-4">
				<h2 className="font-medium mb-2">Transactions</h2>
				<TransactionsTable token={token} refreshKey={refreshKey} />
			</section>

			<Badges token={token} />
		</div>
	</div>
	)
}
