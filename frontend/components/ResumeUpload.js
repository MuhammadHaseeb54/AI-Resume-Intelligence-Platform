"use client";

import { useState, useRef, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  UploadCloud,
  FileText,
  FileCheck,
  CheckCircle2,
  X,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import API from "../lib/api";
import { useAuth } from "../lib/authContext";
import SkillBadge from "./SkillBadge";
import Button from "./ui/Button";
import PageHeader from "./ui/PageHeader";

export default function ResumeUpload({
  setCandidateId,
  onCandidateUploaded,
  onNavigateToEvaluate,
  onNavigateToResumes,
}) {
  const { user, isCandidate } = useAuth();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState("file");
  const [dragActive, setDragActive] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadedCandidate, setUploadedCandidate] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    resume_text: "",
  });

  useEffect(() => {
    if (isCandidate && user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.full_name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [isCandidate, user]);

  const handleFileSelected = (file) => {
    setErrorMsg("");
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".docx", ".txt"].includes(ext)) {
      const msg = "Unsupported format. Please select a PDF (.pdf), Word (.docx), or Text (.txt) file.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (file.size === 0) {
      const msg = "The selected file is empty (0 bytes).";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      const msg = "File exceeds the 10 MB size limit.";
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }
    setResumeFile(file);
    toast.success(`Selected ${file.name}`);
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.full_name.trim()) {
      setErrorMsg("Full name is required.");
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      setErrorMsg("Valid email address is required.");
      return;
    }
    if (!resumeFile && !form.resume_text.trim()) {
      setErrorMsg("Please upload a PDF/DOCX/TXT file or paste resume text.");
      return;
    }

    try {
      setLoading(true);
      setProgress(15);

      const formData = new FormData();
      formData.append("full_name", form.full_name.trim());
      formData.append("email", form.email.trim());
      formData.append("phone", form.phone.trim());
      if (form.resume_text.trim()) formData.append("resume_text", form.resume_text.trim());
      if (resumeFile) formData.append("resume_file", resumeFile);

      const res = await API.post("/resumes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.min(90, Math.round((evt.loaded / evt.total) * 90)));
          }
        },
      });

      setProgress(100);
      const data = res.data;
      setCandidateId(data.candidate_id);
      setUploadedCandidate(data);
      if (onCandidateUploaded) onCandidateUploaded(data);
      toast.success("Resume parsed and saved successfully.");
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Failed to upload resume. Please check your file and try again.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={[isCandidate ? "Job Seeker" : "Recruiter", "Upload Resume"]}
        title={isCandidate ? "Upload Resume" : "Add Candidate Resume"}
        description="Upload a text-based PDF, DOCX, or TXT document, or paste plain resume text for structured skill & experience extraction."
      />

      <div className="mei-card p-6 sm:p-8 space-y-6">
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-[#FDECEB] border border-[#D97706]/50 text-[#DC453E] text-xs font-medium flex items-start justify-between gap-2"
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#0047FF]" />
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0047FF]" />
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="jane@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#5B6475]" />
                Phone (Optional)
              </label>
              <input
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full mei-input px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Input Mode Switch */}
          <div>
            <div className="inline-flex p-1 rounded-lg bg-[#F4F7FE] border border-[#E2E8F5] mb-3">
              <button
                type="button"
                onClick={() => setActiveTab("file")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === "file" ? "bg-[#FFFFFF] text-[#0047FF] font-semibold shadow-sm" : "text-[#5B6475]"
                }`}
              >
                Upload File (PDF / DOCX / TXT)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("paste")}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === "paste" ? "bg-[#FFFFFF] text-[#0047FF] font-semibold shadow-sm" : "text-[#5B6475]"
                }`}
              >
                Paste Resume Text
              </button>
            </div>

            {activeTab === "file" ? (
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
                  if (e.dataTransfer.files?.[0]) handleFileSelected(e.dataTransfer.files[0]);
                }}
                onClick={() => !resumeFile && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                  resumeFile
                    ? "border-[#0F8A54] bg-[#EEF3FF]/30"
                    : dragActive
                    ? "border-[#0047FF] bg-[#EEF3FF]/40 cursor-pointer"
                    : "border-[#E2E8F5] bg-[#FFFFFF]/50 hover:border-[#C7D7FE] cursor-pointer"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => e.target.files?.[0] && handleFileSelected(e.target.files[0])}
                  className="hidden"
                />

                {resumeFile ? (
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <FileCheck className="w-6 h-6 text-[#0F8A54]" />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-[#111827]">{resumeFile.name}</p>
                      <p className="text-xs font-mono text-[#5B6475]">
                        {(resumeFile.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={removeFile}>
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <UploadCloud className="w-8 h-8 text-[#0047FF] mx-auto" />
                    <p className="text-sm font-medium text-[#111827]">
                      Drop your resume file here, or click to browse
                    </p>
                    <p className="text-xs text-[#5B6475]">
                      Supports PDF, DOCX, and TXT up to 10 MB. Avoid image-only scanned PDFs.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <textarea
                  rows={8}
                  placeholder="Paste full resume text including Education, Experience, Projects, and Skills..."
                  value={form.resume_text}
                  onChange={(e) => setForm({ ...form, resume_text: e.target.value })}
                  className="w-full mei-input p-3.5 text-xs sm:text-sm leading-relaxed"
                />
              </div>
            )}
          </div>

          {loading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-[#0047FF]">
                <span>Uploading and extracting structured resume profile...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#F4F7FE] overflow-hidden">
                <div
                  className="h-full bg-[#0047FF] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F5]">
            {onNavigateToResumes && (
              <Button variant="secondary" onClick={onNavigateToResumes}>
                Cancel
              </Button>
            )}
            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              {loading ? "Parsing Resume..." : "Upload & Extract Profile"}
            </Button>
          </div>
        </form>
      </div>

      {uploadedCandidate && (
        <div className="mei-card p-6 border-l-4 border-l-[#0F8A54] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0F8A54]" />
              <span className="text-sm font-semibold text-[#111827]">
                Parsed {uploadedCandidate.full_name} ({uploadedCandidate.file_name})
              </span>
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-[#EEF3FF] text-[#0047FF]">
              {uploadedCandidate.years_experience} yrs exp •{" "}
              {uploadedCandidate.structured_profile?.seniority_tier || "fresher"}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(uploadedCandidate.extracted_skills || []).map((sk, i) => (
              <SkillBadge key={i} text={sk} type="matched" />
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F5]">
            {onNavigateToResumes && (
              <Button variant="secondary" size="sm" onClick={onNavigateToResumes}>
                <FileText className="w-3.5 h-3.5" />
                <span>View in My Resumes</span>
              </Button>
            )}
            {onNavigateToEvaluate && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigateToEvaluate(uploadedCandidate.candidate_id)}
              >
                <span>{isCandidate ? "Check Custom Job Fit" : "Proceed to Evaluate"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
