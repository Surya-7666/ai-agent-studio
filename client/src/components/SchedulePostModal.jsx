import { useState, useEffect } from "react";
import {
  CalendarPlus,
  Clock,
  ImageSquare,
  PaperPlaneTilt,
  Trash,
  X,
  CaretLeft,
  CaretRight,
  CheckCircle,
  CircleNotch,
  InstagramLogo,
  LinkedinLogo,
  EnvelopeSimple,
} from "@phosphor-icons/react";
import api from "../config/api";

const toLocalDatetimeInputValue = (date) => {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

export default function SchedulePostModal({ isOpen, onClose }) {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return toLocalDatetimeInputValue(tomorrow).split("T")[0];
  });
  const [selectedTime, setSelectedTime] = useState("17:00");

  const [platforms, setPlatforms] = useState(["instagram"]);
  const [mediaUrl, setMediaUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const [caption, setCaption] = useState("");
  const [linkedinText, setLinkedinText] = useState("");
  const [gmailTo, setGmailTo] = useState("");
  const [gmailSubject, setGmailSubject] = useState("");
  const [gmailBody, setGmailBody] = useState("");

  const [tasks, setTasks] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/schedule");
      setTasks(data || []);
    } catch (err) {
      console.error("Failed to fetch scheduled posts:", err);
    }
  };

  useEffect(() => {
    if (isOpen) fetchTasks();
  }, [isOpen]);

  if (!isOpen) return null;

  const togglePlatform = (p) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMediaUrl(data.url);
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (platforms.length === 0) {
      setError("Select at least one target platform.");
      return;
    }
    if (platforms.includes("instagram") && !mediaUrl) {
      setError("Instagram requires an uploaded image.");
      return;
    }

    const scheduledAt = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
    if (new Date(scheduledAt) <= new Date()) {
      setError("Please select a future date and time.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/schedule", {
        platforms,
        scheduledAt,
        mediaUrl,
        instagramPayload: { imageUrl: mediaUrl, caption },
        linkedinPayload: { text: linkedinText || caption, imageUrl: mediaUrl },
        gmailPayload: {
          to: gmailTo,
          subject: gmailSubject,
          body: gmailBody || caption,
        },
      });
      setCaption("");
      setLinkedinText("");
      setGmailTo("");
      setGmailSubject("");
      setGmailBody("");
      setMediaUrl("");
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to schedule post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelTask = async (id) => {
    try {
      await api.delete(`/schedule/${id}`);
      await fetchTasks();
    } catch (err) {
      console.error("Failed to cancel task:", err);
    }
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const scheduledDatesSet = new Set(
    tasks
      .filter((t) => t.status === "pending")
      .map((t) => new Date(t.scheduledAt).toLocaleDateString("en-CA"))
  );

  const platformConfig = [
    { id: "instagram", label: "Instagram", Icon: InstagramLogo },
    { id: "linkedin", label: "LinkedIn", Icon: LinkedinLogo },
    { id: "gmail", label: "Gmail", Icon: EnvelopeSimple },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl glass-panel border border-[var(--border-strong)] text-[var(--text-primary)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center">
              <CalendarPlus
                size={18}
                weight="duotone"
                className="text-[var(--accent-highlight)]"
              />
            </span>
            <div>
              <h2 className="text-sm font-display font-bold">
                Content Calendar &amp; Multi-Platform Scheduler
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Schedule automated publishing across Instagram, LinkedIn, and Gmail
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition cursor-pointer"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Left Column: Interactive Calendar + Scheduled Queue */}
          <div className="lg:col-span-5 space-y-5">
            <div className="glass-card rounded-2xl p-4 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-3">
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
                >
                  <CaretLeft size={15} weight="bold" />
                </button>
                <span className="text-xs font-display font-bold tracking-wide">
                  {currentMonth.toLocaleString("default", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                  className="p-1.5 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
                >
                  <CaretRight size={15} weight="bold" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center text-[10px] font-mono text-[var(--text-muted)] mb-1">
                {["SU", "MO", "TU", "WE", "TH", "FR", "SA"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                  <div key={`empty-${idx}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
                    day
                  ).padStart(2, "0")}`;
                  const isSelected = selectedDate === dateStr;
                  const hasScheduled = scheduledDatesSet.has(dateStr);

                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`relative h-8 rounded-lg font-medium transition cursor-pointer ${
                        isSelected
                          ? "marigold-btn font-bold"
                          : "hover:bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      }`}
                    >
                      {day}
                      {hasScheduled && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Clock
                  size={15}
                  weight="duotone"
                  className="text-[var(--accent-highlight)]"
                />
                <label className="text-xs text-[var(--text-secondary)]">
                  Publish Time:
                </label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="ml-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[#d97706]"
                />
              </div>
            </div>

            {/* Upcoming Queue */}
            <div className="glass-card rounded-2xl p-4 border border-[var(--border-subtle)]">
              <h3 className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-3">
                Scheduled Queue ({tasks.filter((t) => t.status === "pending").length} Pending)
              </h3>
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {tasks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No scheduled posts yet. Pick a date and schedule one!
                  </p>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5 font-semibold capitalize">
                          <span className="truncate">{task.platforms.join(" + ")}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-mono uppercase ${
                              task.status === "pending"
                                ? "bg-[var(--accent-tint)] text-[var(--accent-highlight)] border border-[var(--accent-tint-border)]"
                                : task.status === "completed"
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-rose-500/15 text-rose-500"
                            }`}
                          >
                            {task.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {new Date(task.scheduledAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </div>
                      </div>
                      {task.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancelTask(task._id)}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                          title="Cancel Scheduled Post"
                        >
                          <Trash size={15} weight="duotone" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Post Composer */}
          <form onSubmit={handleScheduleSubmit} className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-2">
                1. Target Platforms
              </label>
              <div className="flex flex-wrap gap-2">
                {platformConfig.map(({ id, label, Icon }) => {
                  const active = platforms.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => togglePlatform(id)}
                      className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-[var(--accent-tint)] border-[#d97706] text-[var(--accent-highlight)]"
                          : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Icon size={15} weight="duotone" />
                      <span>{label}</span>
                      {active && <CheckCircle size={14} weight="fill" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                2. Media Attachment (Required for Instagram)
              </label>
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#d97706] transition">
                  {uploading ? (
                    <CircleNotch
                      size={16}
                      weight="bold"
                      className="animate-spin text-[var(--accent-highlight)]"
                    />
                  ) : (
                    <ImageSquare
                      size={16}
                      weight="duotone"
                      className="text-[var(--accent-highlight)]"
                    />
                  )}
                  <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {mediaUrl && (
                  <div className="relative">
                    <img
                      src={mediaUrl}
                      alt="Preview"
                      className="h-14 w-14 rounded-xl object-cover border border-[var(--border-subtle)]"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaUrl("")}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X size={10} weight="bold" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Caption */}
            {(platforms.includes("instagram") || platforms.includes("linkedin")) && (
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  3. Caption &amp; Hashtags
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write your post caption and hashtags..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[#d97706] focus:outline-none resize-none"
                />
              </div>
            )}

            {/* Custom LinkedIn Copy */}
            {platforms.includes("linkedin") && (
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                  LinkedIn Post Text (Optional — defaults to caption above)
                </label>
                <textarea
                  rows={2}
                  value={linkedinText}
                  onChange={(e) => setLinkedinText(e.target.value)}
                  placeholder="Tailored professional commentary for LinkedIn..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[#d97706] focus:outline-none resize-none"
                />
              </div>
            )}

            {/* Gmail Delivery */}
            {platforms.includes("gmail") && (
              <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-highlight)]">
                  Gmail Delivery Details
                </div>
                <input
                  type="email"
                  required
                  value={gmailTo}
                  onChange={(e) => setGmailTo(e.target.value)}
                  placeholder="Recipient email (e.g. client@example.com)"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#d97706] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={gmailSubject}
                  onChange={(e) => setGmailSubject(e.target.value)}
                  placeholder="Email subject line"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#d97706] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={gmailBody}
                  onChange={(e) => setGmailBody(e.target.value)}
                  placeholder="Email body (leave blank to reuse caption above)"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-2.5 text-xs text-[var(--text-primary)] focus:border-[#d97706] focus:outline-none resize-none"
                />
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-500">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-xs text-[var(--text-secondary)]">
                Scheduled:{" "}
                <strong className="text-[var(--text-primary)]">
                  {selectedDate} at {selectedTime}
                </strong>
              </span>
              <button
                type="submit"
                disabled={submitting || uploading}
                className="flex items-center gap-2 rounded-xl marigold-btn px-5 py-2.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <CircleNotch size={15} weight="bold" className="animate-spin" />
                ) : (
                  <PaperPlaneTilt size={15} weight="bold" />
                )}
                Schedule Post
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}