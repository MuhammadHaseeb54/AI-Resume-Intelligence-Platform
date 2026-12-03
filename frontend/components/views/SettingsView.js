"use client";

import { ShieldCheck, Lock, LogOut, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../lib/authContext";
import Button from "../ui/Button";
import PageHeader from "../ui/PageHeader";
import Badge from "../ui/Badge";

export default function SettingsView() {
  const { user, isRecruiter, logout } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        breadcrumb={[isRecruiter ? "Recruiter" : "Job Seeker", "Settings"]}
        title="Account & Security Settings"
        description="Inspect active session security, role isolation guarantees, and sign out."
      />

      <div className="mei-card p-6 space-y-5">
        <div className="flex items-start gap-3 p-4 rounded-lg bg-[#EEF3FF] border border-[#E2E8F5]">
          <ShieldCheck className="w-5 h-5 text-[#0047FF] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-[#111827]">
              Role-Based Access Control (RBAC) Active
            </h3>
            <p className="text-xs text-[#5B6475] leading-relaxed">
              Account #{user?.id} is permanently registered as a{" "}
              <strong className="text-[#111827]">
                {isRecruiter ? "Recruiter" : "Job Seeker"}
              </strong>
              . Endpoints, job records, and candidate evaluations are strictly isolated to authorized owners.
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5]">
            <span className="font-medium text-[#111827] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#0047FF]" />
              JWT Access &amp; Refresh Session
            </span>
            <Badge tone="success">
              <CheckCircle2 className="w-3 h-3" /> Active
            </Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E8F5]">
            <span className="font-medium text-[#111827]">Registered Email</span>
            <span className="font-mono text-[#5B6475]">{user?.email}</span>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F5] flex justify-end">
          <Button variant="destructive" size="md" onClick={logout}>
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
