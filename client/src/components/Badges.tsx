import { useEffect, useState } from 'react'
import { listBadges } from '../api'

export default function Badges({ token }: { token: string }) {
    const [items, setItems] = useState<any[]>([])
    useEffect(() => { listBadges(token).then(setItems).catch(() => setItems([])) }, [token])
    if (!items.length) return null
    return (
        <div className="bg-white rounded shadow p-4">
            <h2 className="font-medium mb-2">Badges</h2>
            <div className="flex flex-wrap gap-2">
                {items.map(b => (
                    <div key={b.id} className="px-3 py-2 border rounded">
                        <div className="text-sm font-medium">{b.title}</div>
                        <div className="text-xs text-gray-600">{b.description}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}


