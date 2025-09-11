import { useEffect, useState } from 'react'
import { listTransactions } from '../api'

export default function TransactionsTable({ token, refreshKey = 0 }: { token: string; refreshKey?: number }) {
	const [rows, setRows] = useState<any[]>([])

	useEffect(() => {
		listTransactions(token).then(setRows).catch(console.error)
	}, [token, refreshKey])

	return (
		<div className="overflow-x-auto">
			<table className="min-w-full text-sm">
				<thead>
					<tr className="text-left border-b">
						<th className="p-2">Date</th>
						<th className="p-2">Description</th>
						<th className="p-2">Category</th>
						<th className="p-2 text-right">Amount</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((r) => (
						<tr key={r.id} className="border-b">
							<td className="p-2">{new Date(r.date).toLocaleDateString()}</td>
							<td className="p-2">{r.description}</td>
							<td className="p-2">{r.category || '-'}</td>
							<td className="p-2 text-right">{r.amount.toFixed(2)}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
