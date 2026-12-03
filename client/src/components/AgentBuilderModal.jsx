import { useState } from "react";
import {
  X,
  Robot,
  GlobeHemisphereWest,
  EnvelopeSimple,
  CalendarCheck,
  InstagramLogo,
  LinkedinLogo,
  CircleNotch,
  Sparkle,
  Check,
  ShieldCheck,
  Sliders,
  Lightning,
} from "@phosphor-icons/react";
import api from "../config/api";

const TOOL_OPTIONS = [
  {
    id: "search",
    label: "Live Web Search",
    scope: "READ · WEB INDEX",
    icon: GlobeHemisphereWest,
  },
  {
    id: "gmail",
    label: "Gmail Draft & Send",
    scope: "WRITE · APPROVAL REQUIRED",
    icon: EnvelopeSimple,
  },
  {
    id: "calendar",
    label: "Google Calendar",
    scope: "WRITE · EVENT SYNC",
    icon: CalendarCheck,
  },
  {
    id: "instagram",
    label: "Instagram Publisher",
    scope: "WRITE · APPROVAL REQUIRED",
    icon: InstagramLogo,
  },
  {
    id: "linkedin",
    label: "LinkedIn Publisher",
    scope: "WRITE · APPROVAL REQUIRED",
    icon: LinkedinLogo,
  },
];

const COLORS = ["#d97706", "#ca8a04", "#059669", "#e11d48", "#7c3aed"];

const PRESET_BLUEPRINTS = [
  {
    label: "Social Growth",
    name: "Social Growth Strategist",
    description: "Researches trends and drafts high-converting Instagram & LinkedIn posts.",
    systemPrompt:
      "You are a senior social media strategist. Research current industry hooks via Live Web Search first, craft concise copy under 130 words with relevant hashtags, and prepare visual publish drafts for approval.",
    tools: ["search", "instagram", "linkedin"],
    color: "#d97706",
  },
  {
    label: "Ops & Inbox",
    name: "Executive Ops Coordinator",
    description: "Triages client emails and schedules conflict-free calendar blocks.",
    systemPrompt:
      "You are an executive operations assistant. Check upcoming calendar availability before proposing meeting times, draft clear and polite client emails, and always summarize action items concisely.",
    tools: ["gmail", "calendar"],
    color: "#059669",
  },
];

export default function AgentBuilderModal({ isOpen, onClose, onAgentCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [allowedTools, setAllowedTools] = useState(["search", "gmail"]);
  const [accentColor, setAccentColor] = useState("#d97706");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const toggleTool = (toolId) => {
    setAllowedTools((prev) =>
      prev.includes(toolId)
        ? prev.filter((t) => t !== toolId)
        : [...prev, toolId]
    );
  };

  const applyBlueprint = (bp) => {
    setName(bp.name);
    setDescription(bp.description);
    setSystemPrompt(bp.systemPrompt);
    setAllowedTools(bp.tools);
    setAccentColor(bp.color);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim()) {
      setError("Agent name and system instructions are required.");
      return;
    }
    if (allowedTools.length === 0) {
      setError("Select at least one tool capability.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const { data } = await api.post("/agents", {
        name,
        description,
        systemPrompt,
        allowedTools,
        accentColor,
      });
      onAgentCreated(data);
      setName("");
      setDescription("");
      setSystemPrompt("");
      setAllowedTools(["search", "gmail"]);
      setAccentColor("#d97706");
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create custom agent");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col lg:flex-row">
        {/* LEFT COLUMN: Live Persona Preview & Quick Blueprints */}
        <div className="lg:w-[38%] bg-[var(--bg-surface)]/75 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col justify-between gap-5 shrink-0">
          <div className="space-y-5">
            {/* Top Tag + Mobile Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--accent-highlight)]">
                <Sliders size={13} weight="bold" />
                <span>AGENT ARCHITECT</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Live Identity Preview Card */}
            <div className="rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-4 space-y-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                  LIVE PERSONA PREVIEW
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--accent-highlight)]">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  ACTIVE
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    backgroundColor: `${accentColor}18`,
                    borderColor: `${accentColor}45`,
                  }}
                >
                  <Robot
                    size={22}
                    weight="duotone"
                    style={{ color: accentColor }}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                    {name.trim() || "Untitled Specialist Agent"}
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-0.5">
                    {description.trim() ||
                      "Configure role description and tool allow-list on the right."}
                  </p>
                </div>
              </div>

              {/* Active Tool Pills */}
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Granted Scopes ({allowedTools.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {allowedTools.length === 0 ? (
                    <span className="text-[11px] text-rose-400">
                      No tools granted
                    </span>
                  ) : (
                    allowedTools.map((toolId) => {
                      const found = TOOL_OPTIONS.find((t) => t.id === toolId);
                      if (!found) return null;
                      const Icon = found.icon;
                      return (
                        <span
                          key={toolId}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-primary)]"
                        >
                          <Icon size={12} style={{ color: accentColor }} />
                          {found.id.toUpperCase()}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Quick Starter Blueprints */}
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-1.5">
                <Lightning size={12} weight="fill" className="text-[var(--accent-primary)]" />
                One-Click Starter Blueprints
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {PRESET_BLUEPRINTS.map((bp) => (
                  <button
                    key={bp.label}
                    type="button"
                    onClick={() => applyBlueprint(bp)}
                    className="text-left p-2.5 rounded-xl bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {bp.name}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                      {bp.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Guardrail Footer Note */}
          <div className="hidden lg:flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
            <ShieldCheck size={14} className="text-[var(--accent-highlight)] shrink-0" />
            <span>WRITE TOOLS ENFORCE HUMAN APPROVAL</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Configuration Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:w-[62%] flex flex-col min-h-0 flex-1 bg-[var(--bg-elevated)]"
        >
          {/* Header Bar */}
          <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div>
              <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                Configure Custom Agent
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Define system behavior, badge identity, and tool permissions
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="hidden lg:inline-flex p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition cursor-pointer"
            >
              <X size={18} weight="bold" />
            </button>
          </div>

          {/* Scrollable Form Fields */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {/* Name + Accent Swatch Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-8">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Agent Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Instagram Growth Manager"
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition font-medium"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Badge Accent
                </label>
                <div className="flex items-center justify-between sm:justify-start gap-2 h-[38px] px-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-subtle)]">
                  {COLORS.map((color) => {
                    const selected = accentColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setAccentColor(color)}
                        aria-label={`Select badge color ${color}`}
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition cursor-pointer ${
                          selected
                            ? "scale-115 ring-2 ring-[var(--text-primary)]"
                            : "opacity-70 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {selected && (
                          <Check size={10} weight="bold" className="text-white" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Role Summary
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Writes high-converting product captions and schedules posts"
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition"
              />
            </div>

            {/* System Prompt */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  System Instructions &amp; Guardrails *
                </label>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {systemPrompt.length} chars
                </span>
              </div>
              <textarea
                rows={4}
                required
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="You are a creative social media strategist. Always research trending hooks via Live Web Search first, write crisp captions under 120 words, and prepare Instagram drafts..."
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] resize-none transition leading-relaxed"
              />
            </div>

            {/* Tool Allow-List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                  Tool Capability Allow-List *
                </label>
                <span className="text-[10px] font-mono text-[var(--accent-highlight)]">
                  {allowedTools.length} SELECTED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TOOL_OPTIONS.map(({ id, label, scope, icon: Icon }) => {
                  const active = allowedTools.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleTool(id)}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? "bg-[var(--accent-tint)] border-[var(--border-strong)] text-[var(--text-primary)]"
                          : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          size={16}
                          weight="duotone"
                          className={`shrink-0 ${
                            active
                              ? "text-[var(--accent-highlight)]"
                              : "text-[var(--text-muted)]"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{label}</p>
                          <p className="text-[9px] font-mono text-[var(--text-muted)] truncate">
                            {scope}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 transition ${
                          active
                            ? "bg-[#d97706] border-[#facc15] text-[#faf9f5]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        {active && <Check size={10} weight="bold" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                {error}
              </p>
            )}
          </div>

          {/* Docked Footer Action Bar */}
          <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl marigold-btn text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <CircleNotch size={15} weight="bold" className="animate-spin" />
              ) : (
                <Sparkle size={15} weight="bold" />
              )}
              Deploy Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}