import { useEffect, useState } from "react";
import {
  X,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  CircleNotch,
  Receipt,
  Stack,
  Gauge,
  Check,
  Sparkle,
} from "@phosphor-icons/react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export default function WalletModal({ isOpen, onClose }) {
  const { profile, updateCredits } = useAuth();
  const [packs, setPacks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loadingPack, setLoadingPack] = useState("");
  const [selectedPackId, setSelectedPackId] = useState("creator");
  const [activeTab, setActiveTab] = useState("topup"); // "topup" | "ledger"
  const [ledgerFilter, setLedgerFilter] = useState("all"); // "all" | "credit" | "debit"

  const fetchWallet = async () => {
    try {
      const { data } = await api.get("/wallet");
      const fetchedPacks = data.packs || [];
      setPacks(fetchedPacks);
      setTransactions(data.transactions || []);
      if (fetchedPacks.length > 0) {
        const hasCreator = fetchedPacks.some((p) => p.id === "creator");
        setSelectedPackId(hasCreator ? "creator" : fetchedPacks[0].id);
      }
      if (data.user?.credits !== undefined) {
        updateCredits(data.user.credits);
      }
    } catch (error) {
      console.error("Failed to fetch wallet:", error.message);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchWallet();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentCredits = profile?.credits ?? 0;
  const activePack =
    packs.find((p) => p.id === selectedPackId) || packs[0] || null;

  const filteredTransactions = transactions.filter((tx) => {
    if (ledgerFilter === "credit") return tx.credits > 0;
    if (ledgerFilter === "debit") return tx.credits < 0;
    return true;
  });

  const handleBuyPack = async (packId) => {
    if (!packId) return;
    if (!window.Razorpay) {
      alert("Razorpay SDK failed to load. Check your internet connection.");
      return;
    }

    setLoadingPack(packId);
    try {
      const { data } = await api.post("/wallet/create-order", { packId });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "AI Agent Studio",
        description: `${data.pack.name} (${data.pack.credits} Credits)`,
        order_id: data.orderId,
        prefill: {
          name: profile?.name || "",
          email: profile?.email || "",
        },
        theme: {
          color: "#d97706",
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post("/wallet/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            updateCredits(verifyRes.data.credits);
            await fetchWallet();
            setActiveTab("ledger");
          } catch (err) {
            alert(err.response?.data?.message || "Payment verification failed");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      alert(error.response?.data?.message || "Could not initiate payment");
    } finally {
      setLoadingPack("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-4xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col lg:flex-row">
        {/* LEFT COLUMN: Treasury Balance & Metering Telemetry */}
        <div className="lg:w-[38%] bg-[var(--bg-surface)]/75 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col justify-between gap-5 shrink-0">
          <div className="space-y-5">
            {/* Top Label + Mobile Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--accent-highlight)]">
                <Wallet size={13} weight="bold" />
                <span>TREASURY &amp; METERING</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close wallet"
                className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {/* Hero Balance Display */}
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                Available Compute Balance
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl sm:text-[42px] font-display font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                  {currentCredits.toLocaleString()}
                </span>
                <span className="text-xs font-mono uppercase text-[var(--accent-highlight)] font-semibold">
                  credits
                </span>
              </div>

              {/* Runway Bar */}
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge size={13} className="text-[var(--accent-primary)]" />
                    Estimated Runway
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    ~{Math.floor(currentCredits / 4)} tool runs
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden border border-[var(--border-subtle)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d97706] to-[#facc15] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(8, (currentCredits / 1000) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Rate Card Breakdown */}
            <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3.5 space-y-2.5 text-xs">
              <p className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                Execution Metering Rates
              </p>
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>Standard reasoning turn</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  2 cr / run
                </span>
              </div>
              <div className="h-px bg-[var(--border-subtle)]" />
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>External API action (Gmail / Social)</span>
                <span className="font-mono font-semibold text-[var(--accent-highlight)]">
                  4 cr / run
                </span>
              </div>
            </div>
          </div>

          {/* Sandbox Note */}
          <div className="hidden lg:flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--text-muted)]">
            <span>GATEWAY: RAZORPAY SANDBOX</span>
            <span className="text-[var(--accent-highlight)]">INSTANT SYNC</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Pack Selector & Ledger */}
        <div className="lg:w-[62%] flex flex-col min-h-0 flex-1 bg-[var(--bg-elevated)]">
          {/* Top Navigation Tabs + Desktop Close */}
          <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setActiveTab("topup")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === "topup"
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Stack size={14} weight="bold" className="text-[var(--accent-primary)]" />
                Allocate Credits
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ledger")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === "ledger"
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs border border-[var(--border-subtle)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Receipt size={14} weight="bold" className="text-[var(--accent-primary)]" />
                Audit Ledger
                {transactions.length > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[var(--accent-tint)] text-[var(--accent-highlight)] font-mono text-[10px]">
                    {transactions.length}
                  </span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close wallet"
              className="hidden lg:inline-flex p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition cursor-pointer"
            >
              <X size={18} weight="bold" />
            </button>
          </div>

          {/* Scrollable Content Area */}
          {activeTab === "topup" ? (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto p-5 sm:p-6 gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Select a compute allocation tier
                  </p>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    NO EXPIRATION
                  </span>
                </div>

                {/* Horizontal Selectable Tier Rows */}
                <div className="space-y-2.5">
                  {packs.map((pack) => {
                    const isSelected = selectedPackId === pack.id;
                    const isPopular = pack.id === "creator";
                    const perCredit = (pack.amountInr / pack.credits).toFixed(2);

                    return (
                      <button
                        key={pack.id}
                        type="button"
                        onClick={() => setSelectedPackId(pack.id)}
                        className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? "bg-[var(--accent-tint)] border-[var(--border-strong)] shadow-sm"
                            : "bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          {/* Custom Radio Indicator */}
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition ${
                              isSelected
                                ? "bg-[#d97706] border-[#facc15] text-[#faf9f5]"
                                : "border-[var(--border-strong)] bg-[var(--bg-elevated)]"
                            }`}
                          >
                            {isSelected && <Check size={11} weight="bold" />}
                          </span>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-display font-bold text-[var(--text-primary)]">
                                {pack.name}
                              </span>
                              {isPopular && (
                                <span className="px-2 py-0.5 rounded-md bg-[#d97706]/20 border border-[var(--accent-tint-border)] text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--accent-highlight)]">
                                  RECOMMENDED
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                              <span className="font-mono font-semibold text-[var(--text-primary)]">
                                {pack.credits} credits
                              </span>{" "}
                              &middot; ~{Math.floor(pack.credits / 4)} tool executions
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-base sm:text-lg font-display font-bold text-[var(--text-primary)] tabular-nums">
                            ₹{pack.amountInr}
                          </p>
                          <p className="text-[10px] font-mono text-[var(--text-muted)]">
                            ₹{perCredit}/cr
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unified Bottom Checkout Bar */}
              {activePack && (
                <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] uppercase">
                      Selected Allocation
                    </p>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {activePack.name} ({activePack.credits} Credits) &mdash;{" "}
                      <span className="text-[var(--accent-highlight)] font-mono">
                        ₹{activePack.amountInr}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuyPack(activePack.id)}
                    disabled={Boolean(loadingPack)}
                    className="px-5 py-2.5 rounded-xl marigold-btn text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    {loadingPack === activePack.id ? (
                      <CircleNotch size={15} weight="bold" className="animate-spin" />
                    ) : (
                      <>
                        <Sparkle size={14} weight="bold" />
                        Proceed to Pay ₹{activePack.amountInr}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* LEDGER VIEW */
            <div className="flex-1 flex flex-col overflow-hidden p-5 sm:p-6 gap-4">
              {/* Filter Pills */}
              <div className="flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: "all", label: "All Entries" },
                    { id: "credit", label: "Top-Ups" },
                    { id: "debit", label: "Agent Usage" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setLedgerFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer ${
                        ledgerFilter === f.id
                          ? "bg-[var(--accent-tint)] text-[var(--accent-highlight)] border border-[var(--accent-tint-border)] font-semibold"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-surface)]/50"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {filteredTransactions.length} RECORDS
                </span>
              </div>

              {/* Timeline List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredTransactions.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[var(--text-muted)]">
                    No matching ledger entries found.
                  </div>
                ) : (
                  filteredTransactions.map((tx) => {
                    const isCredit = tx.credits > 0;
                    return (
                      <div
                        key={tx._id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)]/50 border border-[var(--border-subtle)] text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                              isCredit
                                ? "bg-[var(--accent-tint)] border-[var(--accent-tint-border)] text-[var(--accent-highlight)]"
                                : "bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]"
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft size={14} weight="bold" />
                            ) : (
                              <ArrowUpRight size={14} weight="bold" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[var(--text-primary)] font-medium truncate">
                              {tx.description}
                            </p>
                            <p className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
                              {new Date(tx.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`font-mono font-semibold text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 ${
                            isCredit
                              ? "bg-[var(--accent-tint)] text-[var(--accent-highlight)] border border-[var(--accent-tint-border)]"
                              : "text-[var(--text-secondary)]"
                          }`}
                        >
                          {isCredit ? `+${tx.credits}` : tx.credits} cr
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}