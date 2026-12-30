export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="border-b border-[#D2CDBC]/10 pb-8">
        <div className="h-2.5 w-40 animate-pulse rounded-full bg-[#394249]" />
        <div className="mt-4 h-12 w-72 animate-pulse rounded-2xl bg-[#394249]" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="glass-soft overflow-hidden rounded-3xl">
            <div className="aspect-[4/5] w-full animate-pulse bg-[#394249]/60" />
            <div className="space-y-3 p-5">
              <div className="h-2 w-24 animate-pulse rounded-full bg-[#394249]" />
              <div className="h-5 w-3/4 animate-pulse rounded-lg bg-[#394249]" />
              <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#394249]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
