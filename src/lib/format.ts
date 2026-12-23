export function formatInrCapital(amount: number): string {
  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000
    return `₹${crores.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })} Cr`
  }
  if (amount >= 100_000) {
    const lakhs = amount / 100_000
    return `₹${lakhs.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    })} L`
  }
  return `₹${amount.toLocaleString('en-IN')}`
}

export function formatDate(isoDate: string): string {
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
