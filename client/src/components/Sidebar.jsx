import { useState } from "react";
import {
  PlusCircle,
  ChatCircleDots,
  Trash,
  Robot,
  PlugsConnected,
  Coins,
  SignOut,
  X,
  Plus,
  Sparkle,
  Sun,
  Moon,
  ArrowUpRight,
  MagnifyingGlass,
  Stack,
  Sliders,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import BrandLogo from "./BrandLogo";

export default function Sidebar({
  isOpen,
  onCloseMobile,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  customAgents,
  selectedAgent,
  onSelectAgent,
  onOpenAgentModal,
  onOpenIntegrationsModal,
  onOpenWalletModal,
}) {
  const { profile, integrations, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeNavTab, setActiveNavTab] = useState("history"); // "history" | "agents"
  const [searchQuery, setSearchQuery] = useState("");

  const googleConnected = Boolean(integrations?.google?.connected);
  const instagramConnected = Boolean(integrations?.instagram?.connected);
  const linkedinConnected = Boolean(integrations?.linkedin?.connected);

  const connectedCount = [
    googleConnected,
    instagramConnected,
    linkedinConnected,
  ].filter(Boolean).length;

  const userInitial = (profile?.name || profile?.email || "S")
    .charAt(0)
    .toUpperCase();

  const filteredConversations = conversations.filter((chat) =>
    (chat.title || "").toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <>
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/65 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-[285px] sm:w-[300px] bg-[var(--bg-elevated)] border-r border-[var(--border-subtle)] flex flex-col transition-transform duration-200 shrink-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* ZONE 1: Brand Header & Primary Session Trigger */}
        <div className="p-4 border-b border-[var(--border-subtle)] space-y-3.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <BrandLogo size={32} showText={true} subtitle="ORCHESTRATOR" />

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="p-2 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-highlight)] transition cursor-pointer"
              >
                {isDark ? (
                  <Sun size={15} weight="bold" className="text-[#facc15]" />
                ) : (
                  <Moon size={15} weight="bold" className="text-[#d97706]" />
                )}
              </button>

              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="md:hidden p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-surface)] transition cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectAgent(null);
              onNewChat();
              onCloseMobile();
            }}
            className="w-full py-2.5 px-3.5 rounded-xl marigold-btn text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <PlusCircle size={16} weight="bold" />
            New Automation Session
          </button>

          {/* Segmented View Switcher: Workflows vs. Specialized Agents */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setActiveNavTab("history")}
              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeNavTab === "history"
                  ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Stack
                size={13}
                weight="bold"
                className={
                  activeNavTab === "history" ? "text-[var(--accent-primary)]" : ""
                }
              />
              <span>Workflows</span>
              {conversations.length > 0 && (
                <span className="font-mono text-[9px] px-1.5 py-0.2 rounded-full bg-[var(--accent-tint)] text-[var(--accent-highlight)]">
                  {conversations.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveNavTab("agents")}
              className={`py-1.5 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeNavTab === "agents"
                  ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sliders
                size={13}
                weight="bold"
                className={
                  activeNavTab === "agents" ? "text-[var(--accent-primary)]" : ""
                }
              />
              <span>Agents</span>
              {customAgents.length > 0 && (
                <span className="font-mono text-[9px] px-1.5 py-0.2 rounded-full bg-[var(--accent-tint)] text-[var(--accent-highlight)]">
                  {customAgents.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ZONE 2: Dynamic Middle Explorer */}
        <div className="flex-1 overflow-y-auto px-3 py-3.5 space-y-3">
          {activeNavTab === "history" ? (
            <>
              {/* Active Persona Pill Banner (when a specialized agent is selected) */}
              {selectedAgent && (
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: selectedAgent.accentColor }}
                    />
                    <span className="font-semibold text-[var(--text-primary)] truncate">
                      {selectedAgent.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectAgent(null)}
                    className="text-[10px] font-mono text-[var(--accent-highlight)] hover:underline shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              )}

              {/* Instant Workflow Search */}
              {conversations.length > 0 && (
                <div className="relative">
                  <MagnifyingGlass
                    size={13}
                    className="text-[var(--text-muted)] absolute left-3 top-2.5 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter workflow history..."
                    className="w-full bg-[var(--bg-surface)]/70 border border-[var(--border-subtle)] rounded-xl pl-8 pr-7 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[#d97706] transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <X size={12} weight="bold" />
                    </button>
                  )}
                </div>
              )}

              {/* Conversation Thread List */}
              {filteredConversations.length === 0 ? (
                <div className="py-10 px-3 text-center space-y-2">
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    {searchQuery
                      ? "No matching workflows"
                      : "No active workflows yet"}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {searchQuery
                      ? "Try clearing your search filter."
                      : "Start a session above to orchestrate research, email, calendar, or social posts."}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredConversations.map((chat) => {
                    const isActive = chat._id === activeConversationId;
                    return (
                      <div
                        key={chat._id}
                        className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition ${
                          isActive
                            ? "bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold border border-[var(--border-strong)] shadow-xs"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/65 hover:text-[var(--text-primary)] border border-transparent"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(chat._id);
                            onCloseMobile();
                          }}
                          className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <ChatCircleDots
                            size={15}
                            weight={isActive ? "fill" : "duotone"}
                            className={`shrink-0 ${
                              isActive
                                ? "text-[var(--accent-highlight)]"
                                : "text-[var(--text-muted)]"
                            }`}
                          />
                          <span className="truncate">{chat.title}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(chat._id);
                          }}
                          className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-[var(--text-muted)] hover:text-rose-500 transition cursor-pointer shrink-0"
                          title="Delete workflow"
                        >
                          <Trash size={14} weight="duotone" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* SPECIALIZED AGENTS DIRECTORY TAB */
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                  Agent Roster
                </span>
                <button
                  type="button"
                  onClick={onOpenAgentModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-tint)] hover:bg-[#d97706]/20 border border-[var(--accent-tint-border)] text-[11px] font-semibold text-[var(--accent-highlight)] transition cursor-pointer"
                >
                  <Plus size={12} weight="bold" />
                  Create Agent
                </button>
              </div>

              {/* Default General Orchestrator Option */}
              <button
                type="button"
                onClick={() => {
                  onSelectAgent(null);
                  onNewChat();
                  onCloseMobile();
                }}
                className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  !selectedAgent
                    ? "bg-[var(--accent-tint)] border-[var(--border-strong)]"
                    : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#d97706]/15 border border-[#d97706]/30 flex items-center justify-center shrink-0">
                      <Sparkle
                        size={14}
                        weight="fill"
                        className="text-[var(--accent-highlight)]"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                        Default Orchestrator
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate">
                        Full multi-tool workspace access
                      </p>
                    </div>
                  </div>
                  {!selectedAgent && (
                    <span className="w-2 h-2 rounded-full bg-[#d97706] shrink-0" />
                  )}
                </div>
              </button>

              {/* Custom Specialized Agents */}
              {customAgents.length === 0 ? (
                <button
                  type="button"
                  onClick={onOpenAgentModal}
                  className="w-full text-left p-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/30 hover:bg-[var(--accent-tint)]/40 transition space-y-1.5 cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Sparkle
                      size={14}
                      weight="duotone"
                      className="text-[var(--accent-highlight)]"
                    />
                    Build your first custom agent
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    Create dedicated personas with custom instructions and restricted tool permissions.
                  </p>
                </button>
              ) : (
                <div className="space-y-2">
                  {customAgents.map((agent) => {
                    const isSelected = selectedAgent?._id === agent._id;
                    return (
                      <button
                        key={agent._id}
                        type="button"
                        onClick={() => {
                          onSelectAgent(agent);
                          onNewChat(agent);
                          onCloseMobile();
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer space-y-2 ${
                          isSelected
                            ? "bg-[var(--accent-tint)] border-[var(--border-strong)] shadow-xs"
                            : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-[var(--border-subtle)]"
                              style={{ backgroundColor: `${agent.accentColor}20` }}
                            >
                              <Robot
                                size={15}
                                weight="duotone"
                                style={{ color: agent.accentColor }}
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                                {agent.name}
                              </p>
                              {agent.description && (
                                <p className="text-[10px] text-[var(--text-muted)] truncate">
                                  {agent.description}
                                </p>
                              )}
                            </div>
                          </div>
                          {isSelected && (
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: agent.accentColor }}
                            />
                          )}
                        </div>

                        {agent.allowedTools?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {agent.allowedTools.map((tool) => (
                              <span
                                key={tool}
                                className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[9px] font-mono uppercase text-[var(--text-muted)]"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ZONE 3: Bottom Telemetry Dock (Connected Apps, Treasury & Operator) */}
        <div className="p-3 border-t border-[var(--border-subtle)] space-y-2 bg-[var(--bg-surface)]/55 shrink-0">
          {/* Connected Apps Card (3/3 Live) */}
          <button
            type="button"
            onClick={onOpenIntegrationsModal}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface-hover)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] transition cursor-pointer"
          >
            <span className="flex items-center gap-2 font-medium min-w-0">
              <PlugsConnected
                size={16}
                weight="duotone"
                className="text-[var(--accent-primary)] shrink-0"
              />
              <span className="truncate">Connected Apps</span>
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1" title="Google / Instagram / LinkedIn">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    googleConnected ? "bg-[#facc15]" : "bg-[var(--text-muted)]/35"
                  }`}
                />
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    instagramConnected ? "bg-[#facc15]" : "bg-[var(--text-muted)]/35"
                  }`}
                />
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    linkedinConnected ? "bg-[#facc15]" : "bg-[var(--text-muted)]/35"
                  }`}
                />
              </span>

              <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-highlight)] border border-[var(--accent-tint-border)] text-[10px] font-mono font-semibold">
                {connectedCount}/3 Live
              </span>
            </div>
          </button>

          {/* Compute Credits Wallet Card */}
          <button
            type="button"
            onClick={onOpenWalletModal}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[var(--accent-tint)] hover:bg-[#d97706]/15 border border-[var(--accent-tint-border)] text-xs text-[var(--text-primary)] transition cursor-pointer"
          >
            <span className="flex items-center gap-2 font-semibold min-w-0">
              <Coins
                size={16}
                weight="duotone"
                className="text-[var(--accent-highlight)] shrink-0"
              />
              <span className="font-mono tabular-nums truncate">
                {profile?.credits ?? 0} Credits
              </span>
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold text-[var(--accent-highlight)] shrink-0">
              Top Up
              <ArrowUpRight size={11} weight="bold" />
            </span>
          </button>

          {/* Operator Profile Strip */}
          <div className="pt-1 flex items-center justify-between gap-2 px-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#d97706] to-[#b45309] text-[#faf9f5] font-display font-bold text-xs flex items-center justify-center shrink-0">
                {userInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {profile?.name || "Operator"}
                </p>
                <p className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                  {profile?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="p-2 text-[var(--text-muted)] hover:text-rose-500 rounded-lg hover:bg-[var(--bg-elevated)] transition cursor-pointer shrink-0"
              title="Sign out"
            >
              <SignOut size={16} weight="duotone" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}