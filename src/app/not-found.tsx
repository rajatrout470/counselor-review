import { ButtonLink } from "@/components/ui/Button";
import { Message } from "@/components/ui/Message";

export default function NotFound() {
  return (
    <main className="flex flex-1">
      <Message title="Page not found" text="This page doesn't exist or has moved.">
        <ButtonLink href="/" variant="primary">Go to overview</ButtonLink>
      </Message>
    </main>
  );
}
