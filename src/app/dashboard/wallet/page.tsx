
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  RefreshCw,
  Wallet as WalletIcon,
  ShieldCheck,
  History,
  Sparkles,
  LockKeyhole,
  CircleDollarSign,
} from "lucide-react";
import "./wallet.css";

type WalletData = {
  id: string;
  balance: number;
  reserved_balance: number;
  currency: string;
};

type LedgerEntry = {
  id: string;
  entry_type: string;
  amount: number;
  balance_after: number;
  description: string | null;
  created_at: string;
};

export default function WalletPage() {
  const [supabase] = useState(() => createClient());
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadWallet() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please log in to view your wallet.");
        setLoading(false);
        return;
      }

      const { data: walletData, error: walletError } =
        await supabase
          .from("skill_wallets")
          .select("id, balance, reserved_balance, currency")
          .eq("user_id", user.id)
          .maybeSingle();

      if (walletError) {
        setError(walletError.message);
        setLoading(false);
        return;
      }

      setWallet(walletData);

      const { data: ledgerData, error: ledgerError } =
        await supabase
          .from("skill_credit_ledger")
          .select(
            "id, entry_type, amount, balance_after, description, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(30);

      if (ledgerError) {
        setError(ledgerError.message);
      } else {
        setTransactions(ledgerData || []);
      }

      setLoading(false);
    }

    loadWallet();
  }, [supabase]);

  const availableBalance = wallet
    ? Number(wallet.balance) - Number(wallet.reserved_balance)
    : 0;

  const totalReserved = Number(wallet?.reserved_balance || 0);
  const totalBalance = Number(wallet?.balance || 0);

  const transactionSummary = useMemo(() => {
    const incoming = transactions
      .filter(
        (transaction) =>
          transaction.entry_type === "credit" ||
          transaction.entry_type === "release"
      )
      .reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
      );

    const outgoing = transactions
      .filter(
        (transaction) =>
          transaction.entry_type !== "credit" &&
          transaction.entry_type !== "release"
      )
      .reduce(
        (sum, transaction) => sum + Number(transaction.amount),
        0
      );

    return { incoming, outgoing };
  }, [transactions]);

  function formatCredits(amount: number) {
    return `${amount.toLocaleString("en-NG", {
      maximumFractionDigits: 2,
    })} SKC`;
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function transactionIcon(type: string) {
    if (type === "credit" || type === "release") {
      return <ArrowDownLeft size={19} />;
    }

    return <ArrowUpRight size={19} />;
  }

  function formatEntryType(type: string) {
    return type.replace(/_/g, " ");
  }

  return (
    <main className="ss-wallet-page">
      <div className="ss-wallet-container">
        <header className="ss-wallet-hero">
          <div className="ss-wallet-hero-content">
            <span className="ss-wallet-eyebrow">
              <span className="ss-wallet-eyebrow-dot" />
              YOUR SKILLS. YOUR CURRENCY.
            </span>

            <h1>
              My <span>Wallet</span>
            </h1>

            <p>
              Your Skill Credits, your exchange power.
              Track your balance and manage every credit movement
              from one secure place.
            </p>

            <div className="ss-wallet-hero-foot">
              <div className="ss-wallet-secure-label">
                <ShieldCheck size={17} />
                <span>Platform credit ledger</span>
              </div>

              <div className="ss-wallet-credit-label">
                <Coins size={17} />
                <span>Skill Credits (SKC)</span>
              </div>
            </div>
          </div>

          <div className="ss-wallet-hero-art">
            <div className="ss-wallet-orbit ss-wallet-orbit-one" />
            <div className="ss-wallet-orbit ss-wallet-orbit-two" />

            <div className="ss-wallet-coin-stack">
              <div className="ss-wallet-coin ss-wallet-coin-back">
                <Coins size={32} />
              </div>
              <div className="ss-wallet-coin ss-wallet-coin-middle">
                <Coins size={36} />
              </div>
              <div className="ss-wallet-coin ss-wallet-coin-front">
                <Sparkles size={34} />
              </div>
            </div>

            <div className="ss-wallet-hero-tag">
              <div className="ss-wallet-tag-icon">
                <LockKeyhole size={17} />
              </div>
              <div>
                <strong>SkillSwap Credits</strong>
                <span>Built for skill exchange</span>
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="ss-wallet-loading">
            <RefreshCw
              className="ss-wallet-spinner"
              size={28}
            />
            <h2>Loading your wallet</h2>
            <p>Fetching your credit balance and activity...</p>
          </div>
        ) : error ? (
          <div className="ss-wallet-error">
            <ShieldCheck size={20} />
            <div>
              <strong>We couldn't load your wallet</strong>
              <p>{error}</p>
            </div>
          </div>
        ) : (
          <>
            <section className="ss-wallet-balance-section">
              <div className="ss-wallet-section-heading">
                <div>
                  <span className="ss-wallet-section-eyebrow">
                    WALLET OVERVIEW
                  </span>
                  <h2>Your credit balance</h2>
                  <p>
                    Understand what you have, what is reserved,
                    and what is available to use.
                  </p>
                </div>
              </div>

              <div className="ss-wallet-balance-grid">
                <article className="ss-wallet-balance-card ss-wallet-available">
                  <div className="ss-wallet-card-top">
                    <div className="ss-wallet-card-icon">
                      <Coins size={21} />
                    </div>
                    <span className="ss-wallet-card-status">
                      <span />
                      Available
                    </span>
                  </div>

                  <span className="ss-wallet-card-label">
                    Available balance
                  </span>

                  <h3>{formatCredits(availableBalance)}</h3>

                  <p>
                    Credits currently available for eligible exchanges.
                  </p>

                  <div className="ss-wallet-card-bottom">
                    <span>Ready to exchange</span>
                    <Sparkles size={17} />
                  </div>
                </article>

                <article className="ss-wallet-balance-card">
                  <div className="ss-wallet-card-top">
                    <div className="ss-wallet-card-icon ss-wallet-reserved-icon">
                      <LockKeyhole size={20} />
                    </div>
                    <span className="ss-wallet-card-muted-status">
                      In reserve
                    </span>
                  </div>

                  <span className="ss-wallet-card-label">
                    Reserved credits
                  </span>

                  <h3>{formatCredits(totalReserved)}</h3>

                  <p>
                    Credits held for exchanges or other reserved activity.
                  </p>

                  <div className="ss-wallet-card-bottom">
                    <span>Not currently spendable</span>
                    <LockKeyhole size={16} />
                  </div>
                </article>

                <article className="ss-wallet-balance-card">
                  <div className="ss-wallet-card-top">
                    <div className="ss-wallet-card-icon ss-wallet-total-icon">
                      <WalletIcon size={21} />
                    </div>
                    <span className="ss-wallet-card-muted-status">
                      Total
                    </span>
                  </div>

                  <span className="ss-wallet-card-label">
                    Total wallet balance
                  </span>

                  <h3>{formatCredits(totalBalance)}</h3>

                  <p>
                    Your complete recorded Skill Credit balance.
                  </p>

                  <div className="ss-wallet-card-bottom">
                    <span>Available + reserved</span>
                    <CircleDollarSign size={17} />
                  </div>
                </article>
              </div>
            </section>

            <section className="ss-wallet-activity-summary">
              <div className="ss-wallet-activity-intro">
                <div className="ss-wallet-activity-icon">
                  <History size={22} />
                </div>
                <div>
                  <strong>Recent credit activity</strong>
                  <p>
                    Your latest {transactions.length} recorded
                    transaction{transactions.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              <div className="ss-wallet-activity-metrics">
                <div>
                  <span>Incoming records</span>
                  <strong className="ss-wallet-positive">
                    +{formatCredits(transactionSummary.incoming)}
                  </strong>
                </div>

                <div>
                  <span>Outgoing records</span>
                  <strong>
                    {formatCredits(transactionSummary.outgoing)}
                  </strong>
                </div>
              </div>
            </section>

            <section className="ss-wallet-transactions">
              <div className="ss-wallet-transactions-heading">
                <div>
                  <span className="ss-wallet-section-eyebrow">
                    YOUR CREDIT LEDGER
                  </span>
                  <h2>Transaction history</h2>
                  <p>
                    A record of credits received, reserved,
                    released, and used.
                  </p>
                </div>

                <span className="ss-wallet-record-count">
                  <History size={15} />
                  {transactions.length} records
                </span>
              </div>

              {transactions.length === 0 ? (
                <div className="ss-wallet-empty">
                  <div className="ss-wallet-empty-icon">
                    <Coins size={31} />
                  </div>

                  <h3>Your credit history starts here</h3>

                  <p>
                    When you receive, reserve, release, or use
                    Skill Credits, your transactions will appear
                    in this ledger.
                  </p>
                </div>
              ) : (
                <div className="ss-wallet-ledger">
                  <div className="ss-wallet-ledger-header">
                    <span>TRANSACTION</span>
                    <span>DATE</span>
                    <span>AMOUNT</span>
                    <span>BALANCE AFTER</span>
                  </div>

                  <div className="ss-wallet-transaction-list">
                    {transactions.map((transaction) => {
                      const isIncoming =
                        transaction.entry_type === "credit" ||
                        transaction.entry_type === "release";

                      return (
                        <article
                          className="ss-wallet-transaction"
                          key={transaction.id}
                        >
                          <div className="ss-wallet-transaction-main">
                            <div
                              className={`ss-wallet-transaction-icon ${
                                isIncoming
                                  ? "ss-wallet-incoming"
                                  : "ss-wallet-outgoing"
                              }`}
                            >
                              {transactionIcon(
                                transaction.entry_type
                              )}
                            </div>

                            <div className="ss-wallet-transaction-info">
                              <strong>
                                {transaction.description ||
                                  formatEntryType(
                                    transaction.entry_type
                                  )}
                              </strong>
                              <span>
                                {formatEntryType(
                                  transaction.entry_type
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="ss-wallet-transaction-date">
                            <span className="ss-wallet-mobile-label">
                              DATE
                            </span>
                            {formatDate(transaction.created_at)}
                          </div>

                          <div className="ss-wallet-transaction-amount">
                            <span className="ss-wallet-mobile-label">
                              AMOUNT
                            </span>
                            <strong
                              className={
                                isIncoming
                                  ? "ss-wallet-positive"
                                  : "ss-wallet-negative"
                              }
                            >
                              {isIncoming ? "+" : "-"}
                              {formatCredits(
                                Number(transaction.amount)
                              )}
                            </strong>
                          </div>

                          <div className="ss-wallet-transaction-balance">
                            <span className="ss-wallet-mobile-label">
                              BALANCE AFTER
                            </span>
                            <strong>
                              {formatCredits(
                                Number(transaction.balance_after)
                              )}
                            </strong>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <footer className="ss-wallet-note">
              <div className="ss-wallet-note-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <strong>Understanding your Skill Credits</strong>
                <p>
                  Skill Credits (SKC) are platform credits used for
                  eligible SkillSwap exchanges. They are not cash
                  and cannot currently be withdrawn or transferred
                  outside SkillSwap. Reserved credits are excluded
                  from your available balance.
                </p>
              </div>
            </footer>
          </>
        )}
      </div>
    </main>
  );
}
