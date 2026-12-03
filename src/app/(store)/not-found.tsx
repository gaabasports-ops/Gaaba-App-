import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display-xl mt-3 text-bone">That was a miss</h1>
      <p className="mx-auto mt-4 max-w-md text-bone-400">The page you are looking for has moved or never existed. Get back in the ring.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn-primary btn-lg">
          Shop The Collection
        </Link>
        <Link href="/" className="btn-outline btn-lg">
          Back to home
        </Link>
      </div>
    </div>
  );
}
