import Link from "next/link";
import { buttonStyles } from "@/components/buttonStyles";
import { Message } from "@/components/Message";

export default function NotFound() {
  return (
    <main className="flex flex-1">
      <Message title="Page not found" text="This page doesn't exist or has moved.">
        <Link href="/" className={buttonStyles.primary}>Go to overview</Link>
      </Message>
    </main>
  );
}
