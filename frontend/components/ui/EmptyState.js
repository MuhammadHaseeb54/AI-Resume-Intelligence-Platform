"use client";

import Button from "./Button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="mei-card py-14 px-6 text-center max-w-full">
      {Icon && (
        <div className="w-11 h-11 mx-auto mb-3.5 rounded-lg bg-[#EEF3FF] border border-[#E2E8F5] flex items-center justify-center text-[#0047FF]">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#111827]">{title}</h3>
      {description && (
        <p className="text-xs sm:text-sm text-[#5B6475] max-w-md mx-auto mt-1.5 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
