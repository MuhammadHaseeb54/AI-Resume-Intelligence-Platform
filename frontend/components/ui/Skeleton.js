"use client";

export function CardSkeleton({ rows = 3 }) {
  return (
    <div className="mei-card p-5 space-y-3 animate-pulse">
      <div className="h-4 bg-[#F4F7FE] rounded w-1/3" />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-3 bg-[#F4F7FE] rounded w-full" />
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 4 }) {
  return (
    <div className="mei-card overflow-hidden animate-pulse">
      <div className="h-10 bg-[#F4F7FE] border-b border-[#E2E8F5]" />
      <div className="divide-y divide-[#E2E8F5]">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="h-3.5 bg-[#F4F7FE] rounded w-1/3" />
            <div className="h-3.5 bg-[#F4F7FE] rounded w-1/5" />
            <div className="h-3.5 bg-[#F4F7FE] rounded w-1/6" />
          </div>
        ))}
      </div>
    </div>
  );
}
