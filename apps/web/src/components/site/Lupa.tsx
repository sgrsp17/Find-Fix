/** Lupa do "Find", em traço fino, usada como elemento gráfico de fundo (decorativo). */
export function Lupa({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="26" cy="26" r="16" vectorEffect="non-scaling-stroke" />
      <path d="M38 38 L56 56" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
