"use client";

import { useState } from "react";
import { Copy, Check, MessageSquare } from "lucide-react";
import { toast } from "sonner";

function SingleQuestion({ index, question }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(question);
    setCopied(true);
    toast.success(`Question #${index} copied`);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex items-start justify-between gap-3 p-4 rounded-lg border border-[#E2E8F5] bg-[#FFFFFF] hover:border-[#C7D7FE] transition-colors">
      <div className="flex items-start gap-3 min-w-0">
        <span className="w-6 h-6 shrink-0 rounded-md bg-[#EEF3FF] text-[#0047FF] font-mono text-xs font-semibold flex items-center justify-center mt-0.5">
          {index}
        </span>
        <p className="text-xs sm:text-sm text-[#111827] leading-relaxed font-medium">
          {question}
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="shrink-0 p-1.5 rounded-md text-[#5B6475] hover:text-[#0047FF] hover:bg-[#F4F7FE] transition-colors"
        title="Copy question"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-[#0F8A54]" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
      </button>
    </div>
  );
}

export default function QuestionCard({ index, question, questions }) {
  if (Array.isArray(questions)) {
    if (questions.length === 0) return null;
    return (
      <div className="mei-card p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[#E2E8F5] pb-3">
          <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0047FF] flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Targeted Interview Questions ({questions.length})
          </h4>
        </div>
        <div className="space-y-2.5">
          {questions.map((q, idx) => (
            <SingleQuestion key={idx} index={idx + 1} question={q} />
          ))}
        </div>
      </div>
    );
  }

  return <SingleQuestion index={index} question={question} />;
}
