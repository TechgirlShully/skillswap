
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  LogOut,
  UserRound,
  Wallet,
  LayoutDashboard,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./site-navbar.module.css";

export default function SiteNavbar() {
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setChecking(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    setLoggingOut(false);

    if (error) {
      alert(error.message);
      return;
    }

    setMobileOpen(false);
    router.replace("/");
    router.refresh();
  }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "My account";

  const closeMobileMenu = () => setMobileOpen(false);

  return (
    <header className={styles.navbar}>
      <div className={styles.navbarInner}>
        <Link
          href="/"
          className={styles.brand}
          onClick={closeMobileMenu}
          aria-label="SkillSwap home"
        >
          <span className={styles.brandMark}>
            <ArrowLeftRight size={21} strokeWidth={2.5} />
          </span>

          <span className={styles.brandName}>
            Skill<span>Swap</span>
          </span>
        </Link>

        <nav className={styles.navLinks} aria-label="Main navigation">
          <Link href="/marketplace">Explore skills</Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/#about">About us</Link>
        </nav>

        <div className={styles.navActions}>
          {checking ? (
            <span className={styles.navLoading}>Loading...</span>
          ) : user ? (
            <>
              <Link href="/dashboard" className={styles.dashboardLink}>
                <LayoutDashboard size={17} />
                Dashboard
              </Link>

              <details className={styles.accountMenu}>
                <summary>
                  <span className={styles.accountAvatar}>
                    <UserRound size={18} />
                  </span>

                  <span className={styles.accountName}>{displayName}</span>
                  <ChevronDown
                    size={16}
                    className={styles.accountChevron}
                  />
                </summary>

                <div className={styles.accountDropdown}>
                  <div className={styles.dropdownHeading}>
                    <span className={styles.dropdownLabel}>YOUR ACCOUNT</span>
                    <span className={styles.dropdownUser}>{displayName}</span>
                  </div>

                  <Link href="/profile">
                    <UserRound size={17} />
                    My profile
                    <ArrowUpRight
                      size={14}
                      className={styles.dropdownArrow}
                    />
                  </Link>

                  <Link href="/dashboard/exchanges">
                    <ArrowLeftRight size={17} />
                    My exchanges
                    <ArrowUpRight
                      size={14}
                      className={styles.dropdownArrow}
                    />
                  </Link>

                  <Link href="/dashboard/wallet">
                    <Wallet size={17} />
                    Skill Credits wallet
                    <ArrowUpRight
                      size={14}
                      className={styles.dropdownArrow}
                    />
                  </Link>

                  <div className={styles.dropdownDivider} />

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogOut size={17} />
                    {loggingOut ? "Logging out..." : "Log out"}
                  </button>
                </div>
              </details>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.loginLink}>
                Log in
              </Link>

              <Link href="/signup" className={styles.joinButton}>
                Join SkillSwap
                <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className={styles.mobileToggle}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {mobileOpen && (
        <div className={styles.mobilePanel}>
          <nav aria-label="Mobile navigation">
            <Link href="/marketplace" onClick={closeMobileMenu}>
              Explore skills
            </Link>
            <Link href="/#how-it-works" onClick={closeMobileMenu}>
              How it works
            </Link>
            <Link href="/#about" onClick={closeMobileMenu}>
              About us
            </Link>

            {user ? (
              <>
                <div className={styles.mobileDivider} />
                <Link href="/dashboard" onClick={closeMobileMenu}>
                  Dashboard
                </Link>
                <Link href="/profile" onClick={closeMobileMenu}>
                  My profile
                </Link>
                <Link href="/dashboard/exchanges" onClick={closeMobileMenu}>
                  My exchanges
                </Link>
                <Link href="/dashboard/wallet" onClick={closeMobileMenu}>
                  Skill Credits wallet
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <LogOut size={17} />
                  {loggingOut ? "Logging out..." : "Log out"}
                </button>
              </>
            ) : (
              <>
                <div className={styles.mobileDivider} />
                <Link href="/login" onClick={closeMobileMenu}>
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className={styles.mobileJoin}
                  onClick={closeMobileMenu}
                >
                  Join SkillSwap
                  <ArrowUpRight size={16} />
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

