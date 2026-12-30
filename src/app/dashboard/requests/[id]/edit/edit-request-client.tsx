
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  FileText,
  Handshake,
  Wallet,
  MapPin,
  Monitor,
  Users,
  CircleDollarSign,
  ShieldCheck,
  Sparkles,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./edit-request.css";

export default function EditRequestClient({
  requestId,
}: {
  requestId: string;
}) {
  const supabase = createClient();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState<any[]>([]);

  const [form, setForm] = useState({
    title: "",
    category_id: "",
    description: "",
    delivery_mode: "both",
    accepted_exchange_methods: ["direct_swap", "skill_credits", "cash"],
    budget_min: "",
    budget_max: "",
    currency: "NGN",
    city: "",
    state: "",
    country: "Nigeria",
    radius_km: "",
  });

  useEffect(() => {
    async function loadRequest() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const [categoryResult, requestResult] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name")
          .eq("is_active", true)
          .order("sort_order"),

        supabase
          .from("service_requests")
          .select("*")
          .eq("id", requestId)
          .eq("created_by", user.id)
          .maybeSingle(),
      ]);

      if (categoryResult.error) {
        setError(categoryResult.error.message);
        setLoading(false);
        return;
      }

      if (requestResult.error || !requestResult.data) {
        setError(
          "Request not found or you do not have permission to edit it."
        );
        setLoading(false);
        return;
      }

      const request = requestResult.data;

      setCategories(categoryResult.data || []);

      setForm({
        title: request.title || "",
        category_id: request.category_id || "",
        description: request.description || "",
        delivery_mode: request.delivery_mode || "both",
        accepted_exchange_methods:
          request.accepted_exchange_methods || [],
        budget_min:
          request.budget_min != null ? String(request.budget_min) : "",
        budget_max:
          request.budget_max != null ? String(request.budget_max) : "",
        currency: request.currency || "NGN",
        city: request.city || "",
        state: request.state || "",
        country: request.country || "Nigeria",
        radius_km:
          request.radius_km != null ? String(request.radius_km) : "",
      });

      setLoading(false);
    }

    loadRequest();
  }, [requestId, router]);

  function updateField(name: string, value: string) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function toggleMethod(method: string) {
    setForm((current) => ({
      ...current,
      accepted_exchange_methods:
        current.accepted_exchange_methods.includes(method)
          ? current.accepted_exchange_methods.filter(
              (item) => item !== method
            )
          : [...current.accepted_exchange_methods, method],
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.category_id ||
      !form.description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.accepted_exchange_methods.length === 0) {
      setError("Select at least one accepted exchange method.");
      return;
    }

    const min = form.budget_min === "" ? null : Number(form.budget_min);
    const max = form.budget_max === "" ? null : Number(form.budget_max);
    const radius =
      form.radius_km === "" ? null : Number(form.radius_km);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0)) ||
      (radius !== null && (!Number.isFinite(radius) || radius < 0))
    ) {
      setError("Budget and radius must be valid non-negative numbers.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setError("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/login");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("service_requests")
      .update({
        title: form.title.trim(),
        category_id: form.category_id,
        description: form.description.trim(),
        delivery_mode: form.delivery_mode,
        accepted_exchange_methods: form.accepted_exchange_methods,
        budget_min: min,
        budget_max: max,
        currency: form.currency,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        country: form.country.trim() || null,
        radius_km: radius,
      })
      .eq("id", requestId)
      .eq("created_by", user.id);

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.push("/dashboard/requests");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="ss-edit-request-page">
        <div className="ss-edit-request-loading">
          <div className="ss-edit-request-spinner" />
          <span>Loading your request...</span>
        </div>
      </main>
    );
  }

  if (error && !form.title) {
    return (
      <main className="ss-edit-request-page">
        <div className="ss-edit-request-container">
          <div className="ss-edit-request-error-card">
            <ShieldCheck size={28} />
            <h2>Unable to load request</h2>
            <p>{error}</p>
            <Link href="/dashboard/requests">
              Back to my requests
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const exchangeOptions = [
    {
      value: "direct_swap",
      label: "Direct service swap",
      description: "Exchange your skill for another person's service.",
      icon: Handshake,
    },
    {
      value: "skill_credits",
      label: "Skill Credits",
      description: "Use SkillSwap credits as exchange value.",
      icon: Wallet,
    },
    {
      value: "cash",
      label: "Cash payment",
      description: "Accept an agreed payment for the service.",
      icon: CircleDollarSign,
    },
  ];

  return (
    <main className="ss-edit-request-page">
      <div className="ss-edit-request-container">
        <Link
          href="/dashboard/requests"
          className="ss-edit-request-back"
        >
          <ArrowLeft size={17} />
          Back to my requests
        </Link>

        <header className="ss-edit-request-hero">
          <div className="ss-edit-request-hero-content">
            <div className="ss-edit-request-eyebrow">
              <span />
              YOUR SKILLSWAP WORKSPACE
            </div>

            <h1>Edit your request<span>.</span></h1>

            <p>
              Refine what you need, update your exchange preferences,
              and make sure your request reflects what you're looking for.
            </p>

            <div className="ss-edit-request-hero-note">
              <ShieldCheck size={17} />
              <span>Your request stays connected to your account.</span>
            </div>
          </div>

          <div className="ss-edit-request-hero-art">
            <div className="ss-edit-request-art-ring ss-edit-request-art-ring-one" />
            <div className="ss-edit-request-art-ring ss-edit-request-art-ring-two" />

            <div className="ss-edit-request-art-icon">
              <FileText size={47} strokeWidth={1.5} />
              <div className="ss-edit-request-art-check">
                <Check size={17} />
              </div>
            </div>

            <div className="ss-edit-request-art-tag">
              <Sparkles size={15} />
              Make your next exchange count
            </div>
          </div>
        </header>

        <div className="ss-edit-request-layout">
          <form
            className="ss-edit-request-form"
            onSubmit={handleSubmit}
          >
            {error && (
              <div className="ss-edit-request-error">
                <ShieldCheck size={19} />
                <span>{error}</span>
              </div>
            )}

            <section className="ss-edit-request-card">
              <div className="ss-edit-request-card-heading">
                <div className="ss-edit-request-heading-icon">
                  <FileText size={20} />
                </div>
                <div>
                  <span>REQUEST INFORMATION</span>
                  <h2>What are you looking for?</h2>
                  <p>Describe the service you need and what matters to you.</p>
                </div>
              </div>

              <div className="ss-edit-request-field">
                <label htmlFor="request-title">
                  Request title <span>*</span>
                </label>
                <input
                  id="request-title"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. I need a professional logo designer"
                  required
                />
              </div>

              <div className="ss-edit-request-field">
                <label htmlFor="request-category">
                  Service category <span>*</span>
                </label>
                <select
                  id="request-category"
                  value={form.category_id}
                  onChange={(e) => updateField("category_id", e.target.value)}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ss-edit-request-field">
                <label htmlFor="request-description">
                  Describe what you need <span>*</span>
                </label>
                <textarea
                  id="request-description"
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  rows={6}
                  placeholder="Describe the service, requirements, expectations and anything a potential provider should know..."
                  required
                />
                <div className="ss-edit-request-field-footnote">
                  <ShieldCheck size={14} />
                  Clear requirements help both parties agree on expectations.
                </div>
              </div>
            </section>

            <section className="ss-edit-request-card">
              <div className="ss-edit-request-card-heading">
                <div className="ss-edit-request-heading-icon">
                  <Handshake size={20} />
                </div>
                <div>
                  <span>EXCHANGE PREFERENCES</span>
                  <h2>How would you like to exchange?</h2>
                  <p>Select every exchange method you are open to.</p>
                </div>
              </div>

              <div className="ss-edit-request-exchange-options">
                {exchangeOptions.map((option) => {
                  const Icon = option.icon;
                  const selected =
                    form.accepted_exchange_methods.includes(option.value);

                  return (
                    <button
                      type="button"
                      key={option.value}
                      className={`ss-edit-request-exchange-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() => toggleMethod(option.value)}
                      aria-pressed={selected}
                    >
                      <div className="ss-edit-request-exchange-icon">
                        <Icon size={23} />
                      </div>

                      <div className="ss-edit-request-exchange-copy">
                        <strong>{option.label}</strong>
                        <span>{option.description}</span>
                      </div>

                      <div className="ss-edit-request-exchange-check">
                        {selected && <Check size={15} />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="ss-edit-request-selection-note">
                <ShieldCheck size={15} />
                Choose at least one method to continue.
              </p>
            </section>

            <section className="ss-edit-request-card">
              <div className="ss-edit-request-card-heading">
                <div className="ss-edit-request-heading-icon">
                  <Monitor size={20} />
                </div>
                <div>
                  <span>DELIVERY PREFERENCES</span>
                  <h2>Where should the service happen?</h2>
                  <p>Choose the type of service delivery you prefer.</p>
                </div>
              </div>

              <div className="ss-edit-request-delivery-options">
                {[
                  {
                    value: "online",
                    label: "Online",
                    description: "Remote and digital delivery",
                    icon: Monitor,
                  },
                  {
                    value: "in_person",
                    label: "In person",
                    description: "Physical, face-to-face service",
                    icon: Users,
                  },
                  {
                    value: "both",
                    label: "Both",
                    description: "Flexible delivery options",
                    icon: Handshake,
                  },
                ].map((option) => {
                  const Icon = option.icon;
                  const selected = form.delivery_mode === option.value;

                  return (
                    <button
                      type="button"
                      key={option.value}
                      className={`ss-edit-request-delivery-option ${
                        selected ? "selected" : ""
                      }`}
                      onClick={() => updateField("delivery_mode", option.value)}
                      aria-pressed={selected}
                    >
                      <Icon size={23} />
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                      {selected && (
                        <div className="ss-edit-request-delivery-check">
                          <Check size={13} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="ss-edit-request-card">
              <div className="ss-edit-request-card-heading">
                <div className="ss-edit-request-heading-icon">
                  <Wallet size={20} />
                </div>
                <div>
                  <span>BUDGET & LOCATION</span>
                  <h2>Set your preferences</h2>
                  <p>These details help providers understand your request.</p>
                </div>
              </div>

              <div className="ss-edit-request-field">
                <label>Budget range <span className="optional">(optional)</span></label>

                <div className="ss-edit-request-budget-grid">
                  <select
                    aria-label="Currency"
                    value={form.currency}
                    onChange={(e) => updateField("currency", e.target.value)}
                  >
                    <option value="NGN">NGN ₦</option>
                    <option value="USD">USD $</option>
                    <option value="GBP">GBP £</option>
                    <option value="EUR">EUR €</option>
                  </select>

                  <input
                    type="number"
                    min="0"
                    aria-label="Minimum budget"
                    value={form.budget_min}
                    onChange={(e) => updateField("budget_min", e.target.value)}
                    placeholder="Minimum"
                  />

                  <input
                    type="number"
                    min="0"
                    aria-label="Maximum budget"
                    value={form.budget_max}
                    onChange={(e) => updateField("budget_max", e.target.value)}
                    placeholder="Maximum"
                  />
                </div>

                <p className="ss-edit-request-hint">
                  Leave both amounts empty if your budget is negotiable.
                </p>
              </div>

              <div className="ss-edit-request-location-heading">
                <MapPin size={18} />
                <strong>Location preferences</strong>
              </div>

              <div className="ss-edit-request-location-grid">
                <div className="ss-edit-request-field">
                  <label htmlFor="request-city">City</label>
                  <input
                    id="request-city"
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Your city"
                  />
                </div>

                <div className="ss-edit-request-field">
                  <label htmlFor="request-state">State</label>
                  <input
                    id="request-state"
                    value={form.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="Your state"
                  />
                </div>

                <div className="ss-edit-request-field">
                  <label htmlFor="request-country">Country</label>
                  <input
                    id="request-country"
                    value={form.country}
                    onChange={(e) => updateField("country", e.target.value)}
                    placeholder="Your country"
                  />
                </div>

                <div className="ss-edit-request-field">
                  <label htmlFor="request-radius">
                    Service radius <span className="optional">(km)</span>
                  </label>
                  <input
                    id="request-radius"
                    type="number"
                    min="0"
                    value={form.radius_km}
                    onChange={(e) => updateField("radius_km", e.target.value)}
                    placeholder="e.g. 20"
                  />
                </div>
              </div>
            </section>

            <div className="ss-edit-request-submit-bar">
              <Link
                href="/dashboard/requests"
                className="ss-edit-request-cancel"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="ss-edit-request-submit"
                disabled={saving}
              >
                <Save size={18} />
                {saving ? "Saving changes..." : "Save changes"}
              </button>
            </div>
          </form>

          <aside className="ss-edit-request-sidebar">
            <div className="ss-edit-request-sidebar-card">
              <div className="ss-edit-request-sidebar-icon">
                <Sparkles size={23} />
              </div>
              <h3>Make your request stand out</h3>
              <p>
                Specific details help people understand exactly what
                you need and whether they can deliver it.
              </p>

              <div className="ss-edit-request-tip">
                <Check size={16} />
                <span>Describe your expected outcome</span>
              </div>

              <div className="ss-edit-request-tip">
                <Check size={16} />
                <span>Choose exchange methods you're comfortable with</span>
              </div>

              <div className="ss-edit-request-tip">
                <Check size={16} />
                <span>Set a realistic budget if applicable</span>
              </div>
            </div>

            <div className="ss-edit-request-swapguard">
              <ShieldCheck size={23} />
              <div>
                <strong>SwapGuard</strong>
                <p>
                  Once an exchange is agreed, document terms and
                  deliverables together before work begins.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
