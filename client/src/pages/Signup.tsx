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
			<form onSubmit={submit} className="bg-white shadow rounded p-6 w-full max-w-sm space-y-4">
				<h1 className="text-xl font-semibold">Sign up</h1>
				{error && <div className="text-red-600 text-sm">{error}</div>}
				<input className="w-full border rounded p-2" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
				<input className="w-full border rounded p-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
				<button className="w-full bg-blue-600 text-white rounded p-2">Create account</button>
				<div className="text-sm">
					Have an account?{' '}
					<button type="button" className="text-blue-600" onClick={goLogin}>Log in</button>
				</div>
			</form>
		</div>
	)
}
