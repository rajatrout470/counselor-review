"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Message } from "@/components/ui/Message";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="flex flex-1">
      <Message title="Something went wrong" text="This page couldn't be shown. Your saved changes are safe.">
        <Button variant="primary" onClick={retry}>Try again</Button>
      </Message>
    </main>
  );
}
