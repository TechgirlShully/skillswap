
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  MapPin,
  ArrowUpRight,
  RefreshCw,
  FileText,
  Search,
  Clock3,
  CheckCircle2,
  XCircle,
  Sparkles,
  Repeat2,
  Coins,
  Banknote,
  ChevronRight,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./my-requests.css";

type ServiceRequest = {
  id: string;
  title: string;
  description: string;
  status: string;
  delivery_mode: string;
  accepted_exchange_methods: string[];
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  city: string | null;
  state: string | null;
  created_at: string;
  categories: { name: string } | { name: string }[] | null;
};

const filters = [
  { value: "all", label: "All requests" },
  { value: "open", label: "Open" },
  { value: "matched", label: "Matched" },
  { value: "closed", label: "Closed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function MyRequestsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    setLoading(true);
    setError("");

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("service_requests")
      .select(`
        id,
        title,
        description,
        status,
        delivery_mode,
        accepted_exchange_methods,
        budget_min,
        budget_max,
        currency,
        city,
        state,
        created_at,
        categories(name)
      `)
      .eq("created_by", authData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setRequests((data ?? []) as ServiceRequest[]);
    }

    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    const confirmed = window.confirm(
      status === "cancelled"
        ? "Are you sure you want to cancel this request?"
        : `Are you sure you want to ${status} this request?`
    );

    if (!confirmed) return;

    setUpdatingId(id);
    setError("");

    const { error } = await supabase
      .from("service_requests")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await loadRequests();
    }

    setUpdatingId(null);
  }

  function getCategory(request: ServiceRequest) {
    if (Array.isArray(request.categories)) {
      return request.categories[0]?.name ?? "General";
    }

    return request.categories?.name ?? "General";
  }

  function formatBudget(request: ServiceRequest) {
    if (request.budget_min === null && request.budget_max === null) {
      return "Budget negotiable";
    }

    const formatter = new Intl.NumberFormat("en-NG");

    if (request.budget_min !== null && request.budget_max !== null) {
      return `${request.currency} ${formatter.format(request.budget_min)} – ${formatter.format(request.budget_max)}`;
    }

    if (request.budget_min !== null) {
      return `From ${request.currency} ${formatter.format(request.budget_min)}`;
    }

    return `Up to ${request.currency} ${formatter.format(request.budget_max!)}`;
  }

  const counts = {
    all: requests.length,
    open: requests.filter((r) => r.status === "open").length,
    matched: requests.filter((r) => r.status === "matched").length,
    closed: requests.filter((r) => r.status === "closed").length,
    cancelled: requests.filter((r) => r.status === "cancelled").length,
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesFilter =
        filter === "all" || request.status === filter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        request.title.toLowerCase().includes(query) ||
        request.description.toLowerCase().includes(query) ||
        getCategory(request).toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [requests, filter, search]);

  function getStatusIcon(status: string) {
    switch (status) {
      case "open":
        return <Clock3 size={14} />;
      case "matched":
        return <Sparkles size={14} />;
      case "closed":
        return <CheckCircle2 size={14} />;
      case "cancelled":
        return <XCircle size={14} />;
      default:
        return <FileText size={14} />;
    }
  }

  function getMethodLabel(method: string) {
    switch (method) {
      case "direct_swap":
        return "Skill for skill";
      case "skill_credits":
        return "Skill Credits";
      case "cash":
        return "Cash";
      default:
        return method.replaceAll("_", " ");
    }
  }

  if (loading) {
    return (
      <main className="ss-requests-loading">
        <div className="ss-requests-loader">
          <RefreshCw size={25} className="ss-requests-spin" />
        </div>
        <h2>Loading your requests</h2>
        <p>Getting your SkillSwap activity ready...</p>
      </main>
    );
  }

  return (
    <main className="ss-requests-page">
      <div className="ss-requests-container">
        <div className="ss-requests-breadcrumb">
          <Link href="/dashboard">Dashboard</Link>
          <ChevronRight size={14} />
          <span>My Requests</span>
        </div>

        <header className="ss-requests-hero">
          <div className="ss-requests-hero-copy">
            <div className="ss-requests-eyebrow">
              <Sparkles size={15} />
              YOUR SKILLSWAP ACTIVITY
            </div>

            <h1>
              Find what you need.
              <span> Make it happen.</span>
            </h1>

            <p>
              Keep track of the services you're looking for, connect with
              skilled members, and turn your next idea into an exchange.
            </p>

            <Link
              href="/dashboard/requests/new"
              className="ss-requests-create-btn"
            >
              <Plus size={18} />
              Create a service request
            </Link>
          </div>

          <div className="ss-requests-hero-art">
            <div className="ss-requests-art-orbit" />
            <div className="ss-requests-art-orbit orbit-small" />

            <div className="ss-requests-art-card">
              <div className="ss-requests-art-top">
                <span>SKILLSWAP</span>
                <Repeat2 size={18} />
              </div>

              <div className="ss-requests-art-symbol">
                <Search size={31} />
              </div>

              <strong>Need a skill?</strong>
              <p>Put your request out there.</p>

              <div className="ss-requests-art-bottom">
                <span>Discover</span>
                <span>Connect</span>
                <span>Exchange</span>
              </div>
            </div>

            <div className="ss-requests-floating-icon">
              <Coins size={20} />
            </div>
          </div>
        </header>

        <section className="ss-requests-stats">
          <div className="ss-requests-stat-card">
            <div className="ss-requests-stat-icon navy">
              <FileText size={20} />
            </div>
            <div>
              <span>Total requests</span>
              <strong>{counts.all}</strong>
            </div>
          </div>

          <div className="ss-requests-stat-card">
            <div className="ss-requests-stat-icon green">
              <Clock3 size={20} />
            </div>
            <div>
              <span>Open</span>
              <strong>{counts.open}</strong>
            </div>
          </div>

          <div className="ss-requests-stat-card">
            <div className="ss-requests-stat-icon purple">
              <Sparkles size={20} />
            </div>
            <div>
              <span>Matched</span>
              <strong>{counts.matched}</strong>
            </div>
          </div>

          <div className="ss-requests-stat-card">
            <div className="ss-requests-stat-icon blue">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <span>Closed</span>
              <strong>{counts.closed}</strong>
            </div>
          </div>
        </section>

        <section className="ss-requests-content">
          <div className="ss-requests-content-heading">
            <div>
              <h2>Your requests</h2>
              <p>Manage and track the services you need.</p>
            </div>

            <button
              type="button"
              className="ss-requests-refresh-btn"
              onClick={loadRequests}
              title="Refresh requests"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="ss-requests-toolbar">
            <div className="ss-requests-filter-list">
              <SlidersHorizontal size={16} className="ss-requests-filter-icon" />

              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={
                    filter === item.value
                      ? "ss-requests-filter active"
                      : "ss-requests-filter"
                  }
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  {item.value === "all" && (
                    <span>{counts.all}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="ss-requests-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your requests..."
                aria-label="Search service requests"
              />
            </div>
          </div>

          {error && (
            <div className="ss-requests-error">
              <XCircle size={18} />
              {error}
            </div>
          )}

          {filteredRequests.length === 0 ? (
            <div className="ss-requests-empty">
              <div className="ss-requests-empty-art">
                <div className="ss-requests-empty-icon">
                  {requests.length === 0 ? (
                    <Search size={32} />
                  ) : (
                    <FileText size={32} />
                  )}
                </div>
                <span className="ss-requests-empty-orbit" />
              </div>

              <h2>
                {requests.length === 0
                  ? "Your next great exchange starts here"
                  : "No matching requests"}
              </h2>

              <p>
                {requests.length === 0
                  ? "Tell the SkillSwap community what service you need. The right person might already have the skills you're looking for."
                  : "Try a different filter or search term to find your requests."}
              </p>

              {requests.length === 0 && (
                <Link
                  href="/dashboard/requests/new"
                  className="ss-requests-create-btn"
                >
                  <Plus size={18} />
                  Publish your first request
                </Link>
              )}
            </div>
          ) : (
            <div className="ss-requests-list">
              {filteredRequests.map((request) => (
                <article className="ss-request-card" key={request.id}>
                  <div className="ss-request-card-main">
                    <div className="ss-request-card-top">
                      <span className="ss-request-category">
                        {getCategory(request)}
                      </span>

                      <span
                        className={`ss-request-status status-${request.status}`}
                      >
                        {getStatusIcon(request.status)}
                        {request.status}
                      </span>
                    </div>

                    <h3>{request.title}</h3>

                    <p className="ss-request-description">
                      {request.description}
                    </p>

                    <div className="ss-request-meta">
                      <span>
                        <MapPin size={15} />
                        {request.delivery_mode === "online"
                          ? "Online service"
                          : [
                              request.city,
                              request.state,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Location not specified"}
                      </span>

                      <span>
                        <Banknote size={15} />
                        {formatBudget(request)}
                      </span>

                      <span>
                        <CalendarDays size={15} />
                        {new Date(request.created_at).toLocaleDateString(
                          "en-NG",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </span>
                    </div>

                    <div className="ss-request-methods">
                      {request.accepted_exchange_methods?.map((method) => (
                        <span key={method}>
                          {method === "direct_swap" ? (
                            <Repeat2 size={13} />
                          ) : method === "skill_credits" ? (
                            <Coins size={13} />
                          ) : (
                            <Banknote size={13} />
                          )}
                          {getMethodLabel(method)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="ss-request-card-actions">
                    <button
                      type="button"
                      className="ss-request-view-btn"
                      onClick={() =>
                        router.push(`/dashboard/requests/${request.id}`)
                      }
                    >
                      View request
                      <ArrowUpRight size={16} />
                    </button>

                    {request.status === "open" && (
                      <button
                        type="button"
                        className="ss-request-edit-btn"
                        onClick={() =>
                          router.push(`/dashboard/requests/${request.id}/edit`)
                        }
                      >
                        Edit
                      </button>
                    )}

                    {request.status === "open" && (
                      <button
                        type="button"
                        className="ss-request-cancel-btn"
                        disabled={updatingId === request.id}
                        onClick={() =>
                          updateStatus(request.id, "cancelled")
                        }
                      >
                        {updatingId === request.id
                          ? "Updating..."
                          : "Cancel request"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {filteredRequests.length > 0 && (
            <div className="ss-requests-results-footer">
              <span>
                Showing <strong>{filteredRequests.length}</strong> of{" "}
                <strong>{requests.length}</strong> requests
              </span>
              <span className="ss-requests-footer-brand">
                Your Skills. Your Currency.
              </span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
