"use client";

import { useEffect } from "react";
import { buttonStyles } from "@/components/buttonStyles";
import { Message } from "@/components/Message";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="flex flex-1">
      <Message title="Something went wrong" text="This page couldn't be shown. Your saved changes are safe.">
        <button type="button" className={buttonStyles.primary} onClick={retry}>Try again</button>
      </Message>
    </main>
  );
}
