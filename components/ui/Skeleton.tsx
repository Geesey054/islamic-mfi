export function SkeletonRow({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b border-border-1">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="tbl-td">
          <div className="skeleton h-4 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3">
      <div className="skeleton h-5 rounded w-1/2" />
      <div className="skeleton h-4 rounded w-3/4" />
      <div className="skeleton h-4 rounded w-2/3" />
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="stat-card space-y-3">
          <div className="skeleton h-8 w-8 rounded-xl" />
          <div className="skeleton h-7 rounded w-2/3" />
          <div className="skeleton h-3 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
