"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Target,
  Award,
  Layers,
  Filter,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";
import { CardSkeleton } from "../ui/Skeleton";
import { CursorTiltCard } from "../ui/CursorEffects";

export default function AnalysisView({ setActiveSection, onSelectEvaluation }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [daysFilter, setDaysFilter] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = {};
      if (jobFilter) params.job_id = Number(jobFilter);
      if (daysFilter) params.days = Number(daysFilter);
      const res = await API.get("/evaluations/analytics", { params });
      setAnalytics(res.data);
    } catch (err) {
      const msg = err?.response?.data?.detail || "Unable to load analytics data.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [jobFilter, daysFilter]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const totalEvals = analytics?.total_evaluations || 0;
  const dist = analytics?.score_distribution || { strong: 0, moderate: 0, low: 0 };
  const breakdown = analytics?.average_breakdown || {
    skill_score: 0,
    experience_score: 0,
    project_relevance_score: 0,
    education_score: 0,
    semantic_score: 0,
  };
  const topMatched = analytics?.top_matched_skills || [];
  const topMissing = analytics?.top_missing_skills || [];
  const trend = analytics?.recent_trend || [];
  const jobStats = analytics?.job_stats || [];
  const filterOptions = analytics?.jobs_filter_options || [];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Recruiter", "Analytics & Insights"]}
        title="Analytics & Insights"
        description="Hiring intelligence across stored evaluations: score trends, distribution, skill gaps, and role comparisons."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-white border border-[#E2E8F5] rounded-lg px-2.5 py-1.5 text-xs shadow-sm">
              <Filter className="w-3.5 h-3.5 text-[#0047FF]" />
              <select
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                className="bg-transparent font-medium text-[#111827] focus:outline-none"
              >
                <option value="" className="bg-white">All Jobs</option>
                {filterOptions.map((j) => (
                  <option key={j.id} value={j.id} className="bg-white">
                    {j.title}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={daysFilter}
              onChange={(e) => setDaysFilter(e.target.value)}
              className="mei-input px-2.5 py-1.5 text-xs font-medium shadow-sm"
            >
              <option value="">All Time</option>
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
            </select>

            <Button variant="secondary" size="sm" onClick={fetchAnalytics}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton rows={4} />
          <CardSkeleton rows={4} />
        </div>
      ) : error ? (
        <div className="mei-card p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#DC453E] mx-auto" />
          <p className="text-sm font-medium text-[#111827]">{error}</p>
          <Button variant="primary" size="sm" onClick={fetchAnalytics}>
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </Button>
        </div>
      ) : totalEvals === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Analytics Data Available"
          description="Evaluate candidate resumes against your jobs to populate real match trends and skill-gap diagnostics."
          actionLabel="Evaluate Resume"
          onAction={() => setActiveSection("evaluate")}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <CursorTiltCard
              maxTilt={4}
              spotlightTone="cobalt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.04 }}
              className="mei-card p-5"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#5B6475] block">
                Total Evaluations
              </span>
              <span className="text-3xl font-mono font-bold text-[#111827] mt-1 block">
                {totalEvals}
              </span>
              <span className="text-xs text-[#5B6475] mt-1 block">
                Across {analytics.total_jobs} jobs
              </span>
            </CursorTiltCard>

            <CursorTiltCard
              maxTilt={4}
              spotlightTone="amber"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.09 }}
              className="rounded-xl syntra-cobalt-card p-5 text-white shadow-md shadow-[#0047FF]/15"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#CFE0FF] block">
                Average Match Score
              </span>
              <span className="text-3xl font-mono font-bold text-white mt-1 block">
                {analytics.average_score}%
              </span>
              <span className="text-xs text-[#FFB400] font-medium mt-1 block">
                Range: {analytics.lowest_score}% – {analytics.highest_score}%
              </span>
            </CursorTiltCard>

            <CursorTiltCard
              maxTilt={4}
              spotlightTone="cobalt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.14 }}
              className="mei-card p-5"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#5B6475] block">
                Strong Matches (75%+)
              </span>
              <span className="text-3xl font-mono font-bold text-[#0F8A54] mt-1 block">
                {dist.strong}
              </span>
              <span className="text-xs text-[#5B6475] mt-1 block">
                Moderate: {dist.moderate} • Low: {dist.low}
              </span>
            </CursorTiltCard>

            <CursorTiltCard
              maxTilt={4}
              spotlightTone="cobalt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.19 }}
              className="mei-card p-5"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#5B6475] block">
                Avg Skill Alignment
              </span>
              <span className="text-3xl font-mono font-bold text-[#0047FF] mt-1 block">
                {breakdown.skill_score}%
              </span>
              <span className="text-xs text-[#5B6475] mt-1 block">
                Experience avg: {breakdown.experience_score}%
              </span>
            </CursorTiltCard>
          </div>

          {trend.length > 0 && (
            <div className="mei-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#0047FF]" />
                    Evaluation Score Trend
                  </h2>
                  <p className="text-xs text-[#5B6475]">
                    Chronological scores across recent evaluations (click any bar to inspect)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#5B6475]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#0047FF]" /> Strong (75%+)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#FFB400]" /> Moderate (50–74%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#DC453E]" /> Low (&lt;50%)
                  </span>
                </div>
              </div>

              <div className="relative pt-4">
                <div className="flex">
                  <div className="flex flex-col justify-between h-44 pr-3 text-[10px] font-mono text-[#5B6475] select-none">
                    <span>100%</span>
                    <span>50%</span>
                    <span>0%</span>
                  </div>

                  <div className="flex-1 relative h-44 border-l border-b border-[#E2E8F5] flex items-end gap-2 sm:gap-4 px-3">
                    <div className="absolute inset-x-0 top-0 border-t border-dashed border-[#E2E8F5]" />
                    <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[#E2E8F5]" />

                    {trend.map((item, idx) => (
                      <motion.button
                        key={item.id}
                        whileHover={{ scale: 1.06, y: -3 }}
                        type="button"
                        onClick={() => onSelectEvaluation && onSelectEvaluation(item.id)}
                        className="flex-1 h-full flex flex-col items-center justify-end group relative z-10 min-w-[24px]"
                        title={`${item.candidate_name} (${item.job_title}): ${item.score}%`}
                      >
                        <span className="text-[10px] font-mono font-semibold text-[#111827] group-hover:text-[#0047FF] transition-colors mb-1">
                          {item.score}%
                        </span>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(item.score, 6)}%` }}
                          transition={{
                            duration: 0.65,
                            delay: idx * 0.04,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-full max-w-[36px] rounded-t-md transition-shadow group-hover:shadow-md group-hover:shadow-[#0047FF]/25 ${
                            item.score >= 75
                              ? "bg-[#0047FF]"
                              : item.score >= 50
                              ? "bg-[#FFB400]"
                              : "bg-[#DC453E]"
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="flex pl-10 gap-2 sm:gap-4 px-3 pt-2">
                  {trend.map((item) => (
                    <div key={item.id} className="flex-1 text-center truncate">
                      <span className="text-[10px] font-medium text-[#111827] block truncate">
                        {item.candidate_name}
                      </span>
                      <span className="text-[10px] font-mono text-[#5B6475] block truncate">
                        #{item.id}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="mei-card p-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#0047FF]" />
                Match Score Distribution
              </h3>
              {[
                {
                  label: "Strong Match (75% – 100%)",
                  count: dist.strong,
                  bar: "bg-[#0047FF]",
                  tone: "success",
                },
                {
                  label: "Moderate Match (50% – 74%)",
                  count: dist.moderate,
                  bar: "bg-[#FFB400]",
                  tone: "warning",
                },
                {
                  label: "Low Match (< 50%)",
                  count: dist.low,
                  bar: "bg-[#DC453E]",
                  tone: "error",
                },
              ].map((row, i) => {
                const pct = totalEvals > 0 ? Math.round((row.count / totalEvals) * 100) : 0;
                return (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#111827]">{row.label}</span>
                      <Badge tone={row.tone}>
                        {row.count} ({pct}%)
                      </Badge>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#EEF3FF] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, delay: i * 0.08, ease: "easeOut" }}
                        className={`h-full rounded-full ${row.bar}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mei-card p-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0047FF]" />
                Rubric Dimension Averages
              </h3>
              {[
                { label: "Required Skills (40%)", value: breakdown.skill_score, bar: "bg-[#0047FF]" },
                { label: "Relevant Experience (25%)", value: breakdown.experience_score, bar: "bg-[#032E99]" },
                { label: "Project Relevance (15%)", value: breakdown.project_relevance_score, bar: "bg-[#FF6B00]" },
                { label: "Education Fit (10%)", value: breakdown.education_score, bar: "bg-[#0F8A54]" },
                { label: "Semantic Similarity", value: breakdown.semantic_score, bar: "bg-[#FFB400]" },
              ].map((axis, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#111827]">{axis.label}</span>
                    <span className="font-mono font-semibold text-[#0047FF]">{axis.value}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EEF3FF] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(axis.value || 0, 100)}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.06, ease: "easeOut" }}
                      className={`h-full rounded-full ${axis.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="mei-card p-5 space-y-3">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0F8A54] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Most Frequently Matched Skills
              </h4>
              {topMatched.length > 0 ? (
                <div className="space-y-2">
                  {topMatched.map((s, idx) => {
                    const maxCount = topMatched[0]?.count || 1;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#111827] capitalize">{s.skill}</span>
                          <span className="font-mono text-[#0F8A54]">{s.count}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#E6F6EE] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(s.count / maxCount) * 100}%` }}
                            transition={{ duration: 0.6, delay: idx * 0.05 }}
                            className="h-full bg-[#0F8A54]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#5B6475]">No matched skills recorded yet.</p>
              )}
            </div>

            <div className="mei-card p-5 space-y-3">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#DC453E] flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> Most Frequently Missing Skills
              </h4>
              {topMissing.length > 0 ? (
                <div className="space-y-2">
                  {topMissing.map((s, idx) => {
                    const maxCount = topMissing[0]?.count || 1;
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#111827] capitalize">{s.skill}</span>
                          <span className="font-mono text-[#DC453E]">{s.count}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#FDECEB] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(s.count / maxCount) * 100}%` }}
                            transition={{ duration: 0.6, delay: idx * 0.05 }}
                            className="h-full bg-[#DC453E]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#0F8A54] font-medium flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> Zero recurring skill gaps detected.
                </p>
              )}
            </div>
          </div>

          {jobStats.length > 0 && (
            <div className="mei-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E8F5] flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#111827]">
                  Job-wise Evaluation Comparison
                </h3>
                <Badge tone="teal">{jobStats.length} Roles</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[10px] font-mono uppercase text-[#5B6475]">
                      <th className="py-3 px-4">Job Title</th>
                      <th className="py-3 px-4">Evaluated</th>
                      <th className="py-3 px-4">Avg Score</th>
                      <th className="py-3 px-4">Top Score</th>
                      <th className="py-3 px-4">Strong Matches</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F5]">
                    {jobStats.map((js) => (
                      <tr key={js.job_id} className="hover:bg-[#F4F7FE] transition-colors">
                        <td className="py-3 px-4 font-semibold text-[#111827]">{js.job_title}</td>
                        <td className="py-3 px-4 font-mono">{js.evaluations_count}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#0047FF]">
                          {js.average_score}%
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#0F8A54]">
                          {js.top_score}%
                        </td>
                        <td className="py-3 px-4 font-mono">{js.strong_matches}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
