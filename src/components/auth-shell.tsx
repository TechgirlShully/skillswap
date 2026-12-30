import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftRight, ShieldCheck, Sparkles } from "lucide-react";

export default function AuthShell({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <main className="auth-page">
      <header className="auth-nav">
        <Link href="/" className="auth-logo">
          <span className="auth-logo-mark">
            <ArrowLeftRight size={23} strokeWidth={2.8} />
          </span>
          <span>Skill<span>Swap</span></span>
        </Link>

        <Link href="/" className="auth-back-link">
          Back to home
        </Link>
      </header>

      <section className="auth-layout">
        <div className="auth-showcase">
          <div className="auth-showcase-content">
            <span className="auth-eyebrow">
              <Sparkles size={15} /> YOUR SKILLS. YOUR CURRENCY.
            </span>

            <h1>
              Great things happen when <span>skills connect.</span>
            </h1>

            <p>
              Discover opportunities, exchange what you know, and access
              services that move you forward.
            </p>

            <div className="auth-trust">
              <span className="auth-trust-icon">
                <ShieldCheck size={21} />
              </span>
              <div>
                <strong>Built around trust</strong>
                <small>Every connection starts with clear expectations.</small>
              </div>
            </div>
          </div>

          <div className="auth-decoration auth-decoration-one" />
          <div className="auth-decoration auth-decoration-two" />
          <span className="auth-showcase-footer">A smarter way to exchange value.</span>
        </div>

        <div className="auth-form-side">
          <div className="auth-form-container">
            <div className="auth-form-heading">
              <span className="auth-mobile-eyebrow">SKILLS. CONNECTIONS. OPPORTUNITY.</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
            {children}
          </div>
        </div>
      </section>

      <footer className="auth-footer">
        <span>© {2027} SkillSwap</span>
        <span>Your skills have value. Put them to work.</span>
      </footer>
    </main>
  );
}