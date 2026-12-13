import { isLive } from "@/lib/site-mode";

/**
 * Shows content still waiting on the owners. Concept mode marks it plainly;
 * the live site never prints a TODO and shows the fallback instead.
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
      <strong>TODO</strong> {text.replace(todo, "")}
    </p>
  );
}
