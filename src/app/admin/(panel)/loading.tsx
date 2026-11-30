export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-3"><div className="h-6 w-24 rounded bg-ink/10" /><div className="h-14 w-72 max-w-full rounded bg-ink/10" /></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-28 rounded-3xl bg-ink/10" />)}
      </div>
      <div className="h-64 rounded-3xl bg-ink/10" />
    </div>
  );
}
