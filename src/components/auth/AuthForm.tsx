"use client";

import { useState } from "react";
import { Logo } from "@/components/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Title } from "@/components/ui/Heading";
import { cardStyle } from "@/components/ui/styles";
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
    <main className={`mx-auto my-auto w-[calc(100%-24px)] max-w-[420px] ${cardStyle}`}>
      <Logo />
      <Title className="mt-8">{text.title}</Title>
      <p className="mt-1 mb-6 text-muted">{text.intro}</p>
      <form method="post" onSubmit={submit} noValidate className="flex flex-col gap-4">
        {mode === "signup" && (
          <TextField label="Your name" name="name" autoComplete="name" maxLength={100} />
        )}
        <TextField label="Email" name="email" type="email" autoComplete="email" />
        <div className="relative">
          <TextField
            label={mode === "signup" ? "Password, at least 8 characters" : "Password"}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className="pr-18"
          />
          <Button
            variant="quiet"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-1 bottom-0 px-3"
          >
            {showPassword ? "Hide" : "Show"}
          </Button>
        </div>
        <p role="alert" className="font-medium text-danger empty:hidden">{error}</p>
        <Button type="submit" disabled={isBusy} variant="primary" className="mt-1">{isBusy ? text.busy : text.button}</Button>
      </form>
      <p className="mt-6 text-muted">
        {text.question} <ButtonLink href={text.href} variant="quiet">{text.link}</ButtonLink>
      </p>
      <p><ButtonLink href="/" variant="quiet">Continue without an account</ButtonLink></p>
    </main>
  );
}
