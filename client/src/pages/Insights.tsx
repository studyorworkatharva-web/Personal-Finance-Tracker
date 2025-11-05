import { useEffect, useState } from 'react'
import { generateInsights, listInsights, saveInsights, listTransactions } from '../api'

export default function Insights({ token, userId, goBack }: { token: string; userId: string; goBack: () => void }) {
    const [stored, setStored] = useState<any[]>([])
    const [generated, setGenerated] = useState<any[] | null>(null)
    const [loading, setLoading] = useState(false)
    const [focus, setFocus] = useState('')
    const [days, setDays] = useState('30')
    const [noCache, setNoCache] = useState(false)

    const refresh = () => {
        listInsights(token).then(setStored).catch(() => setStored([]))
    }

    useEffect(() => { refresh() }, [token])

    const onGenerate = async () => {
        setLoading(true)
        try {
            const tx = await listTransactions(token, parseInt(days || '30', 10))
            const res = await generateInsights(userId, parseInt(days || '30', 10), focus || undefined, noCache, tx)
            setGenerated(res.insights || [])
        } finally {
            setLoading(false)
        }
    }

    const onSave = async () => {
        if (!generated || generated.length === 0) return
        await saveInsights(token, generated.map(i => ({ title: i.title, detail: i.detail, impact_score: i.impact_score })))
        refresh()
    }

    return (
        <div className="min-h-screen max-w-3xl mx-auto p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-semibold">AI Insights</h1>
                <button className="text-blue-600" onClick={goBack}>Back</button>
            </div>
            <div className="bg-white rounded shadow p-4">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="font-medium">Generate fresh insights</h2>
                    <div className="flex gap-2">
                        <input className="border rounded p-2 text-sm" placeholder="Focus (e.g. spending)" value={focus} onChange={e => setFocus(e.target.value)} />
                        <select className="border rounded p-2 text-sm" value={days} onChange={e => setDays(e.target.value)}>
                            <option value="30">Last 30 days</option>
                            <option value="60">Last 60 days</option>
                            <option value="90">Last 90 days</option>
                        </select>
                        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={noCache} onChange={e => setNoCache(e.target.checked)} />
                            <span>Bypass cache</span>
                        </label>
                        <button onClick={onGenerate} className="bg-blue-600 text-white rounded px-3 py-1" disabled={loading}>{loading ? 'Generating...' : 'Generate'}</button>
                        <button onClick={onSave} className="bg-slate-900 text-white rounded px-3 py-1" disabled={!generated || generated.length === 0}>Save</button>
                    </div>
                </div>
                {generated && (
                    <ul className="mt-3 space-y-2">
                        {generated.map((i, idx) => (
                            <li key={idx} className="p-3 border rounded">
                                <div className="font-medium">{i.title}</div>
                                <div className="text-sm text-gray-700">{i.detail}</div>
                                <div className="text-xs mt-1">Impact: {(i.impact_score * 100).toFixed(0)}%</div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="bg-white rounded shadow p-4">
                <h2 className="font-medium">Stored insights</h2>
                <ul className="mt-3 space-y-2">
                    {stored.map((i) => (
                        <li key={i.id} className="p-3 border rounded">
                            <div className="font-medium">{i.title}</div>
                            <div className="text-sm text-gray-700">{i.detail}</div>
                            <div className="text-xs mt-1">Impact: {(i.impact_score * 100).toFixed(0)}% • {new Date(i.created_at).toLocaleString()}</div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}


