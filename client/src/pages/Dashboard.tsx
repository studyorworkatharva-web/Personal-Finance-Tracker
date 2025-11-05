import { useEffect, useMemo, useState } from 'react'
import { createTransaction, listTransactions } from '../api'
import TransactionsTable from '../components/TransactionsTable'
import Badges from '../components/Badges'
import CSVUpload from '../components/CSVUpload'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import SegmentedTabs from '../components/SegmentedTabs'
import { motion } from 'framer-motion'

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
		<div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-950">
			<div className="max-w-6xl mx-auto p-4 space-y-6">
				<div className="flex items-center justify-between">
					<SegmentedTabs active={'insights'} onChange={(k) => setPage(k)} />
				</div>

			<section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card card-hover p-4 lg:col-span-2">
					<h2 className="font-medium mb-2">Monthly totals</h2>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={monthly}>
								<defs>
									<linearGradient id="totalGradient" x1="0" y1="0" x2="0" y2="1">
										<stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
										<stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
									</linearGradient>
								</defs>
								<CartesianGrid strokeDasharray="3 3" opacity={0.3} />
								<XAxis dataKey="month" />
								<YAxis />
								<Tooltip wrapperStyle={{ borderRadius: 12 }} />
								<Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#totalGradient)" />
							</AreaChart>
						</ResponsiveContainer>
					</div>
				</motion.div>
				<motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card card-hover p-4">
					<h2 className="font-medium mb-2">Quick add</h2>
					<form onSubmit={quickAdd} className="space-y-2">
						<input className="w-full border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
						<input className="w-full border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
						<input className="w-full border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
						<div className="flex gap-2">
							<select className="border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
								<option value="expense">Expense</option>
								<option value="income">Income</option>
							</select>
							<input className="flex-1 border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Category (optional)" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
						</div>
						<button className="w-full bg-blue-600 hover:bg-blue-700 transition-all text-white rounded-full p-2">Add</button>
					</form>
					<div className="mt-4">
						<h3 className="font-medium mb-2">CSV upload</h3>
						<CSVUpload token={token} onDone={() => setRefreshKey((k) => k + 1)} />
					</div>
				</motion.div>
			</section>

			<section className="card card-hover p-4">
				<h2 className="font-medium mb-2">Transactions</h2>
				<TransactionsTable token={token} refreshKey={refreshKey} />
			</section>

			<Badges token={token} />
		</div>
	</div>
	)
}
