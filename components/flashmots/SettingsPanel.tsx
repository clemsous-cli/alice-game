import type { Settings } from "@/lib/flashmots/settings";
import { SettingSlider } from "./SettingSlider";
import { SettingToggle } from "./SettingToggle";

type Props = { settings: Settings; onChange: (change: Partial<Settings>) => void };

/** Réglages pour l'adulte, repliés par défaut pour ne pas encombrer l'écran de l'enfant. */
export function SettingsPanel({ settings, onChange }: Props) {
  return (
    <details className="rounded-md border-2 border-ink bg-white">
      <summary className="flex min-h-14 cursor-pointer items-center px-4 text-lg font-bold">Réglages (pour les adultes)</summary>
      <div className="flex flex-col gap-4 border-t-2 border-mist p-4">
        <SettingSlider
          label="Temps pour lire le mot"
          value={settings.readingFactor}
          min={1}
          max={9}
          step={0.5}
          display={settings.readingFactor <= 3 ? "court" : settings.readingFactor >= 7 ? "long" : "moyen"}
          onChange={(readingFactor) => onChange({ readingFactor })}
        />
        <SettingSlider
          label="Temps pour le garder en tête"
          value={settings.memorySeconds}
          min={0}
          max={10}
          step={0.5}
          display={`${settings.memorySeconds} s`}
          onChange={(memorySeconds) => onChange({ memorySeconds })}
        />
        <SettingToggle label="Écriture cursive" checked={settings.cursive} onChange={(cursive) => onChange({ cursive })} />
        <SettingToggle label="Mots en MAJUSCULES" checked={settings.uppercase} onChange={(uppercase) => onChange({ uppercase })} />
        <SettingToggle label="Son activé" checked={settings.sound} onChange={(sound) => onChange({ sound })} />
        <SettingToggle
          label="Dire le mot quand il s'affiche"
          checked={settings.autoSpeak}
          onChange={(autoSpeak) => onChange({ autoSpeak })}
        />
        <SettingToggle
          label="Voix enregistrées (sinon voix de l'appareil)"
          checked={settings.recordedVoice}
          onChange={(recordedVoice) => onChange({ recordedVoice })}
        />
        <SettingToggle
          label="Les majuscules doivent être exactes"
          checked={settings.strictCase}
          onChange={(strictCase) => onChange({ strictCase })}
        />
        <SettingToggle
          label="Garder la réponse commencée quand on revoit le mot"
          checked={settings.keepAnswer}
          onChange={(keepAnswer) => onChange({ keepAnswer })}
        />
      </div>
    </details>
  );
}
