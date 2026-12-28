import { Button } from "./ui/Button";
import { Message } from "./ui/Message";

export function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-1">
      <Message title="Your students didn't load" text={error}>
        <Button variant="primary" onClick={onRetry}>Try again</Button>
      </Message>
    </div>
  );
}
