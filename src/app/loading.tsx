export default function Loading() {
  return (
    <div className="container-x py-14" role="status" aria-live="polite">
      <span className="sr-only">Chargement de la page…</span>
      <div className="animate-pulse space-y-4">
        <div className="h-3 w-24 rounded-full bg-encre/10" />
        <div className="h-9 w-2/3 max-w-xl rounded-lg bg-encre/10" />
        <div className="h-3 w-full max-w-2xl rounded-full bg-encre/8" />
        <div className="h-3 w-5/6 max-w-xl rounded-full bg-encre/8" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-encre/8" />
          ))}
        </div>
      </div>
    </div>
  );
}
