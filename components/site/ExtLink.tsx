import { isValidElement, type ReactNode } from "react";

/** The link's own text as a reader sees it, leaving out parts hidden from screen readers (arrows, marks). */
function shownText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(shownText).join("");
  if (isValidElement<{ children?: ReactNode; "aria-hidden"?: boolean | "true" | "false" }>(node)) {
    const hidden = node.props["aria-hidden"];
    if (hidden === true || hidden === "true") return "";
    return shownText(node.props.children);
  }
  return "";
}

/**
 * External link: new tab, safe rel, announced as external. `context` extends the accessible name.
 * The name says each thing once: the link text, then the context only where the text does not already
 * hold it (or the context alone where it holds the text), then "(opens in a new tab)".
 */
export default function ExtLink({
  href,
  className,
  children,
  context,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  context?: string;
}) {
  const shown = shownText(children).replace(/\s+/g, " ").trim();
  const extra = context?.trim();
  let label: string | undefined;
  if (extra) {
    const s = shown.toLowerCase();
    const c = extra.toLowerCase();
    const name = !shown || c.includes(s) ? extra : s.includes(c) ? shown : `${shown}, ${extra}`;
    label = `${name} (opens in a new tab)`;
  }
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer" aria-label={label}>
      {children}
      {!label && <span className="sr-only">{" (opens in a new tab)"}</span>}
    </a>
  );
}
