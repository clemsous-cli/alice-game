type Props = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function SettingToggle({ label, checked, onChange }: Props) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="size-6 shrink-0 accent-ink" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}
