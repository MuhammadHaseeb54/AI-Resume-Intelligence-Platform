"use client";

import { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Sparkles,
  Lock,
  Mail,
  User,
  Briefcase,
  UserCheck,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
  Building2,
  BadgeCheck,
  AlertCircle,
  CheckCircle2,
  ScanLine,
} from "lucide-react";
import { useAuth } from "../lib/authContext";
import Button from "./ui/Button";
import { CursorTiltCard, MagneticWrap } from "./ui/CursorEffects";

function CobaltOrbitalCore({ normX, normY }) {
  const outerX = useTransform(normX, [-1, 1], [-12, 12]);
  const outerY = useTransform(normY, [-1, 1], [-10, 10]);
  const innerX = useTransform(normX, [-1, 1], [14, -14]);
  const innerY = useTransform(normY, [-1, 1], [12, -12]);
  const coreX = useTransform(normX, [-1, 1], [18, -18]);
  const coreY = useTransform(normY, [-1, 1], [14, -14]);

  return (
    <div className="relative w-full h-64 sm:h-72 flex items-center justify-center select-none group">
      {/* Ambient Ice Blue + Amber Radial Halo */}
      <motion.div
        aria-hidden="true"
        style={{ x: outerX, y: outerY }}
        className="absolute w-64 h-64 rounded-full bg-[#0047FF]/12 blur-3xl pointer-events-none transition-transform duration-300 group-hover:scale-110"
      />
      <motion.div
        aria-hidden="true"
        style={{ x: innerX, y: innerY }}
        className="absolute w-40 h-40 rounded-full bg-[#FFB400]/18 blur-2xl pointer-events-none translate-x-6 -translate-y-4"
      />

      {/* Outer Slow-Rotating Dashed Cobalt Ring */}
      <motion.div
        aria-hidden="true"
        style={{ x: outerX, y: outerY }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed border-[#0047FF]/35 group-hover:border-[#0047FF]/60 transition-colors"
      >
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFB400] shadow-[0_0_10px_#FFB400]" />
      </motion.div>

      {/* Middle Counter-Rotating Ring */}
      <motion.div
        aria-hidden="true"
        style={{ x: innerX, y: innerY }}
        animate={{ rotate: -360 }}
        transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-[#0047FF]/30"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#0047FF] shadow-[0_0_10px_#0047FF]" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
      </motion.div>

      {/* Center Pulsing Electric Cobalt Orb */}
      <motion.div
        style={{ x: coreX, y: coreY }}
        whileHover={{ scale: 1.12 }}
        animate={{
          scale: [1, 1.06, 1],
          boxShadow: [
            "0 12px 28px rgba(0,71,255,0.28)",
            "0 18px 44px rgba(0,71,255,0.48)",
            "0 12px 28px rgba(0,71,255,0.28)",
          ],
        }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 w-24 h-24 rounded-full syntra-cobalt-card p-[3px] flex items-center justify-center cursor-pointer"
      >
        <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center border border-[#EEF3FF]">
          <span className="font-mono text-xl font-bold text-[#0047FF] tracking-tighter">
            R
          </span>
          <span className="text-[8px] font-mono font-semibold uppercase tracking-[0.2em] text-[#5B6475]">
            CORE AI
          </span>
        </div>
      </motion.div>

      {/* 4 Interactive Telemetry Pills with Depth Parallax */}
      <motion.span
        style={{ x: outerX, y: outerY }}
        whileHover={{ scale: 1.1, borderColor: "#0047FF" }}
        className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono font-semibold uppercase tracking-widest text-[#0047FF] bg-white px-2.5 py-0.5 border border-[#E2E8F5] rounded-full shadow-sm"
      >
        Skill Parser
      </motion.span>
      <motion.span
        style={{ x: innerX, y: innerY }}
        whileHover={{ scale: 1.1, borderColor: "#0047FF" }}
        className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[9px] font-mono font-semibold uppercase tracking-widest text-[#5B6475] bg-white px-2.5 py-0.5 border border-[#E2E8F5] rounded-full shadow-sm"
      >
        5-Axis Rubric
      </motion.span>
      <motion.span
        style={{ x: innerX, y: innerY }}
        whileHover={{ scale: 1.1, borderColor: "#0047FF" }}
        className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 text-[9px] font-mono font-semibold uppercase tracking-widest text-[#5B6475] bg-white px-2.5 py-0.5 border border-[#E2E8F5] rounded-full shadow-sm"
      >
        RBAC Gate
      </motion.span>
      <motion.span
        style={{ x: outerX, y: outerY }}
        whileHover={{ scale: 1.1, borderColor: "#FF6B00" }}
        className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 text-[9px] font-mono font-semibold uppercase tracking-widest text-[#FF6B00] bg-white px-2.5 py-0.5 border border-[#E2E8F5] rounded-full shadow-sm"
      >
        Evidence Fit
      </motion.span>
    </div>
  );
}

function SyntraHeroScanner({ normX, normY }) {
  const cubeX = useTransform(normX, [-1, 1], [-8, 8]);
  const cubeY = useTransform(normY, [-1, 1], [-6, 6]);

  return (
    <CursorTiltCard
      maxTilt={6}
      spotlightTone="cobalt"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="rounded-2xl bg-[#F4F7FE] border border-[#E2E8F5] hover:border-[#0047FF]/60 p-5 shadow-sm max-w-md mx-auto transition-colors"
    >
      {/* Animated Vertical Laser Scan Beam */}
      <div
        aria-hidden="true"
        className="syntra-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#0047FF]/15 to-transparent border-b-2 border-[#FF6B00]/75 z-10"
      />

      <div className="relative z-20 flex items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#C7D7FE] text-[10px] font-mono font-semibold text-[#0047FF]">
            <ScanLine className="w-3 h-3 text-[#FF6B00]" />
            <span>SCANNING RESUME</span>
          </div>
          <p className="text-xs font-medium text-[#5B6475] leading-relaxed">
            Skills, experience &amp; project verification stream
          </p>
        </div>

        <div className="text-right shrink-0">
          <span className="font-mono text-3xl font-bold text-[#111827] block leading-none">
            94%
          </span>
          <span className="text-[10px] font-mono font-semibold uppercase text-[#0F8A54]">
            High Match
          </span>
        </div>
      </div>

      {/* Floating Cursor-Reactive Isometric Data Cubes Row */}
      <div className="relative z-20 mt-4 pt-3 border-t border-[#E2E8F5] flex items-center justify-between gap-2">
        <motion.div style={{ x: cubeX, y: cubeY }} className="flex items-center gap-2">
          <motion.div
            whileHover={{ scale: 1.25, rotate: 12 }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-6 rounded-md bg-[#FF6B00] shadow-sm border border-white cursor-pointer"
            title="Skill Extraction Cube"
          />
          <motion.div
            whileHover={{ scale: 1.25, rotate: -12 }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.2, delay: 0.3, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-6 rounded-md bg-[#0047FF] shadow-sm border border-white cursor-pointer"
            title="Rubric Scoring Cube"
          />
          <motion.div
            whileHover={{ scale: 1.25, rotate: 12 }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.6, delay: 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-6 rounded-md bg-[#FFB400] shadow-sm border border-white cursor-pointer"
            title="Seniority Alignment Cube"
          />
        </motion.div>
        <span className="text-[10px] font-mono text-[#5B6475]">
          5-Axis Engine Ready
        </span>
      </div>
    </CursorTiltCard>
  );
}

function SpirographFlower({ petals = 10, onDark = false, duration = 36 }) {
  return (
    <motion.svg
      animate={{ rotate: 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
      viewBox="0 0 120 120"
      className="w-24 h-24 mx-auto my-5 transition-transform duration-300 group-hover:scale-110"
    >
      <g
        transform="translate(60,60)"
        fill="none"
        stroke={onDark ? "#FFFFFF" : "#0047FF"}
        strokeWidth="1.05"
        strokeOpacity={onDark ? 0.85 : 0.45}
      >
        {Array.from({ length: petals }).map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-20"
            rx="9"
            ry="22"
            transform={`rotate(${(360 / petals) * i})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" stroke={onDark ? "#FFB400" : "#FF6B00"} strokeWidth="1.5" />
      </g>
    </motion.svg>
  );
}

export default function AuthView() {
  const { login, register } = useAuth();

  // "landing" | "login" | "register_role" | "register_form"
  const [screen, setScreen] = useState("landing");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  // Hero cursor parallax values (-1 .. +1)
  const heroRef = useRef(null);
  const rawHeroX = useMotionValue(0);
  const rawHeroY = useMotionValue(0);
  const heroNormX = useSpring(rawHeroX, { stiffness: 120, damping: 24 });
  const heroNormY = useSpring(rawHeroY, { stiffness: 120, damping: 24 });

  const handleHeroMouseMove = (e) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    rawHeroX.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    rawHeroY.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handleHeroMouseLeave = () => {
    rawHeroX.set(0);
    rawHeroY.set(0);
  };

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [regData, setRegData] = useState({
    role: "job_seeker",
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    designation: "",
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!loginData.email.trim() || !loginData.password) {
      setFormError("Please enter both your email address and password.");
      return;
    }
    setLoading(true);
    try {
      const res = await login(loginData.email.trim(), loginData.password);
      if (!res.success && res.error) setFormError(res.error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!regData.fullName.trim()) {
      setFormError("Full name is required.");
      return;
    }
    if (!regData.email.trim() || !regData.email.includes("@")) {
      setFormError("Valid email address is required.");
      return;
    }
    if (regData.password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }
    if (regData.password !== regData.confirmPassword) {
      setFormError("Password and Confirm Password do not match.");
      return;
    }
    if (regData.role === "recruiter" && !regData.companyName.trim()) {
      setFormError("Company Name is required for Recruiter accounts.");
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        fullName: regData.fullName.trim(),
        email: regData.email.trim(),
        password: regData.password,
        confirmPassword: regData.confirmPassword,
        role: regData.role,
        companyName: regData.companyName.trim(),
        designation: regData.designation.trim(),
      });
      if (!res.success && res.error) setFormError(res.error);
    } finally {
      setLoading(false);
    }
  };

  // STARTING PAGE: WHITE + ICE BLUE + ELECTRIC COBALT SYNTRA AESTHETIC + MAGICAL CURSOR ANIMATIONS
  if (screen === "landing") {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#111827] flex flex-col">
        {/* Top Floating Cobalt Pill Bar & Cursor-Parallax Hero */}
        <section
          ref={heroRef}
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="relative overflow-hidden syntra-hero-glow border-b border-[#E2E8F5]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 syntra-grid-bg opacity-80"
          />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-5">
            <motion.header
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="rounded-full bg-[#0047FF] text-white px-4 sm:px-6 py-2.5 shadow-lg shadow-[#0047FF]/20 flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white text-[#0047FF] flex items-center justify-center font-mono font-bold text-xs shadow-sm">
                  R
                </div>
                <span className="text-sm font-bold tracking-tight text-white">
                  ResuMind AI
                </span>
                <span className="hidden sm:inline text-[10px] font-mono text-[#CFE0FF] uppercase tracking-widest ml-2">
                  Talent Intelligence
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFormError("");
                    setScreen("login");
                  }}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-white/95 hover:bg-white/15 transition-colors"
                >
                  Login
                </button>
                <MagneticWrap strength={5}>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => {
                      setFormError("");
                      setScreen("register_role");
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#FFB400] hover:bg-[#FFA200] text-[#111827] shadow-sm transition-colors"
                  >
                    Get Started
                  </motion.button>
                </MagneticWrap>
              </div>
            </motion.header>
          </div>

          {/* Hero Split: Giant "Intelligence" Display + Orbital AI Core & Scanner */}
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center md:text-left"
            >
              <h1 className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-[#111827] leading-[0.98]">
                Intelligence
              </h1>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Narrative Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="lg:col-span-5 rounded-2xl bg-[#F4F7FE] border border-[#E2E8F5] p-6 sm:p-7 space-y-4"
              >
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF3FF] border border-[#C7D7FE] text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0047FF]">
                  <Sparkles className="w-3 h-3" />
                  Evidence-First Hiring Platform
                </span>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] leading-tight">
                  The AI Intelligence Engine for Resumes &amp; Talent
                </h2>

                <p className="text-xs sm:text-sm text-[#5B6475] leading-relaxed">
                  Structured PDF &amp; DOCX extraction, skill verification, and transparent 5-axis
                  rubric scoring across strictly separated Job Seeker and Recruiter workspaces.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MagneticWrap strength={6}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={() => {
                        setFormError("");
                        setScreen("register_role");
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#0047FF] hover:bg-[#003AD6] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-colors"
                    >
                      <span>Create Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </MagneticWrap>

                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      setScreen("login");
                    }}
                    className="px-5 py-2.5 rounded-lg bg-white hover:bg-[#EEF3FF] hover:border-[#0047FF]/50 text-[#111827] border border-[#E2E8F5] text-xs font-semibold transition-colors"
                  >
                    Sign In
                  </button>
                </div>
              </motion.div>

              {/* Right: Cursor-Parallax Orbital Core + Live 94% Syntra Scanner */}
              <div className="lg:col-span-7 space-y-4">
                <CobaltOrbitalCore normX={heroNormX} normY={heroNormY} />
                <SyntraHeroScanner normX={heroNormX} normY={heroNormY} />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works: Syntra 3-Card Rotating Spirograph Showcase */}
        <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl space-y-1.5">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0047FF]">
                Performance That Scales
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] leading-snug">
                Evaluate, compare, and hire with total clarity.
              </h2>
            </div>
            <p className="text-xs text-[#5B6475] max-w-sm">
              Zero fabricated scores. Every percentage traces back to parsed skills, dates, and role requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <CursorTiltCard
              spotlightTone="amber"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="group rounded-2xl syntra-cobalt-card border-t-4 border-t-[#FFB400] p-6 text-white shadow-lg shadow-[#0047FF]/15"
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#CFE0FF]">
                <span>FIRST</span>
                <span className="text-[#FFB400] font-semibold">UPLOAD / PARSE</span>
              </div>
              <SpirographFlower petals={10} onDark duration={38} />
              <div>
                <h3 className="text-sm font-bold text-white mb-1">
                  Extract Structured Evidence
                </h3>
                <p className="text-xs text-[#E0EAFF] leading-relaxed">
                  Parse PDF, DOCX, and text resumes into skills, education, internships, and verified work dates.
                </p>
              </div>
            </CursorTiltCard>

            <CursorTiltCard
              spotlightTone="cobalt"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="group rounded-2xl bg-white border border-[#E2E8F5] hover:border-[#0047FF] p-6 shadow-sm transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#5B6475]">
                <span>SECOND</span>
                <span className="text-[#0047FF] font-semibold">CONNECT</span>
              </div>
              <SpirographFlower petals={8} onDark={false} duration={46} />
              <div>
                <h3 className="text-sm font-bold text-[#111827] mb-1">
                  Separate Job &amp; Candidate Portals
                </h3>
                <p className="text-xs text-[#5B6475] leading-relaxed">
                  Job Seekers browse &amp; apply safely; Recruiters evaluate authorized applicants privately.
                </p>
              </div>
            </CursorTiltCard>

            <CursorTiltCard
              spotlightTone="cobalt"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.16 }}
              className="group rounded-2xl bg-white border border-[#E2E8F5] hover:border-[#0047FF] p-6 shadow-sm transition-colors"
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#5B6475]">
                <span>LAST</span>
                <span className="text-[#FF6B00] font-semibold">ORCHESTRATE</span>
              </div>
              <SpirographFlower petals={14} onDark={false} duration={54} />
              <div>
                <h3 className="text-sm font-bold text-[#111827] mb-1">
                  Transparent 5-Axis Scoring
                </h3>
                <p className="text-xs text-[#5B6475] leading-relaxed">
                  Weighted skill coverage, seniority alignment, project relevance, education, and interview prompts.
                </p>
              </div>
            </CursorTiltCard>
          </div>

          {/* Direct Role Entry Portals with 3D Cursor Tilt */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <CursorTiltCard
              as="button"
              spotlightTone="cobalt"
              onClick={() => {
                setRegData({ ...regData, role: "job_seeker" });
                setFormError("");
                setScreen("register_form");
              }}
              className="rounded-2xl bg-[#F4F7FE] border border-[#E2E8F5] hover:border-[#0047FF] p-6 text-left transition-colors group"
            >
              <div className="flex items-center justify-between w-full mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#0047FF]">
                  <UserCheck className="w-4 h-4" /> Job Seeker Mode
                </span>
                <ArrowRight className="w-4 h-4 text-[#5B6475] group-hover:text-[#0047FF] group-hover:translate-x-1.5 transition-all" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#111827]">
                  Launch Career Fit Workspace
                </h3>
                <p className="text-xs text-[#5B6475] mt-1 leading-relaxed">
                  Upload your resume, explore published roles, bookmark jobs, apply, and inspect detailed skill gaps.
                </p>
              </div>
            </CursorTiltCard>

            <CursorTiltCard
              as="button"
              spotlightTone="amber"
              onClick={() => {
                setRegData({ ...regData, role: "recruiter" });
                setFormError("");
                setScreen("register_form");
              }}
              className="rounded-2xl syntra-cobalt-card p-6 text-left text-white shadow-md shadow-[#0047FF]/15 group"
            >
              <div className="flex items-center justify-between w-full mb-4">
                <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#FFB400]">
                  <Briefcase className="w-4 h-4" /> Recruiter Mode
                </span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1.5 transition-all" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Launch Talent Screening Suite
                </h3>
                <p className="text-xs text-[#E0EAFF] mt-1 leading-relaxed">
                  Publish job criteria, screen authorized applicants, run 5-step assessments, and track analytics.
                </p>
              </div>
            </CursorTiltCard>
          </div>
        </section>

        {/* Syntra Deep Royal Blue Footer */}
        <footer className="mt-auto bg-[#032E99] text-white py-9 px-4 sm:px-6 border-t border-[#0047FF]">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#FFB400]" />
              <span className="text-sm font-bold text-white">
                ResuMind AI — Evidence-Based Talent Platform
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono uppercase tracking-wider text-[#CFE0FF]">
              <span>JWT + Refresh RBAC</span>
              <span>•</span>
              <span>Role Isolated</span>
              <span>•</span>
              <span>Zero Mock Data</span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // AUTH FORMS (LOGIN / ROLE SELECT / REGISTRATION) IN WHITE + COBALT
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col syntra-grid-bg">
      <header className="border-b border-[#E2E8F5] bg-white/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setFormError("");
              if (screen === "register_form") setScreen("register_role");
              else setScreen("landing");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6475] hover:text-[#0047FF]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{screen === "register_form" ? "Choose Role" : "Back to Home"}</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#0047FF] text-white flex items-center justify-center font-mono font-bold text-xs">
              R
            </div>
            <span className="text-xs font-bold tracking-tight text-[#111827]">ResuMind AI</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <AnimatePresence mode="wait">
          {screen === "login" && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 mei-card overflow-hidden shadow-md"
            >
              <div className="md:col-span-5 syntra-cobalt-card p-6 sm:p-8 flex flex-col justify-between text-white">
                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#FFB400]">
                    Workspace Sign In
                  </span>
                  <h2 className="text-2xl font-bold text-white leading-snug">
                    Access your dedicated intelligence portal.
                  </h2>
                  <p className="text-xs text-[#E0EAFF] leading-relaxed">
                    Signing in opens your assigned Job Seeker or Recruiter environment with strict tenant data isolation.
                  </p>
                </div>

                <div className="space-y-2 pt-6 text-xs text-white/95">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FFB400]" />
                    <span>JWT &amp; Refresh Token protection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FFB400]" />
                    <span>Strict backend role enforcement</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 p-6 sm:p-8 bg-white">
                <h3 className="text-lg font-bold text-[#111827] mb-1">Login</h3>
                <p className="text-xs text-[#5B6475] mb-5">
                  Enter your registered email and password to continue.
                </p>

                {formError && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded-lg bg-[#FDECEB] border border-[#F5B8B4] text-[#DC453E] text-xs font-medium flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                      <input
                        type="email"
                        required
                        placeholder="name@company.com"
                        value={loginData.email}
                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                        className="w-full mei-input pl-9 pr-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-[#111827] mb-1.5 block">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        className="w-full mei-input pl-9 pr-9 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6475] hover:text-[#111827]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                    {loading ? "Signing in..." : "Login"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </Button>
                </form>

                <p className="text-center text-xs text-[#5B6475] mt-5">
                  Need an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      setScreen("register_role");
                    }}
                    className="font-semibold text-[#0047FF] hover:underline"
                  >
                    Register here
                  </button>
                </p>
              </div>
            </motion.div>
          )}

          {screen === "register_role" && (
            <motion.div
              key="register_role"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-xl mei-card p-6 sm:p-8 space-y-6 shadow-md"
            >
              <div>
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#0047FF]">
                  Step 1 of 2 • Account Type
                </span>
                <h2 className="text-2xl font-bold text-[#111827] mt-1">
                  Select your account role
                </h2>
                <p className="text-xs text-[#5B6475] mt-1">
                  Job Seeker and Recruiter roles are permanent and strictly separated.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <CursorTiltCard
                  as="button"
                  spotlightTone="cobalt"
                  onClick={() => {
                    setRegData({ ...regData, role: "job_seeker" });
                    setFormError("");
                    setScreen("register_form");
                  }}
                  className="p-5 rounded-xl bg-[#F4F7FE] border border-[#E2E8F5] hover:border-[#0047FF] text-left transition-colors"
                >
                  <div className="space-y-2 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#0047FF] text-white flex items-center justify-center">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#111827]">Job Seeker</h3>
                    <p className="text-xs text-[#5B6475] leading-relaxed">
                      Manage personal resumes, browse open jobs, bookmark opportunities, and apply.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#0047FF] inline-flex items-center gap-1">
                    Select Job Seeker <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </CursorTiltCard>

                <CursorTiltCard
                  as="button"
                  spotlightTone="amber"
                  onClick={() => {
                    setRegData({ ...regData, role: "recruiter" });
                    setFormError("");
                    setScreen("register_form");
                  }}
                  className="p-5 rounded-xl syntra-cobalt-card text-white text-left transition-colors shadow-sm"
                >
                  <div className="space-y-2 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-[#FFB400] text-[#111827] flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold text-white">Recruiter</h3>
                    <p className="text-xs text-[#E0EAFF] leading-relaxed">
                      Create job postings, evaluate candidate resumes, and explore hiring analytics.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#FFB400] inline-flex items-center gap-1">
                    Select Recruiter <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </CursorTiltCard>
              </div>

              <p className="text-center text-xs text-[#5B6475] pt-2 border-t border-[#E2E8F5]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setFormError("");
                    setScreen("login");
                  }}
                  className="font-semibold text-[#0047FF] hover:underline"
                >
                  Login
                </button>
              </p>
            </motion.div>
          )}

          {screen === "register_form" && (
            <motion.div
              key="register_form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-md mei-card p-6 sm:p-8 shadow-md"
            >
              <div className="mb-5">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#0047FF]">
                  Step 2 of 2 •{" "}
                  {regData.role === "recruiter" ? "Recruiter" : "Job Seeker"}
                </span>
                <h2 className="text-xl font-bold text-[#111827] mt-1">
                  Create {regData.role === "recruiter" ? "Recruiter" : "Job Seeker"} Account
                </h2>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-lg bg-[#FDECEB] border border-[#F5B8B4] text-[#DC453E] text-xs font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="text-xs font-medium text-[#111827] mb-1 block">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={regData.fullName}
                      onChange={(e) => setRegData({ ...regData, fullName: e.target.value })}
                      className="w-full mei-input pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#111827] mb-1 block">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      className="w-full mei-input pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {regData.role === "recruiter" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-[#111827] mb-1 block">
                        Company Name *
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                        <input
                          type="text"
                          required
                          placeholder="Acme Labs"
                          value={regData.companyName}
                          onChange={(e) => setRegData({ ...regData, companyName: e.target.value })}
                          className="w-full mei-input pl-9 pr-2.5 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#111827] mb-1 block">
                        Designation
                      </label>
                      <div className="relative">
                        <BadgeCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                        <input
                          type="text"
                          placeholder="Talent Lead"
                          value={regData.designation}
                          onChange={(e) => setRegData({ ...regData, designation: e.target.value })}
                          className="w-full mei-input pl-9 pr-2.5 py-2 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-[#111827] mb-1 block">
                    Password * (min 6 characters)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      className="w-full mei-input pl-9 pr-9 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6475] hover:text-[#111827]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#111827] mb-1 block">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5B6475]" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={regData.confirmPassword}
                      onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                      className="w-full mei-input pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full mt-2"
                  disabled={loading}
                >
                  {loading
                    ? "Creating Account..."
                    : `Register as ${regData.role === "recruiter" ? "Recruiter" : "Job Seeker"}`}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
