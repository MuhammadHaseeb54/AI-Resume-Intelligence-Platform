"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  UploadCloud,
  FileText,
  FileCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import API from "../../lib/api";
import { useAuth } from "../../lib/authContext";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import ScoreCircle from "../ScoreCircle";
import SkillBadge from "../SkillBadge";
import VerdictCard from "../VerdictCard";
import { CursorTiltCard, MagneticWrap } from "../ui/CursorEffects";

export default function CustomEvaluateView({
  resumes = [],
  initialCandidateId = null,
  onEvaluationCreated,
  onDataRefresh,
  setActiveSection,
}) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [resumeMode, setResumeMode] = useState(
    resumes.length > 0 ? "existing" : "new"
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState(
    initialCandidateId || resumes[0]?.id || ""
  );
  const [uploadTab, setUploadTab] = useState("file");
  const [dragActive, setDragActive] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);

  const [resumeForm, setResumeForm] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    resume_text: "",
  });

  const [jobForm, setJobForm] = useState({
    job_title: "",
    company_name: "",
    job_description: "",
    required_skills: "",
    preferred_skills: "",
    required_experience: 0,
    experience_level: "any",
    education_requirement: "",
  });

  const [showAdvancedCriteria, setShowAdvancedCriteria] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState(null);

  const progressSteps = [
    "Extracting resume & skill evidence...",
    "Parsing custom Job Description criteria...",
    "Running 5-axis rubric & seniority alignment...",
    "Generating fit report & recommendations...",
  ];

  useEffect(() => {
    if (resumes.length > 0 && !selectedCandidateId) {
      setSelectedCandidateId(resumes[0].id);
    }
  }, [resumes, selectedCandidateId]);

  useEffect(() => {
    if (user) {
      setResumeForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev < progressSteps.length - 1 ? prev + 1 : prev));
    }, 900);
    return () => clearInterval(timer);
  }, [loading]);

  const handleFileSelected = (file) => {
    setErrorMsg("");
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".docx", ".txt"].includes(ext)) {
      const msg = "Unsupported format. Please select PDF (.pdf), Word (.docx), or Text (.txt).";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (file.size === 0) {
      const msg = "Selected file is empty (0 bytes).";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = "File exceeds the 10 MB limit.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    setResumeFile(file);
    toast.success(`Selected ${file.name}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (resumeMode === "existing" && !selectedCandidateId) {
      setErrorMsg("Please select a saved resume or switch to Upload New Resume.");
      return;
    }
    if (resumeMode === "new" && !resumeFile && !resumeForm.resume_text.trim()) {
      setErrorMsg("Please upload a PDF/DOCX/TXT resume file or paste your resume text.");
      return;
    }
    if (!jobForm.job_title.trim()) {
      setErrorMsg("Please enter the target Job Title.");
      return;
    }
    if (jobForm.job_description.trim().length < 20) {
      setErrorMsg("Please paste the full Job Description (at least 20 characters).");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const payload = new FormData();
      payload.append("job_title", jobForm.job_title.trim());
      payload.append("job_description", jobForm.job_description.trim());
      if (jobForm.company_name.trim()) {
        payload.append("company_name", jobForm.company_name.trim());
      }
      if (jobForm.required_skills.trim()) {
        payload.append("required_skills", jobForm.required_skills.trim());
      }
      if (jobForm.preferred_skills.trim()) {
        payload.append("preferred_skills", jobForm.preferred_skills.trim());
      }
      payload.append("required_experience", String(Number(jobForm.required_experience || 0)));
      payload.append("experience_level", jobForm.experience_level || "any");
      if (jobForm.education_requirement.trim()) {
        payload.append("education_requirement", jobForm.education_requirement.trim());
      }

      if (resumeMode === "existing") {
        payload.append("candidate_id", String(Number(selectedCandidateId)));
      } else {
        payload.append("full_name", resumeForm.full_name.trim());
        payload.append("email", resumeForm.email.trim());
        payload.append("phone", resumeForm.phone.trim());
        if (resumeForm.resume_text.trim()) {
          payload.append("resume_text", resumeForm.resume_text.trim());
        }
        if (resumeFile) {
          payload.append("resume_file", resumeFile);
        }
      }

      const res = await API.post("/seeker/evaluate-custom", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const data = res.data;
      setResult(data);
      if (data.candidate_id) {
        setSelectedCandidateId(data.candidate_id);
      }
      if (onDataRefresh) {
        await onDataRefresh();
      }
      toast.success(`Custom Job Fit computed: ${data.score}% (${data.relation_level})`);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Could not evaluate against this custom job description.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={["Job Seeker", "Custom Job Fit"]}
        title="Evaluate Resume vs Custom Job"
        description="Applying to an external job not listed on ResuMind AI? Pick or upload your resume and paste any Job Description to check your compatibility and missing skills."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveSection("browse_jobs")}
          >
            Browse Listed Jobs
          </Button>
        }
      />

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#FDECEB] border border-[#F5B8B4] text-[#DC453E] text-xs font-medium flex items-start justify-between gap-2"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg("")}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT COLUMN: RESUME SELECTION OR INLINE UPLOAD */}
        <div className="lg:col-span-5 mei-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F5]">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0047FF] text-white font-mono text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h2 className="text-sm font-semibold text-[#111827]">Your Resume</h2>
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-[#F4F7FE] border border-[#E2E8F5]">
              {resumes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setResumeMode("existing")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    resumeMode === "existing"
                      ? "bg-white text-[#0047FF] font-semibold shadow-sm"
                      : "text-[#5B6475]"
                  }`}
                >
                  Saved ({resumes.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setResumeMode("new")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  resumeMode === "new"
                    ? "bg-white text-[#0047FF] font-semibold shadow-sm"
                    : "text-[#5B6475]"
                }`}
              >
                Upload New
              </button>
            </div>
          </div>

          {resumeMode === "existing" && resumes.length > 0 ? (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {resumes.map((r) => {
                const isSelected = Number(selectedCandidateId) === Number(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedCandidateId(r.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "bg-[#EEF3FF] border-[#0047FF] shadow-sm"
                        : "bg-[#F4F7FE]/60 border-[#E2E8F5] hover:border-[#0047FF]/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111827] truncate">
                          {r.file_name || r.full_name}
                        </p>
                        <p className="text-[11px] text-[#5B6475] mt-0.5">
                          {r.years_experience || 0} yrs exp •{" "}
                          <span className="capitalize">{r.seniority_tier || "fresher"}</span>
                        </p>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#0047FF] shrink-0 mt-0.5" />
                      )}
                    </div>
                    {(r.skills || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {r.skills.slice(0, 5).map((sk, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#E2E8F5] text-[#111827]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 block">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="Alex Morgan"
                    value={resumeForm.full_name}
                    onChange={(e) =>
                      setResumeForm({ ...resumeForm, full_name: e.target.value })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="alex@example.com"
                    value={resumeForm.email}
                    onChange={(e) =>
                      setResumeForm({ ...resumeForm, email: e.target.value })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-[#F4F7FE] border border-[#E2E8F5]">
                <button
                  type="button"
                  onClick={() => setUploadTab("file")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    uploadTab === "file"
                      ? "bg-white text-[#0047FF] font-semibold shadow-sm"
                      : "text-[#5B6475]"
                  }`}
                >
                  Upload PDF / DOCX / TXT
                </button>
                <button
                  type="button"
                  onClick={() => setUploadTab("paste")}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    uploadTab === "paste"
                      ? "bg-white text-[#0047FF] font-semibold shadow-sm"
                      : "text-[#5B6475]"
                  }`}
                >
                  Paste Resume Text
                </button>
              </div>

              {uploadTab === "file" ? (
                <div
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files?.[0]) {
                      handleFileSelected(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                    dragActive
                      ? "border-[#0047FF] bg-[#EEF3FF]"
                      : resumeFile
                      ? "border-[#0F8A54] bg-[#E6F6EE]"
                      : "border-[#E2E8F5] bg-[#F4F7FE] hover:border-[#0047FF]"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFileSelected(e.target.files[0]);
                    }}
                  />
                  {resumeFile ? (
                    <div className="space-y-1.5">
                      <FileCheck className="w-7 h-7 text-[#0F8A54] mx-auto" />
                      <p className="text-xs font-semibold text-[#111827] truncate">
                        {resumeFile.name}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setResumeFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="text-[11px] font-medium text-[#DC453E] hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <UploadCloud className="w-7 h-7 text-[#0047FF] mx-auto" />
                      <p className="text-xs font-semibold text-[#111827]">
                        Drop resume file or click to browse
                      </p>
                      <p className="text-[11px] text-[#5B6475]">
                        Supports PDF, DOCX, and TXT (saved to My Resumes automatically)
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <textarea
                  rows={8}
                  placeholder="Paste your full resume content (skills, experience, education, projects)..."
                  value={resumeForm.resume_text}
                  onChange={(e) =>
                    setResumeForm({ ...resumeForm, resume_text: e.target.value })
                  }
                  className="w-full mei-input p-3 text-xs leading-relaxed"
                />
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: CUSTOM JOB DESCRIPTION & EVALUATION TRIGGER */}
        <div className="lg:col-span-7 mei-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F5]">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#0047FF] text-white font-mono text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h2 className="text-sm font-semibold text-[#111827]">
                External / Custom Job Description
              </h2>
            </div>
            <Badge tone="info">Private to You</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#0047FF]" />
                Job Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Full Stack Engineer"
                value={jobForm.job_title}
                onChange={(e) =>
                  setJobForm({ ...jobForm, job_title: e.target.value })
                }
                className="w-full mei-input px-3 py-2 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#5B6475]" />
                Company Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Stripe / LinkedIn Posting"
                value={jobForm.company_name}
                onChange={(e) =>
                  setJobForm({ ...jobForm, company_name: e.target.value })
                }
                className="w-full mei-input px-3 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#0047FF]" />
              Paste Full Job Description *
            </label>
            <textarea
              rows={7}
              required
              placeholder="Paste the complete job responsibilities, qualifications, and tech stack from any job board or email..."
              value={jobForm.job_description}
              onChange={(e) =>
                setJobForm({ ...jobForm, job_description: e.target.value })
              }
              className="w-full mei-input p-3 text-xs sm:text-sm leading-relaxed"
            />
            <p className="text-[11px] text-[#5B6475] mt-1">
              ResuMind AI automatically extracts required skills, experience level, and degree criteria from the description.
            </p>
          </div>

          {/* Optional Advanced JD Criteria */}
          <div className="rounded-xl bg-[#F4F7FE] border border-[#E2E8F5] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvancedCriteria(!showAdvancedCriteria)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-[#111827] hover:bg-[#EEF3FF] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[#0047FF]" />
                Optional: Specify Explicit Skills &amp; Experience
              </span>
              {showAdvancedCriteria ? (
                <ChevronUp className="w-4 h-4 text-[#5B6475]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#5B6475]" />
              )}
            </button>

            {showAdvancedCriteria && (
              <div className="p-4 pt-2 border-t border-[#E2E8F5] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 block">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="React, Python, SQL"
                    value={jobForm.required_skills}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, required_skills: e.target.value })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 block">
                    Preferred Skills (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Docker, AWS, TypeScript"
                    value={jobForm.preferred_skills}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, preferred_skills: e.target.value })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#5B6475]" /> Min Years Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={jobForm.required_experience}
                    onChange={(e) =>
                      setJobForm({
                        ...jobForm,
                        required_experience: Number(e.target.value || 0),
                      })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-[#111827] mb-1 block">
                    Experience Level
                  </label>
                  <select
                    value={jobForm.experience_level}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, experience_level: e.target.value })
                    }
                    className="w-full mei-input px-2.5 py-1.5 text-xs"
                  >
                    <option value="any">Auto-detect from description</option>
                    <option value="fresher">Fresher / Entry</option>
                    <option value="junior">Junior (1-2 yrs)</option>
                    <option value="mid">Mid-Level (3-5 yrs)</option>
                    <option value="senior">Senior (5+ yrs)</option>
                    <option value="lead">Lead / Architect</option>
                  </select>
                </div>
              </div>
            )}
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
                  style={{
                    width: `${((loadingStep + 1) / progressSteps.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-[#E2E8F5]">
            <MagneticWrap strength={5}>
              <Button type="submit" variant="primary" size="lg" disabled={loading}>
                <Sparkles className="w-4 h-4" />
                <span>{loading ? "Evaluating Job Fit..." : "Evaluate Resume vs Job"}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </MagneticWrap>
          </div>
        </div>
      </form>

      {/* IMMEDIATE CUSTOM JOB EVALUATION RESULT PREVIEW */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          <div className="mei-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border-t-4 border-t-[#0047FF]">
            <div className="lg:col-span-4 flex justify-center">
              <ScoreCircle score={result.score || 0} size={150} />
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0047FF]">
                    Custom Evaluation Result
                  </span>
                  <h3 className="text-lg font-bold text-[#111827] mt-0.5">
                    {result.job_title}
                    {result.company_name ? ` • ${result.company_name}` : ""}
                  </h3>
                  <p className="text-xs text-[#5B6475]">
                    Resume checked: {result.candidate_name}
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    onEvaluationCreated && onEvaluationCreated(result.evaluation_id)
                  }
                >
                  <span>Open Full 13-Section Report</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>

              <VerdictCard
                text={result.explanation}
                score={result.score}
                recommendation={result.relation_level}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <CursorTiltCard
                  maxTilt={3}
                  spotlightTone="cobalt"
                  className="p-3.5 rounded-xl bg-[#F4F7FE] border border-[#E2E8F5] space-y-2"
                >
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#0F8A54] block">
                    Matched Skills ({(result.matched_skills || []).length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.matched_skills || []).length > 0 ? (
                      result.matched_skills.map((s, i) => (
                        <SkillBadge key={i} text={s} type="matched" />
                      ))
                    ) : (
                      <span className="text-xs text-[#5B6475]">No direct required matches found.</span>
                    )}
                  </div>
                </CursorTiltCard>

                <CursorTiltCard
                  maxTilt={3}
                  spotlightTone="cobalt"
                  className="p-3.5 rounded-xl bg-[#F4F7FE] border border-[#E2E8F5] space-y-2"
                >
                  <span className="text-[11px] font-mono font-semibold uppercase text-[#DC453E] block">
                    Missing Skills ({(result.missing_skills || []).length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(result.missing_skills || []).length > 0 ? (
                      result.missing_skills.map((s, i) => (
                        <SkillBadge key={i} text={s} type="missing" />
                      ))
                    ) : (
                      <span className="text-xs text-[#0F8A54] font-medium">
                        All extracted required skills matched!
                      </span>
                    )}
                  </div>
                </CursorTiltCard>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
