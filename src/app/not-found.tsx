import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found, Lakshmi Kiran' };

export default function NotFound() {
  return (
    <main className="wrap work">
      <h1>Wrong turn.</h1>
      <p>
        There’s no page at this address. <a href="/">Go back to the start</a>
      </p>
    </main>
  );
}
