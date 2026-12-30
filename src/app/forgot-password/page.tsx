"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle, Mail } from "lucide-react";
import AuthShell from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", "/reset-password");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: callbackUrl.toString(),
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSent(true);
  }

  return (
    <AuthShell
      title={sent ? "Check your inbox" : "Reset your password"}
      description={
        sent
          ? "We've sent instructions to help you regain access."
          : "Enter the email address linked to your SkillSwap account."
      }
    >
      {sent ? (
        <div className="auth-success-panel">
          <span className="auth-success-icon">
            <Mail size={32} />
          </span>
          <h3>Password reset email sent</h3>
          <p>
            If an account exists for <strong>{email}</strong>, you'll receive
            an email with a link to reset your password.
          </p>
          <Link href="/login" className="auth-submit auth-submit-link">
            Back to log in <ArrowRight size={19} />
          </Link>
        </div>
      ) : (
        <>
          {error && <div className="auth-alert auth-alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="auth-spinner" size={19} />
                  Sending link...
                </>
              ) : (
                <>
                  Send reset link <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Remember your password? <Link href="/login">Log in</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}