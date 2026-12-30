"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, LoaderCircle, CheckCircle2 } from "lucide-react";
import AuthShell from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", "/login?confirmed=1");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
        emailRedirectTo: callbackUrl.toString(),
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <AuthShell
        title="Check your inbox"
        description="One quick step before you join the SkillSwap community."
      >
        <div className="auth-success-panel">
          <span className="auth-success-icon">
            <CheckCircle2 size={34} />
          </span>
          <h3>Verify your email address</h3>
          <p>
            We've sent a confirmation link to <strong>{email}</strong>.
            Open that email and follow the link to confirm your account.
          </p>
          <Link href="/login" className="auth-submit auth-submit-link">
            Continue to log in <ArrowRight size={19} />
          </Link>
          <button
            type="button"
            className="auth-text-button"
            onClick={() => setSubmitted(false)}
          >
            Use a different email
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      description="Join a community where your skills can open new doors."
    >
      {error && <div className="auth-alert auth-alert-error">{error}</div>}

      <form onSubmit={handleSignup} className="auth-form">
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName"
          type="text"
          placeholder="Enter your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          autoComplete="name"
          required
        />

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

        <label htmlFor="password">Create password</label>
        <div className="auth-password-wrap">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <p className="auth-form-note">
          Use at least 8 characters for your password.
        </p>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle className="auth-spinner" size={19} />
              Creating account...
            </>
          ) : (
            <>
              Create account <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="auth-terms">
          By creating an account, you agree to use SkillSwap responsibly and
          respect other members of the community.
        </p>
      </form>

      <p className="auth-switch">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}