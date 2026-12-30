
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  ShieldAlert,
  XCircle,
  Handshake,
  RefreshCw,
  CalendarDays,
  Coins,
  Search,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./exchanges.css";

type Exchange = {
  id: string;
  initiator_id: string;
  recipient_id: string;
  exchange_method: string;
  offered_description: string;
  requested_description: string;
  cash_amount: number | null;
  credit_amount: number | null;
  currency: string;
  deadline: string | null;
  status: string;
  created_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
};

const filters = [
  "all",
  "active",
  "disputed",
  "completed",
  "cancelled",
];

export default function ExchangesClient() {
  const [supabase] = useState(() => createClient());
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [userId, setUserId] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExchanges() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please log in to view your exchanges.");
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error: exchangeError } = await supabase
        .from("exchange_agreements")
        .select("*")
        .or(
          `initiator_id.eq.${user.id},recipient_id.eq.${user.id}`
        )
        .order("created_at", { ascending: false });

      if (exchangeError) {
        setError(exchangeError.message);
        setLoading(false);
        return;
      }

      const exchangeList = (data || []) as Exchange[];
      setExchanges(exchangeList);

      const otherUserIds = [
        ...new Set(
          exchangeList.map((exchange) =>
            exchange.initiator_id === user.id
              ? exchange.recipient_id
              : exchange.initiator_id
          )
        ),
      ];

      if (otherUserIds.length > 0) {
        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("id, full_name, username, avatar_url")
            .in("id", otherUserIds);

        if (profileError) {
          console.error(
            "Profile loading error:",
            profileError.message
          );
        }

        const profileMap: Record<string, Profile> = {};

        for (const profile of profileData || []) {
          profileMap[profile.id] = profile as Profile;
        }

        setProfiles(profileMap);
      } else {
        setProfiles({});
      }

      setLoading(false);
    }

    loadExchanges();
  }, [supabase]);

  const counts = useMemo(
    () => ({
      all: exchanges.length,
      active: exchanges.filter((exchange) =>
        ["active", "pending"].includes(exchange.status)
      ).length,
      disputed: exchanges.filter(
        (exchange) => exchange.status === "disputed"
      ).length,
      completed: exchanges.filter(
        (exchange) => exchange.status === "completed"
      ).length,
      cancelled: exchanges.filter(
        (exchange) => exchange.status === "cancelled"
      ).length,
    }),
    [exchanges]
  );

  const filteredExchanges = useMemo(() => {
    let result = exchanges;

    if (filter === "active") {
      result = result.filter((exchange) =>
        ["active", "pending"].includes(exchange.status)
      );
    } else if (filter !== "all") {
      result = result.filter(
        (exchange) => exchange.status === filter
      );
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((exchange) => {
        const otherUserId =
          exchange.initiator_id === userId
            ? exchange.recipient_id
            : exchange.initiator_id;

        const otherUser = profiles[otherUserId];

        return (
          exchange.offered_description
            ?.toLowerCase()
            .includes(term) ||
          exchange.requested_description
            ?.toLowerCase()
            .includes(term) ||
          exchange.exchange_method
            ?.toLowerCase()
            .includes(term) ||
          exchange.status.toLowerCase().includes(term) ||
          otherUser?.full_name?.toLowerCase().includes(term) ||
          otherUser?.username?.toLowerCase().includes(term)
        );
      });
    }

    return result;
  }, [exchanges, filter, search, profiles, userId]);

  function getStatusIcon(status: string) {
    if (status === "completed") {
      return <CheckCircle2 size={15} />;
    }

    if (status === "disputed") {
      return <ShieldAlert size={15} />;
    }

    if (status === "cancelled") {
      return <XCircle size={15} />;
    }

    return <Clock3 size={15} />;
  }

  function formatStatus(status: string) {
    return status.replace(/_/g, " ");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <main className="ss-exchanges-page">
        <div className="ss-exchanges-loading">
          <LoaderCircle
            size={30}
            className="ss-exchange-spinner"
          />
          <h2>Loading your exchanges</h2>
          <p>Getting your agreements ready...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="ss-exchanges-page">
      <div className="ss-exchanges-container">
        <header className="ss-exchanges-hero">
          <div className="ss-exchanges-hero-content">
            <span className="ss-exchanges-eyebrow">
              <span className="ss-exchanges-eyebrow-dot" />
              YOUR SKILLS. YOUR AGREEMENTS.
            </span>

            <h1>
              My <span>Exchanges</span>
            </h1>

            <p>
              Keep track of every agreement, follow your progress,
              and manage your exchanges with SwapGuard protection.
            </p>

            <div className="ss-exchanges-hero-actions">
              <Link
                href="/marketplace"
                className="ss-exchanges-primary-btn"
              >
                Explore services
                <ArrowRight size={17} />
              </Link>

              <div className="ss-exchanges-protection">
                <ShieldAlert size={16} />
                SwapGuard protected
              </div>
            </div>
          </div>

          <div className="ss-exchanges-hero-visual">
            <div className="ss-exchanges-orbit ss-orbit-one" />
            <div className="ss-exchanges-orbit ss-orbit-two" />

            <div className="ss-exchanges-hero-symbol">
              <Handshake size={58} strokeWidth={1.5} />
            </div>

            <div className="ss-exchanges-floating-card">
              <div className="ss-floating-icon">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <strong>Skills in motion</strong>
                <span>Every agreement matters</span>
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="ss-exchanges-error">
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <section className="ss-exchanges-stats">
          <article className="ss-exchanges-stat ss-stat-total">
            <div className="ss-exchanges-stat-top">
              <span>Total exchanges</span>
              <div className="ss-stat-icon">
                <BriefcaseBusiness size={19} />
              </div>
            </div>
            <strong>{counts.all}</strong>
            <small>All your agreements</small>
          </article>

          <article className="ss-exchanges-stat ss-stat-active">
            <div className="ss-exchanges-stat-top">
              <span>Active</span>
              <div className="ss-stat-icon">
                <RefreshCw size={19} />
              </div>
            </div>
            <strong>{counts.active}</strong>
            <small>In progress or awaiting action</small>
          </article>

          <article className="ss-exchanges-stat ss-stat-completed">
            <div className="ss-exchanges-stat-top">
              <span>Completed</span>
              <div className="ss-stat-icon">
                <CheckCircle2 size={19} />
              </div>
            </div>
            <strong>{counts.completed}</strong>
            <small>Successfully fulfilled</small>
          </article>

          <article className="ss-exchanges-stat ss-stat-disputed">
            <div className="ss-exchanges-stat-top">
              <span>Disputed</span>
              <div className="ss-stat-icon">
                <ShieldAlert size={19} />
              </div>
            </div>
            <strong>{counts.disputed}</strong>
            <small>Require your attention</small>
          </article>
        </section>

        <section className="ss-exchanges-content">
          <div className="ss-exchanges-section-heading">
            <div>
              <span className="ss-section-eyebrow">
                EXCHANGE MANAGEMENT
              </span>
              <h2>Your agreements</h2>
              <p>
                Monitor your commitments and keep every exchange
                moving forward.
              </p>
            </div>

            <div className="ss-exchanges-total-badge">
              {filteredExchanges.length}{" "}
              {filteredExchanges.length === 1
                ? "agreement"
                : "agreements"}
            </div>
          </div>

          <div className="ss-exchanges-toolbar">
            <div className="ss-exchanges-filter-list">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    filter === item
                      ? "ss-exchange-filter active"
                      : "ss-exchange-filter"
                  }
                  onClick={() => setFilter(item)}
                >
                  {item === "all"
                    ? "All"
                    : item.charAt(0).toUpperCase() +
                      item.slice(1)}

                  <span>
                    {counts[item as keyof typeof counts]}
                  </span>
                </button>
              ))}
            </div>

            <label className="ss-exchanges-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search agreements..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </label>
          </div>

          {filteredExchanges.length === 0 ? (
            <div className="ss-exchanges-empty">
              <div className="ss-exchanges-empty-symbol">
                <BriefcaseBusiness size={34} />
              </div>

              <h3>
                {exchanges.length === 0
                  ? "Your exchange journey starts here"
                  : "No matching agreements"}
              </h3>

              <p>
                {exchanges.length === 0
                  ? "Once you accept an exchange proposal, your agreement will appear here. Start exploring services and turn your skills into value."
                  : "There are no agreements matching this status or search. Try a different filter or search term."}
              </p>

              {exchanges.length === 0 && (
                <Link
                  href="/marketplace"
                  className="ss-exchanges-primary-btn"
                >
                  Discover skills
                  <ArrowRight size={17} />
                </Link>
              )}
            </div>
          ) : (
            <div className="ss-exchanges-card-list">
              {filteredExchanges.map((exchange) => {
                const otherUserId =
                  exchange.initiator_id === userId
                    ? exchange.recipient_id
                    : exchange.initiator_id;

                const otherUser = profiles[otherUserId];

                return (
                  <article
                    className="ss-exchange-card"
                    key={exchange.id}
                  >
                    <div className="ss-exchange-card-header">
                      <span
                        className={`ss-exchange-status ss-status-${exchange.status}`}
                      >
                        {getStatusIcon(exchange.status)}
                        {formatStatus(exchange.status)}
                      </span>

                      <span className="ss-exchange-created">
                        <CalendarDays size={14} />
                        Created {formatDate(exchange.created_at)}
                      </span>
                    </div>

                    <div className="ss-exchange-card-participant">
                      <div className="ss-exchange-avatar">
                        {otherUser?.avatar_url ? (
                          <img
                            src={otherUser.avatar_url}
                            alt=""
                          />
                        ) : (
                          (otherUser?.full_name || "S")
                            .charAt(0)
                            .toUpperCase()
                        )}
                      </div>

                      <div className="ss-exchange-person-info">
                        <span className="ss-exchange-person-label">
                          EXCHANGING WITH
                        </span>
                        <strong>
                          {otherUser?.full_name ||
                            "SkillSwap member"}
                        </strong>
                        <small>
                          {otherUser?.username
                            ? `@${otherUser.username}`
                            : "Exchange participant"}
                        </small>
                      </div>

                      <span className="ss-exchange-method">
                        <Handshake size={15} />
                        {exchange.exchange_method.replace(
                          /_/g,
                          " "
                        )}
                      </span>
                    </div>

                    <div className="ss-exchange-trade">
                      <div className="ss-exchange-trade-item">
                        <span className="ss-exchange-trade-label">
                          <span className="ss-trade-dot ss-trade-green" />
                          YOUR OFFER
                        </span>
                        <p>{exchange.offered_description}</p>
                      </div>

                      <div className="ss-exchange-trade-divider">
                        <ArrowRight size={17} />
                      </div>

                      <div className="ss-exchange-trade-item">
                        <span className="ss-exchange-trade-label">
                          <span className="ss-trade-dot ss-trade-navy" />
                          WHAT YOU RECEIVE
                        </span>
                        <p>{exchange.requested_description}</p>
                      </div>
                    </div>

                    {(exchange.cash_amount !== null ||
                      exchange.credit_amount !== null) && (
                      <div className="ss-exchange-value-row">
                        {exchange.cash_amount !== null && (
                          <span className="ss-exchange-value">
                            <Coins size={15} />
                            Cash: {exchange.currency}{" "}
                            {Number(
                              exchange.cash_amount
                            ).toLocaleString()}
                          </span>
                        )}

                        {exchange.credit_amount !== null && (
                          <span className="ss-exchange-value">
                            <Coins size={15} />
                            Credits:{" "}
                            {Number(
                              exchange.credit_amount
                            ).toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="ss-exchange-card-footer">
                      <div className="ss-exchange-deadline">
                        <Clock3 size={16} />
                        {exchange.deadline ? (
                          <>
                            <span>Deadline</span>
                            <strong>
                              {formatDate(exchange.deadline)}
                            </strong>
                          </>
                        ) : (
                          <span>No deadline specified</span>
                        )}
                      </div>

                      <Link
                        href={`/dashboard/exchanges/${exchange.id}`}
                        className="ss-exchange-open-btn"
                      >
                        Manage exchange
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="ss-exchanges-footer">
          <div className="ss-exchanges-footer-icon">
            <ShieldAlert size={20} />
          </div>
          <div>
            <strong>Exchange with clarity. Exchange with confidence.</strong>
            <p>
              Review your agreement details, communicate with your
              partner, and use SwapGuard tools if issues arise.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
