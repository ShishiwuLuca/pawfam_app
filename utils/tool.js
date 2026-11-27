export function formatTimestamp(date = new Date()) {
	const pad = (n) => String(n).padStart(2, '0')
	const d = new Date(date)
	if (Number.isNaN(d.getTime())) return '-'
	const year = d.getFullYear()
	const month = pad(d.getMonth() + 1)
	const day = pad(d.getDate())
	const hours = pad(d.getHours())
	const minutes = pad(d.getMinutes())
	const seconds = pad(d.getSeconds())
	return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}
