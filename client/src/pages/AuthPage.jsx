import { useState, useRef } from "react";
import {
  Sparkle,
  EnvelopeSimple,
  CalendarCheck,
  InstagramLogo,
  LinkedinLogo,
  GlobeHemisphereWest,
  ShieldCheck,
  Lightning,
  ArrowRight,
  LockKey,
  UserCircle,
  CheckCircle,
  CircleNotch,
  Robot,
  Coins,
  SlidersHorizontal,
  Sun,
  Moon,
  ArrowUpRight,
  Fingerprint,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import BrandLogo from "../components/BrandLogo";

export default function AuthPage() {
  const { loginWithGoogle, loginWithEmail, signupWithEmail } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [isSignup, setIsSignup] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const authSectionRef = useRef(null);

  const scrollToAuth = (signupMode = true) => {
    setIsSignup(signupMode);
    setError("");
    authSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isSignup) {
        await signupWithEmail(name, email, password);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen studio-grid-bg text-[var(--text-primary)] flex flex-col antialiased overflow-x-hidden">
      {/* Responsive Floating Top Nav */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--glass-panel-bg)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <BrandLogo
            size={32}
            showText={true}
            subtitle="ENTERPRISE V2.0"
            compactMobile={true}
          />

          <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[var(--text-secondary)]">
            <a href="#pipeline" className="hover:text-[var(--accent-highlight)] transition">
              Process Mapping
            </a>
            <a href="#features" className="hover:text-[var(--accent-highlight)] transition">
              Capabilities
            </a>
            <a href="#control" className="hover:text-[var(--accent-highlight)] transition">
              Human Supervision
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle visual contrast"
              className="p-2 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-highlight)] transition cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun size={15} weight="bold" className="text-[#facc15]" />
              ) : (
                <Moon size={15} weight="bold" className="text-[#d97706]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => scrollToAuth(false)}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition whitespace-nowrap cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => scrollToAuth(true)}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-[13px] font-medium marigold-btn transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <span className="sm:hidden">Launch</span>
              <span className="hidden sm:inline">Initialize Workspace</span>
              <ArrowRight size={13} weight="bold" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero & Multi-Agent Architecture */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 lg:py-16 space-y-12 sm:space-y-16">
        {/* Editorial Split Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Brand Mission Column */}
          <div className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6 lg:sticky lg:top-24">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] sm:text-xs font-mono text-[var(--accent-highlight)] uppercase tracking-wider">
              <Sparkle size={12} weight="fill" className="shrink-0" />
              <span>SUPERVISED EXECUTION PLATFORM</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-[var(--text-primary)] leading-[1.08] sm:leading-[1.04]">
              Build agents that <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d97706] via-[#facc15] to-[#ca8a04]">
                collaborate and act
              </span>{" "}
              safely.
            </h1>

            <p className="text-sm sm:text-[16px] text-[var(--text-secondary)] max-w-xl leading-relaxed font-normal">
              A workspace dedicated to multi-agent automation. Research real-time web intelligence,
              schedule Google Calendars, write Gmails, and publish visual posts to Instagram
              and LinkedIn—guarded by interactive human-in-the-loop permission states before any API goes live.
            </p>

            {/* Quick Mobile Action Bar (Visible below lg breakpoint) */}
            <div className="flex lg:hidden items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => scrollToAuth(true)}
                className="flex-1 py-2.5 px-4 rounded-xl marigold-btn text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Create Account
                <ArrowRight size={13} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => scrollToAuth(false)}
                className="py-2.5 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-medium cursor-pointer"
              >
                Sign In
              </button>
            </div>

            {/* Embedded Live Process Mapping */}
            <div
              id="pipeline"
              className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-[var(--text-muted)] uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                  ACTIVE EXECUTION PIPELINE
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  PROCESS MAP #04
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 rounded-xl flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)] text-xs font-bold shrink-0">
                    1
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[12px] font-bold">Web Research</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Aggregate data API</p>
                  </div>
                </div>

                <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 rounded-xl flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)] text-xs font-bold shrink-0">
                    2
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[12px] font-bold">Content Drafting</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Synthesis workspace</p>
                  </div>
                </div>

                <div className="border bg-[var(--accent-tint)] border-[var(--accent-tint-border)] p-3 rounded-xl flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#d97706]/15 border border-[#d97706]/35 flex items-center justify-center text-[var(--accent-primary)] text-xs font-bold shrink-0">
                    3
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[12px] font-bold text-[var(--accent-primary)]">Human Review</p>
                    <p className="text-[10px] text-[var(--text-muted)]">Final validation trigger</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Utility Integrations Row */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1 text-[11px] sm:text-[12px] font-medium">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <EnvelopeSimple size={14} className="text-[var(--accent-primary)] shrink-0" /> Gmail
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <CalendarCheck size={14} className="text-[var(--accent-primary)] shrink-0" /> Calendar
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <InstagramLogo size={14} className="text-[var(--accent-primary)] shrink-0" /> Instagram
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <LinkedinLogo size={14} className="text-[var(--accent-primary)] shrink-0" /> LinkedIn
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                <GlobeHemisphereWest size={14} className="text-[var(--accent-primary)] shrink-0" /> Live Search
              </span>
            </div>
          </div>

          {/* User Access Card Column */}
          <div ref={authSectionRef} className="lg:col-span-5 min-w-0">
            <div className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-8 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-52 h-52 bg-[#d97706]/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-start justify-between gap-3 mb-5 sm:mb-6">
                <div className="min-w-0">
                  <h2 className="text-base sm:text-[18px] font-bold text-[var(--text-primary)]">
                    {isSignup ? "Create workspace credentials" : "Access active environment"}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {isSignup
                      ? "Register personal keys for custom multi-agent execution."
                      : "Provide authorized email to reconnect."}
                  </p>
                </div>
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center shrink-0">
                  <Fingerprint size={20} className="text-[var(--accent-highlight)]" />
                </div>
              </div>

              {/* Identity Provider Google SSO */}
              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-medium text-xs transition flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 shadow-sm"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span className="truncate">Identity authentication via Google</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
                <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-widest whitespace-nowrap">
                  or console login
                </span>
                <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              </div>

              {/* Email/Password Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {isSignup && (
                  <div className="relative">
                    <UserCircle
                      size={18}
                      className="text-[var(--text-muted)] absolute left-3.5 top-2.5"
                    />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Identified operator name"
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition font-medium"
                    />
                  </div>
                )}

                <div className="relative">
                  <EnvelopeSimple
                    size={18}
                    className="text-[var(--text-muted)] absolute left-3.5 top-2.5"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Operator email"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition font-medium"
                  />
                </div>

                <div className="relative">
                  <LockKey
                    size={18}
                    className="text-[var(--text-muted)] absolute left-3.5 top-2.5"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Workspace passcode (min. 6 char)"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition font-medium"
                  />
                </div>

                {error && (
                  <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5 break-words">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl marigold-btn text-xs font-semibold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <CircleNotch size={15} className="animate-spin" />
                  ) : (
                    <>
                      {isSignup ? "Register Studio Identity" : "Access Workspace Environment"}
                      <ArrowRight size={14} weight="bold" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 text-center text-xs text-[var(--text-secondary)]">
                {isSignup ? "Already registered?" : "Unauthorized operator?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError("");
                  }}
                  className="text-[var(--accent-highlight)] hover:underline font-bold cursor-pointer"
                >
                  {isSignup ? "Sign in to console" : "Initiate registration"}
                </button>
              </p>
            </div>
          </div>
        </section>

        {/* Feature Bento Overhaul */}
        <section id="features" className="space-y-5 sm:space-y-6 pt-8 border-t border-[var(--border-subtle)]">
          <div className="max-w-xl">
            <span className="text-[10px] font-mono tracking-widest text-[var(--accent-highlight)] uppercase">
              CAPABILITIES &amp; CHANNELS
            </span>
            <h2 className="text-xl sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)] mt-1.5">
              Supervised multi-channel publish actions.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-[var(--border-strong)] transition">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)]">
                <LinkedinLogo size={18} weight="bold" />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">LinkedIn Publishing</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Publish thought leadership directly to your corporate LinkedIn feed with vision integration.
              </p>
            </div>

            <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-[var(--border-strong)] transition">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)]">
                <EnvelopeSimple size={18} weight="bold" />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Gmail Communication</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Review and transmit outbound communication from verified system addresses securely.
              </p>
            </div>

            <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-[var(--border-strong)] transition">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)]">
                <CalendarCheck size={18} weight="bold" />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Smart Scheduling</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Draft, configure, and register critical calendar blocks cleanly from natural instructions.
              </p>
            </div>

            <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-[var(--border-strong)] transition">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center text-[var(--accent-highlight)]">
                <Robot size={18} weight="bold" />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Agent Personalization</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Design custom supervisor and specialist agent roles with tailored system memory.
              </p>
            </div>
          </div>
        </section>

        {/* Human-in-the-Loop Supervision Display */}
        <section
          id="control"
          className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 rounded-2xl sm:rounded-3xl p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] sm:text-xs font-mono text-[var(--accent-highlight)] uppercase tracking-wider">
              <ShieldCheck size={13} weight="bold" className="shrink-0" />
              <span>SAFETY PROTOCOL</span>
            </div>
            <h2 className="text-xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
              A reliable system, safeguarded by humans.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed font-normal">
              Unlike typical multi-agent automation that runs blindly, we implement precise checkpoint authorization cards.
              Before any digital post is broadcast, the script halts to present the target action draft—giving you full control to inspect, refine, and release.
            </p>
            <div
              id="credits"
              className="pt-1 flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-medium text-[var(--text-secondary)]"
            >
              <div className="flex items-center gap-2">
                <Coins size={16} className="text-[#d97706] shrink-0" />
                <span>Credit meter</span>
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-[#d97706] shrink-0" />
                <span>Razorpay system</span>
              </div>
            </div>
          </div>

          {/* Action Simulation Card */}
          <div className="lg:col-span-6 bg-[var(--bg-input)] border border-[var(--border-subtle)] p-4 sm:p-6 rounded-2xl space-y-4 shadow-xl min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[var(--text-primary)]">
                <LinkedinLogo size={16} className="text-[var(--accent-highlight)] shrink-0" />
                DRAFT REVIEW FOR BROADCAST
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold tracking-wide uppercase whitespace-nowrap">
                PENDING ACTION
              </span>
            </div>

            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 sm:p-4 text-[11px] sm:text-[12px] text-[var(--text-secondary)] leading-relaxed font-mono">
              <span className="text-[var(--text-muted)]">OUTBOUND CAPTION:</span> <br />
              &ldquo;Integrating multi-agent automation within unified supervision systems. Meet the new AI Agent Studio v2.0.&rdquo;
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
              <span className="text-[11px] font-bold text-[var(--text-muted)] px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer">
                Reject Draft
              </span>
              <button
                type="button"
                onClick={() => scrollToAuth(true)}
                className="px-4 py-1.5 rounded-lg bg-[var(--accent-tint)] hover:bg-[#d97706]/20 border border-[var(--accent-tint-border)] text-[var(--accent-highlight)] text-[12px] font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <CheckCircle size={14} weight="bold" />
                Approve &amp; Exec
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Block */}
      <footer className="border-t border-[var(--border-subtle)] py-6 sm:py-8 px-4 sm:px-6 text-[11px] text-[var(--text-muted)] bg-[var(--bg-elevated)]/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[12px]">
            <Lightning size={14} className="text-[#d97706] shrink-0" />
            <span>
              Designed and engineered by{" "}
              <a
                href="https://www.suryasde.site/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--text-primary)] hover:text-[#d97706] font-semibold underline underline-offset-4 decoration-[#facc15]/30 hover:decoration-[#d97706] transition"
              >
                Surya Perumal Jeyapandi
                <ArrowUpRight size={11} weight="bold" />
              </a>
            </span>
          </div>
          <p className="font-mono text-[10px] tracking-wide">
            SUPERVISED AUTOMATION WORKSPACE &middot; INTEGRATING GOOGLE, META &amp; LINKEDIN
          </p>
        </div>
      </footer>
    </div>
  );
}