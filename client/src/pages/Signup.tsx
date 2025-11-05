import { useState } from 'react'

export default function Signup({ onSignup, goLogin }: { onSignup: (email: string, password: string) => Promise<void>; goLogin: () => void }) {
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState<string | null>(null)

	const submit = async (e: React.FormEvent) => {
		e.preventDefault()
		setError(null)
		try {
			await onSignup(email, password)
		} catch (e: any) {
			setError(e.message || 'Signup failed')
		}
	}

	return (
		<div className="min-h-screen flex items-center justify-center p-4">
			<form onSubmit={submit} className="card p-6 w-full max-w-sm space-y-4">
				<h1 className="text-xl font-semibold">Sign up</h1>
				{error && <div className="text-red-500 text-sm">{error}</div>}
				<input className="w-full border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input className="w-full border rounded p-2 bg-white dark:bg-slate-900 border-gray-200 dark:border-white/15 text-slate-900 dark:text-slate-100 placeholder:text-slate-400" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
				<button className="w-full bg-blue-600 hover:bg-blue-700 transition-all text-white rounded-full p-2">Create account</button>
				<div className="text-sm text-slate-700 dark:text-slate-300">
					Have an account?{' '}
					<button type="button" className="text-blue-600 dark:text-blue-400" onClick={goLogin}>Log in</button>
				</div>
			</form>
		</div>
	)
}
