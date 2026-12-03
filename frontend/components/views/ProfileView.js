"use client";

import { useState, useEffect } from "react";
import {
  Mail,
  ShieldCheck,
  Building2,
  BadgeCheck,
  User,
  Save,
  GraduationCap,
  FileText,
} from "lucide-react";
import { useAuth } from "../../lib/authContext";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import PageHeader from "../ui/PageHeader";
import SkillBadge from "../SkillBadge";

export default function ProfileView({ resumes = [], setActiveSection }) {
  const { user, isRecruiter, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    company_name: "",
    designation: "",
    bio: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || "",
        company_name: user.company_name || "",
        designation: user.designation || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        full_name: form.full_name,
        bio: form.bio,
      };
      if (isRecruiter) {
        payload.company_name = form.company_name;
        payload.designation = form.designation;
      }
      await updateProfile(payload);
    } finally {
      setSaving(false);
    }
  };

  const primaryResume = !isRecruiter && resumes.length > 0 ? resumes[0] : null;
  const uniqueEducation = primaryResume?.education || [];
  const uniqueSkills = primaryResume?.skills || [];

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumb={[isRecruiter ? "Recruiter" : "Job Seeker", "My Profile"]}
        title="My Profile"
        description={
          isRecruiter
            ? "Manage your personal account details, company identity, and designation."
            : "Manage your personal details and review skills & education extracted from your uploaded resumes."
        }
        actions={
          setActiveSection && (
            <Button variant="secondary" size="sm" onClick={() => setActiveSection("settings")}>
              Account Settings
            </Button>
          )
        }
      />

      <div className="mei-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F5]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#0047FF] text-[#FFFFFF] flex items-center justify-center font-mono font-bold text-base">
              {user?.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#111827]">{user?.full_name}</h2>
              <p className="text-xs font-mono text-[#5B6475] flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-[#0047FF]" />
                {user?.email}
              </p>
            </div>
          </div>

          <Badge tone="teal">
            <ShieldCheck className="w-3 h-3" />
            <span>{isRecruiter ? "Recruiter" : "Job Seeker"} Account</span>
          </Badge>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#0047FF]" /> Full Name *
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full mei-input px-3 py-2 text-sm"
            />
          </div>

          {isRecruiter && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#0047FF]" /> Company Name
                </label>
                <input
                  type="text"
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  className="w-full mei-input px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#111827] mb-1.5 flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-[#0047FF]" /> Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Technical Recruiter"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="w-full mei-input px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[#111827] mb-1.5 block">
              {isRecruiter ? "Hiring Focus / Bio" : "Career Summary / Bio"}
            </label>
            <textarea
              rows={3}
              placeholder={
                isRecruiter
                  ? "Brief overview of teams and technical roles you recruit for..."
                  : "Brief summary of your background and target engineering roles..."
              }
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full mei-input p-3 text-xs sm:text-sm"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="md" disabled={saving}>
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Job Seeker Resume-Backed Education, Skills & Resume Summary */}
      {!isRecruiter && (
        <div className="mei-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E2E8F5] pb-3">
            <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0047FF]" />
              Parsed Resume Qualifications ({resumes.length} Resume{resumes.length === 1 ? "" : "s"})
            </h3>
            {setActiveSection && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveSection(primaryResume ? "my_resumes" : "add_resume")}
              >
                {primaryResume ? "Manage Resumes" : "Upload Resume"}
              </Button>
            )}
          </div>

          {!primaryResume ? (
            <p className="text-xs text-[#5B6475]">
              Upload a resume to automatically populate your verified education and technical skills here.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-mono uppercase text-[#5B6475] flex items-center gap-1.5 mb-2">
                  <GraduationCap className="w-3.5 h-3.5 text-[#0047FF]" /> Education Extracted
                </span>
                {uniqueEducation.length > 0 ? (
                  <ul className="space-y-1 text-xs text-[#111827]">
                    {uniqueEducation.map((edu, i) => (
                      <li key={i}>• {edu}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[#5B6475]">No education lines detected in primary resume.</p>
                )}
              </div>

              <div>
                <span className="text-[11px] font-mono uppercase text-[#5B6475] block mb-2">
                  Skills Extracted ({uniqueSkills.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {uniqueSkills.map((sk, idx) => (
                    <SkillBadge key={idx} text={sk} type="matched" />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
