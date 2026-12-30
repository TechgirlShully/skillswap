"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  ArrowUpRight,
  RefreshCw,
  BriefcaseBusiness,
  SlidersHorizontal,
  Wallet,
  Clock3,
  Handshake,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./discover-requests.css";

type RequestItem = {
  id: string;
  title: string;
  description: string;
  status: string;
  delivery_mode: string | null;
  accepted_exchange_methods: string[] | null;
  budget_min: number | null;
  budget_max: number | null;
  currency: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  category_id: string | null;
  created_at: string;
  categories: { name: string } | { name: string }[] | null;
};

export default function DiscoverRequestsPage() {
  const supabase = createClient();

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [search, setSearch] = useState("");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [exchangeFilter, setExchangeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRequests() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("service_requests")
      .select(
        "id,title,description,status,delivery_mode,accepted_exchange_methods,budget_min,budget_max,currency,city,state,country,category_id,created_at,categories(name)"
      )
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setRequests([]);
      setLoading(false);
      return;
    }

    const visibleRequests = (data || []).filter((item) => {
      const status = String(item.status || "").toLowerCase();
      return !["draft", "closed", "cancelled", "canceled", "completed"].includes(
        status
      );
    });

    setRequests(visibleRequests as RequestItem[]);
    setLoading(false);
  }

  useEffect(() => {
    loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const category = Array.isArray(request.categories)
        ? request.categories[0]?.name
        : request.categories?.name;

      const searchableText = [
        request.title,
        request.description,
        category,
        request.city,
        request.state,
        request.country,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());

      const matchesDelivery =
        deliveryFilter === "all" ||
        request.delivery_mode === deliveryFilter;

      const methods = request.accepted_exchange_methods || [];

      const matchesExchange =
        exchangeFilter === "all" ||
        methods.some(
          (method) => method.toLowerCase() === exchangeFilter.toLowerCase()
        );

      return matchesSearch && matchesDelivery && matchesExchange;
    });
  }, [requests, search, deliveryFilter, exchangeFilter]);

  function formatBudget(request: RequestItem) {
    if (request.budget_min == null && request.budget_max == null) {
      return "Budget negotiable";
    }

    const currency = request.currency || "NGN";

    const formatAmount = (amount: number) =>
      new Intl.NumberFormat("en-NG", {
        maximumFractionDigits: 0,
      }).format(amount);

    if (request.budget_min != null && request.budget_max != null) {
      return `${currency} ${formatAmount(request.budget_min)} – ${formatAmount(
        request.budget_max
      )}`;
    }

    if (request.budget_min != null) {
      return `From ${currency} ${formatAmount(request.budget_min)}`;
    }

    return `Up to ${currency} ${formatAmount(request.budget_max!)}`;
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="ss-discover-requests">
      <section className="ss-dr-hero">
        <div className="ss-dr-hero-content">
          <span className="ss-dr-eyebrow">
            <BriefcaseBusiness size={15} />
            SKILLSWAP REQUEST MARKETPLACE
          </span>

          <h1>
            Find an opportunity.
            <br />
            <span>Put your skills to work.</span>
          </h1>

          <p>
            Discover what people need, offer your expertise, and turn your
            skills into meaningful exchanges.
          </p>

          <div className="ss-dr-hero-stats">
            <div>
              <strong>{requests.length}</strong>
              <span>Available requests</span>
            </div>
            <div>
              <strong>Skills</strong>
              <span>Cash, credits or swaps</span>
            </div>
          </div>
        </div>

        <div className="ss-dr-hero-art">
          <div className="ss-dr-art-circle">
            <Handshake size={70} strokeWidth={1.4} />
          </div>
          <div className="ss-dr-art-card">
            <span className="ss-dr-art-dot" />
            Skills create value
          </div>
        </div>
      </section>

      <section className="ss-dr-main">
        <div className="ss-dr-heading">
          <div>
            <span className="ss-dr-section-label">EXPLORE OPPORTUNITIES</span>
            <h2>Discover requests</h2>
            <p>Find people who need the skills you have to offer.</p>
          </div>

          <button
            className="ss-dr-refresh"
            onClick={loadRequests}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} className={loading ? "ss-dr-spinning" : ""} />
            Refresh
          </button>
        </div>

        <div className="ss-dr-toolbar">
          <div className="ss-dr-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search skills, requests, categories or locations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="ss-dr-filter">
            <SlidersHorizontal size={17} />
            <select
              value={deliveryFilter}
              onChange={(e) => setDeliveryFilter(e.target.value)}
              aria-label="Filter by delivery mode"
            >
              <option value="all">All delivery modes</option>
              <option value="online">Online</option>
              <option value="in_person">In person</option>
              <option value="both">Online or in person</option>
            </select>
          </div>

          <div className="ss-dr-filter">
            <Handshake size={17} />
            <select
              value={exchangeFilter}
              onChange={(e) => setExchangeFilter(e.target.value)}
              aria-label="Filter by exchange method"
            >
              <option value="all">All exchange methods</option>
              <option value="cash">Cash</option>
              <option value="skill_swap">Skill swap</option>
              <option value="credits">Skill Credits</option>
            </select>
          </div>
        </div>

        <div className="ss-dr-results-row">
          <span>
            {loading
              ? "Finding requests..."
              : `${filteredRequests.length} request${
                  filteredRequests.length === 1 ? "" : "s"
                } found`}
          </span>
          <span className="ss-dr-results-note">
            Real opportunities from the SkillSwap community
          </span>
        </div>

        {error && (
          <div className="ss-dr-error">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button type="button" onClick={loadRequests}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="ss-dr-loading">
            <RefreshCw size={28} className="ss-dr-spinning" />
            <p>Loading requests from SkillSwap...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="ss-dr-empty">
            <div className="ss-dr-empty-icon">
              <Search size={30} />
            </div>
            <h3>No requests found</h3>
            <p>
              {requests.length === 0
                ? "There are no published requests available to explore yet. Check back soon."
                : "Try changing your search or filters to find more opportunities."}
            </p>
            {requests.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDeliveryFilter("all");
                  setExchangeFilter("all");
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="ss-dr-grid">
            {filteredRequests.map((request) => {
              const category = Array.isArray(request.categories)
                ? request.categories[0]?.name
                : request.categories?.name;

              const location = [
                request.city,
                request.state,
                request.country,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <article className="ss-dr-card" key={request.id}>
                  <div className="ss-dr-card-top">
                    <span className="ss-dr-category">
                      {category || "Skill request"}
                    </span>
                    <span className="ss-dr-status">
                      <span />
                      Open request
                    </span>
                  </div>

                  <h3>{request.title}</h3>

                  <p className="ss-dr-description">
                    {request.description || "No additional description provided."}
                  </p>

                  <div className="ss-dr-card-meta">
                    <div>
                      <Wallet size={16} />
                      <span>{formatBudget(request)}</span>
                    </div>

                    <div>
                      <MapPin size={16} />
                      <span>{location || "Location not specified"}</span>
                    </div>

                    <div>
                      <Clock3 size={16} />
                      <span>Posted {formatDate(request.created_at)}</span>
                    </div>
                  </div>

                  <div className="ss-dr-methods">
                    {(request.accepted_exchange_methods || []).map((method) => (
                      <span key={method}>
                        {method.replace(/_/g, " ")}
                      </span>
                    ))}
                    {request.delivery_mode && (
                      <span>{request.delivery_mode.replace(/_/g, " ")}</span>
                    )}
                  </div>

                  <Link
                    href={`/dashboard/requests/${request.id}`}
                    className="ss-dr-card-link"
                  >
                    View request
                    <ArrowUpRight size={17} />
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}