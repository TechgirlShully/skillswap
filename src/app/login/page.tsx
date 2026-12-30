"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ArrowRight, LoaderCircle } from "lucide-react";
import AuthShell from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailConfirmed, setEmailConfirmed] = useState(false);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  setEmailConfirmed(params.get("confirmed") === "1");
}, []);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    window.location.href = "/";
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Log in to continue building valuable connections."
    >
      {emailConfirmed && (
          <div className="auth-alert auth-alert-success">
            Your email has been confirmed. You can now log in.
          </div>
        )}

      {error && <div className="auth-alert auth-alert-error">{error}</div>}
      {success && <div className="auth-alert auth-alert-success">{success}</div>}

      <form onSubmit={handleLogin} className="auth-form">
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

        <div className="auth-label-row">
          <label htmlFor="password">Password</label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>

        <div className="auth-password-wrap">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle className="auth-spinner" size={19} />
              Logging in...
            </>
          ) : (
            <>
              Log in <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <p className="auth-switch">
        New to SkillSwap? <Link href="/signup">Create an account</Link>
      </p>
    </AuthShell>
  );
}