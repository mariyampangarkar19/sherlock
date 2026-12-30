export function Lens({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="27" cy="27" r="16" stroke="currentColor" strokeWidth="4" />
      <circle cx="27" cy="27" r="11" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d="M21 20a9 9 0 0 1 9-3" stroke="currentColor" strokeOpacity="0.6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M39 39l14 14" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
