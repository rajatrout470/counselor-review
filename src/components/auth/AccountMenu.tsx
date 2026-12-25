"use client";

import { Avatar } from "@/components/Avatar";
import { buttonStyles } from "@/components/buttonStyles";
import { callApi, errorMessage } from "@/store/api";
import { showToast } from "@/store/toast";
import { useAccount } from "@/store/useCaseload";

export function AccountMenu() {
  const account = useAccount();
  if (!account) return <span className="size-11 flex-none" />;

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

  return (
    <>
      <button type="button" popoverTarget="account-menu" aria-label="Your account" className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full hover:bg-white">
        <Avatar name={account.name} />
      </button>
      {/* The browser closes a popover on Escape or a click outside. */}
      <div id="account-menu" popover="auto" className="fixed inset-auto top-17 right-4 m-0 w-72 rounded-3xl border border-line bg-white p-5 text-ink shadow-lg md:right-7">
        <p className="font-medium">{account.name}</p>
        <p className="mb-3 truncate text-[15px] text-muted">{account.email}</p>
        <button type="button" className={`${buttonStyles.dark} w-full`} onClick={signOut}>Sign out</button>
      </div>
    </>
  );
}
