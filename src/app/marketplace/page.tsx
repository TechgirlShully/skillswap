"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  MapPin,
  RefreshCw,
  Coins,
  Banknote,
  BriefcaseBusiness,
  LoaderCircle,
  Sparkles,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Service = {
  id: string;
  created_by: string;
  title: string;
  description: string;
  delivery_mode: string;
  exchange_methods: string[];
  cash_price: number | null;
  currency: string | null;
  location_city: string | null;
  location_state: string | null;
  category_id: string;
  category?: Category;
  provider_name?: string;
  username?: string;
};

export default function MarketplacePage() {
  const supabase = createClient();

  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [deliveryFilter, setDeliveryFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMarketplace() {
      setLoading(true);
      setError("");

      const [categoryResult, serviceResult] = await Promise.all([
        supabase
          .from("categories")
          .select("id, name, slug")
          .eq("is_active", true)
          .order("sort_order"),

        supabase
          .from("services")
          .select(`
            id,
            created_by,
            title,
            description,
            delivery_mode,
            exchange_methods,
            cash_price,
            currency,
            location_city,
            location_state,
            category_id,
            categories (
              id,
              name,
              slug
            )
          `)
          .eq("status", "published")
          .order("created_at", { ascending: false }),
      ]);

      if (categoryResult.error) {
        setError(categoryResult.error.message);
        setLoading(false);
        return;
      }

      if (serviceResult.error) {
        setError(serviceResult.error.message);
        setLoading(false);
        return;
      }

      const categoryData = (categoryResult.data || []) as Category[];
      const serviceData = serviceResult.data || [];

      setCategories(categoryData);

      if (serviceData.length === 0) {
        setServices([]);
        setLoading(false);
        return;
      }

      const providerIds = [
        ...new Set(
          serviceData.map((service: any) => service.created_by)
        ),
      ];

      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, username")
        .in("id", providerIds);

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
        return;
      }

      const enrichedServices = serviceData.map((service: any) => {
        const provider = profiles?.find(
          (profile) => profile.id === service.created_by
        );

        return {
          ...service,
          category: Array.isArray(service.categories)
            ? service.categories[0]
            : service.categories,
          provider_name: provider?.full_name || "SkillSwap member",
          username: provider?.username || "",
        };
      });

      setServices(enrichedServices);
      setLoading(false);
    }

    loadMarketplace();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        service.title.toLowerCase().includes(searchText) ||
        service.description?.toLowerCase().includes(searchText) ||
        service.provider_name?.toLowerCase().includes(searchText) ||
        service.category?.name?.toLowerCase().includes(searchText);

      const matchesCategory =
        selectedCategory === "all" ||
        service.category_id === selectedCategory;

      const matchesDelivery =
        deliveryFilter === "all" ||
        service.delivery_mode === deliveryFilter ||
        service.delivery_mode === "both";

      const matchesMethod =
        methodFilter === "all" ||
        service.exchange_methods?.includes(methodFilter);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesDelivery &&
        matchesMethod
      );
    });
  }, [
    services,
    search,
    selectedCategory,
    deliveryFilter,
    methodFilter,
  ]);

  function formatPrice(service: Service) {
    if (service.cash_price == null) {
      return "Price on request";
    }

    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: service.currency || "NGN",
      maximumFractionDigits: 0,
    }).format(service.cash_price);
  }

  function clearFilters() {
    setSearch("");
    setSelectedCategory("all");
    setDeliveryFilter("all");
    setMethodFilter("all");
  }

  const hasActiveFilters =
    search.trim() !== "" ||
    selectedCategory !== "all" ||
    deliveryFilter !== "all" ||
    methodFilter !== "all";

  return (
    <main className="ss-marketplace">
      <section className="ss-market-hero">
        <div
          className="ss-market-hero-glow"
          aria-hidden="true"
        />

        <div className="ss-market-hero-inner">
          <div className="ss-market-hero-copy">
            <div className="ss-market-kicker">
              <span className="ss-market-kicker-dot" />
              THE SKILLSWAP MARKETPLACE
            </div>

            <h1>
              Find what you need.
              <span> Offer what you know.</span>
            </h1>

            <p>
              A marketplace where your talent has value.
              Discover services, connect with skilled people,
              and exchange value your way.
            </p>

            <form
              className="ss-market-search"
              onSubmit={(event) => {
                event.preventDefault();
                setSearch(search.trim());
              }}
            >
              <Search size={21} aria-hidden="true" />

              <input
                type="search"
                placeholder="Search a skill, service or provider"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                aria-label="Search marketplace"
              />

              {search && (
                <button
                  className="ss-market-search-clear"
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <X size={17} />
                </button>
              )}

              <button
                className="ss-market-search-submit"
                type="submit"
              >
                Search <ArrowUpRight size={17} />
              </button>
            </form>

            <div className="ss-market-value-points">
              <span>
                <RefreshCw size={15} /> Direct swaps
              </span>

              <span>
                <Coins size={15} /> Skill Credits
              </span>

              <span>
                <Banknote size={15} /> Cash services
              </span>
            </div>
          </div>

          <div
            className="ss-market-hero-visual"
            aria-label="SkillSwap marketplace illustration"
          >
            <div className="ss-market-orbit ss-market-orbit-one" />
            <div className="ss-market-orbit ss-market-orbit-two" />

            <div className="ss-market-swap-symbol">
              <RefreshCw size={76} strokeWidth={1.5} />
              <span>
                VALUE
                <br />
                GOES BOTH WAYS
              </span>
            </div>

            <div className="ss-market-float-card ss-market-float-top">
              <span className="ss-market-float-icon">
                <BriefcaseBusiness size={19} />
              </span>

              <div>
                <strong>Your talent</strong>
                <small>Make it count</small>
              </div>

              <span className="ss-market-card-check">↗</span>
            </div>

            <div className="ss-market-float-card ss-market-float-bottom">
              <span className="ss-market-float-icon green">
                <Sparkles size={19} />
              </span>

              <div>
                <strong>Your next skill</strong>
                <small>Discover new value</small>
              </div>

              <span className="ss-market-card-check">↗</span>
            </div>

            <div className="ss-market-visual-tag">
              Skills are currency <span>✳</span>
            </div>
          </div>
        </div>
      </section>

      <section className="ss-market-browse">
        <div className="ss-market-section-top">
          <div>
            <div className="ss-market-section-kicker">
              OPEN OPPORTUNITIES
            </div>

            <h2>
              Explore the marketplace<span>.</span>
            </h2>

            <p>
              Find a service that fits your needs—or discover
              a new possibility.
            </p>
          </div>

          <Link
            href="/dashboard/services/new"
            className="ss-market-offer-link"
          >
            Offer your skills <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="ss-market-category-row">
          <button
            className={selectedCategory === "all" ? "selected" : ""}
            onClick={() => setSelectedCategory("all")}
          >
            All services <span>{services.length}</span>
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              className={
                selectedCategory === category.id
                  ? "selected"
                  : ""
              }
              onClick={() =>
                setSelectedCategory(category.id)
              }
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="ss-market-filter-panel">
          <div className="ss-market-filter-title">
            <span className="ss-market-filter-icon">
              <SlidersHorizontal size={17} />
            </span>

            <div>
              <strong>Fine-tune your search</strong>
              <small>
                Filter by how you want to work or exchange
              </small>
            </div>
          </div>

          <div className="ss-market-selects">
            <select
              value={deliveryFilter}
              onChange={(e) =>
                setDeliveryFilter(e.target.value)
              }
              aria-label="Filter by delivery method"
            >
              <option value="all">Any delivery type</option>
              <option value="online">Online</option>
              <option value="in_person">In person</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) =>
                setMethodFilter(e.target.value)
              }
              aria-label="Filter by exchange method"
            >
              <option value="all">Any exchange method</option>
              <option value="direct_swap">Direct swap</option>
              <option value="skill_credits">Skill Credits</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div className="ss-market-count">
            <strong>{filteredServices.length}</strong>{" "}
            {filteredServices.length === 1
              ? "service"
              : "services"}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="ss-market-active-filters">
            <span>Filters applied</span>

            <button onClick={clearFilters}>
              Clear all <X size={14} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="ss-market-state">
            <LoaderCircle
              className="ss-market-spinner"
              size={30}
            />

            <strong>Finding opportunities</strong>

            <p>
              Loading published services from SkillSwap…
            </p>
          </div>
        ) : error ? (
          <div className="ss-market-state ss-market-state-error">
            <strong>
              We couldn’t load the marketplace.
            </strong>

            <p>{error}</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="ss-market-empty">
            <div className="ss-market-empty-mark">
              <Search size={27} />
            </div>

            <span className="ss-market-section-kicker">
              {services.length === 0
                ? "A MARKETPLACE READY FOR YOU"
                : "TRY ANOTHER SEARCH"}
            </span>

            <h3>
              {services.length === 0
                ? "The first opportunity could be yours."
                : "Nothing matches those filters just yet."}
            </h3>

            <p>
              {services.length === 0
                ? "There are no published services yet. Be one of the first to share a skill and help build the SkillSwap community."
                : "Adjust your keywords or filters to explore more services."}
            </p>

            {services.length === 0 ? (
              <Link
                href="/dashboard/services/new"
                className="ss-market-empty-cta"
              >
                Publish your first service{" "}
                <ArrowUpRight size={17} />
              </Link>
            ) : (
              <button
                className="ss-market-empty-cta"
                onClick={clearFilters}
              >
                Clear filters <RefreshCw size={16} />
              </button>
            )}
          </div>
        ) : (
          <div className="ss-market-service-grid">
            {filteredServices.map((service, index) => (
              <article
                className="ss-market-service-card"
                key={service.id}
              >
                <div className="ss-market-card-head">
                  <span className="ss-market-card-category">
                    {service.category?.name || "Other services"}
                  </span>

                  <span className="ss-market-card-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3>{service.title}</h3>

                <p className="ss-market-card-description">
                  {service.description ||
                    "Discover what this provider offers."}
                </p>

                <div className="ss-market-card-provider">
                  <div className="ss-market-provider-avatar">
                    {service.provider_name?.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <strong>{service.provider_name}</strong>

                    {service.username && (
                      <small>@{service.username}</small>
                    )}
                  </div>

                  <span className="ss-market-provider-label">
                    PROVIDER
                  </span>
                </div>

                <div className="ss-market-card-tags">
                  <span className="ss-market-delivery-tag">
                    {service.delivery_mode === "both"
                      ? "Online + in person"
                      : service.delivery_mode === "in_person"
                        ? "In person"
                        : "Online"}
                  </span>

                  {service.exchange_methods?.includes(
                    "direct_swap"
                  ) && (
                    <span>
                      <RefreshCw size={13} /> Swap
                    </span>
                  )}

                  {service.exchange_methods?.includes(
                    "skill_credits"
                  ) && (
                    <span>
                      <Coins size={13} /> Credits
                    </span>
                  )}

                  {service.exchange_methods?.includes("cash") && (
                    <span>
                      <Banknote size={13} /> Cash
                    </span>
                  )}
                </div>

                <div className="ss-market-card-footer">
                  <div className="ss-market-price">
                    <small>Cash price</small>
                    <strong>{formatPrice(service)}</strong>
                  </div>

                  <Link
                    href={`/marketplace/${service.id}`}
                    aria-label={`View ${service.title}`}
                    className="ss-market-card-open"
                  >
                    <ArrowUpRight size={20} />
                  </Link>
                </div>

                {(service.location_city ||
                  service.location_state) && (
                  <div className="ss-market-card-location">
                    <MapPin size={14} />

                    {[
                      service.location_city,
                      service.location_state,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}