import { BarChart3, Target, Play } from 'lucide-react'

export default function SegmentedTabs({ active, onChange }: { active: 'insights' | 'goals' | 'simulate'; onChange: (v: 'insights' | 'goals' | 'simulate') => void }) {
	const items: { key: 'insights' | 'goals' | 'simulate'; label: string; icon: any }[] = [
		{ key: 'insights', label: 'Insights', icon: BarChart3 },
		{ key: 'goals', label: 'Goals', icon: Target },
		{ key: 'simulate', label: 'Simulate', icon: Play },
	]
	return (
		<div className="inline-flex rounded-full border border-gray-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur p-1">
			{items.map(({ key, label, icon: Icon }) => (
				<button key={key} onClick={() => onChange(key)} className={`px-3 py-1.5 rounded-full text-sm flex items-center gap-1 transition-all ${active === key ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
					<Icon size={14} /> {label}
				</button>
			))}
		</div>
	)
}


