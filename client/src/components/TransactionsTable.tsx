import { useEffect, useState } from 'react'
import { listTransactions } from '../api'
import { Utensils, Plane, ShoppingCart, Wifi, Car, PiggyBank } from 'lucide-react'

export default function TransactionsTable({ token, refreshKey = 0 }: { token: string; refreshKey?: number }) {
	const [rows, setRows] = useState<any[]>([])

	useEffect(() => {
		listTransactions(token).then(setRows).catch(console.error)
	}, [token, refreshKey])

	const categoryIcon = (c?: string) => {
		const k = (c || '').toLowerCase()
		if (k.includes('food') || k.includes('dining') || k.includes('restaurant')) return <Utensils size={14} />
		if (k.includes('travel') || k.includes('flight')) return <Plane size={14} />
		if (k.includes('sub') || k.includes('net') || k.includes('wifi')) return <Wifi size={14} />
		if (k.includes('car') || k.includes('fuel') || k.includes('ride')) return <Car size={14} />
		if (k.includes('income') || k.includes('salary')) return <PiggyBank size={14} />
		return <ShoppingCart size={14} />
	}

	return (
		<div className="overflow-x-auto rounded-2xl border border-gray-200/60 dark:border-white/10">
			<table className="min-w-full text-sm">
				<thead className="bg-slate-50/80 dark:bg-slate-900/30">
					<tr className="text-left">
						<th className="p-2">Date</th>
						<th className="p-2">Description</th>
						<th className="p-2">Category</th>
						<th className="p-2 text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r, idx) => (
						<tr key={r.id} className={`transition-colors ${idx % 2 ? 'bg-white/60 dark:bg-white/0' : ''} hover:bg-slate-50 dark:hover:bg-slate-800/40`}>
							<td className="p-2">{new Date(r.date).toLocaleDateString()}</td>
							<td className="p-2">{r.description}</td>
							<td className="p-2 flex items-center gap-1">{categoryIcon(r.category)}<span>{r.category || '-'}</span></td>
							<td className={`p-2 text-right font-medium ${r.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{r.amount.toFixed(2)}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
