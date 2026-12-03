"use client";

import { useState } from "react";
import {
  Menu,
  User,
  Settings,
  LogOut,
  Plus,
  Search,
  UploadCloud,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../lib/authContext";
import Button from "./ui/Button";

export default function Navbar({
  onPrimaryAction,
  onSecondaryAction,
  onProfileClick,
  onSettingsClick,
  setMobileOpen,
}) {
  const { user, isRecruiter, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials =
    user?.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F5] bg-white/95 backdrop-blur-sm">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          {setMobileOpen && (
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#F4F7FE] border border-[#E2E8F5] text-[#111827]"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3FF] border border-[#C7D7FE]">
            <span className="w-2 h-2 rounded-full bg-[#0047FF]" />
            <span className="text-[11px] font-mono font-semibold text-[#032E99] truncate">
              {isRecruiter
                ? `Recruiter Workspace${user?.company_name ? ` • ${user.company_name}` : ""}`
                : "Job Seeker Workspace"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onSecondaryAction} className="hidden sm:inline-flex">
            {isRecruiter ? <Plus className="w-3.5 h-3.5" /> : <Search className="w-3.5 h-3.5" />}
            <span>{isRecruiter ? "Create Job" : "Browse Jobs"}</span>
          </Button>

          <Button variant="primary" size="sm" onClick={onPrimaryAction}>
            {isRecruiter ? <Sparkles className="w-3.5 h-3.5" /> : <UploadCloud className="w-3.5 h-3.5" />}
            <span>{isRecruiter ? "Evaluate Resume" : "Upload Resume"}</span>
          </Button>

          <div className="relative pl-2 border-l border-[#E2E8F5]">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-[#F4F7FE] border border-transparent hover:border-[#E2E8F5] transition-colors"
            >
              <span className="text-xs font-medium text-[#111827] hidden md:inline">
                {user?.full_name?.split(" ")[0]}
              </span>
              <div className="w-7 h-7 rounded-md bg-[#0047FF] text-white flex items-center justify-center font-mono text-[11px] font-semibold">
                {initials}
              </div>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-52 mei-card p-1.5 shadow-editorial-md z-50">
                <div className="px-3 py-2 border-b border-[#E2E8F5] mb-1">
                  <p className="text-xs font-semibold text-[#111827] truncate">
                    {user?.full_name}
                  </p>
                  <p className="text-[11px] font-mono text-[#5B6475] truncate">
                    {user?.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onProfileClick) onProfileClick();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-xs text-[#111827] hover:bg-[#F4F7FE]"
                >
                  <User className="w-3.5 h-3.5 text-[#0047FF]" />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (onSettingsClick) onSettingsClick();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-xs text-[#111827] hover:bg-[#F4F7FE]"
                >
                  <Settings className="w-3.5 h-3.5 text-[#0047FF]" />
                  <span>Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-md text-xs text-[#DC453E] hover:bg-[#FDECEB] mt-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
