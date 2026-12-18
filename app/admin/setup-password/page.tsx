
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Waves,
} from "lucide-react";

export default function SetupPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [checkingSession, setCheckingSession] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          if (active) {
            setError(
              "Your authentication session is missing or has expired. Please sign in or request a new recovery link."
            );
            setAuthorized(false);
          }
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("admin_profiles")
          .select("role, is_active")
          .eq("id", user.id)
          .maybeSingle();

        if (
          profileError ||
          !profile ||
          !profile.is_active ||
          !["admin", "editor"].includes(profile.role)
        ) {
          await supabase.auth.signOut();

          if (active) {
            setError(
              "Your account is not authorized to access the administration portal."
            );
            setAuthorized(false);
          }
          return;
        }

        if (active) {
          setAuthorized(true);
          setError("");
        }
      } catch {
        if (active) {
          setError("Unable to verify your account. Please try again.");
          setAuthorized(false);
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    verifyAccess();

    return () => {
      active = false;
    };
  }, [supabase]);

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

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setAuthorized(false);
        setError(
          "Your authentication session is missing or expired. Please request a new link."
        );
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("admin_profiles")
        .select("role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (
        profileError ||
        !profile ||
        !profile.is_active ||
        !["admin", "editor"].includes(profile.role)
      ) {
        await supabase.auth.signOut();
        setAuthorized(false);
        setError(
          "Your account is not authorized to access the administration portal."
        );
        return;
      }

      const { error: passwordError } = await supabase.auth.updateUser({
        password,
      });

      if (passwordError) {
        setError(passwordError.message);
        return;
      }

      router.replace("/admin/login?password_updated=true");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7fb] px-5 py-10">
      <div className="w-full max-w-[460px] rounded-3xl border border-white bg-white p-7 shadow-[0_25px_80px_rgba(15,35,65,0.10)] sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#082b49]">
            <Waves className="h-6 w-6 text-cyan-300" />
          </div>

          <div>
            <p className="font-bold tracking-[0.12em] text-[#082b49]">
              CHAMPS
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Swimming Academy
            </p>
          </div>
        </div>

        {checkingSession ? (
          <div className="py-12 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#1683b7]" />
            <p className="mt-4 text-sm text-slate-500">
              Verifying your account...
            </p>
          </div>
        ) : !authorized ? (
          <div className="py-5">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <LockKeyhole className="h-5 w-5" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#102d46]">
              Verification required
            </h1>

            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {error || "Your account could not be verified."}
            </p>

            <Link
              href="/admin/login"
              className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-[#0b4168] px-5 text-sm font-semibold text-white transition hover:bg-[#0d527f]"
            >
              Return to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0b4168]">
                <LockKeyhole className="h-5 w-5" />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1683b7]">
                Account setup
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-[#102d46]">
                Create your password
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Set a secure password to access the Champs Swimming Academy
                administration portal.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  New password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    disabled={loading}
                    placeholder="At least 8 characters"
                    className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pr-12 text-sm text-slate-800 outline-none transition focus:border-[#1683b7] focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Confirm password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={loading}
                  placeholder="Enter your password again"
                  className="h-13 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition focus:border-[#1683b7] focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#0b4168] px-5 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-[#0d527f] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Setting up account...
                  </>
                ) : (
                  "Set password"
                )}
              </button>
            </form>

            <div className="mt-7 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1683b7]" />
              <p className="text-xs leading-5 text-slate-500">
                Your account is protected and access is controlled by your
                assigned academy role.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
