"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { DialogForm } from "@/components/DialogForm";
import { HelpDialog } from "@/components/HowItWorks";
import { callApi, errorMessage } from "@/store/api";
import { resetDemo } from "@/store/caseloadStore";
import { setTheme, useTheme } from "@/store/theme";
import { showToast } from "@/store/toast";
import { useAccount } from "@/store/useCaseload";

function initials(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  return [words[0], words.length > 1 ? words.at(-1) : ""].map((word) => [...(word ?? "")][0]?.toUpperCase() ?? "").join("");
}

/** The counselor's account, and the settings nobody needs during a review. */
export function AccountMenu() {
  const account = useAccount();
  const isDark = useTheme() === "dark";
  const [isResetting, setIsResetting] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const id = useId();
  if (!account) return <span className="size-12" />;
  const isGuest = account.email === null;

  async function signOut() {
    try {
      await callApi("POST", "/logout", null);
      // A full page load, so nothing of this caseload stays in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    } catch (error) {
      showToast({ message: `Not signed out. ${errorMessage(error)}`, isError: true });
    }
  }

  const item = "flex min-h-9 w-full cursor-pointer items-center justify-between rounded-row px-3 text-left -outline-offset-2 hover:bg-hover pointer-coarse:min-h-11";
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={isGuest ? "Demo menu" : `Account: ${account.name}`}
        className="flex h-12 flex-none cursor-pointer items-center gap-2.5 rounded-full bg-card p-1 hover:bg-hover md:pr-4"
      >
        <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-selected font-medium text-link">{initials(account.name)}</span>
        <span className="max-w-36 truncate max-md:hidden">{account.name}</span>
      </button>
      {/* The browser closes a popover on Escape or a click outside. */}
      <div id={id} popover="auto" className="fixed inset-auto top-20 right-3 m-0 w-64 rounded-card bg-card p-2.5 text-ink shadow-overlay md:right-6 min-[1440px]:right-[calc(50vw-696px)]">
        <div className="mb-1.5 border-b border-line px-3 pt-1.5 pb-2.5">
          <p className="truncate font-medium">{isGuest ? "You're using the demo" : account.name}</p>
          {isGuest
            ? <p className="text-meta text-muted">Only you see your changes. This browser keeps them for 30 days.</p>
            : <p className="truncate text-meta text-muted">{account.email}</p>}
        </div>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className={item} onClick={() => setIsHelpOpen(true)}>How it works</button>
        <button type="button" role="switch" aria-checked={isDark} className={item} onClick={() => setTheme(isDark ? "light" : "dark")}>
          Dark mode <span aria-hidden="true" className="text-muted">{isDark ? "On" : "Off"}</span>
        </button>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className={item} onClick={() => setIsResetting(true)}>Reset demo data</button>
        {isGuest ? (
          <>
            <Link href="/signup" className={item}>Create an account</Link>
            <Link href="/login" className={item}>Sign in</Link>
          </>
        ) : (
          <button type="button" className={item} onClick={signOut}>Sign out</button>
        )}
      </div>
      {isHelpOpen && <HelpDialog onClose={() => setIsHelpOpen(false)} />}
      {isResetting && (
        <DialogForm
          title="Reset demo data?"
          submitLabel="Reset everything"
          isDanger
          onSubmit={async () => {
            await resetDemo();
            showToast({ message: "Demo data reset." });
          }}
          onClose={() => setIsResetting(false)}
        >
          <p>This undoes every change, removes students you added and brings back the original 35. They are all fictional.</p>
        </DialogForm>
      )}
    </>
  );
}
