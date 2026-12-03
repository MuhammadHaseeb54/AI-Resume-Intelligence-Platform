"use client";

import { useState } from "react";
import { Building2, FileText, Tag, CheckCircle2, ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";
import API from "../lib/api";
import { useAuth } from "../lib/authContext";
import SkillBadge from "./SkillBadge";
import Button from "./ui/Button";
import PageHeader from "./ui/PageHeader";

const SUGGESTED_SKILLS = [
  "python",
  "react",
  "sql",
  "docker",
  "kubernetes",
  "postgresql",
  "fastapi",
  "machine learning",
  "nlp",
  "scikit-learn",
  "pandas",
  "typescript",
];

export default function JobForm({
  setJobId,
  onJobCreated,
  onNavigateToEvaluate,
  onNavigateToJobs,
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [createdJob, setCreatedJob] = useState(null);

  const [form, setForm] = useState({
    title: "",
    company_name: user?.company_name || "",
    description: "",
    required_skills: "",
    preferred_skills: "",
    required_experience: 0,
    experience_level: "any",
    education_requirement: "",
  });

  const getSkillList = (str) =>
    (str || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const toggleSkill = (skill) => {
    const current = getSkillList(form.required_skills);
    const exists = current.map((s) => s.toLowerCase()).includes(skill);
    const updated = exists
      ? current.filter((s) => s.toLowerCase() !== skill)
      : [...current, skill];
    setForm({ ...form, required_skills: updated.join(", ") });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Job Title is required.");
      return;
    }
    if (!form.description.trim()) {
      toast.error("Job Description is required.");
      return;
    }

    try {
      setLoading(true);
      const res = await API.post("/jobs/", {
        title: form.title.trim(),
        company_name: form.company_name.trim() || user?.company_name || undefined,
        description: form.description.trim(),
        required_skills: getSkillList(form.required_skills),
        preferred_skills: getSkillList(form.preferred_skills),
        required_experience: Number(form.required_experience) || 0,
        experience_level: form.experience_level,
        education_requirement: form.education_requirement.trim() || undefined,
        is_published: true,
        status: "open",
      });

      const jobData = res.data;
      setJobId(jobData.id);
      setCreatedJob(jobData);
      if (onJobCreated) onJobCreated(jobData);
      toast.success(`Job #${jobData.id} created & published.`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to create job posting.");
    } finally {
      setLoading(false);
    }
  };

  const currentSkills = getSkillList(form.required_skills).map((s) => s.toLowerCase());

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Recruiter", "Create Job"]}
        title="Create Job Posting"
        description="Define job criteria, required & preferred skills, minimum experience, and education requirements."
      />

      <div className="mei-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                Job Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Junior AI / ML Engineer"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#0047FF]" />
                Company Name
              </label>
              <input
                type="text"
                placeholder="Organization name"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                Experience Level
              </label>
              <select
                value={form.experience_level}
                onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
                className="w-full mei-input px-3 py-2 text-xs font-medium"
              >
                <option value="any">Auto-detect from JD</option>
                <option value="fresher">Fresher / Entry-Level</option>
                <option value="junior">Junior Engineer</option>
                <option value="mid">Mid-Level</option>
                <option value="senior">Senior / Lead</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                Min Experience (Years)
              </label>
              <input
                type="number"
                min={0}
                max={25}
                value={form.required_experience}
                onChange={(e) => setForm({ ...form, required_experience: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                Education Requirement
              </label>
              <input
                type="text"
                placeholder="e.g. Bachelor's in CS / AI"
                value={form.education_requirement}
                onChange={(e) => setForm({ ...form, education_requirement: e.target.value })}
                className="w-full mei-input px-3 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#0047FF]" />
              Job Description &amp; Responsibilities *
            </label>
            <textarea
              rows={5}
              required
              placeholder="Outline core responsibilities, technical expectations, and qualifications..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full mei-input p-3.5 text-xs sm:text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#0047FF]" />
              Required Skills (comma-separated, or auto-extracted from JD)
            </label>
            <input
              type="text"
              placeholder="e.g. python, fastapi, machine learning, sql"
              value={form.required_skills}
              onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
              className="w-full mei-input px-3 py-2 text-sm font-mono"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {SUGGESTED_SKILLS.map((sk) => {
                const active = currentSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                      active
                        ? "bg-[#EEF3FF] text-[#0047FF] border-[#C7D7FE]"
                        : "bg-[#FFFFFF] text-[#5B6475] border-[#E2E8F5] hover:text-[#111827]"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 block">
              Preferred / Bonus Skills (Optional, comma-separated)
            </label>
            <input
              type="text"
              placeholder="e.g. docker, kubernetes, aws"
              value={form.preferred_skills}
              onChange={(e) => setForm({ ...form, preferred_skills: e.target.value })}
              className="w-full mei-input px-3 py-2 text-xs sm:text-sm font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F5]">
            {onNavigateToJobs && (
              <Button variant="secondary" onClick={onNavigateToJobs}>
                Cancel
              </Button>
            )}
            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              <Plus className="w-4 h-4" />
              <span>{loading ? "Publishing..." : "Save & Publish Job"}</span>
            </Button>
          </div>
        </form>
      </div>

      {createdJob && (
        <div className="mei-card p-5 border-l-4 border-l-[#0F8A54] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111827] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0F8A54]" />
              Published Job #{createdJob.id}: {createdJob.title}
            </span>
            {onNavigateToEvaluate && (
              <Button variant="primary" size="sm" onClick={() => onNavigateToEvaluate(createdJob.id)}>
                <span>Evaluate Candidates</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(createdJob.required_skills || []).map((sk, i) => (
              <SkillBadge key={i} text={sk} type="matched" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
