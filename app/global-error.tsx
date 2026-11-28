'use client';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#F6F4EF', color: '#0E1B2A', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, textAlign: 'center', padding: 20 }}>
        <div>
          <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
          <p style={{ color: '#5B6877' }}>Please try again. If it continues, email deyjoydip12@gmail.com</p>
          <button onClick={reset} style={{ background: '#14405F', color: '#fff', border: 0, borderRadius: 12, padding: '10px 18px', fontSize: 15, cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
