"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles, ShieldAlert } from "lucide-react";
import { useAuth } from "../lib/authContext";
import API from "../lib/api";

import AuthView from "../components/AuthView";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import DashboardView from "../components/views/DashboardView";
import MyResumesView from "../components/views/MyResumesView";
import JobsView from "../components/views/JobsView";
import BrowseJobsView from "../components/views/BrowseJobsView";
import CustomEvaluateView from "../components/views/CustomEvaluateView";
import MyApplicationsView from "../components/views/MyApplicationsView";
import EvaluationsView from "../components/views/EvaluationsView";
import EvaluationDetailsView from "../components/views/EvaluationDetailsView";
import AnalysisView from "../components/views/AnalysisView";
import ProfileView from "../components/views/ProfileView";
import SettingsView from "../components/views/SettingsView";

import ResumeUpload from "../components/ResumeUpload";
import JobForm from "../components/JobForm";
import EvaluationPanel from "../components/EvaluationPanel";
import Button from "../components/ui/Button";

const SEEKER_ALLOWED_SECTIONS = new Set([
  "dashboard",
  "profile",
  "my_resumes",
  "add_resume",
  "custom_evaluate",
  "browse_jobs",
  "saved_jobs",
  "applications",
  "evaluations",
  "evaluation_details",
  "settings",
]);

const RECRUITER_ALLOWED_SECTIONS = new Set([
  "dashboard",
  "jobs",
  "add_job",
  "my_resumes",
  "evaluate",
  "evaluations",
  "evaluation_details",
  "analysis",
  "profile",
  "settings",
]);

export default function HomePage() {
  const { isAuthenticated, isRecruiter, isJobSeeker, loading: authLoading } = useAuth();

  const [activeSection, setActiveSection] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [seekerSummary, setSeekerSummary] = useState(null);
  const [recruiterSummary, setRecruiterSummary] = useState(null);

  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedEvaluationId, setSelectedEvaluationId] = useState(null);

  const fetchUserData = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      if (isRecruiter) {
        const [dashRes, candRes, jobsRes, evalsRes] = await Promise.allSettled([
          API.get("/recruiter/dashboard"),
          API.get("/resumes/candidates"),
          API.get("/jobs/"),
          API.get("/evaluations/history"),
        ]);

        if (dashRes.status === "fulfilled") setRecruiterSummary(dashRes.value.data);
        if (candRes.status === "fulfilled" && Array.isArray(candRes.value.data)) {
          const list = candRes.value.data;
          setCandidates(list);
          if (list.length > 0) setSelectedCandidateId((p) => p ?? list[0].id);
        }
        if (jobsRes.status === "fulfilled" && Array.isArray(jobsRes.value.data)) {
          const list = jobsRes.value.data;
          setJobs(list);
          if (list.length > 0) setSelectedJobId((p) => p ?? list[0].id);
        }
        if (evalsRes.status === "fulfilled" && Array.isArray(evalsRes.value.data)) {
          const list = evalsRes.value.data;
          setEvaluations(list);
          if (list.length > 0) setSelectedEvaluationId((p) => p ?? list[0].id);
        }
      } else if (isJobSeeker) {
        const [dashRes, candRes, evalsRes] = await Promise.allSettled([
          API.get("/seeker/dashboard"),
          API.get("/resumes/candidates"),
          API.get("/seeker/evaluations"),
        ]);

        if (dashRes.status === "fulfilled") setSeekerSummary(dashRes.value.data);
        if (candRes.status === "fulfilled" && Array.isArray(candRes.value.data)) {
          const list = candRes.value.data;
          setCandidates(list);
          if (list.length > 0) setSelectedCandidateId((p) => p ?? list[0].id);
        }
        if (evalsRes.status === "fulfilled" && Array.isArray(evalsRes.value.data)) {
          const list = evalsRes.value.data;
          setEvaluations(list);
          if (list.length > 0) setSelectedEvaluationId((p) => p ?? list[0].id);
        }
        setJobs([]);
      }
    } catch (err) {
      console.warn("Failed fetching workspace data:", err);
    }
  }, [isAuthenticated, isRecruiter, isJobSeeker]);

  useEffect(() => {
    if (isAuthenticated) {
      setActiveSection("dashboard");
      fetchUserData();
    } else {
      setCandidates([]);
      setJobs([]);
      setEvaluations([]);
      setSeekerSummary(null);
      setRecruiterSummary(null);
      setSelectedCandidateId(null);
      setSelectedJobId(null);
      setSelectedEvaluationId(null);
      setActiveSection("dashboard");
    }
  }, [isAuthenticated, isRecruiter, isJobSeeker, fetchUserData]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center text-[#111827]">
        <div className="w-10 h-10 rounded-lg bg-[#0047FF] flex items-center justify-center animate-pulse mb-3">
          <Sparkles className="w-5 h-5 text-[#EEF3FF]" />
        </div>
        <p className="text-xs font-mono text-[#5B6475]">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthView />;
  }

  const isSectionAllowed = isRecruiter
    ? RECRUITER_ALLOWED_SECTIONS.has(activeSection)
    : SEEKER_ALLOWED_SECTIONS.has(activeSection);

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111827] flex">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 min-w-0 lg:pl-64 flex flex-col">
        <Navbar
          onPrimaryAction={() =>
            setActiveSection(isRecruiter ? "evaluate" : "add_resume")
          }
          onSecondaryAction={() =>
            setActiveSection(isRecruiter ? "add_job" : "browse_jobs")
          }
          onProfileClick={() => setActiveSection("profile")}
          onSettingsClick={() => setActiveSection("settings")}
          setMobileOpen={setMobileOpen}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-6xl w-full mx-auto">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            {!isSectionAllowed && (
              <div className="max-w-lg mx-auto my-12 mei-card p-6 text-center space-y-3 border-l-4 border-l-[#DC453E]">
                <ShieldAlert className="w-8 h-8 text-[#DC453E] mx-auto" />
                <h2 className="text-base font-semibold text-[#111827]">
                  Role Access Restricted
                </h2>
                <p className="text-xs text-[#5B6475]">
                  This page belongs to{" "}
                  <strong>{isRecruiter ? "Job Seeker" : "Recruiter"}</strong> accounts.
                </p>
                <Button variant="primary" size="sm" onClick={() => setActiveSection("dashboard")}>
                  Return to Overview
                </Button>
              </div>
            )}

            {isSectionAllowed && activeSection === "dashboard" && (
              <DashboardView
                isRecruiter={isRecruiter}
                candidates={candidates}
                jobs={jobs}
                evaluations={evaluations}
                seekerSummary={seekerSummary}
                recruiterSummary={recruiterSummary}
                setActiveSection={setActiveSection}
                onSelectEvaluation={(id) => {
                  setSelectedEvaluationId(id);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "my_resumes" && (
              <MyResumesView
                candidates={candidates}
                setActiveSection={setActiveSection}
                onSelectCandidateForEvaluation={(id) => {
                  setSelectedCandidateId(id);
                  setActiveSection("evaluate");
                }}
                onStatusUpdated={fetchUserData}
              />
            )}

            {isSectionAllowed && activeSection === "add_resume" && isJobSeeker && (
              <div className="max-w-3xl">
                <ResumeUpload
                  setCandidateId={setSelectedCandidateId}
                  onCandidateUploaded={fetchUserData}
                  onNavigateToEvaluate={() => setActiveSection("custom_evaluate")}
                  onNavigateToResumes={() => setActiveSection("my_resumes")}
                />
              </div>
            )}

            {isSectionAllowed && activeSection === "custom_evaluate" && isJobSeeker && (
              <CustomEvaluateView
                resumes={candidates}
                initialCandidateId={selectedCandidateId}
                setActiveSection={setActiveSection}
                onDataRefresh={fetchUserData}
                onEvaluationCreated={(evalId) => {
                  fetchUserData();
                  setSelectedEvaluationId(evalId);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "browse_jobs" && isJobSeeker && (
              <BrowseJobsView
                mode="browse"
                resumes={candidates}
                setActiveSection={setActiveSection}
                onApplied={fetchUserData}
                onEvaluationCreated={(evalId) => {
                  fetchUserData();
                  setSelectedEvaluationId(evalId);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "saved_jobs" && isJobSeeker && (
              <BrowseJobsView
                mode="saved"
                resumes={candidates}
                setActiveSection={setActiveSection}
                onApplied={fetchUserData}
                onEvaluationCreated={(evalId) => {
                  fetchUserData();
                  setSelectedEvaluationId(evalId);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "applications" && isJobSeeker && (
              <MyApplicationsView
                setActiveSection={setActiveSection}
                onSelectEvaluation={(id) => {
                  setSelectedEvaluationId(id);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "jobs" && isRecruiter && (
              <JobsView
                jobs={jobs}
                setActiveSection={setActiveSection}
                onSelectJobForEvaluation={(id) => {
                  setSelectedJobId(id);
                  setActiveSection("evaluate");
                }}
                onJobsChanged={fetchUserData}
              />
            )}

            {isSectionAllowed && activeSection === "add_job" && isRecruiter && (
              <div className="max-w-3xl">
                <JobForm
                  setJobId={setSelectedJobId}
                  onJobCreated={fetchUserData}
                  onNavigateToEvaluate={(id) => {
                    setSelectedJobId(id);
                    setActiveSection("evaluate");
                  }}
                  onNavigateToJobs={() => setActiveSection("jobs")}
                />
              </div>
            )}

            {isSectionAllowed && activeSection === "evaluate" && isRecruiter && (
              <EvaluationPanel
                candidateId={selectedCandidateId}
                jobId={selectedJobId}
                candidatesList={candidates}
                jobsList={jobs}
                onSelectCandidate={(id) => setSelectedCandidateId(id)}
                onSelectJob={(id) => setSelectedJobId(id)}
                onEvaluationCompleted={fetchUserData}
                setActiveSection={setActiveSection}
                onViewFullReport={(id) => {
                  setSelectedEvaluationId(id);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "analysis" && isRecruiter && (
              <AnalysisView
                setActiveSection={setActiveSection}
                onSelectEvaluation={(id) => {
                  setSelectedEvaluationId(id);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "evaluations" && (
              <EvaluationsView
                evaluations={evaluations}
                setActiveSection={setActiveSection}
                onSelectEvaluation={(id) => {
                  setSelectedEvaluationId(id);
                  setActiveSection("evaluation_details");
                }}
              />
            )}

            {isSectionAllowed && activeSection === "evaluation_details" && (
              <EvaluationDetailsView
                evaluationId={selectedEvaluationId}
                onBack={() => setActiveSection("evaluations")}
                backLabel={
                  isRecruiter ? "Back to Evaluation History" : "Back to Evaluation Results"
                }
              />
            )}

            {isSectionAllowed && activeSection === "profile" && (
              <ProfileView resumes={candidates} setActiveSection={setActiveSection} />
            )}

            {isSectionAllowed && activeSection === "settings" && <SettingsView />}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
