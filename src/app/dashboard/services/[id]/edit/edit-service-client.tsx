
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  Save,
  Sparkles,
  MapPin,
  Monitor,
  Repeat2,
  Coins,
  Banknote,
  PencilLine,
  Info,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import "./edit-service.css";

type Category = {
  id: string;
  name: string;
};

type ServiceForm = {
  title: string;
  category_id: string;
  description: string;
  delivery_mode: string;
  exchange_methods: string[];
  cash_price: string;
  location_city: string;
  location_state: string;
  location_country: string;
  availability_notes: string;
};

const initialForm: ServiceForm = {
  title: "",
  category_id: "",
  description: "",
  delivery_mode: "online",
  exchange_methods: ["direct_swap", "skill_credits", "cash"],
  cash_price: "",
  location_city: "",
  location_state: "",
  location_country: "Nigeria",
  availability_notes: "",
};

export default function EditServicePage({
  serviceId,
}: {
  serviceId: string;
}) {
  const router = useRouter();

  const [form, setForm] = useState<ServiceForm>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadService() {
      const supabase = createClient();

      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        router.replace("/login");
        return;
      }

      const [
        { data: service, error: serviceError },
        { data: categoryData },
      ] = await Promise.all([
        supabase
          .from("services")
          .select("*")
          .eq("id", serviceId)
          .eq("created_by", authData.user.id)
          .maybeSingle(),

        supabase
          .from("categories")
          .select("id, name")
          .eq("is_active", true)
          .order("sort_order"),
      ]);

      if (serviceError || !service) {
        setError(
          serviceError?.message ||
            "Service not found or you do not have permission to edit it."
        );
        setLoading(false);
        return;
      }

      setCategories(categoryData ?? []);

      setForm({
        title: service.title ?? "",
        category_id: service.category_id ?? "",
        description: service.description ?? "",
        delivery_mode: service.delivery_mode ?? "online",
        exchange_methods: service.exchange_methods ?? [],
        cash_price:
          service.cash_price !== null
            ? String(service.cash_price)
            : "",
        location_city: service.location_city ?? "",
        location_state: service.location_state ?? "",
        location_country: service.location_country ?? "Nigeria",
        availability_notes: service.availability_notes ?? "",
      });

      setLoading(false);
    }

    loadService();
  }, [serviceId, router]);

  function updateField(field: keyof ServiceForm, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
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

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!form.exchange_methods.length) {
      setError("Please select at least one exchange method.");
      return;
    }

    if (
      form.exchange_methods.includes("cash") &&
      (!form.cash_price || Number(form.cash_price) <= 0)
    ) {
      setError("Enter a valid cash price for this service.");
      return;
    }

    if (
      form.delivery_mode !== "online" &&
      (!form.location_city.trim() || !form.location_state.trim())
    ) {
      setError("Enter your city and state for in-person services.");
      return;
    }

    setSaving(true);

    const supabase = createClient();

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setError("Your session has expired. Please log in again.");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("services")
      .update({
        title: form.title.trim(),
        category_id: form.category_id,
        description: form.description.trim(),
        delivery_mode: form.delivery_mode,
        exchange_methods: form.exchange_methods,
        cash_price: form.exchange_methods.includes("cash")
          ? Number(form.cash_price)
          : null,
        location_city:
          form.delivery_mode !== "online"
            ? form.location_city.trim()
            : null,
        location_state:
          form.delivery_mode !== "online"
            ? form.location_state.trim()
            : null,
        location_country:
          form.delivery_mode !== "online"
            ? form.location_country.trim()
            : null,
        availability_notes: form.availability_notes.trim() || null,
      })
      .eq("id", serviceId)
      .eq("created_by", authData.user.id);

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setSuccess(true);
    setSaving(false);

    setTimeout(() => {
      router.push("/dashboard/services");
      router.refresh();
    }, 1000);
  }

  if (loading) {
    return (
      <main className="ss-edit-loading">
        <div className="ss-edit-loading-icon">
          <LoaderCircle size={28} className="ss-edit-spin" />
        </div>
        <h2>Preparing your editor</h2>
        <p>Loading your service information...</p>
      </main>
    );
  }

  if (error && !form.title) {
    return (
      <main className="ss-edit-loading">
        <div className="ss-edit-loading-icon">
          <Info size={27} />
        </div>
        <h2>Unable to open this service</h2>
        <p>{error}</p>
        <Link href="/dashboard/services" className="ss-edit-primary-btn">
          <ArrowLeft size={17} />
          Return to My Services
        </Link>
      </main>
    );
  }

  return (
    <main className="ss-edit-page">
      <div className="ss-edit-container">
        <Link href="/dashboard/services" className="ss-edit-back">
          <ArrowLeft size={17} />
          <span>Back to My Services</span>
        </Link>

        <header className="ss-edit-hero">
          <div className="ss-edit-hero-copy">
            <div className="ss-edit-eyebrow">
              <PencilLine size={15} />
              LISTING MANAGEMENT
            </div>

            <h1>
              Make your
              <span> service shine.</span>
            </h1>

            <p>
              Refine your offer, update your availability, and make it easier
              for the right people to find and work with you.
            </p>
          </div>

          <div className="ss-edit-hero-art">
            <div className="ss-edit-art-glow" />
            <div className="ss-edit-art-card">
              <div className="ss-edit-art-icon">
                <Sparkles size={25} />
              </div>
              <span>YOUR SKILLS</span>
              <strong>Worth sharing.</strong>
              <small>Worth exchanging.</small>
              <div className="ss-edit-art-line" />
              <div className="ss-edit-art-footer">
                <span>SKILLSWAP</span>
                <Repeat2 size={17} />
              </div>
            </div>
            <div className="ss-edit-art-orbit ss-edit-orbit-one" />
            <div className="ss-edit-art-orbit ss-edit-orbit-two" />
          </div>
        </header>

        <div className="ss-edit-layout">
          <form className="ss-edit-form" onSubmit={handleSave}>
            <section className="ss-edit-section">
              <div className="ss-edit-section-heading">
                <div className="ss-edit-section-icon">
                  <PencilLine size={19} />
                </div>
                <div>
                  <h2>Service details</h2>
                  <p>Make your offer clear, specific, and compelling.</p>
                </div>
                <span className="ss-edit-step">01</span>
              </div>

              <div className="ss-edit-fields">
                <div className="ss-edit-field">
                  <label htmlFor="service-title">Service title</label>
                  <input
                    id="service-title"
                    required
                    maxLength={100}
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="e.g. Professional Website Design"
                  />
                  <small>Choose a title that clearly describes what you offer.</small>
                </div>

                <div className="ss-edit-field">
                  <label htmlFor="service-category">Category</label>
                  <select
                    id="service-category"
                    required
                    value={form.category_id}
                    onChange={(e) =>
                      updateField("category_id", e.target.value)
                    }
                  >
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ss-edit-field">
                  <label htmlFor="service-description">Service description</label>
                  <textarea
                    id="service-description"
                    required
                    rows={6}
                    maxLength={3000}
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Describe your service, experience, deliverables and what clients can expect..."
                  />
                  <div className="ss-edit-character-count">
                    {form.description.length}/3000 characters
                  </div>
                </div>
              </div>
            </section>

            <section className="ss-edit-section">
              <div className="ss-edit-section-heading">
                <div className="ss-edit-section-icon">
                  <MapPin size={19} />
                </div>
                <div>
                  <h2>Delivery & location</h2>
                  <p>Let members know how they can receive your service.</p>
                </div>
                <span className="ss-edit-step">02</span>
              </div>

              <div className="ss-edit-field">
                <label>How do you deliver your service?</label>

                <div className="ss-edit-delivery-options">
                  {[
                    {
                      value: "online",
                      label: "Online",
                      description: "Remote or digital delivery",
                      icon: <Monitor size={20} />,
                    },
                    {
                      value: "in_person",
                      label: "In-person",
                      description: "Face-to-face service",
                      icon: <MapPin size={20} />,
                    },
                    {
                      value: "both",
                      label: "Both",
                      description: "Online and in-person",
                      icon: <Repeat2 size={20} />,
                    },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={
                        form.delivery_mode === option.value
                          ? "ss-edit-delivery-card selected"
                          : "ss-edit-delivery-card"
                      }
                      onClick={() =>
                        updateField("delivery_mode", option.value)
                      }
                    >
                      <span className="ss-edit-delivery-icon">
                        {option.icon}
                      </span>
                      <strong>{option.label}</strong>
                      <small>{option.description}</small>
                      {form.delivery_mode === option.value && (
                        <CheckCircle2
                          size={17}
                          className="ss-edit-delivery-check"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {form.delivery_mode !== "online" && (
                <div className="ss-edit-location-panel">
                  <div className="ss-edit-location-title">
                    <MapPin size={17} />
                    <span>Service location</span>
                  </div>

                  <div className="ss-edit-location-grid">
                    <div className="ss-edit-field">
                      <label htmlFor="service-city">City</label>
                      <input
                        id="service-city"
                        required
                        value={form.location_city}
                        onChange={(e) =>
                          updateField("location_city", e.target.value)
                        }
                        placeholder="e.g. Ikeja"
                      />
                    </div>

                    <div className="ss-edit-field">
                      <label htmlFor="service-state">State</label>
                      <input
                        id="service-state"
                        required
                        value={form.location_state}
                        onChange={(e) =>
                          updateField("location_state", e.target.value)
                        }
                        placeholder="e.g. Lagos"
                      />
                    </div>

                    <div className="ss-edit-field">
                      <label htmlFor="service-country">Country</label>
                      <input
                        id="service-country"
                        value={form.location_country}
                        onChange={(e) =>
                          updateField("location_country", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="ss-edit-field">
                <label htmlFor="service-availability">
                  Availability & additional information
                </label>
                <textarea
                  id="service-availability"
                  rows={3}
                  value={form.availability_notes}
                  onChange={(e) =>
                    updateField("availability_notes", e.target.value)
                  }
                  placeholder="When are you available? Include any important conditions or requirements..."
                />
              </div>
            </section>

            <section className="ss-edit-section">
              <div className="ss-edit-section-heading">
                <div className="ss-edit-section-icon">
                  <Coins size={19} />
                </div>
                <div>
                  <h2>Exchange preferences</h2>
                  <p>Choose how you are willing to receive value.</p>
                </div>
                <span className="ss-edit-step">03</span>
              </div>

              <div className="ss-edit-method-options">
                {[
                  {
                    value: "direct_swap",
                    label: "Direct service swap",
                    description:
                      "Exchange your service for another member's skills.",
                    icon: <Repeat2 size={20} />,
                  },
                  {
                    value: "skill_credits",
                    label: "Skill Credits",
                    description:
                      "Receive platform credits to use for other services.",
                    icon: <Coins size={20} />,
                  },
                  {
                    value: "cash",
                    label: "Cash payment",
                    description:
                      "Receive money for your service.",
                    icon: <Banknote size={20} />,
                  },
                ].map((method) => {
                  const selected = form.exchange_methods.includes(
                    method.value
                  );

                  return (
                    <label
                      key={method.value}
                      className={
                        selected
                          ? "ss-edit-method-card selected"
                          : "ss-edit-method-card"
                      }
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleMethod(method.value)}
                      />

                      <span className="ss-edit-method-icon">
                        {method.icon}
                      </span>

                      <span className="ss-edit-method-copy">
                        <strong>{method.label}</strong>
                        <small>{method.description}</small>
                      </span>

                      <span className="ss-edit-method-check">
                        {selected && <CheckCircle2 size={19} />}
                      </span>
                    </label>
                  );
                })}
              </div>

              {form.exchange_methods.includes("cash") && (
                <div className="ss-edit-price-panel">
                  <div className="ss-edit-price-heading">
                    <Banknote size={18} />
                    <span>Cash price</span>
                  </div>

                  <label htmlFor="service-price">Amount in NGN (₦)</label>
                  <div className="ss-edit-price-input">
                    <span>₦</span>
                    <input
                      id="service-price"
                      type="number"
                      min="1"
                      required
                      value={form.cash_price}
                      onChange={(e) =>
                        updateField("cash_price", e.target.value)
                      }
                      placeholder="e.g. 50000"
                    />
                  </div>
                  <small>
                    Set a fair price for your service. Members can still
                    negotiate exchange terms where available.
                  </small>
                </div>
              )}
            </section>

            {error && (
              <div className="ss-edit-alert ss-edit-alert-error">
                <Info size={18} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="ss-edit-alert ss-edit-alert-success">
                <CheckCircle2 size={19} />
                <span>Your service has been updated successfully!</span>
              </div>
            )}

            <div className="ss-edit-form-footer">
              <Link
                href="/dashboard/services"
                className="ss-edit-cancel-btn"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="ss-edit-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle size={18} className="ss-edit-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving changes..." : "Save changes"}
              </button>
            </div>
          </form>

          <aside className="ss-edit-sidebar">
            <div className="ss-edit-tip-card">
              <div className="ss-edit-tip-icon">
                <Sparkles size={21} />
              </div>
              <span className="ss-edit-tip-label">LISTING TIP</span>
              <h3>Clarity attracts the right people.</h3>
              <p>
                A clear description, realistic price, and specific
                availability help members understand your offer and start
                better conversations.
              </p>
              <div className="ss-edit-tip-divider" />
              <div className="ss-edit-tip-bottom">
                <span>Your Skills.</span>
                <strong>Your Currency.</strong>
              </div>
            </div>

            <div className="ss-edit-checklist-card">
              <h3>Before you save</h3>
              <p>Give your listing a quick review.</p>

              <div className="ss-edit-checklist-item">
                <CheckCircle2 size={17} />
                <span>Clear service title</span>
              </div>
              <div className="ss-edit-checklist-item">
                <CheckCircle2 size={17} />
                <span>Accurate description</span>
              </div>
              <div className="ss-edit-checklist-item">
                <CheckCircle2 size={17} />
                <span>Delivery method selected</span>
              </div>
              <div className="ss-edit-checklist-item">
                <CheckCircle2 size={17} />
                <span>Exchange preferences updated</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
