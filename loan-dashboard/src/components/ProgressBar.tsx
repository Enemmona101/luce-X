export default function ProgressBar({ fraction }: { fraction: number }) {
  const pct = Math.max(0, Math.min(1, fraction)) * 100
  return (
    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700">
      <div
        className="h-1.5 rounded-full bg-violet-600 transition-all dark:bg-violet-400"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
