import { useState } from "react";
import {
  X,
  CheckCircle,
  ArrowUpRight,
  Plug,
  EnvelopeSimple,
  CalendarCheck,
  InstagramLogo,
  LinkedinLogo,
  CircleNotch,
  PlugsConnected,
  ShieldCheck,
  Key,
} from "@phosphor-icons/react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export default function IntegrationsModal({ isOpen, onClose }) {
  const { integrations, refreshAccountData } = useAuth();
  const [loadingProvider, setLoadingProvider] = useState("");

  if (!isOpen) return null;

  const googleConnected = Boolean(integrations?.google?.connected);
  const instagramConnected = Boolean(integrations?.instagram?.connected);
  const linkedinConnected = Boolean(integrations?.linkedin?.connected);

  const activeCount = [
    googleConnected,
    instagramConnected,
    linkedinConnected,
  ].filter(Boolean).length;

  const handleConnect = async (provider) => {
    setLoadingProvider(provider);
    try {
      const { data } = await api.get(`/oauth/${provider}/url`);
      window.location.href = data.url;
    } catch (error) {
      alert(error.response?.data?.message || `Failed to start ${provider} OAuth`);
      setLoadingProvider("");
    }
  };

  const handleDisconnect = async (provider) => {
    setLoadingProvider(provider);
    try {
      await api.post(`/oauth/disconnect/${provider}`);
      await refreshAccountData();
    } catch (error) {
      alert(`Failed to disconnect ${provider}`);
    } finally {
      setLoadingProvider("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col lg:flex-row">
        {/* LEFT COLUMN: OAuth Telemetry & Channel Matrix */}
        <div className="lg:w-[38%] bg-[var(--bg-surface)]/75 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col justify-between gap-5 shrink-0">
          <div className="space-y-5">
            {/* Top Tag + Mobile Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--accent-highlight)]">
                <PlugsConnected size={13} weight="bold" />
                <span>OAUTH GATEWAY</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close integrations"
                className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Active Channels Metric */}
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Authorized Channels
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl sm:text-[42px] font-display font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                  {activeCount}
                </span>
                <span className="text-sm font-mono text-[var(--text-muted)]">
                  / 3 active
                </span>
              </div>

              <div className="mt-3.5 h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden border border-[var(--border-subtle)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#d97706] to-[#facc15] transition-all duration-300"
                  style={{ width: `${(activeCount / 3) * 100}%` }}
                />
              </div>
            </div>

            {/* Live Status Matrix */}
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-2.5 text-xs">
              <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                Provider Status Matrix
              </p>

              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Google Workspace</span>
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    googleConnected
                      ? "text-[var(--accent-highlight)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {googleConnected ? "● LIVE" : "○ IDLE"}
                </span>
              </div>

              <div className="h-px bg-[var(--border-subtle)]" />

              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Instagram Graph</span>
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    instagramConnected
                      ? "text-[var(--accent-highlight)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {instagramConnected ? "● LIVE" : "○ IDLE"}
                </span>
              </div>

              <div className="h-px bg-[var(--border-subtle)]" />

              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">LinkedIn Member</span>
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    linkedinConnected
                      ? "text-[var(--accent-highlight)]"
                      : "text-[var(--text-muted)]"
                  }`}
                >
                  {linkedinConnected ? "● LIVE" : "○ IDLE"}
                </span>
              </div>
            </div>
          </div>

          {/* Security Footer Note */}
          <div className="hidden lg:flex items-start gap-2 pt-3 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)] leading-relaxed">
            <ShieldCheck
              size={15}
              weight="duotone"
              className="text-[var(--accent-highlight)] shrink-0 mt-0.5"
            />
            <span>
              TOKENS ARE ENCRYPTED &amp; REQUIRE EXPLICIT APPROVAL BEFORE WRITE EXECUTION
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: Provider Cards */}
        <div className="lg:w-[62%] flex flex-col min-h-0 flex-1 bg-[var(--bg-elevated)]">
          {/* Header Bar */}
          <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div>
              <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                Connected Applications
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Authorize external accounts for supervised agent execution
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close integrations"
              className="hidden lg:inline-flex p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition cursor-pointer"
            >
              <X size={18} weight="bold" />
            </button>
          </div>

          {/* Scrollable Provider List */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
            {/* 1. Google Workspace (Gmail + Calendar) */}
            <div
              className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                googleConnected
                  ? "bg-[var(--accent-tint)]/55 border-[var(--border-strong)]"
                  : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <EnvelopeSimple
                    size={20}
                    weight="duotone"
                    className="text-[var(--accent-highlight)]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">
                      Google Workspace
                    </h3>
                    {googleConnected && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider font-semibold text-[var(--accent-highlight)] bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] px-2 py-0.5 rounded-full">
                        <CheckCircle size={11} weight="fill" /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                    {googleConnected
                      ? `Authorized as ${integrations.google.email}`
                      : "Send Gmail messages with approval and schedule Calendar events"}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
                      <EnvelopeSimple size={11} className="text-[var(--accent-primary)]" />
                      gmail.send
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
                      <CalendarCheck size={11} className="text-[var(--accent-primary)]" />
                      calendar.events
                    </span>
                  </div>
                </div>
              </div>

              {googleConnected ? (
                <button
                  type="button"
                  onClick={() => handleDisconnect("google")}
                  disabled={loadingProvider === "google"}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "google" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <Plug size={14} weight="duotone" />
                  )}
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleConnect("google")}
                  disabled={loadingProvider === "google"}
                  className="px-4 py-2 rounded-xl marigold-btn text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "google" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <>
                      Connect <ArrowUpRight size={14} weight="bold" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* 2. Instagram Graph API */}
            <div
              className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                instagramConnected
                  ? "bg-[var(--accent-tint)]/55 border-[var(--border-strong)]"
                  : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <InstagramLogo
                    size={20}
                    weight="duotone"
                    className="text-[var(--accent-highlight)]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">
                      Instagram Graph API
                    </h3>
                    {instagramConnected && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider font-semibold text-[var(--accent-highlight)] bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] px-2 py-0.5 rounded-full">
                        <CheckCircle size={11} weight="fill" /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                    {instagramConnected
                      ? `Connected to @${integrations.instagram.username}`
                      : "Publish image posts & captions to your Business/Creator profile"}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
                      <Key size={11} className="text-[var(--accent-primary)]" />
                      instagram_content_publish
                    </span>
                  </div>
                </div>
              </div>

              {instagramConnected ? (
                <button
                  type="button"
                  onClick={() => handleDisconnect("instagram")}
                  disabled={loadingProvider === "instagram"}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "instagram" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <Plug size={14} weight="duotone" />
                  )}
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleConnect("instagram")}
                  disabled={loadingProvider === "instagram"}
                  className="px-4 py-2 rounded-xl marigold-btn text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "instagram" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <>
                      Connect <ArrowUpRight size={14} weight="bold" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* 3. LinkedIn Member Profile */}
            <div
              className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                linkedinConnected
                  ? "bg-[var(--accent-tint)]/55 border-[var(--border-strong)]"
                  : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <LinkedinLogo
                    size={20}
                    weight="duotone"
                    className="text-[var(--accent-highlight)]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-display font-bold text-[var(--text-primary)]">
                      LinkedIn
                    </h3>
                    {linkedinConnected && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider font-semibold text-[var(--accent-highlight)] bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] px-2 py-0.5 rounded-full">
                        <CheckCircle size={11} weight="fill" /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                    {linkedinConnected
                      ? `Authorized as ${integrations.linkedin.name}`
                      : "Publish thought-leadership posts & updates to your LinkedIn feed"}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
                      <Key size={11} className="text-[var(--accent-primary)]" />
                      w_member_social
                    </span>
                  </div>
                </div>
              </div>

              {linkedinConnected ? (
                <button
                  type="button"
                  onClick={() => handleDisconnect("linkedin")}
                  disabled={loadingProvider === "linkedin"}
                  className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "linkedin" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <Plug size={14} weight="duotone" />
                  )}
                  Disconnect
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleConnect("linkedin")}
                  disabled={loadingProvider === "linkedin"}
                  className="px-4 py-2 rounded-xl marigold-btn text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
                >
                  {loadingProvider === "linkedin" ? (
                    <CircleNotch size={14} weight="bold" className="animate-spin" />
                  ) : (
                    <>
                      Connect <ArrowUpRight size={14} weight="bold" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Footer Bar */}
          <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 flex items-center justify-between gap-2 shrink-0">
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              OAUTH 2.0 PKCE &amp; STATE VERIFIED
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}