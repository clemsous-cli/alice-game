/** Barre qui se vide pendant la durée donnée. */
export function TimeBar({ durationMs }: { durationMs: number }) {
  return (
    <div aria-hidden="true" className="h-3 w-4/5 shrink-0 overflow-hidden rounded-full bg-mist">
      <div className="h-full origin-left bg-ink" style={{ animation: `drain ${durationMs}ms linear forwards` }} />
    </div>
  );
}
