"use client";

import { useState, useRef } from "react";
import {
  User,
  Briefcase,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import API from "../lib/api";
import SkillBadge from "./SkillBadge";
import Button from "./ui/Button";
import PageHeader from "./ui/PageHeader";
import EmptyState from "./ui/EmptyState";

export default function EvaluationPanel({
  candidateId,
  jobId,
  candidatesList = [],
  jobsList = [],
  onSelectCandidate,
  onSelectJob,
  onEvaluationCompleted,
  onViewFullReport,
  setActiveSection,
}) {
  const [step, setStep] = useState(1); // 1: Candidate, 2: Job, 3: Review & Evaluate
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const inFlightRef = useRef(false);

  const selectedCandidate =
    candidatesList.find((c) => Number(c.id) === Number(candidateId)) || null;
  const selectedJob =
    jobsList.find((j) => Number(j.id) === Number(jobId)) || null;

  const progressSteps = [
    "Parsing structured resume evidence...",
    "Extracting required & preferred job benchmarks...",
    "Computing 5-axis skill, seniority & project fit...",
    "Generating structured evaluation report...",
  ];

  const handleStartEvaluation = async () => {
    if (inFlightRef.current || loading) return;
    setErrorMsg("");

    if (!selectedCandidate || !selectedJob) {
      setErrorMsg("Please select both an authorized candidate resume and a job posting.");
      return;
    }

    inFlightRef.current = true;
    setLoading(true);
    setLoadingStep(0);

    let timer = null;
    try {
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev < progressSteps.length - 1 ? prev + 1 : prev));
      }, 500);

      const res = await API.post(
        `/evaluations/${selectedCandidate.id}/${selectedJob.id}`
      );
      toast.success("Evaluation report generated.");
      if (onEvaluationCompleted) onEvaluationCompleted(res.data);
      if (onViewFullReport && res.data.evaluation_id) {
        onViewFullReport(res.data.evaluation_id);
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || "Evaluation failed. Please retry.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      if (timer) clearInterval(timer);
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  if (candidatesList.length === 0 || jobsList.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumb={["Recruiter", "Evaluate Resume"]}
          title="Evaluate Resume"
          description="Structured 5-step workflow to assess candidate suitability against your job postings."
        />
        <EmptyState
          icon={Sparkles}
          title={
            jobsList.length === 0
              ? "Create a Job Posting First"
              : "No Authorized Candidates Available"
          }
          description={
            jobsList.length === 0
              ? "Create a job posting so candidates can apply or be evaluated against it."
              : "Add or receive an applicant resume before running an evaluation."
          }
          actionLabel={jobsList.length === 0 ? "Create Job" : "View Candidates"}
          onAction={() =>
            setActiveSection &&
            setActiveSection(jobsList.length === 0 ? "add_job" : "my_resumes")
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Recruiter", "Evaluate Resume"]}
        title="Evaluate Resume"
        description="Follow the guided steps below to review resume evidence, verify job criteria, and run a structured assessment."
      />

      {/* Stepper Indicator */}
      <div className="mei-card p-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, title: "Select Candidate" },
            { num: 2, title: "Select Job" },
            { num: 3, title: "Review & Evaluate" },
          ].map((s) => {
            const active = step === s.num;
            const completed =
              (s.num === 1 && !!selectedCandidate && step > 1) ||
              (s.num === 2 && !!selectedJob && step > 2);
            return (
              <button
                key={s.num}
                type="button"
                disabled={loading}
                onClick={() => setStep(s.num)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-colors ${
                  active
                    ? "bg-[#EEF3FF] border-[#0047FF] text-[#0047FF]"
                    : completed
                    ? "bg-[#FFFFFF] border-[#C7D7FE] text-[#111827]"
                    : "bg-[#FFFFFF] border-[#E2E8F5] text-[#5B6475]"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${
                    active
                      ? "bg-[#0047FF] text-[#FFFFFF]"
                      : completed
                      ? "bg-[#0F8A54] text-[#FFFFFF]"
                      : "bg-[#F4F7FE] text-[#5B6475]"
                  }`}
                >
                  {completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
                </span>
                <span className="text-xs font-semibold truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FDECEB] border border-[#D97706]/50 text-[#DC453E] text-xs font-medium flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </span>
          <Button variant="secondary" size="sm" onClick={handleStartEvaluation}>
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </Button>
        </div>
      )}

      {/* STEP 1: SELECT AUTHORIZED CANDIDATE */}
      {step === 1 && (
        <div className="mei-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <User className="w-4 h-4 text-[#0047FF]" />
              Step 1: Select Authorized Candidate Resume
            </h2>
            <span className="text-xs font-mono text-[#5B6475]">
              {candidatesList.length} available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
            {candidatesList.map((cand) => {
              const isSelected = Number(cand.id) === Number(candidateId);
              return (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => onSelectCandidate && onSelectCandidate(cand.id)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? "bg-[#EEF3FF]/60 border-[#0047FF]"
                      : "bg-[#FFFFFF] border-[#E2E8F5] hover:border-[#C7D7FE]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">{cand.full_name}</p>
                      <p className="text-xs font-mono text-[#5B6475]">{cand.email}</p>
                    </div>
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#F4F7FE] text-[#111827]">
                      {cand.years_experience || 0} yrs
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {(cand.skills || []).slice(0, 5).map((sk, idx) => (
                      <SkillBadge key={idx} text={sk} type="neutral" />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-3 border-t border-[#E2E8F5]">
            <Button
              variant="primary"
              disabled={!selectedCandidate}
              onClick={() => setStep(2)}
            >
              <span>Next: Select Job</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: SELECT TARGET JOB */}
      {step === 2 && (
        <div className="mei-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0047FF]" />
              Step 2: Select Target Job Posting
            </h2>
            <span className="text-xs font-mono text-[#5B6475]">{jobsList.length} jobs</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
            {jobsList.map((job) => {
              const isSelected = Number(job.id) === Number(jobId);
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => onSelectJob && onSelectJob(job.id)}
                  className={`p-4 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? "bg-[#EEF3FF]/70 border-[#0047FF]"
                      : "bg-[#FFFFFF] border-[#E2E8F5] hover:border-[#0047FF]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">{job.title}</p>
                      <p className="text-xs font-mono text-[#5B6475] capitalize">
                        {job.experience_level || "any"} • {job.required_experience || 0}+ yrs
                      </p>
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F4F7FE] text-[#111827]">
                      {job.required_skills?.length || 0} skills
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {(job.required_skills || []).slice(0, 5).map((sk, idx) => (
                      <SkillBadge key={idx} text={sk} type="info" />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between pt-3 border-t border-[#E2E8F5]">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button variant="primary" disabled={!selectedJob} onClick={() => setStep(3)}>
              <span>Next: Review &amp; Start</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3 & 4: SIDE-BY-SIDE REVIEW & EXECUTE */}
      {step === 3 && selectedCandidate && selectedJob && (
        <div className="mei-card p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E2E8F5] pb-3">
            <h2 className="text-base font-semibold text-[#111827]">
              Step 3: Review Candidate &amp; Job Criteria Before Evaluation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase font-semibold text-[#0047FF]">
                  Candidate Resume
                </span>
                <span className="text-xs font-mono text-[#5B6475]">
                  {selectedCandidate.years_experience || 0} yrs ({selectedCandidate.seniority_tier || "fresher"})
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">
                {selectedCandidate.full_name}
              </h3>
              <p className="text-xs text-[#5B6475] line-clamp-4 whitespace-pre-line">
                {selectedCandidate.raw_text}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(selectedCandidate.skills || []).slice(0, 8).map((s, i) => (
                  <SkillBadge key={i} text={s} type="matched" />
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#EEF3FF]/40 border border-[#0047FF]/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase font-semibold text-[#0047FF]">
                  Target Job Benchmark
                </span>
                <span className="text-xs font-mono text-[#5B6475] capitalize">
                  {selectedJob.experience_level || "any"} • {selectedJob.required_experience || 0}+ yrs
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">{selectedJob.title}</h3>
              <p className="text-xs text-[#5B6475] line-clamp-4 whitespace-pre-line">
                {selectedJob.description}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(selectedJob.required_skills || []).slice(0, 8).map((s, i) => (
                  <SkillBadge key={i} text={s} type="info" />
                ))}
              </div>
            </div>
          </div>

          {loading && (
            <div className="relative overflow-hidden p-4 rounded-xl bg-[#EEF3FF] border border-[#C7D7FE] space-y-2.5">
              <div
                aria-hidden="true"
                className="syntra-scan-beam pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-[#0047FF]/15 to-transparent border-b border-[#0047FF]/45"
              />
              <div className="relative z-10 flex items-center gap-2 text-xs font-semibold text-[#0047FF]">
                <div className="w-4 h-4 border-2 border-[#C7D7FE] border-t-[#0047FF] rounded-full animate-spin" />
                <span>{progressSteps[loadingStep]}</span>
              </div>
              <div className="relative z-10 w-full h-1.5 rounded-full bg-white overflow-hidden">
                <div
                  className="h-full bg-[#0047FF] transition-all duration-300"
                  style={{ width: `${((loadingStep + 1) / progressSteps.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-between pt-3 border-t border-[#E2E8F5]">
            <Button variant="secondary" disabled={loading} onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={loading}
              onClick={handleStartEvaluation}
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? "Evaluating..." : "Start AI Evaluation"}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
