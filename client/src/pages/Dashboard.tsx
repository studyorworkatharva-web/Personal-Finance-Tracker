import { useEffect, useMemo, useState } from 'react'
import { createTransaction, listTransactions } from '../api'
import TransactionsTable from '../components/TransactionsTable'
import CSVUpload from '../components/CSVUpload'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard({ token, userEmail, onLogout }: { token: string; userEmail: string; onLogout: () => void }) {
	const [refreshKey, setRefreshKey] = useState(0)
	const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), description: '', amount: '' })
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
		await createTransaction(token, { date: form.date, description: form.description, amount: parseFloat(form.amount) })
		setForm({ date: new Date().toISOString().slice(0, 10), description: '', amount: '' })
		setRefreshKey((k) => k + 1)
	}

	return (
		<div className="min-h-screen max-w-6xl mx-auto p-4 space-y-6">
			<header className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">Dashboard</h1>
				<div className="text-sm flex items-center gap-3">
					<span>{userEmail}</span>
					<button onClick={onLogout} className="bg-gray-200 rounded px-3 py-1">Logout</button>
				</div>
			</header>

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
		</div>
	)
}
