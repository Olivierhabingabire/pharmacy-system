"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, CircleAlert, Mail, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { LanguageSelector, useLanguage } from "@/lib/language";

const inputClass =
  "w-full rounded-xl border border-[#e7d6df] bg-white py-3 pl-10 text-sm text-[#17213a] placeholder:text-slate-400 focus:border-[#e90074] focus:outline-none focus:ring-2 focus:ring-[#e90074]/15";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setProblem(null);
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: `${window.location.origin}/reset-password` },
      );
      if (error) throw error;
      setSent(true);
    } catch (error) {
      setProblem(
        error instanceof Error
          ? error.message
          : t("Could not send the reset email. Please try again in a moment."),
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
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#bd005d] hover:text-[#e90074]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("Back to sign in")}
        </Link>

        <section className="mt-5 rounded-3xl border border-[#f4d0e1] bg-white p-6 shadow-[0_20px_60px_-30px_rgba(181,16,93,0.3)] sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold tracking-[0.16em] text-[#c90062]">
              {t("ACCOUNT RECOVERY")}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#142039]">
              {t("Forgot your password?")}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {t("Enter the email address linked to your account. We’ll send you a secure link to choose a new password.")}
            </p>
          </div>

          {sent ? (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg bg-ok-bg px-3 py-3 text-sm leading-5 text-ok"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {t("If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.")}
            </p>
          ) : (
            <form onSubmit={submit} className="grid gap-4">
              <div>
                <label htmlFor="recovery-email" className="text-sm font-medium">
                  {t("Email")}
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="recovery-email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={`${inputClass} pr-3`}
                  />
                </div>
              </div>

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
                {submitting
                  ? t("Sending reset link…")
                  : t("Send reset link")}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
