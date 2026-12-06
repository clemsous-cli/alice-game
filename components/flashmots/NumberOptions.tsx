import { MAX_NUMBER, numberWords } from "@/lib/flashmots/numbers";
import { NUMBER_STEPS, type Settings } from "@/lib/flashmots/settings";
import { NumberField } from "./NumberField";

type Props = { settings: Settings; onChange: (change: Partial<Settings>) => void };

// Raccourcis pour les dictées les plus demandées
const SHORTCUTS = [
  { name: "0 à 20", numberFrom: 0, numberTo: 20, numberStep: 1 },
  { name: "0 à 69", numberFrom: 0, numberTo: 69, numberStep: 1 },
  { name: "0 à 100", numberFrom: 0, numberTo: 100, numberStep: 1 },
  { name: "Dizaines", numberFrom: 10, numberTo: 100, numberStep: 10 },
  { name: "Centaines", numberFrom: 100, numberTo: MAX_NUMBER, numberStep: 100 },
] as const;

const STEP_NAMES = { 1: "de 1 en 1", 10: "de 10 en 10", 100: "de 100 en 100" };

const choiceClass = (selected: boolean) =>
  `min-h-12 rounded-md border-2 border-ink px-3 font-bold ${selected ? "bg-ink text-white" : "bg-white"}`;

/** Réglages de la dictée de nombres : de quel nombre à quel nombre, de combien en combien, en chiffres ou en lettres. */
export function NumberOptions({ settings, onChange }: Props) {
  const { numberFrom, numberTo, numberStep, numberWriting } = settings;
  const count = numberWords({ from: numberFrom, to: numberTo, step: numberStep, writing: "digits" }).length;

  return (
    <section className="flex flex-col gap-4 rounded-lg border-2 border-ink bg-white p-4">
      <h2 className="text-xl font-bold">Les nombres</h2>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Raccourcis">
        {SHORTCUTS.map((shortcut) => {
          const { name, ...values } = shortcut;
          const selected = numberFrom === values.numberFrom && numberTo === values.numberTo && numberStep === values.numberStep;
          return (
            <button key={name} type="button" aria-pressed={selected} className={choiceClass(selected)} onClick={() => onChange(values)}>
              {name}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="font-bold">De</span>
          <NumberField label="Du nombre" value={numberFrom} onChange={(value) => onChange({ numberFrom: value, numberTo: Math.max(numberTo, value) })} />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold">à</span>
          <NumberField label="Au nombre" value={numberTo} onChange={(value) => onChange({ numberTo: value, numberFrom: Math.min(numberFrom, value) })} />
        </div>
      </div>

      <div>
        <p className="mb-2 font-bold">Les nombres vont</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Saut entre les nombres">
          {NUMBER_STEPS.map((step) => (
            <button key={step} type="button" aria-pressed={numberStep === step} className={choiceClass(numberStep === step)} onClick={() => onChange({ numberStep: step })}>
              {STEP_NAMES[step]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 font-bold">L&apos;enfant écrit en</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Écriture des nombres">
          <button type="button" aria-pressed={numberWriting === "digits"} className={choiceClass(numberWriting === "digits")} onClick={() => onChange({ numberWriting: "digits" })}>
            chiffres (47)
          </button>
          <button type="button" aria-pressed={numberWriting === "letters"} className={choiceClass(numberWriting === "letters")} onClick={() => onChange({ numberWriting: "letters" })}>
            lettres (quarante-sept)
          </button>
        </div>
      </div>

      <p role="status" className="text-base">
        {count === 0 ? "Aucun nombre ne correspond : élargissez l'intervalle." : `${count} nombre${count > 1 ? "s" : ""} possible${count > 1 ? "s" : ""}.`}
      </p>
    </section>
  );
}
