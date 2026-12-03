"use client";

import { useState } from "react";
import { History, Sparkles, Search, ArrowRight, X } from "lucide-react";
import { useAuth } from "../../lib/authContext";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";

export default function EvaluationsView({
  evaluations = [],
  setActiveSection,
  onSelectEvaluation,
}) {
  const { isRecruiter } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = evaluations.filter((ev) => {
    const q = searchTerm.toLowerCase();
    return (
      ev.candidate_name?.toLowerCase().includes(q) ||
      ev.job_title?.toLowerCase().includes(q) ||
      ev.explanation?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={[isRecruiter ? "Recruiter" : "Job Seeker", isRecruiter ? "Evaluation History" : "Evaluation Results"]}
        title={isRecruiter ? "Evaluation History" : "My Evaluation Results"}
        description={
          isRecruiter
            ? `Review past candidate assessments and recommendations (${evaluations.length}).`
            : `Detailed compatibility assessments generated for your applications and job checks (${evaluations.length}).`
        }
        actions={
          <Button
            variant="primary"
            size="md"
            onClick={() => setActiveSection(isRecruiter ? "evaluate" : "browse_jobs")}
          >
            <Sparkles className="w-4 h-4" />
            <span>{isRecruiter ? "Evaluate Resume" : "Browse Jobs"}</span>
          </Button>
        }
      />

      {evaluations.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
          <input
            type="text"
            placeholder="Search by job title, candidate, or summary..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full mei-input pl-9 pr-9 py-2 text-xs sm:text-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6475]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {evaluations.length === 0 ? (
        <EmptyState
          icon={History}
          title="No Evaluation Reports Yet"
          description={
            isRecruiter
              ? "Evaluate an authorized candidate resume against one of your jobs to generate a structured assessment report."
              : "Browse open jobs and click Check Fit or Apply to inspect how your resume aligns."
          }
          actionLabel={isRecruiter ? "Evaluate Resume" : "Browse Jobs"}
          onAction={() => setActiveSection(isRecruiter ? "evaluate" : "browse_jobs")}
        />
      ) : (
        <div className="mei-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[11px] font-mono uppercase tracking-wider text-[#5B6475]">
                  <th className="py-3 px-4">Job Role</th>
                  <th className="py-3 px-4">Candidate / Resume</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F5]">
                {filtered.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#FFFFFF]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#111827] text-sm">
                        {ev.job_title || `Job #${ev.job_id}`}
                      </div>
                      <p className="text-[11px] text-[#5B6475] line-clamp-1 max-w-md mt-0.5">
                        {ev.explanation}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#111827]">
                      {ev.candidate_name || `Resume #${ev.candidate_id}`}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge
                        tone={ev.score >= 75 ? "success" : ev.score >= 50 ? "warning" : "error"}
                      >
                        {ev.relation_level || "Analyzed"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#111827] whitespace-nowrap">
                      {ev.score}%
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onSelectEvaluation(ev.id)}
                      >
                        <span>View Report</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
