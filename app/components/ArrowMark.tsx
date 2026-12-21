export function ArrowMark({ direction = "up-right" }: { direction?: "up-right" | "down" }) {
  const path = direction === "down"
    ? "M8 2.4v10.4M3.6 9.2 8 13.6l4.4-4.4"
    : "M3.4 12.6 12.6 3.4M6.1 3.4h6.5v6.5";
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={path} stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}
