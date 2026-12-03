"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function ScoreCircle({ score = 0, label = "MATCH SCORE" }) {
  const numericScore = Math.min(Math.max(Math.round(score || 0), 0), 100);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let rafId = null;
    const duration = 900;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(eased * numericScore));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [numericScore]);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numericScore / 100) * circumference;

  const strokeColor =
    numericScore >= 75
      ? "#0047FF"
      : numericScore >= 50
      ? "#FF6B00"
      : "#DC453E";

  const tierText =
    numericScore >= 75
      ? "Strong Match"
      : numericScore >= 50
      ? "Moderate Match"
      : "Low Match";

  const tierStyle =
    numericScore >= 75
      ? "bg-[#EEF3FF] text-[#0047FF] border-[#C7D7FE]"
      : numericScore >= 50
      ? "bg-[#FFF3D6] text-[#C26A00] border-[#FAD789]"
      : "bg-[#FDECEB] text-[#DC453E] border-[#F5B8B4]";

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-36 h-36 flex items-center justify-center">
        {numericScore >= 75 && (
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.92, opacity: 0.35 }}
            animate={{ scale: [0.94, 1.05, 0.94], opacity: [0.35, 0.12, 0.35] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-1 rounded-full border-2 border-[#0047FF]/30 pointer-events-none"
          />
        )}

        <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            stroke="#EEF3FF"
            strokeWidth="10"
            fill="transparent"
          />
          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            stroke={strokeColor}
            strokeWidth="10"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="flex items-baseline font-mono">
            <span className="text-3xl font-bold tracking-tight text-[#111827]">
              {displayScore}
            </span>
            <span className="text-sm font-semibold text-[#5B6475] ml-0.5">%</span>
          </div>
          <span className="text-[9px] font-mono font-semibold tracking-[0.14em] text-[#5B6475] uppercase mt-0.5">
            {label}
          </span>
        </div>
      </div>

      <motion.span
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className={`mt-2.5 px-3 py-1 rounded-md text-[11px] font-mono font-semibold border ${tierStyle}`}
      >
        {tierText}
      </motion.span>
    </div>
  );
}
