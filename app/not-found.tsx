import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-surface-2 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="inline-flex w-20 h-20 rounded-3xl items-center justify-center mb-6"
             style={{ background: '#EEEDFE' }}>
          <span className="text-4xl">🔍</span>
        </div>
        <h1 className="text-6xl font-black text-ink-1 mb-2">404</h1>
        <h2 className="text-xl font-bold text-ink-2 mb-3">Boggan ma jiro</h2>
        <p className="text-ink-3 text-sm mb-8">
          Boggaagaad raadinayso laguma helin nidaamka. Fadlan hubi URL-ka ama ku laabo bogga hore.
        </p>
        <Link href="/dashboard"
          className="btn-primary inline-flex">
          ← Ku laabo Dashboard
        </Link>
      </div>
    </div>
  );
}
