import type { ReactNode } from "react";

const KINDS = {
  secondary: "border-ink bg-white text-ink",
  primary: "border-rose bg-rose text-white",
  valid: "border-leaf bg-leaf text-white",
};

type Props = {
  kind?: keyof typeof KINDS;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function ActionButton({ kind = "secondary", disabled, onClick, children }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-14 flex-1 rounded-md border-2 px-2 text-lg font-bold disabled:opacity-40 short:min-h-11 short:text-base ${KINDS[kind]}`}
    >
      {children}
    </button>
  );
}
