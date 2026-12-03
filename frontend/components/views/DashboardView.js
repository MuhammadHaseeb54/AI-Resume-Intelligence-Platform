"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Plus,
  Bookmark,
  Send,
  Search,
  CheckCircle2,
  Activity,
} from "lucide-react";
import { useAuth } from "../../lib/authContext";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import SkillBadge from "../SkillBadge";
import { CursorTiltCard } from "../ui/CursorEffects";

export default function DashboardView({
  isRecruiter,
  candidates = [],
  jobs = [],
  evaluations = [],
  seekerSummary = null,
  recruiterSummary = null,
  setActiveSection,
  onSelectEvaluation,
}) {
  const { user } = useAuth();

  if (isRecruiter) {
    const totalJobs = recruiterSummary?.total_jobs ?? jobs.length;
    const totalCandidates = recruiterSummary?.total_candidates ?? candidates.length;
    const totalEvals = recruiterSummary?.total_evaluations ?? evaluations.length;
    const avgScore =
      recruiterSummary?.average_score ??
      (evaluations.length > 0
        ? Math.round(
            evaluations.reduce((acc, c) => acc + (c.score || 0), 0) / evaluations.length
          )
        : 0);
    const recentEvals = recruiterSummary?.recent_evaluations ?? evaluations.slice(0, 5);
    const recentActivity = recruiterSummary?.recent_activity ?? [];

    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumb={["Recruiter", "Overview"]}
          title={`Welcome back, ${user?.full_name?.split(" ")[0] || "Recruiter"}`}
          description={`Overview for ${
            user?.company_name || "your recruiting workspace"
          }. Real metrics scoped to your jobs and authorized candidates.`}
          actions={
            <>
              <Button variant="secondary" size="sm" onClick={() => setActiveSection("add_job")}>
                <Plus className="w-3.5 h-3.5" />
                <span>Create Job</span>
              </Button>
              <Button variant="primary" size="sm" onClick={() => setActiveSection("evaluate")}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Evaluate Resume</span>
              </Button>
            </>
          }
        />

        {/* Syntra Ice Blue + Electric Cobalt Featured KPI Strip with 3D Cursor Tilt */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CursorTiltCard
            as="button"
            spotlightTone="cobalt"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.04 }}
            onClick={() => setActiveSection("jobs")}
            className="mei-card p-5 text-left hover:border-[#0047FF] transition-colors group"
          >
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5B6475] block">
              Jobs Created
            </span>
            <div className="text-3xl font-mono font-bold text-[#111827] mt-2">{totalJobs}</div>
            <span className="text-xs text-[#5B6475] group-hover:text-[#0047FF] mt-2 inline-flex items-center gap-1">
              Manage postings <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
          </CursorTiltCard>

          <CursorTiltCard
            as="button"
            spotlightTone="cobalt"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.09 }}
            onClick={() => setActiveSection("my_resumes")}
            className="mei-card p-5 text-left hover:border-[#0047FF] transition-colors group"
          >
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5B6475] block">
              Accessible Candidates
            </span>
            <div className="text-3xl font-mono font-bold text-[#111827] mt-2">
              {totalCandidates}
            </div>
            <span className="text-xs text-[#5B6475] group-hover:text-[#0047FF] mt-2 inline-flex items-center gap-1">
              Uploaded &amp; applicants <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
          </CursorTiltCard>

          <CursorTiltCard
            as="button"
            spotlightTone="amber"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14 }}
            onClick={() => setActiveSection("evaluations")}
            className="rounded-xl syntra-cobalt-card p-5 text-left text-white shadow-md shadow-[#0047FF]/15 group"
          >
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#CFE0FF] block">
              Total Evaluations
            </span>
            <div className="text-3xl font-mono font-bold text-white mt-2">{totalEvals}</div>
            <span className="text-xs text-[#FFB400] font-semibold mt-2 inline-flex items-center gap-1">
              View history <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
          </CursorTiltCard>

          <CursorTiltCard
            as="button"
            spotlightTone="cobalt"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.19 }}
            onClick={() => setActiveSection("analysis")}
            className="mei-card p-5 text-left hover:border-[#0047FF] transition-colors group"
          >
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5B6475] block">
              Average Match Score
            </span>
            <div className="text-3xl font-mono font-bold text-[#0047FF] mt-2">
              {avgScore}%
            </div>
            <span className="text-xs text-[#5B6475] group-hover:text-[#0047FF] mt-2 inline-flex items-center gap-1">
              Open analytics <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
          </CursorTiltCard>
        </div>

        {/* Recent Evaluations & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="mei-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F5]">
              <h2 className="text-sm font-semibold text-[#111827]">Recent Evaluations</h2>
              <button
                type="button"
                onClick={() => setActiveSection("evaluations")}
                className="text-xs font-semibold text-[#0047FF] hover:underline"
              >
                View all
              </button>
            </div>

            {recentEvals.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs text-[#5B6475]">No candidate evaluations run yet.</p>
                <Button variant="primary" size="sm" onClick={() => setActiveSection("evaluate")}>
                  Evaluate First Resume
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F5]">
                {recentEvals.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectEvaluation(ev.id)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F4F7FE] px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#111827] truncate">
                        {ev.candidate_name}
                      </p>
                      <p className="text-[11px] text-[#5B6475] truncate">{ev.job_title}</p>
                    </div>
                    <Badge
                      tone={ev.score >= 75 ? "success" : ev.score >= 50 ? "warning" : "error"}
                    >
                      {ev.score}%
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mei-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F5]">
              <h2 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#0047FF]" />
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={() => setActiveSection("my_resumes")}
                className="text-xs font-semibold text-[#0047FF] hover:underline"
              >
                Candidates
              </button>
            </div>

            {recentActivity.length === 0 ? (
              <p className="text-xs text-[#5B6475] py-8 text-center">
                Applicant submissions and evaluation runs will appear here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentActivity.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#F4F7FE] border border-[#E2E8F5] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-[#0047FF] font-semibold">
                        {act.type}
                      </span>
                      <p className="text-xs font-medium text-[#111827] truncate">
                        {act.summary}
                      </p>
                    </div>
                    <Badge tone="neutral">{act.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // JOB SEEKER OVERVIEW
  const myResumesCount = seekerSummary?.total_resumes ?? candidates.length;
  const savedJobsCount = seekerSummary?.saved_jobs_count ?? 0;
  const appsCount = seekerSummary?.applications_count ?? 0;
  const recentSeekerEvals = seekerSummary?.recent_evaluations ?? evaluations.slice(0, 5);
  const latestResume = candidates[0] || null;

  const completionChecks = [
    { label: "Account Profile", done: !!user?.full_name && !!user?.email },
    { label: "Personal Bio", done: !!(user?.bio && user.bio.trim().length > 0) },
    { label: "Resume Uploaded", done: myResumesCount > 0 },
    { label: "Applied / Checked Job Fit", done: appsCount > 0 || recentSeekerEvals.length > 0 },
  ];
  const completionPct = Math.round(
    (completionChecks.filter((c) => c.done).length / completionChecks.length) * 100
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Job Seeker", "Overview"]}
        title={`Welcome, ${user?.full_name?.split(" ")[0] || "Candidate"}`}
        description="Manage your resumes, browse published roles, track applications, and inspect compatibility reports."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setActiveSection("browse_jobs")}>
              <Search className="w-3.5 h-3.5" />
              <span>Browse Jobs</span>
            </Button>
            <Button variant="subtle" size="sm" onClick={() => setActiveSection("custom_evaluate")}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Check Custom JD</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => setActiveSection("add_resume")}>
              <Plus className="w-3.5 h-3.5" />
              <span>Upload Resume</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="lg:col-span-5 mei-card p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5B6475]">
              Profile Readiness
            </span>
            <span className="font-mono text-sm font-bold text-[#0047FF]">
              {completionPct}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#EEF3FF] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-[#0047FF] rounded-full"
            />
          </div>

          <div className="space-y-2 pt-1">
            {completionChecks.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 text-[#111827]">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      item.done ? "text-[#0F8A54]" : "text-[#CBD5E8]"
                    }`}
                  />
                  {item.label}
                </span>
                <span className="text-[11px] font-mono text-[#5B6475]">
                  {item.done ? "Complete" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className="lg:col-span-7 mei-card p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#5B6475] block">
                Primary Resume Summary
              </span>
              <h3 className="text-base font-semibold text-[#111827] mt-1">
                {latestResume
                  ? latestResume.file_name || latestResume.full_name
                  : "No resume uploaded yet"}
              </h3>
              {latestResume && (
                <p className="text-xs text-[#5B6475] mt-0.5">
                  {latestResume.years_experience || 0} yrs experience •{" "}
                  <span className="capitalize">{latestResume.seniority_tier || "fresher"}</span>
                </p>
              )}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveSection(latestResume ? "my_resumes" : "add_resume")}
            >
              {latestResume ? "Manage Resumes" : "Upload Now"}
            </Button>
          </div>

          {latestResume ? (
            <div className="flex flex-wrap gap-1.5">
              {(latestResume.skills || []).slice(0, 8).map((sk, i) => (
                <SkillBadge key={i} text={sk} type="matched" />
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#5B6475]">
              Upload a PDF or DOCX resume to unlock skill extraction and job compatibility matching.
            </p>
          )}

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E8F5] text-xs">
            <CursorTiltCard
              as="button"
              maxTilt={4}
              spotlightTone="cobalt"
              onClick={() => setActiveSection("my_resumes")}
              className="p-2.5 rounded-lg bg-[#F4F7FE] text-left border border-[#E2E8F5] hover:border-[#0047FF]"
            >
              <span className="text-[10px] font-mono uppercase text-[#5B6475] block">Resumes</span>
              <span className="font-mono font-bold text-lg text-[#111827]">{myResumesCount}</span>
            </CursorTiltCard>
            <CursorTiltCard
              as="button"
              maxTilt={4}
              spotlightTone="amber"
              onClick={() => setActiveSection("saved_jobs")}
              className="p-2.5 rounded-lg syntra-cobalt-card text-left text-white shadow-sm"
            >
              <span className="text-[10px] font-mono uppercase text-[#CFE0FF] block">Saved Jobs</span>
              <span className="font-mono font-bold text-lg text-[#FFB400]">{savedJobsCount}</span>
            </CursorTiltCard>
            <CursorTiltCard
              as="button"
              maxTilt={4}
              spotlightTone="cobalt"
              onClick={() => setActiveSection("applications")}
              className="p-2.5 rounded-lg bg-[#F4F7FE] text-left border border-[#E2E8F5] hover:border-[#0047FF]"
            >
              <span className="text-[10px] font-mono uppercase text-[#5B6475] block">Applications</span>
              <span className="font-mono font-bold text-lg text-[#0047FF]">{appsCount}</span>
            </CursorTiltCard>
          </div>
        </motion.div>
      </div>

      <div className="mei-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F5]">
          <h2 className="text-sm font-semibold text-[#111827]">
            Recent Job Compatibility &amp; Application Activity
          </h2>
          <button
            type="button"
            onClick={() => setActiveSection("evaluations")}
            className="text-xs font-semibold text-[#0047FF] hover:underline"
          >
            View all results
          </button>
        </div>

        {recentSeekerEvals.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-xs text-[#5B6475]">
              No job compatibility checks or applications recorded yet.
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setActiveSection("saved_jobs")}>
                <Bookmark className="w-3.5 h-3.5" /> Saved Jobs
              </Button>
              <Button variant="primary" size="sm" onClick={() => setActiveSection("browse_jobs")}>
                <Send className="w-3.5 h-3.5" /> Browse Jobs
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F5]">
            {recentSeekerEvals.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => onSelectEvaluation(ev.id)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F4F7FE] px-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#111827] truncate">
                    {ev.job_title}
                  </p>
                  <p className="text-[11px] text-[#5B6475] truncate">
                    {ev.company_name || "Recruiter"} • {ev.explanation}
                  </p>
                </div>
                <Badge tone={ev.score >= 75 ? "success" : ev.score >= 50 ? "warning" : "error"}>
                  {ev.score}%
                </Badge>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
