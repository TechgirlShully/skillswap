
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import {
  ArrowLeftRight,
  BriefcaseBusiness,
  Compass,
  LayoutDashboard,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Sparkles,
  Wallet,
  ArrowUpRight,
  CircleHelp,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import "./dashboard-home.css";

export const instant = false;

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profile },
    { data: wallet },
    { count: serviceCount },
    { count: requestCount },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, username")
      .eq("id", user.id)
      .maybeSingle(),

    supabase
      .from("skill_wallets")
      .select("balance, reserved_balance")
      .eq("user_id", user.id)
      .maybeSingle(),

    supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("created_by", user.id)
      .neq("status", "archived"),

    supabase
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("created_by", user.id)
      .neq("status", "cancelled"),
  ]);

  const firstName =
    profile?.full_name?.trim().split(" ")[0] ||
    user.user_metadata?.full_name?.trim().split(" ")[0] ||
    "there";

  const creditBalance = Number(wallet?.balance ?? 0);
  const reservedCredits = Number(wallet?.reserved_balance ?? 0);
  const availableCredits = creditBalance - reservedCredits;

  const stats = [
    {
      label: "Available Skill Credits",
      value: availableCredits.toLocaleString(),
      note: "Ready to use",
      icon: Wallet,
      color: "green",
    },
    {
      label: "Services offered",
      value: String(serviceCount ?? 0),
      note: "Your listed services",
      icon: BriefcaseBusiness,
      color: "blue",
    },
    {
      label: "My requests",
      value: String(requestCount ?? 0),
      note: "Services you're seeking",
      icon: Search,
      color: "purple",
    },
  ];

  const navigation = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Explore skills", href: "/marketplace", icon: Compass },
    {
      label: "My services",
      href: "/dashboard/services",
      icon: BriefcaseBusiness,
    },
    {
      label: "My requests",
      href: "/dashboard/requests",
      icon: Search,
    },
    {
      label: "Messages",
      href: "/dashboard/messages",
      icon: MessageCircle,
    },
    {
      label: "Exchanges",
      href: "/dashboard/exchanges",
      icon: ArrowLeftRight,
    },
    {
      label: "Skill Wallet",
      href: "/dashboard/wallet",
      icon: Wallet,
    },
  ];

  return (
    <main className="ss-dash">
      <aside className="ss-dash-sidebar">
        <Link href="/" className="ss-dash-brand">
          <span className="ss-dash-brand-icon">
            <ArrowLeftRight size={22} />
          </span>
          <span>
            Skill<span>Swap</span>
          </span>
        </Link>

        <div className="ss-dash-sidebar-label">WORKSPACE</div>

        <nav className="ss-dash-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                href={item.href}
                key={item.label}
                className={
                  item.label === "Overview"
                    ? "ss-dash-nav-link active"
                    : "ss-dash-nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.label === "Overview" && (
                  <span className="ss-dash-nav-indicator" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ss-dash-sidebar-spacer" />

        <div className="ss-dash-sidebar-promo">
          <div className="ss-dash-promo-icon">
            <Sparkles size={20} />
          </div>
          <strong>Your talent is an asset.</strong>
          <p>Turn what you know into something valuable.</p>
          <Link href="/dashboard/services/new">
            Put your skills to work <ArrowUpRight size={15} />
          </Link>
        </div>

        <Link href="/profile" className="ss-dash-settings">
          <Settings size={18} />
          Account settings
          <ChevronRight size={16} />
        </Link>

        <div className="ss-dash-sidebar-footer">
          <span className="ss-dash-footer-dot" />
          Your skills. Your currency.
        </div>
      </aside>

      <section className="ss-dash-main">
        <header className="ss-dash-topbar">
          <div className="ss-dash-breadcrumb">
            <LayoutDashboard size={16} />
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>Overview</strong>
          </div>

          <Link href="/" className="ss-dash-back-site">
            Back to website <ArrowUpRight size={16} />
          </Link>
        </header>

        <div className="ss-dash-content">
          <section className="ss-dash-hero">
            <div className="ss-dash-hero-copy">
              <span className="ss-dash-eyebrow">
                <span className="ss-dash-eyebrow-dot" />
                YOUR SKILLS. YOUR CURRENCY.
              </span>

              <h1>
                Welcome back,
                <br />
                <span>{firstName}.</span>
              </h1>

              <p>
                Your next opportunity starts with what you already know.
                Manage your services, find new skills and make every talent
                count.
              </p>

              <div className="ss-dash-hero-actions">
                <Link
                  href="/dashboard/services/new"
                  className="ss-dash-primary-btn"
                >
                  <Plus size={18} />
                  Offer a service
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  href="/marketplace"
                  className="ss-dash-secondary-btn"
                >
                  Explore marketplace
                </Link>
              </div>
            </div>

            <div className="ss-dash-hero-art">
              <div className="ss-dash-art-orbit ss-dash-art-orbit-one" />
              <div className="ss-dash-art-orbit ss-dash-art-orbit-two" />

              <div className="ss-dash-art-core">
                <ArrowLeftRight size={52} strokeWidth={1.7} />
              </div>

              <div className="ss-dash-art-chip ss-dash-art-chip-top">
                <Sparkles size={16} />
                <span>Skills have value</span>
              </div>

              <div className="ss-dash-art-chip ss-dash-art-chip-bottom">
                <Wallet size={16} />
                <span>Trade. Earn. Grow.</span>
              </div>

              <span className="ss-dash-art-dot ss-dash-art-dot-one" />
              <span className="ss-dash-art-dot ss-dash-art-dot-two" />
            </div>
          </section>

          <div className="ss-dash-section-heading">
            <div>
              <span className="ss-dash-section-kicker">YOUR OVERVIEW</span>
              <h2>Workspace snapshot</h2>
            </div>

            <Link href="/profile">
              Manage account <ArrowUpRight size={16} />
            </Link>
          </div>

          <section className="ss-dash-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  className={`ss-dash-stat-card ss-dash-stat-${stat.color}`}
                  key={stat.label}
                >
                  <div className="ss-dash-stat-heading">
                    <span>{stat.label}</span>
                    <div className="ss-dash-stat-icon">
                      <Icon size={21} />
                    </div>
                  </div>

                  <strong className="ss-dash-stat-value">{stat.value}</strong>

                  <div className="ss-dash-stat-note">
                    <span className="ss-dash-stat-note-dot" />
                    {stat.note}
                  </div>
                </article>
              );
            })}
          </section>

          <div className="ss-dash-section-heading ss-dash-actions-heading">
            <div>
              <span className="ss-dash-section-kicker">MAKE YOUR MOVE</span>
              <h2>What would you like to do?</h2>
            </div>
          </div>

          <section className="ss-dash-lower-grid">
            <div className="ss-dash-panel ss-dash-quick-panel">
              <div className="ss-dash-panel-heading">
                <div>
                  <h3>Quick actions</h3>
                  <p>Start something valuable today.</p>
                </div>
                <div className="ss-dash-panel-heading-icon">
                  <Compass size={20} />
                </div>
              </div>

              <div className="ss-dash-action-list">
                <Link href="/dashboard/services/new" className="ss-dash-action">
                  <span className="ss-dash-action-icon ss-dash-action-green">
                    <BriefcaseBusiness size={20} />
                  </span>
                  <span className="ss-dash-action-copy">
                    <strong>Offer your skills</strong>
                    <small>Create a service listing and reach people who need you.</small>
                  </span>
                  <ArrowUpRight size={18} className="ss-dash-action-arrow" />
                </Link>

                <Link href="/marketplace" className="ss-dash-action">
                  <span className="ss-dash-action-icon ss-dash-action-blue">
                    <Compass size={20} />
                  </span>
                  <span className="ss-dash-action-copy">
                    <strong>Discover services</strong>
                    <small>Find people with the skills you are looking for.</small>
                  </span>
                  <ArrowUpRight size={18} className="ss-dash-action-arrow" />
                </Link>

                <Link href="/dashboard/requests/new" className="ss-dash-action">
                  <span className="ss-dash-action-icon ss-dash-action-purple">
                    <Search size={20} />
                  </span>
                  <span className="ss-dash-action-copy">
                    <strong>Post a request</strong>
                    <small>Tell the community what you need help with.</small>
                  </span>
                  <ArrowUpRight size={18} className="ss-dash-action-arrow" />
                </Link>

                <Link href="/dashboard/exchanges" className="ss-dash-action">
                  <span className="ss-dash-action-icon ss-dash-action-orange">
                    <ArrowLeftRight size={20} />
                  </span>
                  <span className="ss-dash-action-copy">
                    <strong>Manage exchanges</strong>
                    <small>Keep track of your active skill agreements.</small>
                  </span>
                  <ArrowUpRight size={18} className="ss-dash-action-arrow" />
                </Link>
              </div>
            </div>

            <div className="ss-dash-panel ss-dash-wallet-panel">
              <div className="ss-dash-panel-heading">
                <div>
                  <h3>Skill Wallet</h3>
                  <p>Your platform credit overview.</p>
                </div>
                <div className="ss-dash-panel-heading-icon ss-dash-wallet-heading-icon">
                  <Wallet size={20} />
                </div>
              </div>

              <div className="ss-dash-wallet-visual">
                <div className="ss-dash-wallet-visual-top">
                  <span>AVAILABLE BALANCE</span>
                  <Wallet size={20} />
                </div>

                <strong>{availableCredits.toLocaleString()}</strong>
                <span className="ss-dash-wallet-unit">SKC · Skill Credits</span>

                <div className="ss-dash-wallet-visual-footer">
                  <span>SkillSwap Wallet</span>
                  <span className="ss-dash-wallet-mark">
                    <ArrowLeftRight size={19} />
                  </span>
                </div>
              </div>

              <div className="ss-dash-wallet-reserved">
                <span>
                  <span className="ss-dash-reserved-dot" />
                  Reserved credits
                </span>
                <strong>{reservedCredits.toLocaleString()} SKC</strong>
              </div>

              <Link href="/dashboard/wallet" className="ss-dash-wallet-link">
                View wallet details
                <ArrowUpRight size={17} />
              </Link>

              <div className="ss-dash-wallet-info">
                <CircleHelp size={16} />
                Skill Credits are used within SkillSwap for eligible exchanges.
              </div>
            </div>
          </section>

          <section className="ss-dash-panel ss-dash-activity-panel">
            <div className="ss-dash-panel-heading">
              <div>
                <span className="ss-dash-section-kicker">YOUR JOURNEY</span>
                <h3>Recent activity</h3>
                <p>Your latest SkillSwap updates will appear here.</p>
              </div>

              <span className="ss-dash-activity-icon">
                <Sparkles size={21} />
              </span>
            </div>

            <div className="ss-dash-activity-empty">
              <div className="ss-dash-activity-empty-icon">
                <Sparkles size={25} />
              </div>

              <strong>Your SkillSwap journey starts here.</strong>

              <p>
                As you list services, post requests and start exchanges,
                your activity will begin to take shape.
              </p>

              <Link href="/marketplace">
                Explore the marketplace
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          <footer className="ss-dash-page-footer">
            <span>SkillSwap Workspace</span>
            <span>Your skills. Your currency.</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="ss-dash-loading">
          <span className="ss-dash-loading-icon">
            <ArrowLeftRight size={24} />
          </span>
          <strong>Preparing your workspace</strong>
          <span>Loading your SkillSwap dashboard...</span>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
