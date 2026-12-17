const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")"

/** Gradiente radial com textura granulada. Estático, sem JS e sem animação. */
export default function GrainGradient({
  from,
  to,
  className = '',
}: {
  from: string
  to: string
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundImage: `radial-gradient(circle at 30% 25%, ${from}, ${to})` }}
    >
      <div
        className="absolute inset-0 opacity-40 mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />
    </div>
  )
}
