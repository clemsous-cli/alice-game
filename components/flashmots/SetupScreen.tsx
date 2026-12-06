"use client";

import Link from "next/link";
import { listFor, NUMBERS } from "@/lib/flashmots/lists";
import type { Settings } from "@/lib/flashmots/settings";
import { LevelPicker } from "./LevelPicker";
import { ModePicker } from "./ModePicker";
import { NumberOptions } from "./NumberOptions";
import { SettingsPanel } from "./SettingsPanel";
import { WordCountStepper } from "./WordCountStepper";

type Props = {
  settings: Settings;
  onSettingsChange: (change: Partial<Settings>) => void;
  onStart: () => void;
};

export function SetupScreen({ settings, onSettingsChange, onStart }: Props) {
  const isNumbers = settings.level === NUMBERS;
  const available = listFor(settings.level, {
    from: settings.numberFrom,
    to: settings.numberTo,
    step: settings.numberStep,
    writing: settings.numberWriting,
  }).length;

  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-3xl flex-col gap-5">
      <header className="flex items-center justify-between gap-3 border-b-[3px] border-margin px-2 pb-1">
        <h1 className="min-w-0 font-cursive text-[clamp(1.4rem,7.5vw,2.25rem)] leading-loose">FlashMots</h1>
        <Link href="/" className="rounded-md border-2 border-ink bg-white px-4 py-3 font-bold">
          Accueil
        </Link>
      </header>

      <div className="flex flex-col gap-5 px-2">
        <LevelPicker value={settings.level} onChange={(level) => onSettingsChange({ level })} />
        {isNumbers && <NumberOptions settings={settings} onChange={onSettingsChange} />}
        <ModePicker value={settings.mode} noun={isNumbers ? "nombre" : "mot"} onChange={(mode) => onSettingsChange({ mode })} />
        <WordCountStepper
          value={Math.min(settings.wordCount, available)}
          max={available}
          noun={isNumbers ? "nombre" : "mot"}
          onChange={(wordCount) => onSettingsChange({ wordCount })}
        />
        <SettingsPanel settings={settings} onChange={onSettingsChange} />
      </div>

      {/* Le bouton reste visible en bas de l'écran même quand la page défile */}
      <div className="sticky bottom-0 mt-auto bg-paper/90 px-2 py-3">
        <button
          type="button"
          onClick={onStart}
          disabled={available === 0}
          className="min-h-16 w-full rounded-md bg-rose px-10 text-2xl font-bold text-white shadow-lg shadow-ink/20 disabled:opacity-40 sm:w-auto"
        >
          Je commence
        </button>
      </div>
    </main>
  );
}
