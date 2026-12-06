import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  PaperPlaneTilt,
  ImageSquare,
  X,
  CircleNotch,
  Robot,
  EnvelopeSimple,
  CalendarCheck,
  CalendarPlus,
  Clock,
  InstagramLogo,
  LinkedinLogo,
  GlobeHemisphereWest,
  CheckCircle,
  XCircle,
  List,
  Wrench,
  ArrowUpRight,
} from "@phosphor-icons/react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import BrandLogo from "./BrandLogo";

const STARTER_PROMPTS = [
  {
    icon: GlobeHemisphereWest,
    tag: "RESEARCH",
    title: "Research & Summarize",
    prompt:
      "Search the web for the latest AI developer tools released this week and summarize the top 3.",
  },
  {
    icon: CalendarCheck,
    tag: "CALENDAR",
    title: "Schedule Meeting",
    prompt:
      "Check my upcoming Google Calendar events and schedule a 30-minute Product Sync tomorrow at 4:00 PM IST.",
  },
  {
    icon: EnvelopeSimple,
    tag: "GMAIL",
    title: "Draft Client Email",
    prompt:
      "Draft an email to client@example.com confirming our project milestone delivery for Friday.",
  },
  {
    icon: InstagramLogo,
    tag: "SCHEDULE",
    title: "Scheduled Social Post",
    prompt:
      "Write a crisp LinkedIn announcement post for our new AI Agent Studio launch and schedule it for tomorrow at 5:00 PM.",
  },
];

const formatToLocalInput = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
};

export default function ChatWorkspace({
  conversation,
  selectedAgent,
  onConversationUpdated,
  onOpenMobileSidebar,
  onOpenWalletModal,
  onOpenScheduleModal,
}) {
  const { profile, updateCredits } = useAuth();
  const { isDark } = useTheme();
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState("");
  const [editedPayloads, setEditedPayloads] = useState({});
  const [editedSchedules, setEditedSchedules] = useState({});

  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const activeAgent = conversation?.agentId || selectedAgent;
  const messages = conversation?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAttachments((prev) => [...prev, data]);
    } catch (error) {
      alert(error.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSend = async (overrideText) => {
    const textToSend = (overrideText ?? input).trim();
    if ((!textToSend && attachments.length === 0) || sending) return;

    if ((profile?.credits ?? 0) < 2) {
      onOpenWalletModal();
      return;
    }

    setSending(true);
    setInput("");
    const currentAttachments = [...attachments];
    setAttachments([]);

    try {
      const { data } = await api.post("/chats/send", {
        conversationId: conversation?._id || null,
        message: textToSend,
        attachments: currentAttachments,
        agentId: activeAgent?._id || null,
      });

      if (data.remainingCredits !== undefined) {
        updateCredits(data.remainingCredits);
      }
      onConversationUpdated(data.conversation);
    } catch (error) {
      if (error.response?.status === 402) {
        onOpenWalletModal();
      } else {
        alert(error.response?.data?.message || "Agent failed to respond");
      }
      setInput(textToSend);
      setAttachments(currentAttachments);
    } finally {
      setSending(false);
    }
  };

  const handleActionDecision = async (
    actionId,
    decision,
    originalPayload,
    originalScheduledAt
  ) => {
    if (!conversation?._id) return;
    setActionLoadingId(actionId);
    try {
      const updatedPayload = editedPayloads[actionId] || originalPayload;
      const localScheduleStr =
        editedSchedules[actionId] !== undefined
          ? editedSchedules[actionId]
          : formatToLocalInput(originalScheduledAt);

      const scheduledAt = localScheduleStr
        ? new Date(localScheduleStr).toISOString()
        : null;

      const { data } = await api.post(`/chats/${conversation._id}/action`, {
        actionId,
        decision,
        updatedPayload,
        scheduledAt,
      });
      onConversationUpdated(data.conversation);
    } catch (error) {
      alert(error.response?.data?.message || "Action execution failed");
    } finally {
      setActionLoadingId("");
    }
  };

  const updateDraftField = (actionId, originalPayload, field, value) => {
    setEditedPayloads((prev) => ({
      ...prev,
      [actionId]: {
        ...(prev[actionId] || originalPayload),
        [field]: value,
      },
    }));
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-[var(--bg-canvas)] min-w-0 relative overflow-x-hidden">
      {/* Subtle Top Warm Radial Spotlight */}
      <div className="absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-[#d97706]/[0.07] to-transparent pointer-events-none" />

      {/* Top Glass Header */}
      <header className="h-14 border-b border-[var(--border-subtle)] px-4 sm:px-6 flex items-center justify-between gap-3 bg-[var(--glass-panel-bg)] backdrop-blur-xl shrink-0 z-10">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation sidebar"
            className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-surface)] transition cursor-pointer shrink-0"
          >
            <List size={20} weight="bold" />
          </button>

          {activeAgent ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-[var(--border-subtle)]"
                style={{ backgroundColor: `${activeAgent.accentColor}20` }}
              >
                <Robot
                  size={16}
                  weight="duotone"
                  style={{ color: activeAgent.accentColor }}
                />
              </span>
              <div className="min-w-0">
                <h1 className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                  {activeAgent.name}
                </h1>
                {activeAgent.description && (
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {activeAgent.description}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo size={26} showText={false} />
              <div className="min-w-0">
                <h1 className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                  Multi-Agent Orchestrator
                </h1>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenScheduleModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent-tint)] hover:bg-[#d97706]/20 border border-[var(--accent-tint-border)] text-xs font-semibold text-[var(--accent-highlight)] transition cursor-pointer"
          >
            <CalendarPlus size={15} weight="duotone" />
            <span>Schedule Post</span>
          </button>

          <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <GlobeHemisphereWest size={13} weight="duotone" className="text-[var(--accent-primary)]" />
              Search
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <EnvelopeSimple size={13} weight="duotone" className="text-[var(--accent-primary)]" />
              Gmail
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <InstagramLogo size={13} weight="duotone" className="text-[var(--accent-primary)]" />
              Instagram
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <LinkedinLogo size={13} weight="duotone" className="text-[var(--accent-primary)]" />
              LinkedIn
            </span>
          </div>
        </div>
      </header>

      {/* Main Message Stream */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 relative z-0">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="pt-4 sm:pt-10 pb-6 space-y-7">
              <div className="flex flex-col items-center text-center space-y-3">
                <BrandLogo size={46} showText={false} />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] font-mono tracking-wider uppercase text-[var(--accent-highlight)]">
                  SUPERVISED EXECUTION &amp; SCHEDULER READY
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
                  {activeAgent
                    ? `Session with ${activeAgent.name}`
                    : `Welcome back, ${profile?.name?.split(" ")[0] || "Operator"}`}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-lg mx-auto leading-relaxed">
                  {activeAgent?.description ||
                    "Orchestrate live web research, Gmail outreach, Instagram, and LinkedIn publishing — immediately or scheduled on your calendar."}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 text-left">
                {STARTER_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => handleSend(item.prompt)}
                      className="glass-card p-4 rounded-2xl hover:border-[var(--border-strong)] transition group cursor-pointer text-left flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center shrink-0">
                            <Icon
                              size={15}
                              weight="bold"
                              className="text-[var(--accent-highlight)]"
                            />
                          </span>
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-mono tracking-wider text-[var(--text-muted)] group-hover:text-[var(--accent-highlight)] transition">
                          {item.tag}
                          <ArrowUpRight size={11} weight="bold" />
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {item.prompt}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const pending = msg.pendingAction;
              const draftData =
                pending && (editedPayloads[pending.actionId] || pending.payload);
              const isGmailAction =
                pending?.tool === "gmail_send" ||
                Boolean(draftData?.to || draftData?.subject);
              const isLinkedInAction =
                pending?.tool === "linkedin_publish" ||
                draftData?.text !== undefined;

              const currentScheduleValue =
                pending &&
                (editedSchedules[pending.actionId] !== undefined
                  ? editedSchedules[pending.actionId]
                  : formatToLocalInput(pending.scheduledAt));

              const isFutureSchedule =
                Boolean(currentScheduleValue) &&
                new Date(currentScheduleValue) > new Date();

              return (
                <div
                  key={msg._id || idx}
                  className={`flex gap-3 sm:gap-3.5 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="mt-0.5 shrink-0">
                      <BrandLogo size={30} showText={false} />
                    </div>
                  )}

                  <div
                    className={`min-w-0 ${
                      isUser
                        ? "max-w-[86%] sm:max-w-[78%] marigold-btn rounded-2xl rounded-tr-sm px-4 py-3 text-sm"
                        : "flex-1 text-[var(--text-primary)] text-sm space-y-2.5"
                    }`}
                  >
                    {/* User Attached Images */}
                    {msg.attachments?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {msg.attachments.map((att, i) => (
                          <img
                            key={i}
                            src={att.url}
                            alt="Attachment"
                            className="w-36 h-36 sm:w-40 sm:h-40 object-cover rounded-xl border border-black/15"
                          />
                        ))}
                      </div>
                    )}

                    {/* Tool Execution Badges */}
                    {!isUser && msg.toolSteps?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.toolSteps.map((step, sIdx) => (
                          <span
                            key={sIdx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-secondary)]"
                          >
                            <Wrench
                              size={12}
                              weight="duotone"
                              className="text-[var(--accent-highlight)] shrink-0"
                            />
                            {step.summary}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Markdown Message Body */}
                    {msg.content && (
                      <div
                        className={`prose ${
                          !isUser && isDark ? "prose-invert" : ""
                        } prose-sm max-w-none leading-relaxed break-words ${
                          isUser ? "!text-[#faf9f5]" : "text-[var(--text-primary)]"
                        }`}
                      >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    )}

                    {/* Human-in-the-Loop Action Confirmation Card */}
                    {!isUser && pending && (
                      <div className="mt-3 p-4 sm:p-5 rounded-2xl glass-card border border-[var(--border-strong)] space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                            {isGmailAction ? (
                              <>
                                <EnvelopeSimple
                                  size={16}
                                  weight="bold"
                                  className="text-[var(--accent-highlight)]"
                                />
                                <span>Gmail Draft Approval</span>
                              </>
                            ) : isLinkedInAction ? (
                              <>
                                <LinkedinLogo
                                  size={16}
                                  weight="bold"
                                  className="text-[var(--accent-highlight)]"
                                />
                                <span>LinkedIn Post Preview</span>
                              </>
                            ) : (
                              <>
                                <InstagramLogo
                                  size={16}
                                  weight="bold"
                                  className="text-[var(--accent-highlight)]"
                                />
                                <span>Instagram Post Preview</span>
                              </>
                            )}
                          </div>
                          <span
                            className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold border ${
                              pending.status === "approved" ||
                              pending.status === "scheduled"
                                ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/25"
                                : pending.status === "rejected"
                                ? "bg-rose-500/15 text-rose-500 border-rose-500/25"
                                : "bg-[var(--accent-tint)] text-[var(--accent-highlight)] border-[var(--accent-tint-border)]"
                            }`}
                          >
                            {pending.status}
                          </span>
                        </div>

                        {isGmailAction ? (
                          <div className="space-y-2.5 text-xs">
                            <div>
                              <label className="text-[var(--text-muted)] font-mono text-[10px] uppercase tracking-wider block mb-1">
                                Recipient
                              </label>
                              <input
                                type="email"
                                disabled={pending.status !== "pending"}
                                value={draftData.to || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    pending.actionId,
                                    pending.payload,
                                    "to",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--text-primary)] disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                              />
                            </div>
                            <div>
                              <label className="text-[var(--text-muted)] font-mono text-[10px] uppercase tracking-wider block mb-1">
                                Subject
                              </label>
                              <input
                                type="text"
                                disabled={pending.status !== "pending"}
                                value={draftData.subject || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    pending.actionId,
                                    pending.payload,
                                    "subject",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--text-primary)] disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                              />
                            </div>
                            <div>
                              <label className="text-[var(--text-muted)] font-mono text-[10px] uppercase tracking-wider block mb-1">
                                Message Body
                              </label>
                              <textarea
                                rows={4}
                                disabled={pending.status !== "pending"}
                                value={draftData.body || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    pending.actionId,
                                    pending.payload,
                                    "body",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--text-primary)] resize-none disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                              />
                            </div>
                          </div>
                        ) : isLinkedInAction ? (
                          <div className="space-y-3 text-xs">
                            {draftData.imageUrl && (
                              <img
                                src={draftData.imageUrl}
                                alt="LinkedIn preview"
                                className="w-full max-h-64 object-cover rounded-xl border border-[var(--border-subtle)]"
                              />
                            )}
                            <div>
                              <label className="text-[var(--text-muted)] font-mono text-[10px] uppercase tracking-wider block mb-1">
                                LinkedIn Post Content
                              </label>
                              <textarea
                                rows={4}
                                disabled={pending.status !== "pending"}
                                value={draftData.text || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    pending.actionId,
                                    pending.payload,
                                    "text",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--text-primary)] resize-none disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3 text-xs">
                            {draftData.imageUrl && (
                              <img
                                src={draftData.imageUrl}
                                alt="Instagram preview"
                                className="w-full max-h-64 object-cover rounded-xl border border-[var(--border-subtle)]"
                              />
                            )}
                            <div>
                              <label className="text-[var(--text-muted)] font-mono text-[10px] uppercase tracking-wider block mb-1">
                                Caption &amp; Hashtags
                              </label>
                              <textarea
                                rows={3}
                                disabled={pending.status !== "pending"}
                                value={draftData.caption || ""}
                                onChange={(e) =>
                                  updateDraftField(
                                    pending.actionId,
                                    pending.payload,
                                    "caption",
                                    e.target.value
                                  )
                                }
                                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[var(--text-primary)] resize-none disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                              />
                            </div>
                          </div>
                        )}

                        {/* Schedule Time Picker (Auto-populated from prompt or editable) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-xs">
                          <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                            <Clock
                              size={15}
                              weight="duotone"
                              className="text-[var(--accent-highlight)]"
                            />
                            <span className="font-medium">
                              Schedule Time (Optional — leave blank to post now):
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="datetime-local"
                              disabled={pending.status !== "pending"}
                              value={currentScheduleValue || ""}
                              onChange={(e) =>
                                setEditedSchedules((prev) => ({
                                  ...prev,
                                  [pending.actionId]: e.target.value,
                                }))
                              }
                              className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1 text-xs text-[var(--text-primary)] disabled:opacity-70 focus:outline-none focus:border-[#d97706]"
                            />
                            {pending.status === "pending" && currentScheduleValue && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditedSchedules((prev) => ({
                                    ...prev,
                                    [pending.actionId]: "",
                                  }))
                                }
                                className="text-[11px] text-[var(--text-muted)] hover:text-rose-500 px-1.5 cursor-pointer"
                                title="Clear schedule and publish immediately"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>

                        {pending.status === "pending" && (
                          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1 border-t border-[var(--border-subtle)]">
                            <button
                              type="button"
                              onClick={() =>
                                handleActionDecision(
                                  pending.actionId,
                                  "reject",
                                  pending.payload,
                                  pending.scheduledAt
                                )
                              }
                              disabled={actionLoadingId === pending.actionId}
                              className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] hover:bg-rose-500/15 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-rose-500 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                              <XCircle size={15} weight="duotone" /> Discard
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleActionDecision(
                                  pending.actionId,
                                  "approve",
                                  pending.payload,
                                  pending.scheduledAt
                                )
                              }
                              disabled={actionLoadingId === pending.actionId}
                              className="px-4 py-2 rounded-xl marigold-btn text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                            >
                              {actionLoadingId === pending.actionId ? (
                                <CircleNotch size={15} weight="bold" className="animate-spin" />
                              ) : isFutureSchedule ? (
                                <CalendarCheck size={15} weight="bold" />
                              ) : (
                                <CheckCircle size={15} weight="bold" />
                              )}
                              {isFutureSchedule
                                ? "Approve & Schedule Post"
                                : isGmailAction
                                ? "Approve & Send Email"
                                : isLinkedInAction
                                ? "Approve & Publish to LinkedIn"
                                : "Approve & Publish Post"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
              <div className="w-8 h-8 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center shrink-0">
                <CircleNotch
                  size={16}
                  weight="bold"
                  className="text-[var(--accent-highlight)] animate-spin"
                />
              </div>
              <span className="font-mono text-[11px]">
                Orchestrating agent reasoning and tool calls...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Floating Bottom Composer */}
      <div className="px-4 sm:px-6 pb-4 pt-2 bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)] to-transparent z-10">
        <div className="max-w-3xl mx-auto">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2.5">
              {attachments.map((att, index) => (
                <div key={index} className="relative group">
                  <img
                    src={att.url}
                    alt="Upload preview"
                    className="w-16 h-16 object-cover rounded-xl border border-[var(--border-subtle)] shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments((prev) => prev.filter((_, i) => i !== index))
                    }
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                  >
                    <X size={11} weight="bold" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 glass-panel focus-within:border-[#d97706] rounded-2xl p-2 shadow-xl">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || sending}
              className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--accent-highlight)] rounded-xl hover:bg-[var(--bg-surface)] transition shrink-0 cursor-pointer disabled:opacity-50"
              title="Attach image for Instagram or LinkedIn post"
            >
              {uploading ? (
                <CircleNotch
                  size={20}
                  weight="bold"
                  className="animate-spin text-[var(--accent-highlight)]"
                />
              ) : (
                <ImageSquare size={20} weight="duotone" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenScheduleModal}
              disabled={sending}
              className="p-2.5 text-[var(--text-secondary)] hover:text-[var(--accent-highlight)] rounded-xl hover:bg-[var(--bg-surface)] transition shrink-0 cursor-pointer disabled:opacity-50"
              title="Open Content Calendar to schedule posts"
            >
              <CalendarPlus size={20} weight="duotone" />
            </button>

            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask AI Agent Studio to research, email, schedule, or post..."
              className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] py-2.5 px-2 focus:outline-none resize-none max-h-36"
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={sending || uploading || (!input.trim() && attachments.length === 0)}
              className="p-2.5 rounded-xl marigold-btn transition shrink-0 cursor-pointer disabled:opacity-40"
            >
              <PaperPlaneTilt size={18} weight="bold" />
            </button>
          </div>
          <p className="text-[11px] text-center text-[var(--text-muted)] mt-2">
            Outbound actions like Gmail messages or Instagram and LinkedIn posts always require your explicit confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}