"use client";

import { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Eye,
  Trash2,
  X,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import { useAuth } from "../../lib/authContext";
import SkillBadge from "../SkillBadge";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";
import ConfirmDialog from "../ui/ConfirmDialog";

export default function MyResumesView({
  candidates = [],
  setActiveSection,
  onSelectCandidateForEvaluation,
  onStatusUpdated,
}) {
  const { isRecruiter } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState(null);

  const filtered = candidates.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.full_name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.file_name?.toLowerCase().includes(q) ||
      c.skills?.some((s) => s.toLowerCase().includes(q))
    );
  });

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/resumes/candidates/${deleteTarget.id}`);
      toast.success("Resume removed cleanly.");
      setDeleteTarget(null);
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not delete resume.");
    } finally {
      setDeleting(false);
    }
  };

  const handleAppStatusChange = async (applicationId, newStatus) => {
    setUpdatingAppId(applicationId);
    try {
      await API.patch(`/recruiter/applications/${applicationId}`, { status: newStatus });
      toast.success(`Application marked ${newStatus}`);
      if (onStatusUpdated) onStatusUpdated();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to update application status.");
    } finally {
      setUpdatingAppId(null);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "Saved";
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return "Saved";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={[isRecruiter ? "Recruiter" : "Job Seeker", isRecruiter ? "Candidates" : "My Resumes"]}
        title={isRecruiter ? "Authorized Candidates" : "My Resumes"}
        description={
          isRecruiter
            ? `Candidates you added plus applicants who applied to your published jobs (${candidates.length}).`
            : `Manage your uploaded resumes, inspect extracted skills, and select a profile for applications (${candidates.length}).`
        }
        actions={
          !isRecruiter ? (
            <Button variant="primary" size="md" onClick={() => setActiveSection("add_resume")}>
              <Plus className="w-4 h-4" />
              <span>Upload Resume</span>
            </Button>
          ) : (
            <Button variant="primary" size="md" onClick={() => setActiveSection("evaluate")}>
              <Sparkles className="w-4 h-4" />
              <span>Evaluate Resume</span>
            </Button>
          )
        }
      />

      {candidates.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
          <input
            type="text"
            placeholder="Search by name, file name, or skills..."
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

      {candidates.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={isRecruiter ? "No Authorized Candidates Yet" : "No Resumes Uploaded Yet"}
          description={
            isRecruiter
              ? "Publish a job so job seekers can apply, or evaluate resumes directly."
              : "Upload a PDF, DOCX, or pasted text resume to extract skills and match against open roles."
          }
          actionLabel={isRecruiter ? "Create a Job" : "Upload First Resume"}
          onAction={() => setActiveSection(isRecruiter ? "add_job" : "add_resume")}
        />
      ) : (
        <div className="mei-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F7FE] border-b border-[#E2E8F5] text-[11px] font-mono uppercase tracking-wider text-[#5B6475]">
                  <th className="py-3 px-4">{isRecruiter ? "Candidate" : "File Name / Profile"}</th>
                  <th className="py-3 px-4">Extracted Skills</th>
                  <th className="py-3 px-4">Experience</th>
                  {isRecruiter ? (
                    <th className="py-3 px-4">Source / Job</th>
                  ) : (
                    <th className="py-3 px-4">Upload Date</th>
                  )}
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F5]">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFFFFF]/60 transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-[#111827] text-sm">
                        {isRecruiter ? c.full_name : c.file_name || c.full_name}
                      </div>
                      <div className="text-[11px] font-mono text-[#5B6475] mt-0.5">
                        {isRecruiter ? c.email : `${c.full_name} • #${c.id}`}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="flex flex-wrap gap-1">
                        {(c.skills || []).slice(0, 5).map((sk, idx) => (
                          <SkillBadge key={idx} text={sk} type="matched" />
                        ))}
                        {(c.skills || []).length > 5 && (
                          <span className="text-[11px] font-mono text-[#5B6475] self-center">
                            +{c.skills.length - 5}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#111827]">
                        {c.years_experience || 0} yrs
                      </span>
                      <span className="block text-[11px] text-[#5B6475] capitalize">
                        {c.seniority_tier || "fresher"}
                      </span>
                    </td>

                    {isRecruiter ? (
                      <td className="py-3.5 px-4 align-top">
                        {c.source === "applicant" ? (
                          <div>
                            <Badge tone="info">Applicant</Badge>
                            <p className="text-[11px] text-[#111827] mt-1 font-medium">
                              {c.applied_job_title}
                            </p>
                          </div>
                        ) : (
                          <Badge tone="neutral">Uploaded</Badge>
                        )}
                      </td>
                    ) : (
                      <td className="py-3.5 px-4 align-top font-mono text-[#5B6475] whitespace-nowrap">
                        {formatDate(c.created_at)}
                      </td>
                    )}

                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      {isRecruiter && c.application_id ? (
                        <select
                          disabled={updatingAppId === c.application_id}
                          value={c.application_status || "applied"}
                          onChange={(e) => handleAppStatusChange(c.application_id, e.target.value)}
                          className="mei-input px-2 py-1 text-[11px] font-mono font-semibold"
                        >
                          <option value="applied">Applied</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      ) : (
                        <Badge tone="success">Parsed Ready</Badge>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setViewItem(c)}
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Button>

                        {isRecruiter && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              onSelectCandidateForEvaluation(c.id);
                              setActiveSection("evaluate");
                            }}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Evaluate</span>
                          </Button>
                        )}

                        {c.source === "uploaded" && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteTarget(c)}
                            title="Delete Resume"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Resume Modal */}
      {viewItem && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFFFF] border border-[#E2E8F5] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-editorial-md space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F5] pb-3">
              <div>
                <h3 className="text-lg font-semibold text-[#111827]">{viewItem.full_name}</h3>
                <p className="text-xs font-mono text-[#5B6475]">
                  {viewItem.email} • {viewItem.file_name || "Resume"} •{" "}
                  {viewItem.years_experience || 0} yrs ({viewItem.seniority_tier || "fresher"})
                </p>
              </div>
              <button
                onClick={() => setViewItem(null)}
                className="p-1.5 rounded-md hover:bg-[#F4F7FE] text-[#5B6475]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-mono font-semibold uppercase text-[#5B6475] mb-2">
                Parsed Skills ({viewItem.skills?.length || 0})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(viewItem.skills || []).map((s, i) => (
                  <SkillBadge key={i} text={s} type="matched" />
                ))}
              </div>
            </div>

            {viewItem.education?.length > 0 && (
              <div>
                <h4 className="text-xs font-mono font-semibold uppercase text-[#5B6475] mb-1.5 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0047FF]" /> Education
                </h4>
                <ul className="text-xs text-[#111827] space-y-1">
                  {viewItem.education.map((ed, i) => (
                    <li key={i}>• {ed}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="text-xs font-mono font-semibold uppercase text-[#5B6475] mb-1.5">
                Extracted Resume Content
              </h4>
              <div className="p-3.5 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5] text-xs text-[#111827] whitespace-pre-line max-h-64 overflow-y-auto leading-relaxed">
                {viewItem.raw_text || "No text available."}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F5]">
              <Button variant="secondary" size="sm" onClick={() => setViewItem(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Resume?"
        description={`This will permanently remove "${deleteTarget?.full_name}" and its extracted resume data. Existing applications linked to this resume will also be removed.`}
        confirmLabel="Delete Resume"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
