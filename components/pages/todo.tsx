import { isLive } from "@/lib/site-mode";
import { Eyebrow } from "@/components/ui";

/**
 * Stands in for content still waiting on the owners. The marker and its note are
 * never printed: concept mode shows a small tag, the live site the fallback.
 */
export function Todo({
  text,
  fallback = null,
}: {
  text: string;
  fallback?: string | null;
}) {
  const todo = /^TODO(\([^)]*\))?:\s*/;
  if (!todo.test(text)) return <p>{text}</p>;
  if (isLive) return fallback && <p>{fallback}</p>;
  return (
    <p className="todo">
      <Eyebrow>Not confirmed yet</Eyebrow>
    </p>
  );
}
