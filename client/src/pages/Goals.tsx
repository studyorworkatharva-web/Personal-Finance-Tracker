import { useEffect, useMemo, useState } from 'react'
import { createGoal, deleteGoal, listGoals, updateGoal } from '../api'

export default function Goals({ token, goBack }: { token: string; goBack: () => void }) {
    const [items, setItems] = useState<any[]>([])
    const [form, setForm] = useState({ title: '', target_amount: '', current_amount: '', deadline: '' })

    const refresh = () => { listGoals(token).then(setItems).catch(() => setItems([])) }
    useEffect(() => { refresh() }, [token])

    const onAdd = async (e: React.FormEvent) => {
        e.preventDefault()
        await createGoal(token, {
            title: form.title,
            target_amount: parseFloat(form.target_amount),
            current_amount: form.current_amount ? parseFloat(form.current_amount) : 0,
            deadline: form.deadline || undefined,
        })
        setForm({ title: '', target_amount: '', current_amount: '', deadline: '' })
        refresh()
    }

    const pct = (g: any) => Math.min(100, Math.max(0, (g.current_amount / g.target_amount) * 100))

    return (
        <div className="min-h-screen max-w-3xl mx-auto p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold">Goals</h1>
                <button className="text-blue-600" onClick={goBack}>Back</button>
            </div>
            <div className="card p-4">
                <h2 className="font-medium mb-2">Add Goal</h2>
                <form onSubmit={onAdd} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                    <input className="border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                    <input className="border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Target" value={form.target_amount} onChange={e => setForm({ ...form, target_amount: e.target.value })} />
                    <input className="border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Current" value={form.current_amount} onChange={e => setForm({ ...form, current_amount: e.target.value })} />
                    <input className="border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
                    <button className="bg-blue-600 hover:bg-blue-700 transition-all text-white rounded-full px-3 py-2 md:col-span-4">Create</button>
                </form>
            </div>
            <div className="card p-4">
                <h2 className="font-medium mb-2">Your Goals</h2>
                <ul className="space-y-3">
                    {items.map(g => (
                        <li key={g.id} className="border rounded p-3 border-gray-200 dark:border-white/10">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="font-medium">{g.title}</div>
                                    <div className="text-xs text-gray-600 dark:text-slate-400">Target ${g.target_amount} • Current ${g.current_amount}</div>
                                </div>
                                <button className="text-red-500 hover:text-red-400" onClick={() => deleteGoal(token, g.id).then(refresh)}>Delete</button>
                            </div>
                            <div className="h-2 bg-gray-200 dark:bg-white/10 rounded mt-2">
                                <div className="h-2 bg-green-500 rounded" style={{ width: pct(g) + '%' }} />
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}


