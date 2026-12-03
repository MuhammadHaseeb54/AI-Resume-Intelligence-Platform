"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  FilePlus,
  Briefcase,
  FolderPlus,
  Sparkles,
  BarChart3,
  History,
  User,
  Settings,
  Bookmark,
  Send,
  Search,
  LogOut,
  X,
  Users,
} from "lucide-react";
import { useAuth } from "../lib/authContext";

export default function Sidebar({
  activeSection = "dashboard",
  setActiveSection,
  mobileOpen = false,
  setMobileOpen,
}) {
  const { user, isRecruiter, logout } = useAuth();

  const seekerNav = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "My Profile", icon: User },
    { id: "my_resumes", label: "My Resumes", icon: FileText },
    { id: "add_resume", label: "Upload Resume", icon: FilePlus },
    { id: "custom_evaluate", label: "Custom Job Fit", icon: Sparkles },
    { id: "browse_jobs", label: "Browse Jobs", icon: Search },
    { id: "saved_jobs", label: "Saved Jobs", icon: Bookmark },
    { id: "applications", label: "My Applications", icon: Send },
    { id: "evaluations", label: "Evaluation Results", icon: History },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const recruiterNav = [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "jobs", label: "Jobs", icon: Briefcase },
    { id: "add_job", label: "Create Job", icon: FolderPlus },
    { id: "my_resumes", label: "Candidates", icon: Users },
    { id: "evaluate", label: "Evaluate Resume", icon: Sparkles },
    { id: "evaluations", label: "Evaluation History", icon: History },
    { id: "analysis", label: "Analytics & Insights", icon: BarChart3 },
    { id: "profile", label: "My Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const navItems = isRecruiter ? recruiterNav : seekerNav;

  const handleNavClick = (id) => {
    setActiveSection(id);
    if (setMobileOpen) setMobileOpen(false);
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-[#111827]/35 backdrop-blur-[1px]"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 border-r border-[#E2E8F5] bg-white text-[#111827] flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E8F5] shrink-0">
            <div className="flex items-center gap-2.5">
              <motion.div
                whileHover={{ rotate: 12, scale: 1.06 }}
                transition={{ type: "spring", stiffness: 350, damping: 18 }}
                className="w-8 h-8 rounded-lg bg-[#0047FF] flex items-center justify-center shadow-editorial"
              >
                <Sparkles className="w-4 h-4 text-white" />
              </motion.div>
              <div>
                <h1 className="text-sm font-bold tracking-tight text-[#111827] leading-none">
                  resumind.ai
                </h1>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0047FF] mt-1 block">
                  {isRecruiter ? "Recruiter" : "Job Seeker"}
                </span>
              </div>
            </div>

            {setMobileOpen && (
              <button
                onClick={() => setMobileOpen(false)}
                className="lg:hidden p-1.5 rounded-md text-[#5B6475] hover:text-[#111827] hover:bg-[#F4F7FE]"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className="p-3 space-y-1 overflow-y-auto flex-1 relative">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "text-white font-semibold"
                      : "text-[#5B6475] hover:text-[#111827] hover:bg-[#F4F7FE]"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActivePill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#0047FF] shadow-editorial"
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? "text-[#FFB400]" : "text-[#5B6475]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {isActive && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#FFB400]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#E2E8F5] bg-[#F4F7FE]/70 space-y-2 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-1.5">
            <div className="w-8 h-8 rounded-lg bg-[#0047FF] text-white flex items-center justify-center font-mono text-xs font-semibold shrink-0">
              {getInitials(user?.full_name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#111827] truncate">
                {user?.full_name || "Account"}
              </p>
              <p className="text-[11px] font-mono text-[#5B6475] truncate">
                {isRecruiter ? user?.company_name || "Recruiter" : user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#DC453E] hover:bg-[#FDECEB] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
