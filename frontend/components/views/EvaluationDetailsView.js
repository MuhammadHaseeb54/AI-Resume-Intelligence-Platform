"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Share2,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Briefcase,
  FolderGit2,
  ShieldCheck,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import ScoreCircle from "../ScoreCircle";
import SkillBadge from "../SkillBadge";
import QuestionCard from "../QuestionCard";
import VerdictCard from "../VerdictCard";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import { CardSkeleton } from "../ui/Skeleton";

export default function EvaluationDetailsView({
  evaluationId,
  onBack,
  backLabel = "Back",
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetail = useCallback(async () => {
    if (!evaluationId) return;
    try {
      setLoading(true);
      setError("");
      const res = await API.get(`/evaluations/${evaluationId}`);
      setData(res.data);
    } catch (err) {
      const msg = err?.response?.data?.detail || "Failed to load evaluation report.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [evaluationId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleCopyReport = () => {
    if (!data) return;
    const text = `RESUMIND AI ASSESSMENT REPORT #${data.id}
Candidate: ${data.candidate_name} (${data.candidate_email})
Role: ${data.job_title}
Overall Score: ${data.score}% (${data.relation_level})
Confidence: ${data.confidence_level || "Moderate"}

EXPERIENCE COMPARISON:
${data.experience_comparison || "N/A"}

EDUCATION ASSESSMENT:
${data.education_comparison || "N/A"}

MATCHED REQUIRED SKILLS: ${(data.matched_skills || []).join(", ") || "None"}
MISSING REQUIRED SKILLS: ${(data.missing_skills || []).join(", ") || "None"}

RECOMMENDATION:
${data.explanation}
`;
    navigator.clipboard.writeText(text);
    toast.success("Assessment report copied to clipboard.");
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <CardSkeleton rows={3} />
        <CardSkeleton rows={5} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mei-card p-8 text-center max-w-md mx-auto space-y-4">
        <AlertCircle className="w-8 h-8 text-[#DC453E] mx-auto" />
        <p className="text-sm font-medium text-[#111827]">
          {error || "Evaluation report not found."}
        </p>
        <div className="flex justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={onBack}>
            {backLabel}
          </Button>
          <Button variant="primary" size="sm" onClick={fetchDetail}>
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </Button>
        </div>
      </div>
    );
  }

  const bd = data.breakdown || {};
  const demoSet = new Set(data.demonstrated_skills || []);
  const mentionedSet = new Set(data.mentioned_skills || []);

  const skillComparisonRows = [
    ...(data.matched_skills || []).map((sk) => ({
      skill: sk,
      status: demoSet.has(sk) ? "Demonstrated" : mentionedSet.has(sk) ? "Mentioned Only" : "Matched",
      tone: demoSet.has(sk) ? "success" : "warning",
    })),
    ...(data.missing_skills || []).map((sk) => ({
      skill: sk,
      status: "Missing",
      tone: "error",
    })),
  ];

  return (
    <div className="space-y-6">
      {/* Header & Candidate/Job Identity */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E2E8F5]">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B6475] hover:text-[#0047FF]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold text-[#111827] tracking-tight">
              {data.candidate_name} — {data.job_title}
            </h1>
            <Badge
              tone={
                data.score >= 75 ? "success" : data.score >= 50 ? "warning" : "error"
              }
            >
              {data.relation_level}
            </Badge>
            <Badge tone="neutral">
              Evidence: {data.confidence_level || "Moderate"}
            </Badge>
          </div>
          <p className="text-xs font-mono text-[#5B6475]">
            Report #{data.id} • {data.candidate_email} • {data.confidence_notes}
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleCopyReport}>
          <Share2 className="w-3.5 h-3.5" />
          <span>Copy Report</span>
        </Button>
      </div>

      {/* SECTION A: EVALUATION SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 mei-card p-6 flex flex-col items-center justify-center">
          <ScoreCircle score={data.score} />
          <p className="text-xs font-mono text-[#5B6475] mt-3 text-center">
            Detected Seniority:{" "}
            <strong className="capitalize text-[#111827]">
              {data.resume_summary?.seniority_tier || "fresher"}
            </strong>{" "}
            ({data.years_experience || 0} yrs)
          </p>
        </div>

        <div className="lg:col-span-8 mei-card p-6 space-y-4">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#5B6475]">
            Weighted Assessment Breakdown
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Required Skills (40%)", value: bd.skill_score ?? 0, color: "bg-[#0047FF]" },
              { label: "Relevant Experience (25%)", value: bd.experience_score ?? 0, color: "bg-[#0047FF]" },
              { label: "Project Relevance (15%)", value: bd.project_relevance_score ?? 0, color: "bg-[#C7D7FE]" },
              { label: "Education Fit (10%)", value: bd.education_score ?? 0, color: "bg-[#0F8A54]" },
              { label: "Preferred Skills (10%)", value: bd.preferred_skill_score ?? 0, color: "bg-[#032E99]" },
              { label: "Semantic Similarity", value: bd.semantic_score ?? 0, color: "bg-[#5B6475]" },
            ].map((axis, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#111827]">{axis.label}</span>
                  <span className="font-mono font-semibold text-[#111827]">{axis.value}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#F4F7FE] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(axis.value || 0, 100)}%` }}
                    transition={{ duration: 0.7, delay: idx * 0.06, ease: "easeOut" }}
                    className={`h-full rounded-full ${axis.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Final Recommendation Verdict */}
      <VerdictCard
        text={data.explanation}
        score={data.score}
        recommendation={data.recommendation || data.relation_level}
      />

      {/* SECTION B: DETAILED TECHNICAL FINDINGS */}
      {/* 1. Required Skill Comparison Table & Preferred Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 mei-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F5] flex items-center justify-between">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111827]">
              Required Skill Comparison ({skillComparisonRows.length})
            </h3>
            <span className="text-[11px] font-mono text-[#5B6475]">
              {data.matched_skills?.length || 0} matched • {data.missing_skills?.length || 0} missing
            </span>
          </div>

          {skillComparisonRows.length === 0 ? (
            <p className="p-5 text-xs text-[#5B6475]">
              No explicit required skills were specified by the job.
            </p>
          ) : (
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[10px] font-mono uppercase text-[#5B6475]">
                    <th className="py-2.5 px-4">Required Skill</th>
                    <th className="py-2.5 px-4 text-right">Verification Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F5]">
                  {skillComparisonRows.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-medium text-[#111827] capitalize">
                        {row.skill}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <Badge tone={row.tone}>{row.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Preferred Skills & Extra Skills */}
        <div className="lg:col-span-5 mei-card p-5 space-y-4">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111827] border-b border-[#E2E8F5] pb-2.5">
            Preferred &amp; Additional Skills
          </h3>

          <div className="space-y-2">
            <span className="text-[11px] font-mono text-[#5B6475] block">
              Preferred Skills Matched ({data.preferred_matched?.length || 0})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {data.preferred_matched?.length > 0 ? (
                data.preferred_matched.map((s, i) => <SkillBadge key={i} text={s} type="matched" />)
              ) : (
                <span className="text-xs text-[#5B6475]">None</span>
              )}
            </div>
          </div>

          {data.preferred_missing?.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-mono text-[#5B6475] block">
                Preferred Not Found ({data.preferred_missing.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {data.preferred_missing.map((s, i) => <SkillBadge key={i} text={s} type="neutral" />)}
              </div>
            </div>
          )}

          {data.extra_skills?.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#E2E8F5]">
              <span className="text-[11px] font-mono text-[#5B6475] block">
                Additional Resume Skills
              </span>
              <div className="flex flex-wrap gap-1.5">
                {data.extra_skills.slice(0, 8).map((s, i) => (
                  <SkillBadge key={i} text={s} type="info" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Experience & Education Assessments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="mei-card p-5 space-y-2">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0047FF] flex items-center gap-2">
            <Briefcase className="w-4 h-4" /> Experience Comparison
          </h3>
          <p className="text-xs sm:text-sm text-[#111827] leading-relaxed">
            {data.experience_comparison || "Experience details not verified."}
          </p>
          {data.resume_summary?.internship_months > 0 && (
            <p className="text-[11px] font-mono text-[#5B6475]">
              Internship duration identified separately: {data.resume_summary.internship_months} month(s)
            </p>
          )}
        </div>

        <div className="mei-card p-5 space-y-2">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0047FF] flex items-center gap-2">
            <GraduationCap className="w-4 h-4" /> Education Assessment
          </h3>
          <p className="text-xs sm:text-sm text-[#111827] leading-relaxed">
            {data.education_comparison || "No formal education specified."}
          </p>
        </div>
      </div>

      {/* 3. Strengths, Skill Gaps & Improvement Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="mei-card p-5 space-y-3">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0F8A54] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Candidate Strengths
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#111827]">
            {(data.strengths || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F8A54] shrink-0 mt-0.5" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mei-card p-5 space-y-3">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D97706] flex items-center gap-2">
            <Lightbulb className="w-4 h-4" /> Skill Gaps &amp; Recommendations
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#111827]">
            {[...(data.improvement_areas || []), ...(data.recommendations || [])].map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-[#D97706] font-bold">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Relevant Project Evidence */}
      {data.project_evidence?.length > 0 && (
        <div className="mei-surface-muted p-5 space-y-2">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#111827] flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-[#0047FF]" /> Relevant Project &amp; Work Evidence
          </h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#111827]">
            {data.project_evidence.map((item, i) => (
              <li key={i}>• {item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 5. Targeted Interview Questions */}
      <QuestionCard questions={data.interview_questions || []} />
    </div>
  );
}
