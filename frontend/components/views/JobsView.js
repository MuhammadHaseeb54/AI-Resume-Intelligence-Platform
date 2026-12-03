"use client";

import { useState } from "react";
import { Briefcase, Plus, Search, Sparkles, X, Trash2, Lock, Unlock } from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import SkillBadge from "../SkillBadge";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";
import ConfirmDialog from "../ui/ConfirmDialog";

export default function JobsView({
  jobs = [],
  setActiveSection,
  onSelectJobForEvaluation,
  onJobsChanged,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = jobs.filter((j) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      j.title?.toLowerCase().includes(q) ||
      j.description?.toLowerCase().includes(q) ||
      j.required_skills?.some((s) => s.toLowerCase().includes(q));
    const jobStatus = j.status || "open";
    const matchesStatus = statusFilter === "all" || jobStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === "closed" ? "open" : "closed";
    setBusyId(job.id);
    try {
      await API.patch(`/jobs/${job.id}`, {
        status: nextStatus,
        is_published: nextStatus === "open",
      });
      toast.success(`Job marked as ${nextStatus}.`);
      if (onJobsChanged) onJobsChanged();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to update job status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await API.delete(`/jobs/${deleteTarget.id}`);
      toast.success(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      if (onJobsChanged) onJobsChanged();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to delete job.");
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "Existing";
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return "Existing";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Recruiter", "Jobs"]}
        title="Job Postings"
        description={`Manage active requisitions, skill requirements, and evaluation targets (${jobs.length}).`}
        actions={
          <Button variant="primary" size="md" onClick={() => setActiveSection("add_job")}>
            <Plus className="w-4 h-4" />
            <span>Create Job</span>
          </Button>
        }
      />

      {jobs.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
            <input
              type="text"
              placeholder="Search jobs by title or required skills..."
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mei-input px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      )}

      {jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Jobs Created Yet"
          description="Create your first job posting with required skills and experience criteria to start screening resumes."
          actionLabel="Create First Job"
          onAction={() => setActiveSection("add_job")}
        />
      ) : (
        <div className="mei-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[11px] font-mono uppercase tracking-wider text-[#5B6475]">
                  <th className="py-3 px-4">Job Title</th>
                  <th className="py-3 px-4">Required Experience</th>
                  <th className="py-3 px-4">Skills</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F5]">
                {filtered.map((job) => (
                  <tr key={job.id} className="hover:bg-[#FFFFFF]/60 transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[#111827] text-sm">{job.title}</div>
                      <div className="text-[11px] font-mono text-[#5B6475] mt-0.5">
                        {job.company_name || "Your Company"} • #{job.id}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#111827]">
                        {job.required_experience || 0}+ yrs
                      </span>
                      <span className="block text-[11px] text-[#5B6475] capitalize">
                        {job.experience_level || "any"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {(job.required_skills || []).slice(0, 5).map((sk, i) => (
                          <SkillBadge key={i} text={sk} type="neutral" />
                        ))}
                        {(job.required_skills || []).length > 5 && (
                          <span className="text-[11px] font-mono text-[#5B6475] self-center">
                            +{job.required_skills.length - 5}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top font-mono text-[#5B6475] whitespace-nowrap">
                      {formatDate(job.created_at)}
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <Badge tone={job.status === "closed" ? "error" : "success"}>
                        <span className="uppercase">{job.status || "open"}</span>
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            onSelectJobForEvaluation(job.id);
                            setActiveSection("evaluate");
                          }}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Evaluate</span>
                        </Button>

                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busyId === job.id}
                          onClick={() => handleToggleStatus(job)}
                          title={job.status === "closed" ? "Reopen Job" : "Close Job"}
                        >
                          {job.status === "closed" ? (
                            <Unlock className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                        </Button>

                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={busyId === job.id}
                          onClick={() => setDeleteTarget(job)}
                          title="Delete Job"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Job Posting?"
        description={`This will permanently remove "${deleteTarget?.title}". Candidates will no longer be able to view or apply to this position.`}
        confirmLabel="Delete Job"
        loading={busyId === deleteTarget?.id}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
