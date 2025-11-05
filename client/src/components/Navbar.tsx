import { Sun, Moon, LogOut } from 'lucide-react'

export default function Navbar({ userEmail, onLogout, dark, toggleDark }: { userEmail: string; onLogout: () => void; dark: boolean; toggleDark: () => void }) {
	return (
		<div className="border-b bg-white/70 dark:bg-slate-900/60 backdrop-blur supports-[backdrop-filter]:bg-white/50 dark:supports-[backdrop-filter]:bg-slate-900/40">
			<div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
				<div className="flex items-center gap-3">
					<div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand to-blue-700" />
					<div className="text-sm font-semibold tracking-tight">Finance Tracker</div>
				</div>
				<div className="flex items-center gap-2 text-sm">
					<button aria-label="Toggle theme" onClick={toggleDark} className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
						{dark ? <Sun size={16} /> : <Moon size={16} />}
					</button>
					<span className="hidden sm:inline text-slate-600 dark:text-slate-300">{userEmail}</span>
					<button onClick={onLogout} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-all">
						<LogOut size={14} /> <span>Logout</span>
					</button>
				</div>
			</div>
		</div>
	)
}


