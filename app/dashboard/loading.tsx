export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="h-8 w-64 rounded-lg bg-line/70" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-28 rounded-2xl bg-line/60" />)}
      </div>
      <div className="h-64 rounded-2xl bg-line/50" />
    </div>
  );
}
