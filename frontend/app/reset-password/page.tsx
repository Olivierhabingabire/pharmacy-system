"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CircleAlert,
  LoaderCircle,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { LanguageSelector, useLanguage } from "@/lib/language";

const inputClass =
  "w-full rounded-xl border border-[#e7d6df] bg-white py-3 pl-10 text-sm text-[#17213a] placeholder:text-slate-400 focus:border-[#e90074] focus:outline-none focus:ring-2 focus:ring-[#e90074]/15";
const MIN_PASSWORD_LENGTH = 8;

type RecoveryStatus = "checking" | "ready" | "invalid" | "complete";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<RecoveryStatus>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setProblem(error.message);
          setStatus("invalid");
        } else {
          setStatus(data.session ? "ready" : "invalid");
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setProblem(
          error instanceof Error
            ? error.message
            : t("Could not verify the reset link. Request a new one."),
        );
        setStatus("invalid");
      });
    return () => {
      active = false;
    };
  }, [t]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setProblem(null);
    if (password.length < MIN_PASSWORD_LENGTH) {
      setProblem(t("Use a password with at least 8 characters."));
      return;
    }
    if (password !== confirmPassword) {
      setProblem(t("The passwords do not match."));
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setPassword("");
      setConfirmPassword("");
      setStatus("complete");

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setProblem(
          t("Your password changed, but we couldn’t sign you out automatically. Please sign out before leaving this device."),
        );
      }
    } catch (error) {
      setProblem(
        error instanceof Error
          ? error.message
          : t("Could not update your password. Request a new reset link and try again."),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-gradient-to-br from-[#fff5fa] via-[#fffafd] to-[#ffe8f4] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-lg">
        <div className="mb-4 flex justify-end">
          <LanguageSelector />
        </div>
        {status !== "complete" && (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#bd005d] hover:text-[#e90074]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t("Back to sign in")}
          </Link>
        )}

        <section className="mt-5 rounded-3xl border border-[#f4d0e1] bg-white p-6 shadow-[0_20px_60px_-30px_rgba(181,16,93,0.3)] sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-[0.16em] text-[#c90062]">
              {t("ACCOUNT RECOVERY")}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#142039]">
              {status === "complete"
                ? t("Password updated")
                : t("Set a new password")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {status === "complete"
                ? t("Your password was updated. Sign in with your new password.")
                : t("Use the secure link in your email to choose a new password.")}
            </p>
          </div>

          {status === "checking" && (
            <p role="status" className="flex items-center gap-2 text-sm text-muted">
              <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
              {t("Checking reset link…")}
            </p>
          )}

          {status === "invalid" && (
            <div className="grid gap-4">
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-red-bg px-3 py-2.5 text-sm text-red"
              >
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {problem ?? t("This reset link is invalid or has expired. Request a new one.")}
              </p>
              <Link
                href="/forgot-password"
                className="flex items-center justify-center rounded-xl bg-[#e90074] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#c90062]"
              >
                {t("Request a new reset link")}
              </Link>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={submit} className="grid gap-4">
              <PasswordField
                id="new-password"
                label={t("New password")}
                value={password}
                onChange={setPassword}
              />
              <PasswordField
                id="confirm-new-password"
                label={t("Confirm new password")}
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
              <p className="-mt-2 text-xs text-muted">
                {t("Use a password with at least 8 characters.")}
              </p>

              {problem && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-red-bg px-3 py-2.5 text-sm text-red"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(problem)}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#e90074] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#c90062] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting && (
                  <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                )}
                {submitting ? t("Updating password…") : t("Update password")}
              </button>
            </form>
          )}

          {status === "complete" && (
            <div className="grid gap-4">
              <p
                role="status"
                className="flex items-start gap-2 rounded-lg bg-ok-bg px-3 py-3 text-sm leading-5 text-ok"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {t("Password updated successfully.")}
              </p>
              {problem && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-red-bg px-3 py-2.5 text-sm text-red"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(problem)}
                </p>
              )}
              <Link
                href="/login"
                className="flex items-center justify-center rounded-xl bg-[#e90074] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#c90062]"
              >
                {t("Back to sign in")}
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-1.5">
        <Lock
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          id={id}
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={128}
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} pr-3`}
        />
      </div>
    </div>
  );
}
