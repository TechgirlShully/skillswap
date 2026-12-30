
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";
import AuthShell from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data }) => {
      setValidSession(!!data.session);
      setChecking(false);
    });
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(true);
  }

  return (
    <AuthShell
      title="Choose a new password"
      description="Create a new password to secure your SkillSwap account."
    >
      {checking ? (
        <div className="auth-success-panel">
          <LoaderCircle className="auth-spinner" size={28} />
          <p>Verifying your reset link...</p>
        </div>
      ) : success ? (
        <div className="auth-success-panel">
          <span className="auth-success-icon">
            <CheckCircle2 size={34} />
          </span>
          <h3>Password updated successfully</h3>
          <p>Your SkillSwap account now has a new password.</p>
          <Link href="/login" className="auth-submit auth-submit-link">
            Continue to log in <ArrowRight size={19} />
          </Link>
        </div>
      ) : !validSession ? (
        <div className="auth-success-panel">
          <h3>Reset link unavailable</h3>
          <p>
            This link may have expired or already been used. Request a new
            password reset link to continue.
          </p>
          <Link
            href="/forgot-password"
            className="auth-submit auth-submit-link"
          >
            Request another link <ArrowRight size={19} />
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div className="auth-alert auth-alert-error">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="password">New password</label>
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

            <label htmlFor="confirmPassword">Confirm new password</label>
            <div className="auth-password-wrap">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Enter your password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <p className="auth-form-note">
              Use at least 8 characters for your new password.
            </p>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="auth-spinner" size={19} />
                  Updating password...
                </>
              ) : (
                <>
                  Update password <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
