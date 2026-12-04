export function GradientTitleText({ text }) {
  const words = String(text || '').trim().split(/\s+/)
  if (words.length <= 1) return <span className="gradient-text">{text}</span>
  const last = words.pop()
  return (
    <>
      {words.join(' ')}{' '}
      <span className="gradient-text">{last}</span>
    </>
  )
}
