import { useRef, useState } from 'react'
import { uploadCsv } from '../api'

export default function CSVUpload({ token, onDone }: { token: string; onDone: () => void }) {
	const inputRef = useRef<HTMLInputElement | null>(null)
	const [message, setMessage] = useState<string | null>(null)

	const onSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return
		try {
			const res = await uploadCsv(token, file)
			setMessage(`Inserted ${res.inserted}, Skipped ${res.skipped}`)
			onDone()
		} catch (err: any) {
			setMessage(err.message || 'Upload failed')
		}
	}

	return (
		<div className="space-y-2">
			<input ref={inputRef} type="file" accept=".csv" onChange={onSelect} className="block" />
			{message && <div className="text-sm text-gray-600">{message}</div>}
		</div>
	)
}
