export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display mt-4 text-5xl sm:text-7xl">{title}</h1>
        <p className="mt-3 text-sm text-ink/70">Last updated: {updated}</p>
        <div className="stripes mt-6 h-2.5 w-24 rounded-full" />
        <div className="mt-8 text-ink/80 [&_a]:font-semibold [&_a]:underline [&_h2]:font-display [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:text-ink [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </section>
  );
}
