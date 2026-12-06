import { useEffect, useState, useCallback } from "react";
import { CircleNotch } from "@phosphor-icons/react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import AuthPage from "./pages/AuthPage";
import Sidebar from "./components/Sidebar";
import ChatWorkspace from "./components/ChatWorkspace";
import AgentBuilderModal from "./components/AgentBuilderModal";
import IntegrationsModal from "./components/IntegrationsModal";
import WalletModal from "./components/WalletModal";
import SchedulePostModal from "./components/SchedulePostModal";
import BrandLogo from "./components/BrandLogo";
import api from "./config/api";

function StudioShell() {
  const { firebaseUser, loading, refreshAccountData } = useAuth();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [customAgents, setCustomAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);

  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [integrationsModalOpen, setIntegrationsModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);

  const loadSidebarData = useCallback(async () => {
    try {
      const [chatsRes, agentsRes] = await Promise.all([
        api.get("/chats"),
        api.get("/agents"),
      ]);
      setConversations(chatsRes.data || []);
      setCustomAgents(agentsRes.data || []);
    } catch (error) {
      console.error("Failed to load workspace data:", error.message);
    }
  }, []);

  useEffect(() => {
    if (loading || !firebaseUser) return;

    const syncOnMount = async () => {
      await loadSidebarData();

      const params = new URLSearchParams(window.location.search);
      const oauthResult = params.get("oauth");
      const reason = params.get("reason");

      if (oauthResult) {
        await refreshAccountData();
        if (oauthResult.includes("error")) {
          alert(`OAuth Connection Failed: ${reason || oauthResult}`);
        }
        setIntegrationsModalOpen(true);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    };

    syncOnMount();
  }, [loading, firebaseUser, loadSidebarData, refreshAccountData]);

  const handleSelectConversation = async (id) => {
    try {
      const { data } = await api.get(`/chats/${id}`);
      setActiveConversation(data);
      setSelectedAgent(data.agentId || null);
    } catch (error) {
      console.error("Failed to open conversation:", error.message);
    }
  };

  const handleNewChat = (agent = null) => {
    setActiveConversation(null);
    setSelectedAgent(agent);
  };

  const handleDeleteConversation = async (id) => {
    try {
      await api.delete(`/chats/${id}`);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeConversation?._id === id) {
        setActiveConversation(null);
      }
    } catch (error) {
      console.error("Failed to delete conversation:", error.message);
    }
  };

  const handleConversationUpdated = (updatedConv) => {
    setActiveConversation(updatedConv);
    setConversations((prev) => {
      const exists = prev.some((c) => c._id !== updatedConv._id);
      if (exists) {
        return [
          updatedConv,
          ...prev.filter((c) => c._id !== updatedConv._id),
        ];
      }
      return [updatedConv, ...prev];
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen studio-grid-bg flex flex-col items-center justify-center gap-4 px-4">
        <BrandLogo size={42} showText={false} />
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-xs font-mono text-[var(--accent-highlight)]">
          <CircleNotch size={14} weight="bold" className="animate-spin shrink-0" />
          <span>INITIALIZING STUDIO WORKSPACE...</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <AuthPage />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        isOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversation?._id}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        customAgents={customAgents}
        selectedAgent={selectedAgent}
        onSelectAgent={setSelectedAgent}
        onOpenAgentModal={() => setAgentModalOpen(true)}
        onOpenIntegrationsModal={() => setIntegrationsModalOpen(true)}
        onOpenWalletModal={() => setWalletModalOpen(true)}
      />

      <ChatWorkspace
        conversation={activeConversation}
        selectedAgent={selectedAgent}
        onConversationUpdated={handleConversationUpdated}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        onOpenWalletModal={() => setWalletModalOpen(true)}
        onOpenScheduleModal={() => setScheduleModalOpen(true)}
      />

      <AgentBuilderModal
        isOpen={agentModalOpen}
        onClose={() => setAgentModalOpen(false)}
        onAgentCreated={(newAgent) => {
          setCustomAgents((prev) => [newAgent, ...prev]);
          setSelectedAgent(newAgent);
          setActiveConversation(null);
        }}
      />

      <IntegrationsModal
        isOpen={integrationsModalOpen}
        onClose={() => setIntegrationsModalOpen(false)}
      />

      <WalletModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
      />

      <SchedulePostModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <StudioShell />
      </AuthProvider>
    </ThemeProvider>
  );
}