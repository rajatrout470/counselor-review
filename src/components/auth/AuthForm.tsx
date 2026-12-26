"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles, fieldStyle } from "@/components/buttonStyles";
import { Field } from "@/components/DialogForm";
import { Logo } from "@/components/Logo";
import { callApi, errorMessage } from "@/store/api";

const TEXT = {
  login: { title: "Sign in", intro: "See which of your students need you this week.", button: "Sign in", busy: "Signing in…", question: "New here?", link: "Create an account", href: "/signup" },
  signup: { title: "Create your account", intro: "Your students and the changes you made in the demo come with you.", button: "Create account", busy: "Creating…", question: "Already have an account?", link: "Sign in", href: "/login" },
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
    <main className="mx-auto my-auto w-[calc(100%-24px)] max-w-[420px] rounded-card bg-card p-9 max-md:p-6">
      <Logo />
      <h1 className="mt-8 text-title font-medium">{text.title}</h1>
      <p className="mt-1 mb-6 text-muted">{text.intro}</p>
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
            className="absolute right-1 bottom-0 pointer-coarse:min-h-11 min-h-9 cursor-pointer rounded-full px-3 text-meta text-muted hover:text-ink"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <p role="alert" className="font-medium text-danger empty:hidden">{error}</p>
        <button type="submit" disabled={isBusy} className={`${buttonStyles.primary} mt-1`}>{isBusy ? text.busy : text.button}</button>
      </form>
      <p className="mt-6 text-muted">
        {text.question} <Link href={text.href} className={buttonStyles.quiet}>{text.link}</Link>
      </p>
      <p><Link href="/" className={buttonStyles.quiet}>Continue without an account</Link></p>
    </main>
  );
}
