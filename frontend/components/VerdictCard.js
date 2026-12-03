"use client";

import { useState } from "react";
import { Award, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function VerdictCard({ text, score = 0, recommendation }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Summary copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const label =
    recommendation ||
    (score >= 75 ? "Strong Match" : score >= 50 ? "Moderate Match" : "Low Match");

  const accentCls =
    score >= 75
      ? "border-l-4 border-l-[#0047FF]"
      : score >= 50
      ? "border-l-4 border-l-[#032E99]"
      : "border-l-4 border-l-[#DC453E]";

  return (
    <div className={`mei-card p-5 space-y-3 ${accentCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#0047FF]" />
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111827]">
            Executive Assessment • {label}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[#5B6475] hover:text-[#111827] bg-[#F4F7FE] border border-[#E2E8F5] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#0F8A54]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      <p className="text-sm text-[#111827] leading-relaxed">
        {text || "No assessment summary available."}
      </p>
    </div>
  );
}
