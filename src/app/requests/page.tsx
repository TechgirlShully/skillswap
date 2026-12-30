
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  ArrowUpRight,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type RequestItem = {
  id: string;
  created_by: string;
  title: string;
  description: string;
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

type ProviderProfile = {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
};

export default function DiscoverRequestsPage() {
  const supabase = createClient();

  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProviderProfile>>({});
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [delivery, setDelivery] = useState("all");
  const [method, setMethod] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    const { data: categoryData, error: categoryError } = await supabase
      .from("categories")
      .select("id, name")
      .eq("is_active", true)
      .order("sort_order");

    if (categoryError) {
      setError(categoryError.message);
      setLoading(false);
      return;
    }

    setCategories(categoryData ?? []);

    const { data, error: requestError } = await supabase
      .from("service_requests")
      .select(`
        id,
        created_by,
        title,
        description,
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
      .eq("status", "open")
      .order("created_at", { ascending: false });

    if (requestError) {
      setError(requestError.message);
      setLoading(false);
      return;
    }

    const requestList = (data ?? []) as RequestItem[];
    setRequests(requestList);

    const userIds = [...new Set(requestList.map((item) => item.created_by))];

    if (userIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url")
        .in("id", userIds);

      if (profileError) {
        setError(profileError.message);
      } else {
        const profileMap: Record<string, ProviderProfile> = {};

        (profileData ?? []).forEach((profile) => {
          profileMap[profile.id] = profile;
        });

        setProfiles(profileMap);
      }
    }

    setLoading(false);
  }

  function getCategory(item: RequestItem) {
    const value = item.categories;

    return Array.isArray(value)
      ? value[0]?.name ?? "General"
      : value?.name ?? "General";
  }

  function formatBudget(item: RequestItem) {
    if (item.budget_min === null && item.budget_max === null) {
      return "Budget negotiable";
    }

    const formatter = new Intl.NumberFormat("en-NG");

    if (item.budget_min !== null && item.budget_max !== null) {
      return `${item.currency} ${formatter.format(item.budget_min)} – ${formatter.format(item.budget_max)}`;
    }

    if (item.budget_min !== null) {
      return `From ${item.currency} ${formatter.format(item.budget_min)}`;
    }

    return `Up to ${item.currency} ${formatter.format(item.budget_max!)}`;
  }

  const filteredRequests = requests.filter((item) => {
    const text = `${item.title} ${item.description}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesCategory =
      category === "all" || getCategory(item) === category;
    const matchesDelivery =
      delivery === "all" || item.delivery_mode === delivery;
    const matchesMethod =
      method === "all" ||
      item.accepted_exchange_methods?.includes(method);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesDelivery &&
      matchesMethod
    );
  });

  if (loading) {
    return (
      <main className="discover-requests-page">
        <p>Discovering service requests...</p>
      </main>
    );
  }

  return (
    <main className="discover-requests-page">
      <div className="discover-requests-container">
        <section className="discover-requests-hero">
          <span>OPPORTUNITIES TO EXCHANGE</span>
          <h1>Someone needs what you can do.</h1>
          <p>
            Discover services people are looking for. Your next opportunity
            could be one request away.
          </p>

          <div className="discover-search">
            <Search size={20} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for a skill or service..."
            />
          </div>
        </section>

        <section className="discover-requests-content">
          <div className="discover-requests-heading">
            <div>
              <span className="discover-eyebrow">THE COMMUNITY NEEDS</span>
              <h2>Explore service requests</h2>
              <p>{filteredRequests.length} opportunities available</p>
            </div>

            <button onClick={loadData} className="discover-refresh">
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          <div className="discover-filters">
            <div className="discover-filter-heading">
              <SlidersHorizontal size={17} />
              Refine your search
            </div>

            <div className="discover-filter-grid">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={delivery}
                onChange={(e) => setDelivery(e.target.value)}
              >
                <option value="all">All delivery types</option>
                <option value="online">Online</option>
                <option value="in_person">In person</option>
                <option value="both">Either</option>
              </select>

              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="all">All exchange methods</option>
                <option value="direct_swap">Skill for skill</option>
                <option value="skill_credits">Skill Credits</option>
                <option value="cash">Cash</option>
              </select>
            </div>
          </div>

          {error && <div className="discover-error">{error}</div>}

          {filteredRequests.length === 0 ? (
            <div className="discover-empty">
              <Search size={35} />
              <h3>No matching requests found</h3>
              <p>
                Try another search or adjust your filters. New requests will
                appear here as the community grows.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setDelivery("all");
                  setMethod("all");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="discover-request-grid">
              {filteredRequests.map((item) => {
                const profile = profiles[item.created_by];
                const displayName =
                  profile?.full_name || profile?.username || "SkillSwap member";

                return (
                  <article className="discover-request-card" key={item.id}>
                    <div className="discover-card-top">
                      <span>{getCategory(item)}</span>
                      <span className="discover-open-label">Open request</span>
                    </div>

                    <h3>{item.title}</h3>

                    <p className="discover-card-description">
                      {item.description}
                    </p>

                    <div className="discover-request-budget">
                      <span>Budget</span>
                      <strong>{formatBudget(item)}</strong>
                    </div>

                    <div className="discover-card-methods">
                      {item.accepted_exchange_methods?.map((value) => (
                        <span key={value}>
                          {value === "direct_swap"
                            ? "Skill for skill"
                            : value === "skill_credits"
                              ? "Skill Credits"
                              : "Cash"}
                        </span>
                      ))}
                    </div>

                    <div className="discover-card-location">
                      <MapPin size={15} />
                      {item.delivery_mode === "online"
                        ? "Online"
                        : [item.city, item.state].filter(Boolean).join(", ") ||
                          "Location not specified"}
                    </div>

                    <div className="discover-card-footer">
                      <div className="discover-requester">
                        <div className="discover-avatar">
                          {profile?.avatar_url ? (
                            <img src={profile.avatar_url} alt="" />
                          ) : (
                            displayName.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <strong>{displayName}</strong>
                          <small>
                            {new Date(item.created_at).toLocaleDateString()}
                          </small>
                        </div>
                      </div>

                      <Link href={`/requests/${item.id}`}>
                        View request <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
