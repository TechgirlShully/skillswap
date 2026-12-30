
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  Wallet,
  Monitor,
  Users,
  ShieldCheck,
  ArrowUpRight,
  Clock3,
  Handshake,
  CircleDollarSign,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import "./request-details.css";

export const instant = false;

async function RequestDetails({ requestId }: { requestId: string }) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: request, error } = await supabase
    .from("service_requests")
    .select(`
      *,
      categories(name, icon)
    `)
    .eq("id", requestId)
    .eq("created_by", user.id)
    .maybeSingle();

  if (error) {
    return (
      <main className="ss-request-detail-page">
        <div className="ss-request-detail-container">
          <div className="ss-request-detail-error">
            <ShieldCheck size={24} />
            <p>{error.message}</p>
            <Link href="/dashboard/requests">
              Return to my requests
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!request) notFound();

  const categoryData = request.categories;
  const category = Array.isArray(categoryData)
    ? categoryData[0]
    : categoryData;

  const methods = request.accepted_exchange_methods ?? [];

  const formatBudget = () => {
    if (request.budget_min === null && request.budget_max === null) {
      return "Budget negotiable";
    }

    const formatter = new Intl.NumberFormat("en-NG");

    if (request.budget_min !== null && request.budget_max !== null) {
      return `${request.currency} ${formatter.format(request.budget_min)} – ${request.currency} ${formatter.format(request.budget_max)}`;
    }

    if (request.budget_min !== null) {
      return `From ${request.currency} ${formatter.format(request.budget_min)}`;
    }

    return `Up to ${request.currency} ${formatter.format(request.budget_max)}`;
  };

  const methodNames: Record<string, string> = {
    direct_swap: "Skill for skill",
    skill_credits: "Skill Credits",
    cash: "Cash payment",
  };

  const deliveryTitle =
    request.delivery_mode === "online"
      ? "Online"
      : request.delivery_mode === "in_person"
        ? "In person"
        : "Online or in person";

  const deliveryDescription =
    request.delivery_mode === "online"
      ? "The service can be delivered remotely."
      : request.delivery_mode === "in_person"
        ? "This request requires physical service delivery."
        : "Flexible delivery based on the service offered.";

  const location =
    request.delivery_mode === "online"
      ? "Available online"
      : [request.city, request.state, request.country]
          .filter(Boolean)
          .join(", ") || "Location not specified";

  const statusLabel = String(request.status)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter: string) => letter.toUpperCase());

  return (
    <main className="ss-request-detail-page">
      <div className="ss-request-detail-container">
        <Link
          href="/dashboard/requests"
          className="ss-request-detail-back"
        >
          <ArrowLeft size={17} />
          <span>Back to my requests</span>
        </Link>

        <section className="ss-request-detail-hero">
          <div className="ss-request-detail-hero-content">
            <div className="ss-request-detail-eyebrow">
              <span className="ss-request-detail-eyebrow-dot" />
              YOUR SKILLSWAP REQUEST
            </div>

            <div className="ss-request-detail-category">
              {category?.icon && (
                <span className="ss-request-detail-category-icon">
                  {category.icon}
                </span>
              )}
              <span>{category?.name ?? "General"}</span>
            </div>

            <h1>{request.title}</h1>

            <p className="ss-request-detail-hero-description">
              Your request is live in your SkillSwap workspace.
              Review your preferences and manage your request below.
            </p>

            <div className="ss-request-detail-hero-meta">
              <span className={`ss-request-detail-status status-${request.status}`}>
                <span className="ss-request-detail-status-dot" />
                {statusLabel}
              </span>

              <span className="ss-request-detail-meta-divider" />

              <span>
                <CalendarDays size={15} />
                Posted{" "}
                {new Date(request.created_at).toLocaleDateString("en-NG", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className="ss-request-detail-hero-art">
            <div className="ss-request-detail-art-orbit ss-request-detail-art-orbit-one" />
            <div className="ss-request-detail-art-orbit ss-request-detail-art-orbit-two" />

            <div className="ss-request-detail-art-icon">
              <Handshake size={52} strokeWidth={1.4} />
            </div>

            <div className="ss-request-detail-art-tag">
              <Sparkles size={15} />
              Your skills. Your currency.
            </div>
          </div>
        </section>

        <div className="ss-request-detail-layout">
          <div className="ss-request-detail-main">
            <section className="ss-request-detail-card">
              <div className="ss-request-detail-card-heading">
                <div className="ss-request-detail-heading-icon">
                  <Sparkles size={19} />
                </div>
                <div>
                  <span className="ss-request-detail-section-label">
                    THE OPPORTUNITY
                  </span>
                  <h2>About this request</h2>
                </div>
              </div>

              <p className="ss-request-detail-description">
                {request.description}
              </p>
            </section>

            <section className="ss-request-detail-card">
              <div className="ss-request-detail-card-heading">
                <div className="ss-request-detail-heading-icon">
                  <Handshake size={19} />
                </div>
                <div>
                  <span className="ss-request-detail-section-label">
                    HOW YOU WANT TO EXCHANGE
                  </span>
                  <h2>Preferred exchange methods</h2>
                </div>
              </div>

              {methods.length > 0 ? (
                <div className="ss-request-detail-methods">
                  {methods.map((method: string) => (
                    <div
                      className="ss-request-detail-method"
                      key={method}
                    >
                      <div className="ss-request-detail-method-icon">
                        {method === "cash" ? (
                          <CircleDollarSign size={19} />
                        ) : method === "skill_credits" ? (
                          <Wallet size={19} />
                        ) : (
                          <Handshake size={19} />
                        )}
                      </div>

                      <div>
                        <strong>{methodNames[method] ?? method}</strong>
                        <span>
                          {method === "cash"
                            ? "Exchange through an agreed cash payment."
                            : method === "skill_credits"
                              ? "Use SkillSwap credits as exchange value."
                              : "Exchange your skill for another service."}
                        </span>
                      </div>

                      <ShieldCheck
                        size={18}
                        className="ss-request-detail-method-check"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ss-request-detail-muted">
                  No preferred exchange methods specified.
                </p>
              )}
            </section>

            <section className="ss-request-detail-card">
              <div className="ss-request-detail-card-heading">
                <div className="ss-request-detail-heading-icon">
                  <Monitor size={19} />
                </div>
                <div>
                  <span className="ss-request-detail-section-label">
                    SERVICE PREFERENCES
                  </span>
                  <h2>Delivery preference</h2>
                </div>
              </div>

              <div className="ss-request-detail-delivery">
                <div className="ss-request-detail-delivery-icon">
                  {request.delivery_mode === "in_person" ? (
                    <Users size={25} />
                  ) : (
                    <Monitor size={25} />
                  )}
                </div>

                <div>
                  <strong>{deliveryTitle}</strong>
                  <p>{deliveryDescription}</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="ss-request-detail-sidebar">
            <section className="ss-request-detail-summary">
              <div className="ss-request-detail-summary-heading">
                <span>REQUEST OVERVIEW</span>
                <div className="ss-request-detail-summary-icon">
                  <ArrowUpRight size={18} />
                </div>
              </div>

              <div className="ss-request-detail-budget">
                <span>Your stated budget</span>
                <strong>{formatBudget()}</strong>
                <p>Final terms are agreed between both parties.</p>
              </div>

              <div className="ss-request-detail-summary-divider" />

              <div className="ss-request-detail-summary-item">
                <div className="ss-request-detail-summary-item-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <span>Location</span>
                  <strong>{location}</strong>
                </div>
              </div>

              {request.delivery_mode !== "online" &&
                request.radius_km && (
                  <div className="ss-request-detail-summary-item">
                    <div className="ss-request-detail-summary-item-icon">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <span>Preferred service radius</span>
                      <strong>Within {request.radius_km} km</strong>
                    </div>
                  </div>
                )}

              <div className="ss-request-detail-summary-item">
                <div className="ss-request-detail-summary-item-icon">
                  <Clock3 size={18} />
                </div>
                <div>
                  <span>Date published</span>
                  <strong>
                    {new Date(request.created_at).toLocaleDateString(
                      "en-NG",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </strong>
                </div>
              </div>

              <Link
                href="/dashboard/requests"
                className="ss-request-detail-manage"
              >
                Manage my requests
                <ArrowUpRight size={17} />
              </Link>
            </section>

            <section className="ss-request-detail-swapguard">
              <div className="ss-request-detail-swapguard-icon">
                <ShieldCheck size={24} />
              </div>

              <div>
                <strong>Exchange with confidence</strong>
                <span>SwapGuard</span>
                <p>
                  Once an exchange is agreed, SkillSwap helps both parties
                  document expectations, track progress, and access the
                  dispute process when needed.
                </p>
              </div>
            </section>

            <div className="ss-request-detail-sidebar-footnote">
              <ShieldCheck size={14} />
              <span>Clear terms. Mutual agreement. Tracked exchanges.</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <main className="ss-request-detail-page">
          <div className="ss-request-detail-container">
            <div className="ss-request-detail-loading">
              <div className="ss-request-detail-loading-mark" />
              <span>Loading request details...</span>
            </div>
          </div>
        </main>
      }
    >
      <RequestDetails requestId={id} />
    </Suspense>
  );
}
