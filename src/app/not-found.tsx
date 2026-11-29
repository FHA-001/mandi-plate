import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="container-x grid min-h-[70svh] place-items-center pt-32 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="font-display mt-4 text-5xl sm:text-6xl">This page is off the menu</h1>
        <Link href="/" className="btn btn-primary mt-8">Back home</Link>
      </div>
    </section>
  );
}
