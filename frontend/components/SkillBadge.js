"use client";

import { CheckCircle2, AlertCircle, Tag } from "lucide-react";

export default function SkillBadge({ text, type = "neutral", onRemove }) {
  const isGood = type === "good" || type === "matched" || type === "success";
  const isBad = type === "bad" || type === "missing" || type === "error";
  const isInfo = type === "info" || type === "preferred";

  const cls = isGood
    ? "bg-[#E6F6EE] text-[#0F8A54] border-[#B6E6CE]"
    : isBad
    ? "bg-[#FDECEB] text-[#DC453E] border-[#F5B8B4]"
    : isInfo
    ? "bg-[#EEF3FF] text-[#0047FF] border-[#C7D7FE]"
    : "bg-[#F4F7FE] text-[#111827] border-[#E2E8F5]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${cls}`}
    >
      {isGood && <CheckCircle2 className="w-3 h-3 shrink-0" />}
      {isBad && <AlertCircle className="w-3 h-3 shrink-0" />}
      {!isGood && !isBad && <Tag className="w-3 h-3 shrink-0 opacity-70" />}

      <span className="capitalize">{text}</span>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ml-0.5 opacity-70 hover:opacity-100 leading-none"
          title="Remove"
        >
          ×
        </button>
      )}
    </span>
  );
}
