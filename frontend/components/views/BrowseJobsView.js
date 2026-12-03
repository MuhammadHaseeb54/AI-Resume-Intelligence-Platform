"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Building2,
  Briefcase,
  Sparkles,
  Send,
  X,
  CheckCircle2,
  GraduationCap,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import SkillBadge from "../SkillBadge";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";
import { CardSkeleton } from "../ui/Skeleton";

export default function BrowseJobsView({
  mode = "browse", // "browse" | "saved"
  resumes = [],
  onEvaluationCreated,
  onApplied,
  setActiveSection,
}) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [detailJob, setDetailJob] = useState(null);

  const [actionJob, setActionJob] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0]?.id || "");
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (resumes.length > 0 && !selectedResumeId) {
      setSelectedResumeId(resumes[0].id);
    }
  }, [resumes, selectedResumeId]);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = mode === "saved" ? "/seeker/saved-jobs" : "/seeker/jobs";
      const res = await API.get(endpoint, {
        params:
          mode === "browse"
            ? { q: searchTerm || undefined, level: levelFilter }
            : undefined,
      });
      setJobs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [mode, searchTerm, levelFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const toggleSave = async (job) => {
    try {
      if (job.is_saved) {
        await API.delete(`/seeker/saved-jobs/${job.id}`);
        toast.info("Removed from Saved Jobs.");
      } else {
        await API.post(`/seeker/saved-jobs/${job.id}`);
        toast.success("Job saved to Saved Jobs.");
      }
      fetchJobs();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not update bookmark.");
    }
  };

  const openResumeAction = (job, type) => {
    if (resumes.length === 0) {
      toast.error("Please upload your resume first.");
      setActiveSection("add_resume");
      return;
    }
    setActionJob(job);
    setActionType(type);
    setSelectedResumeId(resumes[0]?.id || "");
    setCoverNote("");
  };

  const handleConfirmAction = async () => {
    if (!selectedResumeId || !actionJob) return;
    setSubmitting(true);
    try {
      if (actionType === "apply") {
        const res = await API.post("/seeker/applications", {
          job_id: actionJob.id,
          candidate_id: Number(selectedResumeId),
          cover_note: coverNote,
        });
        toast.success(`Application submitted (${res.data.match_score}% match).`);
        setActionJob(null);
        fetchJobs();
        if (onApplied) onApplied(res.data);
      } else if (actionType === "check") {
        const res = await API.post(
          `/seeker/evaluate/${Number(selectedResumeId)}/${actionJob.id}`
        );
        toast.success(`Fit score: ${res.data.score}% (${res.data.relation_level})`);
        setActionJob(null);
        if (onEvaluationCreated) onEvaluationCreated(res.data.evaluation_id);
      }
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Request failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const displayedJobs =
    mode === "saved" && searchTerm
      ? jobs.filter((j) =>
          `${j.title} ${j.company_name} ${j.required_skills?.join(" ")}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
      : jobs;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Job Seeker", mode === "saved" ? "Saved Jobs" : "Browse Jobs"]}
        title={mode === "saved" ? "Saved Jobs" : "Browse Jobs"}
        description={
          mode === "saved"
            ? "Bookmarked roles ready for fit checking or formal application."
            : "Discover published positions, inspect criteria, save favorites, and apply with your resume."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveSection("custom_evaluate")}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Evaluate Custom JD</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveSection(mode === "saved" ? "browse_jobs" : "saved_jobs")}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{mode === "saved" ? "Browse All Jobs" : "View Saved Jobs"}</span>
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
          <input
            type="text"
            placeholder="Search by job title, company, or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full mei-input pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>

        {mode === "browse" && (
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="mei-input px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Levels</option>
            <option value="fresher">Fresher / Entry</option>
            <option value="junior">Junior</option>
            <option value="mid">Mid-Level</option>
            <option value="senior">Senior</option>
          </select>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      ) : displayedJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={mode === "saved" ? "No Saved Jobs Yet" : "No Published Jobs Found"}
          description={
            mode === "saved"
              ? "Bookmark roles from Browse Jobs to keep track of opportunities here."
              : "No open roles match your current filters."
          }
          actionLabel={mode === "saved" ? "Browse Open Jobs" : undefined}
          onAction={mode === "saved" ? () => setActiveSection("browse_jobs") : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedJobs.map((job) => (
            <div
              key={job.id}
              className="mei-card p-5 flex flex-col justify-between gap-4 hover:border-[#C7D7FE] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#111827]">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6475] mt-0.5">
                      <span className="inline-flex items-center gap-1 font-medium text-[#0047FF]">
                        <Building2 className="w-3.5 h-3.5" />
                        {job.company_name || "Employer"}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[11px] capitalize">
                        {job.experience_level || "any"} ({job.required_experience || 0}+ yrs)
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSave(job)}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      job.is_saved
                        ? "bg-[#EEF3FF] border-[#0047FF]/40 text-[#0047FF]"
                        : "bg-[#FFFFFF] border-[#E2E8F5] text-[#5B6475] hover:text-[#111827]"
                    }`}
                    title={job.is_saved ? "Unsave Job" : "Save Job"}
                  >
                    {job.is_saved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-[#5B6475] line-clamp-3 leading-relaxed">
                  {job.description}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {(job.required_skills || []).slice(0, 6).map((sk, i) => (
                    <SkillBadge key={i} text={sk} type="neutral" />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F5] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setDetailJob(job)}
                  className="text-xs font-medium text-[#0047FF] hover:underline"
                >
                  Job Details
                </button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => openResumeAction(job, "check")}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Check Fit</span>
                  </Button>

                  {job.has_applied ? (
                    <Badge tone="success">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="capitalize">{job.application_status || "Applied"}</span>
                    </Badge>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openResumeAction(job, "apply")}
                    >
                      <Send className="w-3 h-3" />
                      <span>Apply</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Details Modal */}
      {detailJob && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E2E8F5] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-editorial-md space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F5] pb-3">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#0047FF]">
                  {detailJob.company_name || "Open Position"}
                </span>
                <h2 className="text-lg font-semibold text-[#111827]">{detailJob.title}</h2>
              </div>
              <button onClick={() => setDetailJob(null)} className="p-1.5 rounded-md hover:bg-[#F4F7FE]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5]">
                <span className="text-[10px] font-mono text-[#5B6475] block">Level</span>
                <span className="font-semibold text-[#111827] capitalize">
                  {detailJob.experience_level || "Any"}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5]">
                <span className="text-[10px] font-mono text-[#5B6475] flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Experience
                </span>
                <span className="font-semibold text-[#111827]">
                  {detailJob.required_experience || 0}+ yrs
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5]">
                <span className="text-[10px] font-mono text-[#5B6475] flex items-center gap-1">
                  <GraduationCap className="w-3 h-3" /> Education
                </span>
                <span className="font-semibold text-[#111827]">
                  {detailJob.education_requirement || "Flexible"}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase text-[#5B6475] mb-1.5">Description</h4>
              <p className="text-xs sm:text-sm text-[#111827] whitespace-pre-line leading-relaxed">
                {detailJob.description}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-mono uppercase text-[#5B6475] mb-1.5">Required Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {(detailJob.required_skills || []).map((s, i) => (
                  <SkillBadge key={i} text={s} type="matched" />
                ))}
              </div>
            </div>

            {detailJob.preferred_skills?.length > 0 && (
              <div>
                <h4 className="text-xs font-mono uppercase text-[#5B6475] mb-1.5">Preferred Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailJob.preferred_skills.map((s, i) => (
                    <SkillBadge key={i} text={s} type="info" />
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F5]">
              <Button
                variant="subtle"
                size="sm"
                onClick={() => {
                  const j = detailJob;
                  setDetailJob(null);
                  openResumeAction(j, "check");
                }}
              >
                Check Fit
              </Button>
              {!detailJob.has_applied && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const j = detailJob;
                    setDetailJob(null);
                    openResumeAction(j, "apply");
                  }}
                >
                  Apply Now
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Apply / Check Fit Modal */}
      {actionJob && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E2E8F5] rounded-xl max-w-md w-full p-6 shadow-editorial-md space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F5] pb-3">
              <h3 className="text-base font-semibold text-[#111827]">
                {actionType === "apply" ? "Submit Application" : "Check Job Compatibility"}
              </h3>
              <button onClick={() => setActionJob(null)} className="p-1 rounded-md hover:bg-[#F4F7FE]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5] text-xs">
              <p className="font-semibold text-[#111827]">{actionJob.title}</p>
              <p className="text-[#5B6475]">{actionJob.company_name}</p>
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                Select Resume *
              </label>
              <select
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="w-full mei-input px-3 py-2 text-xs font-medium"
              >
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.file_name || r.full_name} ({r.years_experience || 0} yrs • {r.skills?.length || 0} skills)
                  </option>
                ))}
              </select>
            </div>

            {actionType === "apply" && (
              <div>
                <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                  Cover Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Add a brief note for the hiring team..."
                  className="w-full mei-input p-3 text-xs"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F5]">
              <Button variant="secondary" size="sm" onClick={() => setActionJob(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleConfirmAction} disabled={submitting}>
                {submitting
                  ? "Processing..."
                  : actionType === "apply"
                  ? "Confirm Apply"
                  : "Run Analysis"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
