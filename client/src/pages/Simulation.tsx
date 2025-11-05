import { useState } from 'react'
import { simulate } from '../api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Simulation({ userId, goBack }: { userId: string; goBack: () => void }) {
    const [form, setForm] = useState({ income: '', expenses: '', incPct: '', expPct: '', months: '' })
    const [data, setData] = useState<any | null>(null)
    const onRun = async (e: React.FormEvent) => {
        e.preventDefault()
        const res = await simulate({
            user_id: userId,
            monthly_income: parseFloat(form.income),
            monthly_expenses: parseFloat(form.expenses),
            change_income_pct: parseFloat(form.incPct),
            change_expenses_pct: parseFloat(form.expPct),
            months: parseInt(form.months, 10),
        })
        setData(res)
    }
    return (
        <div className="min-h-screen max-w-4xl mx-auto p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold">Scenario Simulation</h1>
                <button className="text-blue-600" onClick={goBack}>Back</button>
            </div>
            <form onSubmit={onRun} className="bg-white p-4 rounded shadow space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="block">
                        <span className="text-sm text-slate-600">Monthly income</span>
                        <input type="number" inputMode="decimal" className="mt-1 border rounded p-2 w-full" placeholder="e.g. 5000" value={form.income} onChange={e => setForm({ ...form, income: e.target.value })} />
                    </label>
                    <label className="block">
                        <span className="text-sm text-slate-600">Monthly expenses</span>
                        <input type="number" inputMode="decimal" className="mt-1 border rounded p-2 w-full" placeholder="e.g. 4000" value={form.expenses} onChange={e => setForm({ ...form, expenses: e.target.value })} />
                    </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <label className="block">
                        <span className="text-sm text-slate-600">Income change (fraction)</span>
                        <input type="number" step="0.01" inputMode="decimal" className="mt-1 border rounded p-2 w-full" placeholder="e.g. 0.10 for +10%" value={form.incPct} onChange={e => setForm({ ...form, incPct: e.target.value })} />
                    </label>
                    <label className="block">
                        <span className="text-sm text-slate-600">Expenses change (fraction)</span>
                        <input type="number" step="0.01" inputMode="decimal" className="mt-1 border rounded p-2 w-full" placeholder="e.g. -0.05 for -5%" value={form.expPct} onChange={e => setForm({ ...form, expPct: e.target.value })} />
                    </label>
                    <label className="block">
                        <span className="text-sm text-slate-600">Months</span>
                        <input type="number" className="mt-1 border rounded p-2 w-full" placeholder="e.g. 12" value={form.months} onChange={e => setForm({ ...form, months: e.target.value })} />
                    </label>
                </div>
                <div className="pt-1">
                    <button className="bg-blue-600 text-white rounded px-4 py-2">Run</button>
                </div>
            </form>
            {data && (
                <div className="bg-white p-4 rounded shadow">
                    <div className="text-sm text-gray-600">Baseline monthly savings: ${data.baseline_monthly_savings} • Scenario monthly savings: ${data.scenario_monthly_savings}</div>
                    <div className="h-64 mt-3">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.cumulative}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="projected_savings" stroke="#10b981" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    )
}


