import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-32 text-center">
      <p className="font-mono text-sm text-green">quiet</p>
      <h1 className="mt-3 text-3xl font-semibold">Nothing answered at this address.</h1>
      <p className="mt-4 text-ink-soft"><Link href="/" className="text-cyan underline">Back to the start</Link></p>
    </div>
  );
}
