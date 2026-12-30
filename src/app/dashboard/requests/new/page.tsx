
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
};

export default function NewServiceRequestPage() {
  const supabase = createClient();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
    radius_km: "10",
  });

  useEffect(() => {
    async function loadCategories() {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("sort_order");

      if (error) setError(error.message);
      else setCategories(data ?? []);

      setLoading(false);
    }

    loadCategories();
  }, []);

  function updateField(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function toggleMethod(method: string) {
    setForm((prev) => ({
      ...prev,
      accepted_exchange_methods: prev.accepted_exchange_methods.includes(method)
        ? prev.accepted_exchange_methods.filter((item) => item !== method)
        : [...prev.accepted_exchange_methods, method],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.accepted_exchange_methods.length) {
      setError("Select at least one accepted exchange method.");
      return;
    }

    if (!form.title.trim() || !form.category_id || !form.description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    const min = form.budget_min ? Number(form.budget_min) : null;
    const max = form.budget_max ? Number(form.budget_max) : null;

    if ((min !== null && min < 0) || (max !== null && max < 0)) {
      setError("Budget cannot be negative.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setError("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    if (
      form.accepted_exchange_methods.includes("cash") &&
      min === null &&
      max === null
    ) {
      // A cash budget is optional; users may negotiate.
    }

    setSaving(true);

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { error: insertError } = await supabase
      .from("service_requests")
      .insert({
        created_by: authData.user.id,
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
        radius_km: form.delivery_mode === "online" ? null : Number(form.radius_km),
        status: "open",
      });

    if (insertError) {
      setError(insertError.message);
      setSaving(false);
      return;
    }

    router.push("/dashboard/requests");
    router.refresh();
  }

  if (loading) {
    return <main className="request-page"><p>Loading categories...</p></main>;
  }

  return (
    <main className="request-page">
      <div className="request-container">
        <Link href="/dashboard" className="request-back">
          <ArrowLeft size={17} /> Back to dashboard
        </Link>

        <div className="request-heading">
          <span className="request-eyebrow">FIND THE RIGHT SKILL</span>
          <h1>What do you need help with?</h1>
          <p>
            Describe the service you need. Let skilled people discover your
            request and propose how they can help.
          </p>
        </div>

        <form className="request-form" onSubmit={handleSubmit}>
          <div className="request-section">
            <h2>Request details</h2>
            <p>Give people a clear idea of what you're looking for.</p>

            <label>Request title *</label>
            <input
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. I need a professional logo designer"
              maxLength={100}
              required
            />

            <label>Category *</label>
            <select
              value={form.category_id}
              onChange={(e) => updateField("category_id", e.target.value)}
              required
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <label>Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Explain exactly what you need, your expectations and any important details..."
              rows={6}
              maxLength={3000}
              required
            />
          </div>

          <div className="request-section">
            <h2>How would you like to receive the service?</h2>

            <div className="request-choice-grid">
              {[
                { value: "online", title: "Online", desc: "Delivered remotely" },
                { value: "in_person", title: "In person", desc: "Meet or work physically" },
                { value: "both", title: "Either", desc: "I'm open to both" },
              ].map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`request-choice ${form.delivery_mode === option.value ? "active" : ""}`}
                  onClick={() => updateField("delivery_mode", option.value)}
                >
                  <strong>{option.title}</strong>
                  <span>{option.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="request-section">
            <h2>What are you willing to exchange?</h2>
            <p>Select every option you're comfortable with.</p>

            <div className="request-methods">
              {[
                { value: "direct_swap", title: "Skill for skill", desc: "Exchange your service for another service." },
                { value: "skill_credits", title: "Skill Credits", desc: "Use platform credits to get the service." },
                { value: "cash", title: "Cash", desc: "Pay for the service." },
              ].map((method) => (
                <label className="request-method" key={method.value}>
                  <input
                    type="checkbox"
                    checked={form.accepted_exchange_methods.includes(method.value)}
                    onChange={() => toggleMethod(method.value)}
                  />
                  <span>
                    <strong>{method.title}</strong>
                    <small>{method.desc}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="request-section">
            <h2>Budget (optional)</h2>
            <p>Set a range if you're considering cash offers.</p>

            <div className="request-two-columns">
              <div>
                <label>Minimum budget</label>
                <input
                  type="number"
                  min="0"
                  value={form.budget_min}
                  onChange={(e) => updateField("budget_min", e.target.value)}
                  placeholder="e.g. 20000"
                />
              </div>
              <div>
                <label>Maximum budget</label>
                <input
                  type="number"
                  min="0"
                  value={form.budget_max}
                  onChange={(e) => updateField("budget_max", e.target.value)}
                  placeholder="e.g. 50000"
                />
              </div>
            </div>

            <label>Currency</label>
            <select
              value={form.currency}
              onChange={(e) => updateField("currency", e.target.value)}
            >
              <option value="NGN">Nigerian Naira (NGN)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="GBP">British Pound (GBP)</option>
              <option value="EUR">Euro (EUR)</option>
            </select>
          </div>

          {form.delivery_mode !== "online" && (
            <div className="request-section">
              <h2>Location</h2>
              <p>Help nearby service providers discover your request.</p>

              <div className="request-two-columns">
                <div>
                  <label>City</label>
                  <input
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="e.g. Ikeja"
                  />
                </div>
                <div>
                  <label>State</label>
                  <input
                    value={form.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    placeholder="e.g. Lagos"
                  />
                </div>
              </div>

              <label>Country</label>
              <input
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
              />

              <label>Preferred service radius</label>
              <select
                value={form.radius_km}
                onChange={(e) => updateField("radius_km", e.target.value)}
              >
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </div>
          )}

          {error && <div className="request-error">{error}</div>}

          <div className="request-submit-area">
            <p>You can manage or close this request from your dashboard.</p>
            <button type="submit" disabled={saving}>
              <Send size={17} />
              {saving ? "Publishing request..." : "Publish request"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
