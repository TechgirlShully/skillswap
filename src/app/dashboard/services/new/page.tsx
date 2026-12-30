
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  LoaderCircle,
  Monitor,
  MapPin,
  Repeat2,
  Coins,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./new-service.css";

type Category = {
  id: string;
  name: string;
};

const deliveryOptions = [
  {
    value: "online",
    title: "Online",
    description: "Delivered remotely, anywhere.",
    icon: Monitor,
  },
  {
    value: "in_person",
    title: "In person",
    description: "Delivered at a physical location.",
    icon: MapPin,
  },
  {
    value: "both",
    title: "Both",
    description: "Available online and in person.",
    icon: Sparkles,
  },
];

export default function NewServicePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  const [form, setForm] = useState({
    title: "",
    category_id: "",
    description: "",
    delivery_mode: "online",
    exchange_methods: ["direct_swap", "skill_credits", "cash"],
    cash_price: "",
    currency: "NGN",
    location_city: "",
    location_state: "",
    service_radius_km: "",
    availability_notes: "",
  });

  useEffect(() => {
    async function loadCategories() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order");

      if (error) {
        setMessage(error.message);
        setMessageType("error");
      } else {
        setCategories(data || []);
      }

      setLoading(false);
    }

    loadCategories();
  }, [router, supabase]);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function toggleMethod(method: string) {
    setForm((previous) => ({
      ...previous,
      exchange_methods: previous.exchange_methods.includes(method)
        ? previous.exchange_methods.filter((item) => item !== method)
        : [...previous.exchange_methods, method],
    }));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
    status: "draft" | "published"
  ) {
    e.preventDefault();
    setMessage("");

    if (!form.exchange_methods.length) {
      setMessage("Please select at least one exchange method.");
      setMessageType("error");
      return;
    }

    if (
      form.exchange_methods.includes("cash") &&
      (!form.cash_price || Number(form.cash_price) <= 0)
    ) {
      setMessage("Enter a valid cash price for this service.");
      setMessageType("error");
      return;
    }

    if (
      form.delivery_mode !== "online" &&
      (!form.location_city.trim() || !form.location_state.trim())
    ) {
      setMessage("Enter your city and state for in-person services.");
      setMessageType("error");
      return;
    }

    setSaving(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setMessage("Your session has expired. Please log in again.");
      setMessageType("error");
      setSaving(false);
      return;
    }

    const slugBase = form.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const slug = `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;

    const { data, error } = await supabase
      .from("services")
      .insert({
        created_by: user.id,
        category_id: form.category_id,
        title: form.title.trim(),
        slug,
        description: form.description.trim(),
        delivery_mode: form.delivery_mode,
        exchange_methods: form.exchange_methods,
        cash_price: form.exchange_methods.includes("cash")
          ? Number(form.cash_price)
          : null,
        currency: form.currency,
        location_city:
          form.delivery_mode !== "online"
            ? form.location_city.trim()
            : null,
        location_state:
          form.delivery_mode !== "online"
            ? form.location_state.trim()
            : null,
        service_radius_km:
          form.delivery_mode !== "online" && form.service_radius_km
            ? Number(form.service_radius_km)
            : null,
        availability_notes: form.availability_notes.trim() || null,
        status,
      })
      .select("id")
      .single();

    if (error) {
      setMessage(error.message);
      setMessageType("error");
      setSaving(false);
      return;
    }

    setSaving(false);

    router.push(
      status === "published"
        ? `/marketplace/${data.id}`
        : "/dashboard/services"
    );

    router.refresh();
  }

  function saveDraft() {
    const formElement = document.querySelector(
      ".ss-new-service-form"
    ) as HTMLFormElement | null;

    if (formElement && formElement.reportValidity()) {
      handleSubmit(
        { preventDefault: () => {} } as React.FormEvent<HTMLFormElement>,
        "draft"
      );
    }
  }

  if (loading) {
    return (
      <div className="ss-new-service-loading">
        <LoaderCircle size={28} className="ss-new-spinner" />
        <p>Preparing your service workspace...</p>
      </div>
    );
  }

  return (
    <main className="ss-new-service-page">
      <div className="ss-new-service-container">
        <Link href="/dashboard/services" className="ss-new-back">
          <ArrowLeft size={16} />
          My Services
        </Link>

        <section className="ss-new-hero">
          <div className="ss-new-hero-copy">
            <span className="ss-new-eyebrow">
              <BriefcaseBusiness size={15} />
              YOUR NEXT OPPORTUNITY
            </span>

            <h1>
              What can you
              <br />
              <span>bring to the table?</span>
            </h1>

            <p>
              Put your skills to work. Create a listing, choose how
              people can exchange with you, and let opportunities find you.
            </p>

            <div className="ss-new-hero-note">
              <CheckCircle2 size={16} />
              Your listing can be edited or paused anytime.
            </div>
          </div>

          <div className="ss-new-hero-art">
            <div className="ss-new-art-card">
              <div className="ss-new-art-icon">
                <BriefcaseBusiness size={29} />
              </div>
              <span>YOUR SKILL</span>
              <strong>Creates value.</strong>
              <div className="ss-new-art-line" />
              <div className="ss-new-art-bottom">
                <Sparkles size={16} />
                <span>SkillSwap marketplace</span>
              </div>
            </div>
            <div className="ss-new-art-orbit" />
            <div className="ss-new-art-plus">+</div>
          </div>
        </section>

        <div className="ss-new-layout">
          <form
            className="ss-new-service-form"
            onSubmit={(e) => handleSubmit(e, "published")}
          >
            <section className="ss-new-form-card">
              <div className="ss-new-section-heading">
                <span className="ss-new-step">01</span>
                <div>
                  <h2>Service information</h2>
                  <p>Make it clear what you offer and why it matters.</p>
                </div>
              </div>

              <div className="ss-new-fields">
                <label className="ss-new-field ss-new-field-full">
                  <span>Service title <b>*</b></span>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="e.g. Professional Logo Design"
                    maxLength={100}
                    required
                  />
                  <small>Give your service a clear, memorable name.</small>
                </label>

                <label className="ss-new-field ss-new-field-full">
                  <span>Category <b>*</b></span>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose the best category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="ss-new-field ss-new-field-full">
                  <span>Description <b>*</b></span>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your service, your experience, what is included, and what customers can expect..."
                    rows={6}
                    maxLength={3000}
                    required
                  />
                  <div className="ss-new-character-count">
                    <small>Be specific about what people will receive.</small>
                    <small>{form.description.length}/3000</small>
                  </div>
                </label>
              </div>
            </section>

            <section className="ss-new-form-card">
              <div className="ss-new-section-heading">
                <span className="ss-new-step">02</span>
                <div>
                  <h2>Delivery options</h2>
                  <p>Choose how your service reaches the customer.</p>
                </div>
              </div>

              <div className="ss-new-choice-grid">
                {deliveryOptions.map((option) => {
                  const Icon = option.icon;
                  const selected = form.delivery_mode === option.value;

                  return (
                    <button
                      type="button"
                      key={option.value}
                      className={`ss-new-choice ${selected ? "selected" : ""}`}
                      onClick={() =>
                        setForm((previous) => ({
                          ...previous,
                          delivery_mode: option.value,
                        }))
                      }
                    >
                      <span className="ss-new-choice-icon">
                        <Icon size={20} />
                      </span>
                      <strong>{option.title}</strong>
                      <small>{option.description}</small>
                      <span className="ss-new-choice-check">
                        {selected && <CheckCircle2 size={17} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {form.delivery_mode !== "online" && (
                <div className="ss-new-fields ss-new-location-fields">
                  <label className="ss-new-field">
                    <span>City <b>*</b></span>
                    <input
                      name="location_city"
                      value={form.location_city}
                      onChange={handleChange}
                      placeholder="e.g. Ikeja"
                      required
                    />
                  </label>

                  <label className="ss-new-field">
                    <span>State <b>*</b></span>
                    <input
                      name="location_state"
                      value={form.location_state}
                      onChange={handleChange}
                      placeholder="e.g. Lagos"
                      required
                    />
                  </label>

                  <label className="ss-new-field ss-new-field-full">
                    <span>Service radius (km)</span>
                    <input
                      type="number"
                      name="service_radius_km"
                      value={form.service_radius_km}
                      onChange={handleChange}
                      placeholder="e.g. 15"
                      min="1"
                      max="500"
                    />
                    <small>How far are you willing to travel to deliver?</small>
                  </label>
                </div>
              )}
            </section>

            <section className="ss-new-form-card">
              <div className="ss-new-section-heading">
                <span className="ss-new-step">03</span>
                <div>
                  <h2>Exchange methods</h2>
                  <p>Choose the ways people can access your service.</p>
                </div>
              </div>

              <div className="ss-new-method-grid">
                <label
                  className={`ss-new-method ${
                    form.exchange_methods.includes("direct_swap")
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.exchange_methods.includes("direct_swap")}
                    onChange={() => toggleMethod("direct_swap")}
                  />
                  <span className="ss-new-method-icon swap">
                    <Repeat2 size={21} />
                  </span>
                  <span className="ss-new-method-copy">
                    <strong>Direct swap</strong>
                    <small>Exchange your service for another skill.</small>
                  </span>
                  <span className="ss-new-method-check">
                    {form.exchange_methods.includes("direct_swap") && (
                      <CheckCircle2 size={18} />
                    )}
                  </span>
                </label>

                <label
                  className={`ss-new-method ${
                    form.exchange_methods.includes("skill_credits")
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.exchange_methods.includes("skill_credits")}
                    onChange={() => toggleMethod("skill_credits")}
                  />
                  <span className="ss-new-method-icon credits">
                    <Sparkles size={21} />
                  </span>
                  <span className="ss-new-method-copy">
                    <strong>Skill Credits</strong>
                    <small>Accept SkillSwap platform credits.</small>
                  </span>
                  <span className="ss-new-method-check">
                    {form.exchange_methods.includes("skill_credits") && (
                      <CheckCircle2 size={18} />
                    )}
                  </span>
                </label>

                <label
                  className={`ss-new-method ${
                    form.exchange_methods.includes("cash") ? "selected" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.exchange_methods.includes("cash")}
                    onChange={() => toggleMethod("cash")}
                  />
                  <span className="ss-new-method-icon cash">
                    <Coins size={21} />
                  </span>
                  <span className="ss-new-method-copy">
                    <strong>Cash payment</strong>
                    <small>Offer your service for a set cash price.</small>
                  </span>
                  <span className="ss-new-method-check">
                    {form.exchange_methods.includes("cash") && (
                      <CheckCircle2 size={18} />
                    )}
                  </span>
                </label>
              </div>

              {form.exchange_methods.includes("cash") && (
                <div className="ss-new-fields ss-new-price-fields">
                  <label className="ss-new-field">
                    <span>Cash price <b>*</b></span>
                    <input
                      type="number"
                      name="cash_price"
                      value={form.cash_price}
                      onChange={handleChange}
                      placeholder="e.g. 25000"
                      min="1"
                      required
                    />
                  </label>

                  <label className="ss-new-field">
                    <span>Currency</span>
                    <select
                      name="currency"
                      value={form.currency}
                      onChange={handleChange}
                    >
                      <option value="NGN">NGN — Nigerian Naira</option>
                      <option value="USD">USD — US Dollar</option>
                      <option value="GBP">GBP — British Pound</option>
                      <option value="EUR">EUR — Euro</option>
                    </select>
                  </label>
                </div>
              )}
            </section>

            <section className="ss-new-form-card">
              <div className="ss-new-section-heading">
                <span className="ss-new-step">04</span>
                <div>
                  <h2>Availability</h2>
                  <p>Set expectations before people contact you.</p>
                </div>
              </div>

              <label className="ss-new-field ss-new-field-full">
                <span>Availability notes</span>
                <textarea
                  name="availability_notes"
                  value={form.availability_notes}
                  onChange={handleChange}
                  placeholder="e.g. Available weekdays, appointments required, usually responds within 24 hours..."
                  rows={4}
                  maxLength={1000}
                />
                <small>Share any schedule or response-time information.</small>
              </label>
            </section>

            {message && (
              <div className={`ss-new-message ${messageType}`} role="alert">
                {message}
              </div>
            )}

            <div className="ss-new-submit-panel">
              <div className="ss-new-submit-note">
                <CheckCircle2 size={17} />
                <span>
                  <strong>Ready when you are.</strong>
                  <small>You can manage this listing anytime.</small>
                </span>
              </div>

              <div className="ss-new-submit-actions">
                <button
                  type="button"
                  className="ss-new-draft-button"
                  disabled={saving}
                  onClick={saveDraft}
                >
                  Save as draft
                </button>

                <button
                  type="submit"
                  className="ss-new-publish-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={18} className="ss-new-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Publish service
                      <ArrowUpRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          <aside className="ss-new-sidebar">
            <div className="ss-new-sidebar-card ss-new-tips-card">
              <span className="ss-new-sidebar-icon">
                <Sparkles size={20} />
              </span>
              <h3>Make your skills stand out</h3>
              <p>Strong listings help the right people understand your value.</p>

              <div className="ss-new-tip">
                <span>01</span>
                <div>
                  <strong>Be specific</strong>
                  <small>Explain exactly what you deliver.</small>
                </div>
              </div>

              <div className="ss-new-tip">
                <span>02</span>
                <div>
                  <strong>Set clear expectations</strong>
                  <small>Describe your availability and process.</small>
                </div>
              </div>

              <div className="ss-new-tip">
                <span>03</span>
                <div>
                  <strong>Offer flexibility</strong>
                  <small>Multiple exchange methods can open more doors.</small>
                </div>
              </div>
            </div>

            <div className="ss-new-sidebar-card ss-new-guard-card">
              <div className="ss-new-guard-mark">
                <CheckCircle2 size={20} />
              </div>
              <h3>Exchange with clarity</h3>
              <p>
                Agree on the work, deliverables, deadlines, and terms
                before starting an exchange.
              </p>
              <span>SkillSwap · SwapGuard</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
