export default function Loading() {
  return (
    <section className="container-x pb-28 pt-32 sm:pt-40" aria-busy="true" aria-label="Loading your order">
      <div className="animate-pulse space-y-6">
        <div className="h-6 w-28 rounded bg-ink/10" /><div className="h-14 w-80 max-w-full rounded bg-ink/10" />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"><div className="h-56 rounded-3xl bg-ink/10" /><div className="h-56 rounded-3xl bg-ink/10" /></div>
      </div>
    </section>
  );
}
