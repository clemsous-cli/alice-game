type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
};

export function SettingSlider({ label, value, min, max, step, display, onChange }: Props) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between gap-3">
        <span>{label}</span>
        <strong>{display}</strong>
      </span>
      <input
        type="range"
        className="h-11 w-full accent-ink"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}
