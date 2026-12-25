"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles, fieldStyle } from "@/components/buttonStyles";
import { Field } from "@/components/DialogForm";
import { Logo } from "@/components/Logo";
import { callApi, errorMessage } from "@/store/api";

const TEXT = {
  login: { title: "Sign in", button: "Sign in", busy: "Signing in…", question: "New here?", link: "Create an account", href: "/signup" },
  signup: { title: "Create your account", button: "Create account", busy: "Creating…", question: "Already have an account?", link: "Sign in", href: "/login" },
};

/** Where the visitor was heading. Ignores addresses on other websites. */
function destination(): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "/";
  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : "/";
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const text = TEXT[mode];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setIsBusy(true);
    setError("");
    try {
      await callApi("POST", `/${mode}`, null, fields);
      // A full page load, so nothing from an earlier account is left behind.
      window.location.assign(destination());
    } catch (problem) {
      setError(errorMessage(problem));
      setIsBusy(false);
    }
  }

  return (
    <main className="grid flex-1 gap-5 p-4 md:p-7 lg:grid-cols-2">
      <section className="flex flex-col justify-between gap-10 rounded-panel bg-forest p-10 text-white max-lg:hidden">
        <p className="flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em]"><Logo /> Caseload</p>
        <div>
          <p className="max-w-lg text-[46px] leading-[1.1] font-medium tracking-[-0.035em]">See which students need you first.</p>
          <p className="mt-4 max-w-md text-[17px] text-[#cfe3d9]">Interviews, deadlines and overdue work for your whole caseload, ranked every week.</p>
        </div>
      </section>

      <section className="flex items-center justify-center rounded-panel bg-white px-5 py-10">
        <div className="w-full max-w-sm">
          <p className="mb-8 flex items-center gap-2.5 text-xl font-semibold tracking-[-0.02em] lg:hidden"><Logo /> Caseload</p>
          <h1 className="mb-6 text-4xl font-medium tracking-[-0.03em]">{text.title}</h1>
          <form method="post" onSubmit={submit} noValidate className="flex flex-col gap-4">
            {mode === "signup" && (
              <Field label="Your name"><input name="name" autoComplete="name" maxLength={100} className={fieldStyle} /></Field>
            )}
            <Field label="Email"><input name="email" type="email" autoComplete="email" className={fieldStyle} /></Field>
            <div className="relative">
              <Field label={mode === "signup" ? "Password, at least 8 characters" : "Password"}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  className={`${fieldStyle} pr-18`}
                />
              </Field>
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-1 bottom-0 min-h-11 cursor-pointer rounded-[14px] px-3 text-[15px] text-muted hover:text-ink"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <p role="alert" className="font-medium text-[#b3300a] empty:hidden">{error}</p>
            <button type="submit" disabled={isBusy} className={`${buttonStyles.primary} mt-1`}>{isBusy ? text.busy : text.button}</button>
          </form>
          <p className="mt-6 text-muted">
            {text.question} <Link href={text.href} className={`${buttonStyles.quiet} text-ink`}>{text.link}</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
