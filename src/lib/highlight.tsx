export function HighlightMatch({
  text,
  query,
}: {
  text: string
  query: string
}) {
  const clean = query.trim()
  if (!clean) return <>{text}</>

  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, 'ig')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === clean.toLowerCase() ? (
          <strong key={i} className="font-bold text-purple-700">
            {part}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}
