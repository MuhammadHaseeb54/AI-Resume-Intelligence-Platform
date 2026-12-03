"use client";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  type = "button",
  ...props
}) {
  const variants = {
    primary:
      "bg-[#0047FF] text-white hover:bg-[#003AD6] border border-[#0047FF] shadow-editorial",
    accent:
      "bg-[#FFB400] text-[#111827] hover:bg-[#EDA700] border border-[#FFB400] font-semibold shadow-editorial",
    secondary:
      "bg-white text-[#111827] hover:bg-[#F4F7FE] border border-[#E2E8F5]",
    subtle:
      "bg-[#EEF3FF] text-[#0047FF] hover:bg-[#DCE7FF] border border-[#C7D7FE]",
    info:
      "bg-[#EEF3FF] text-[#032E99] hover:bg-[#DCE7FF] border border-[#C7D7FE]",
    destructive:
      "bg-[#FDECEB] text-[#DC453E] hover:bg-[#FAD8D6] border border-[#F5B8B4]",
    ghost:
      "bg-transparent text-[#5B6475] hover:text-[#111827] hover:bg-[#EEF3FF] border border-transparent",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
    md: "px-4 py-2 text-xs font-semibold gap-2 rounded-lg",
    lg: "px-5 py-2.5 text-sm font-semibold gap-2 rounded-lg",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0047FF]/10 active:translate-y-0 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#0047FF]/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
