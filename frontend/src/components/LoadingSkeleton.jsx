export const TripCardSkeleton = () => (
  <div className="glass-card p-4 space-y-3">
    <div className="skeleton h-32 w-full" />
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton h-4 w-1/2" />
    <div className="flex gap-2">
      <div className="skeleton h-8 w-16" />
      <div className="skeleton h-8 w-16" />
    </div>
  </div>
);

export const StatCardSkeleton = () => (
  <div className="glass-card p-5 space-y-2">
    <div className="skeleton h-3 w-1/2" />
    <div className="skeleton h-8 w-1/3" />
  </div>
);

export const GridSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <TripCardSkeleton key={i} />
    ))}
  </div>
);
