
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import RespondToRequestButton from "@/components/respond-to-request-button";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

async function RequestDetails({
  requestId,
}: {
  requestId: string;
}) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: request } = await supabase
    .from("service_requests")
    .select(`
      *,
      categories (
        name,
        icon
      )
    `)
    .eq("id", requestId)
    .eq("status", "open")
    .maybeSingle();

  if (!request) {
    notFound();
  }

  const { data: requester } = await supabase
    .from("profiles")
    .select("full_name, username, avatar_url, bio")
    .eq("id", request.created_by)
    .maybeSingle();

  const categoryData = request.categories;
  const category = Array.isArray(categoryData)
    ? categoryData[0]
    : categoryData;

  const budget =
    request.budget_min || request.budget_max
      ? `${request.currency || "NGN"} ${
          request.budget_min
            ? Number(request.budget_min).toLocaleString()
            : "0"
        } – ${
          request.budget_max
            ? Number(request.budget_max).toLocaleString()
            : "Negotiable"
        }`
      : "Open to negotiation";

  const location = [
    request.city,
    request.state,
    request.country,
  ]
    .filter(Boolean)
    .join(", ");

  const methods = request.accepted_exchange_methods || [];

  return (
    <main className="request-detail-page">
      <div className="container">
        <Link href="/requests" className="request-back-link">
          <ArrowLeft size={18} />
          Back to requests
        </Link>

        <div className="request-detail-layout">
          <section className="request-detail-main">
            <div className="request-detail-heading">
              <span className="request-detail-category">
                {category?.icon || "✦"} {category?.name || "Service request"}
              </span>

              <span className="request-open-badge">Open request</span>
            </div>

            <h1>{request.title}</h1>

            <p className="request-detail-description">
              {request.description}
            </p>

            <div className="request-detail-divider" />

            <h2>Request preferences</h2>

            <div className="request-detail-info-grid">
              <div className="request-detail-info">
                <span>Budget</span>
                <strong>{budget}</strong>
              </div>

              <div className="request-detail-info">
                <span>Delivery preference</span>
                <strong>
                  {request.delivery_mode?.replace("_", " ") || "Flexible"}
                </strong>
              </div>

              <div className="request-detail-info">
                <span>Location</span>
                <strong>{location || "Not specified"}</strong>
              </div>

              <div className="request-detail-info">
                <span>Service radius</span>
                <strong>
                  {request.radius_km
                    ? `${request.radius_km} km`
                    : "Not specified"}
                </strong>
              </div>
            </div>

            <div className="request-detail-divider" />

            <h2>Accepted exchange methods</h2>

            <div className="request-detail-methods">
              {methods.map((method: string) => (
                <span key={method}>
                  {method === "direct_swap"
                    ? "Direct service swap"
                    : method === "skill_credits"
                    ? "Skill Credits"
                    : method === "cash"
                    ? "Cash payment"
                    : method}
                </span>
              ))}
            </div>

            <div className="request-detail-trust">
              <ShieldCheck size={24} />
              <div>
                <strong>Exchange with confidence</strong>
                <p>
                  SkillSwap uses SwapGuard to help both parties agree on
                  expectations, track delivery and handle disputes.
                </p>
              </div>
            </div>
          </section>

          <aside className="request-detail-sidebar">
            <div className="request-requester-card">
              <h3>Posted by</h3>

              <div className="request-requester-profile">
                {requester?.avatar_url ? (
                  <img
                    src={requester.avatar_url}
                    alt={requester.full_name || "Requester"}
                  />
                ) : (
                  <span className="request-requester-avatar">
                    <UserRound size={24} />
                  </span>
                )}

                <div>
                  <strong>
                    {requester?.full_name || "SkillSwap member"}
                  </strong>
                  <span>
                    {requester?.username
                      ? `@${requester.username}`
                      : "Member"}
                  </span>
                </div>
              </div>

              {requester?.bio && (
                <p className="request-requester-bio">
                  {requester.bio}
                </p>
              )}

              {location && (
                <div className="request-requester-location">
                  <MapPin size={16} />
                  {location}
                </div>
              )}

              <div className="request-detail-divider" />

              <div className="request-posted-date">
                <CalendarDays size={16} />
                Posted{" "}
                {new Date(request.created_at).toLocaleDateString(
                  "en-NG",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
              </div>

              {request.created_by === user.id ? (
                <Link
                  href={`/dashboard/requests/${request.id}`}
                  className="btn btn-primary request-contact-button"
                >
                  Manage your request
                </Link>
              ) : (
                
              <RespondToRequestButton
  requesterId={request.created_by}
  requestId={request.id}
/>
              )}

              <p className="request-contact-note">
                Keep your conversations and exchange agreements on SkillSwap
                for a safer experience.
              </p>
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
        <div className="request-detail-loading">
          Loading request details...
        </div>
      }
    >
      <RequestDetails requestId={id} />
    </Suspense>
  );
}
