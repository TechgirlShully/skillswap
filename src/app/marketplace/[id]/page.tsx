import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ContactProviderButton from "@/components/contact-provider-button";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserRound,
  RefreshCw,
  Coins,
  Banknote,
  Clock3,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
};

 async function ServiceDetailsContent({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: service, error } = await supabase
    .from("services")
    .select(
      `
      id,
      created_by,
      business_id,
      category_id,
      title,
      description,
      delivery_mode,
      exchange_methods,
      cash_price,
      currency,
      location_city,
      location_state,
      location_country,
      availability_notes,
      created_at,
      categories(name, icon)
    `
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error || !service) notFound();

  const [{ data: provider }, { data: business }, { data: images }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url, bio")
        .eq("id", service.created_by)
        .maybeSingle(),

      service.business_id
        ? supabase
            .from("businesses")
            .select("id, name, logo_url, description")
            .eq("id", service.business_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),

      supabase
        .from("service_images")
        .select("id, image_url, alt_text")
        .eq("service_id", service.id)
        .order("sort_order", { ascending: true }),
    ]);

  const methods = (service.exchange_methods || []) as string[];

  const categoryData = service.categories;

  const category = Array.isArray(categoryData)
    ? categoryData[0]
    : categoryData;

  const providerName =
    provider?.full_name || provider?.username || "SkillSwap member";

  const price =
    service.cash_price !== null
      ? new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: service.currency || "NGN",
          maximumFractionDigits: 0,
        }).format(service.cash_price)
      : null;

  const delivery =
    service.delivery_mode === "both"
      ? "Online and in-person"
      : service.delivery_mode === "in_person"
        ? "In-person"
        : "Online";

  return (
    <main className="ss-detail-page">
      <div className="ss-detail-container">
        <Link href="/marketplace" className="ss-detail-back">
          <ArrowLeft size={17} />
          Back to marketplace
        </Link>

        <div className="ss-detail-layout">
          <section className="ss-detail-main">
            <div className="ss-detail-heading">
              <div className="ss-detail-category">
                <Sparkles size={15} />
                {category?.name || "Professional service"}
              </div>

              <h1>{service.title}</h1>

              <p className="ss-detail-intro">
                Discover the service, explore available exchange
                options, and connect directly with the provider.
              </p>

              <div className="ss-detail-meta">
                <span>
                  <UserRound size={16} />
                  {providerName}
                </span>

                {(service.location_city || service.location_state) && (
                  <span>
                    <MapPin size={16} />
                    {[service.location_city, service.location_state]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}

                <span>
                  <CalendarDays size={16} />
                  Listed{" "}
                  {new Date(service.created_at).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="ss-detail-image">
              {images && images.length > 0 ? (
                <img
                  src={images[0].image_url}
                  alt={images[0].alt_text || service.title}
                />
              ) : (
                <div className="ss-detail-image-placeholder">
                  <div className="ss-detail-placeholder-icon">
                    <BriefcaseBusiness size={48} />
                  </div>
                  <span>SKILLSWAP SERVICE</span>
                  <strong>Every skill has value.</strong>
                </div>
              )}

              <div className="ss-detail-image-badge">
                <ShieldCheck size={15} />
                SkillSwap Marketplace
              </div>
            </div>

            <section className="ss-detail-section">
              <div className="ss-detail-section-label">
                <span>01</span>
                SERVICE OVERVIEW
              </div>

              <h2>About this service</h2>
              <p className="ss-detail-description">
                {service.description}
              </p>
            </section>

            {service.availability_notes && (
              <section className="ss-detail-section">
                <div className="ss-detail-section-label">
                  <span>02</span>
                  AVAILABILITY
                </div>

                <h2>Availability and additional information</h2>

                <div className="ss-detail-info-box">
                  <Clock3 size={20} />
                  <p>{service.availability_notes}</p>
                </div>
              </section>
            )}

            <section className="ss-detail-section">
              <div className="ss-detail-section-label">
                <span>03</span>
                SERVICE DELIVERY
              </div>

              <h2>How this service is delivered</h2>

              <div className="ss-detail-delivery-card">
                <div className="ss-detail-delivery-icon">
                  <CheckCircle2 size={22} />
                </div>

                <div>
                  <strong>{delivery}</strong>
                  <p>
                    Delivery arrangements can be discussed directly
                    with the provider.
                  </p>
                </div>
              </div>
            </section>

            <section className="ss-detail-section">
              <div className="ss-detail-section-label">
                <span>04</span>
                EXCHANGE OPTIONS
              </div>

              <h2>Choose how you exchange value</h2>

              <p className="ss-detail-section-subtitle">
                Connect with the provider to discuss the option
                that works for both parties.
              </p>

              <div className="ss-detail-method-grid">
                {methods.includes("direct_swap") && (
                  <div className="ss-detail-method-card">
                    <div className="ss-detail-method-icon swap">
                      <RefreshCw size={21} />
                    </div>
                    <strong>Direct service swap</strong>
                    <p>Exchange your skill or service directly.</p>
                  </div>
                )}

                {methods.includes("skill_credits") && (
                  <div className="ss-detail-method-card">
                    <div className="ss-detail-method-icon credits">
                      <Coins size={21} />
                    </div>
                    <strong>Skill Credits</strong>
                    <p>Use platform credits to exchange value.</p>
                  </div>
                )}

                {methods.includes("cash") && (
                  <div className="ss-detail-method-card">
                    <div className="ss-detail-method-icon cash">
                      <Banknote size={21} />
                    </div>
                    <strong>Cash payment</strong>
                    <p>Pay the provider for the service.</p>
                  </div>
                )}
              </div>
            </section>

            <section className="ss-detail-trust-banner">
              <div className="ss-detail-trust-icon">
                <ShieldCheck size={27} />
              </div>

              <div>
                <strong>Exchange with clearer expectations.</strong>
                <p>
                  SkillSwap agreements and dispute support help
                  participants document terms and resolve issues.
                </p>
              </div>

              <span className="ss-detail-trust-mark">
                SwapGuard
              </span>
            </section>
          </section>

          <aside className="ss-detail-sidebar">
            <div className="ss-detail-price-card">
              <div className="ss-detail-price-top">
                <span>CASH PRICE</span>
                <div className="ss-detail-price-symbol">
                  <Banknote size={19} />
                </div>
              </div>

              <h2>{price || "Negotiable"}</h2>

              <p>
                This is the listed cash price. Other exchange
                methods may also be available.
              </p>

              <div className="ss-detail-price-divider" />

              <div className="ss-detail-price-options">
                <span>Available exchange options</span>

                {methods.map((method) => (
                  <div key={method}>
                    <CheckCircle2 size={16} />

                    {method === "direct_swap"
                      ? "Direct service swap"
                      : method === "skill_credits"
                        ? "Skill Credits"
                        : "Cash payment"}
                  </div>
                ))}
              </div>

              <div className="ss-detail-contact-actions">
                <ContactProviderButton
                  providerId={service.created_by}
                  serviceId={service.id}
                />

                <button type="button" disabled>
                  Propose an exchange
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="ss-detail-protection">
                <ShieldCheck size={21} />

                <div>
                  <strong>SwapGuard support</strong>
                  <span>
                    Documented agreements and dispute support
                    for platform exchanges.
                  </span>
                </div>
              </div>
            </div>

            <div className="ss-detail-provider-card">
              <span className="ss-detail-card-label">
                SERVICE PROVIDER
              </span>

              <div className="ss-detail-provider-profile">
                {provider?.avatar_url ? (
                  <img
                    src={provider.avatar_url}
                    alt={providerName}
                  />
                ) : (
                  <div className="ss-detail-provider-avatar">
                    <UserRound size={25} />
                  </div>
                )}

                <div>
                  <strong>{providerName}</strong>
                  <span>
                    {provider?.username
                      ? `@${provider.username}`
                      : "SkillSwap member"}
                  </span>
                </div>
              </div>

              {provider?.bio && (
                <p className="ss-detail-provider-bio">
                  {provider.bio}
                </p>
              )}

              {business && (
                <div className="ss-detail-business">
                  {business.logo_url ? (
                    <img src={business.logo_url} alt={business.name} />
                  ) : (
                    <div>
                      <BriefcaseBusiness size={17} />
                    </div>
                  )}

                  <div>
                    <span>PROVIDED BY</span>
                    <strong>{business.name}</strong>
                  </div>
                </div>
              )}

              <div className="ss-detail-provider-trust">
                <ShieldCheck size={17} />
                SkillSwap community member
              </div>
            </div>

            <div className="ss-detail-sidebar-note">
              <Sparkles size={17} />
              <p>
                <strong>Your skills. Your currency.</strong>
                <br />
                Find value in what you know and what you can do.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function ServiceDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<main style={{ padding: "40px" }}>Loading service details...</main>}>
      <ServiceDetailsContent params={params} />
    </Suspense>
  );
}