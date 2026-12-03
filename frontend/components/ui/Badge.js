"use client";

export default function Badge({ children, tone = "neutral", className = "" }) {
  const tones = {
    neutral: "bg-[#F4F7FE] text-[#111827] border-[#E2E8F5]",
    teal: "bg-[#EEF3FF] text-[#0047FF] border-[#C7D7FE]",
    success: "bg-[#E6F6EE] text-[#0F8A54] border-[#B6E6CE]",
    warning: "bg-[#FFF3D6] text-[#C26A00] border-[#FAD789]",
    error: "bg-[#FDECEB] text-[#DC453E] border-[#F5B8B4]",
    info: "bg-[#EEF3FF] text-[#0047FF] border-[#C7D7FE]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-mono font-medium tracking-tight ${
        tones[tone] || tones.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
