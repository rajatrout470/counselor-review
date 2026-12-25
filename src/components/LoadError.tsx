import { buttonStyles } from "./buttonStyles";
import { Message } from "./Message";

export function LoadError({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-1">
      <Message title="Your students didn't load" text={error}>
        <button type="button" className={buttonStyles.primary} onClick={onRetry}>Try again</button>
      </Message>
    </div>
  );
}
