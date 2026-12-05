// Petites icônes dessinées en SVG (aucun fichier à télécharger)
const COMMON = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function KeyboardIcon() {
  return (
    <svg {...COMMON}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01M8 16h8" />
    </svg>
  );
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg {...COMMON}>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      {muted ? <path d="M16 9l6 6M22 9l-6 6" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12" />}
    </svg>
  );
}

export function EraseIcon() {
  return (
    <svg {...COMMON}>
      <path d="M9 5h12v14H9l-7-7zM12 9l6 6M18 9l-6 6" />
    </svg>
  );
}
