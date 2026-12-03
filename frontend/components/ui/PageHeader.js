"use client";

import { ChevronRight } from "lucide-react";

export default function PageHeader({
  breadcrumb = [],
  title,
  description,
  actions = null,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E8F5]">
      <div className="space-y-1 min-w-0">
        {breadcrumb.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[11px] font-mono text-[#5B6475] uppercase tracking-wider"
          >
            {breadcrumb.map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="w-3 h-3 text-[#5B6475]" />}
                <span
                  className={
                    idx === breadcrumb.length - 1
                      ? "text-[#0047FF] font-semibold"
                      : ""
                  }
                >
                  {item}
                </span>
              </span>
            ))}
          </nav>
        )}

        <h1 className="text-2xl font-semibold text-[#111827] tracking-tight leading-snug">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-[#5B6475] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
