
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CirclePlus,
  Eye,
  LoaderCircle,
  MapPin,
  Pencil,
  RefreshCw,
  Tag,
  Pause,
  Play,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./my-services.css";

type Service = {
  id: string;
  title: string;
  description: string;
  status: string;
  delivery_mode: string;
  exchange_methods: string[];
  cash_price: number | null;
  currency: string | null;
  location_city: string | null;
  location_state: string | null;
  created_at: string;
};

const filters = [
  { value: "all", label: "All listings" },
  { value: "published", label: "Live" },
  { value: "draft", label: "Drafts" },
  { value: "paused", label: "Paused" },
];

export default function MyServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  async function loadServices() {
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      setError("Please log in to view your services.");
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("services")
      .select(
        "id, title, description, status, delivery_mode, exchange_methods, cash_price, currency, location_city, location_state, created_at"
      )
      .eq("created_by", authData.user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setServices((data ?? []) as Service[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadServices();
  }, []);

  async function updateStatus(id: string, status: string) {
    setUpdating(id);
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("services")
      .update({ status })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
    } else {
      await loadServices();
    }

    setUpdating(null);
  }

  const filteredServices =
    filter === "all"
      ? services
      : services.filter((service) => service.status === filter);

  const counts = {
    all: services.length,
    published: services.filter((s) => s.status === "published").length,
    draft: services.filter((s) => s.status === "draft").length,
    paused: services.filter((s) => s.status === "paused").length,
  };

  function formatPrice(service: Service) {
    if (service.cash_price === null) return "Price not set";

    try {
      return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: service.currency || "NGN",
        maximumFractionDigits: 0,
      }).format(service.cash_price);
    } catch {
      return `${service.currency || "NGN"} ${service.cash_price.toLocaleString()}`;
    }
  }

  function formatDelivery(mode: string) {
    return mode.replaceAll("_", " ");
  }

  return (
    <main className="ss-my-services">
      <div className="ss-my-services-container">
        <Link href="/dashboard" className="ss-ms-back">
          <ArrowLeft size={16} />
          Dashboard
        </Link>

        <section className="ss-ms-hero">
          <div className="ss-ms-hero-copy">
            <span className="ss-ms-eyebrow">
              <BriefcaseBusiness size={14} />
              YOUR SKILLSPACE
            </span>

            <h1>
              Turn your skills
              <br />
              into <span>opportunities.</span>
            </h1>

            <p>
              Manage your listings, showcase what you do, and connect
              with people who need your skills.
            </p>
          </div>

          <div className="ss-ms-hero-action">
            <div className="ss-ms-hero-symbol">
              <BriefcaseBusiness size={34} />
              <span>+</span>
            </div>

            <Link href="/dashboard/services/new" className="ss-ms-create">
              <CirclePlus size={18} />
              Create a listing
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

        <section className="ss-ms-stats">
          <div className="ss-ms-stat ss-ms-stat-main">
            <div className="ss-ms-stat-icon">
              <BriefcaseBusiness size={19} />
            </div>
            <div>
              <span>Total listings</span>
              <strong>{counts.all}</strong>
            </div>
          </div>

          <div className="ss-ms-stat">
            <div className="ss-ms-stat-icon live">
              <Eye size={19} />
            </div>
            <div>
              <span>Live listings</span>
              <strong>{counts.published}</strong>
            </div>
          </div>

          <div className="ss-ms-stat">
            <div className="ss-ms-stat-icon draft">
              <Pencil size={19} />
            </div>
            <div>
              <span>Drafts</span>
              <strong>{counts.draft}</strong>
            </div>
          </div>

          <div className="ss-ms-stat">
            <div className="ss-ms-stat-icon paused">
              <Pause size={19} />
            </div>
            <div>
              <span>Paused</span>
              <strong>{counts.paused}</strong>
            </div>
          </div>
        </section>

        <section className="ss-ms-list-section">
          <div className="ss-ms-section-heading">
            <div>
              <span className="ss-ms-section-label">YOUR SERVICES</span>
              <h2>Manage your listings</h2>
              <p>Everything you offer, all in one place.</p>
            </div>

            <button
              type="button"
              className="ss-ms-refresh"
              onClick={loadServices}
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? "ss-ms-refreshing" : ""} />
              Refresh
            </button>
          </div>

          <div className="ss-ms-filter-bar">
            <div className="ss-ms-filters">
              {filters.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={filter === item.value ? "active" : ""}
                  onClick={() => setFilter(item.value)}
                >
                  {item.label}
                  <span>{counts[item.value as keyof typeof counts]}</span>
                </button>
              ))}
            </div>

            <span className="ss-ms-total-label">
              {filteredServices.length} listing
              {filteredServices.length !== 1 ? "s" : ""}
            </span>
          </div>

          {error && <div className="ss-ms-error">{error}</div>}

          {loading ? (
            <div className="ss-ms-loading">
              <LoaderCircle size={28} className="ss-ms-spinner" />
              <p>Loading your skill listings...</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="ss-ms-empty">
              <div className="ss-ms-empty-icon">
                <BriefcaseBusiness size={31} />
              </div>

              <span className="ss-ms-section-label">YOUR NEXT OPPORTUNITY</span>

              <h3>
                {filter === "all"
                  ? "Your skills deserve to be seen."
                  : `No ${filter} listings yet.`}
              </h3>

              <p>
                {filter === "all"
                  ? "Create your first service listing and let the SkillSwap community discover what you can do."
                  : "Listings with this status will appear here."}
              </p>

              {filter === "all" && (
                <Link href="/dashboard/services/new" className="ss-ms-create">
                  <CirclePlus size={17} />
                  Create your first listing
                  <ArrowUpRight size={16} />
                </Link>
              )}
            </div>
          ) : (
            <div className="ss-ms-grid">
              {filteredServices.map((service) => (
                <article className="ss-ms-card" key={service.id}>
                  <div className="ss-ms-card-top">
                    <span className={`ss-ms-status ${service.status}`}>
                      <span className="ss-ms-status-dot" />
                      {service.status === "published"
                        ? "Live"
                        : service.status.charAt(0).toUpperCase() +
                          service.status.slice(1)}
                    </span>

                    <span className="ss-ms-date">
                      {new Date(service.created_at).toLocaleDateString(
                        "en-NG",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </span>
                  </div>

                  <h3>{service.title}</h3>

                  <p className="ss-ms-description">
                    {service.description}
                  </p>

                  <div className="ss-ms-details">
                    <span>
                      <Eye size={15} />
                      {formatDelivery(service.delivery_mode)}
                    </span>

                    {(service.location_city || service.location_state) && (
                      <span>
                        <MapPin size={15} />
                        {[service.location_city, service.location_state]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    )}
                  </div>

                  <div className="ss-ms-price-row">
                    <div>
                      <span className="ss-ms-price-label">Cash value</span>
                      <strong>{formatPrice(service)}</strong>
                    </div>

                    <Tag size={17} />
                  </div>

                  <div className="ss-ms-methods">
                    {service.exchange_methods?.map((method) => (
                      <span key={method}>
                        {method.replaceAll("_", " ")}
                      </span>
                    ))}
                  </div>

                  <div className="ss-ms-card-actions">
                    <Link
                      href={`/marketplace/${service.id}`}
                      className="ss-ms-view"
                    >
                      View listing
                      <ArrowUpRight size={15} />
                    </Link>

                    <div className="ss-ms-action-buttons">
                      {service.status === "draft" && (
                        <button
                          type="button"
                          className="ss-ms-publish"
                          onClick={() => updateStatus(service.id, "published")}
                          disabled={updating === service.id}
                        >
                          <Send size={14} />
                          Publish
                        </button>
                      )}

                      {service.status === "published" && (
                        <button
                          type="button"
                          className="ss-ms-status-action"
                          onClick={() => updateStatus(service.id, "paused")}
                          disabled={updating === service.id}
                        >
                          <Pause size={14} />
                          Pause
                        </button>
                      )}

                      {service.status === "paused" && (
                        <button
                          type="button"
                          className="ss-ms-publish"
                          onClick={() => updateStatus(service.id, "published")}
                          disabled={updating === service.id}
                        >
                          <Play size={14} />
                          Resume
                        </button>
                      )}

                      {updating === service.id && (
                        <LoaderCircle size={17} className="ss-ms-spinner" />
                      )}

                      <Link
                        href={`/dashboard/services/${service.id}/edit`}
                        aria-label={`Edit ${service.title}`}
                        className="ss-ms-edit"
                      >
                        <Pencil size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
