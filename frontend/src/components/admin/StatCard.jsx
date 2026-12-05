export default function StatCard({ title, value, icon: Icon, colorTheme = "emerald", subtitle }) {
  const tones = {
    emerald: "bg-[var(--accent-soft)] text-[var(--accent-primary)]",
    indigo: "bg-[var(--info-soft)] text-[var(--info)]",
    cyan: "bg-[var(--info-soft)] text-[var(--info)]",
    green: "bg-[var(--accent-soft)] text-[var(--accent-primary)]",
    orange: "bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]",
    teal: "bg-[var(--accent-soft)] text-[var(--accent-primary)]",
  }

  const toneClass = tones[colorTheme] || tones.emerald

  return (
    <div className="organic-card p-6 flex items-start justify-between gap-4">
      <div className="space-y-2">
        <p className="text-xs font-bold text-[var(--text-muted)]">{title}</p>
        <p className="text-3xl sm:text-4xl font-metric font-bold tabular-nums text-[var(--text-primary)] leading-none">
          {value}
        </p>
        {subtitle && <p className="text-xs text-[var(--text-muted)] pt-1">{subtitle}</p>}
      </div>
      <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center shrink-0 ${toneClass}`}>
        {Icon && <Icon size={22} />}
      </div>
    </div>
  )
}
