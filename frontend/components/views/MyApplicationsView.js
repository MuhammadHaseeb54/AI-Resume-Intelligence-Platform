"use client";

import { useState, useEffect, useCallback } from "react";
import { Send, ArrowRight, Building2, FileText } from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import PageHeader from "../ui/PageHeader";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import { TableSkeleton } from "../ui/Skeleton";

const STATUS_TONE = {
  applied: "info",
  reviewed: "warning",
  shortlisted: "success",
  rejected: "error",
};

export default function MyApplicationsView({ setActiveSection, onSelectEvaluation }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await API.get("/seeker/applications");
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Job Seeker", "My Applications"]}
        title="My Applications"
        description="Track submitted applications, recruiter review status, and linked match reports."
        actions={
          <Button variant="primary" size="sm" onClick={() => setActiveSection("browse_jobs")}>
            Browse Open Jobs
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No Applications Submitted Yet"
          description="Browse open positions and apply using your uploaded resume."
          actionLabel="Browse Jobs"
          onAction={() => setActiveSection("browse_jobs")}
        />
      ) : (
        <div className="mei-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[11px] font-mono uppercase tracking-wider text-[#5B6475]">
                  <th className="py-3 px-4">Job Role</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Resume Used</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Match Score</th>
                  <th className="py-3 px-4 text-right">Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F5]">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FFFFFF]/60">
                    <td className="py-3.5 px-4 font-semibold text-[#111827] text-sm">
                      {app.job_title}
                    </td>
                    <td className="py-3.5 px-4 text-[#5B6475]">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#0047FF]" />
                        {app.company_name || "Recruiter"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#111827]">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-[#0047FF]" />
                        {app.candidate_name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone={STATUS_TONE[app.status] || "neutral"}>
                        <span className="capitalize">{app.status}</span>
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#0047FF]">
                      {app.match_score != null ? `${app.match_score}%` : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {app.evaluation_id ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onSelectEvaluation(app.evaluation_id)}
                        >
                          <span>View Report</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <span className="text-[#5B6475]">—</span>
                      )}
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
