import type { Settings } from "@/lib/flashmots/settings";
import { stopSpeaking } from "@/lib/flashmots/speech";
import { KeyboardIcon, SoundIcon } from "./Icons";

type Props = {
  isTouch: boolean;
  settings: Settings;
  onSettingsChange: (change: Partial<Settings>) => void;
  onQuit: () => void;
};

const ICON_BUTTON = "flex size-11 items-center justify-center rounded-md border-2 border-ink";

export function PlayHeader({ isTouch, settings, onSettingsChange, onQuit }: Props) {
  return (
    <header className="flex items-center gap-2">
      <button type="button" onClick={onQuit} className="min-h-11 rounded-md border-2 border-ink bg-white px-3 font-bold">
        Quitter
      </button>
      <h1 className="min-w-0 flex-1 text-center font-cursive text-xl leading-loose whitespace-nowrap">FlashMots</h1>

      {/* Bouton réservé à l'ordinateur : sur téléphone le clavier du jeu est indispensable */}
      {!isTouch && (
        <button
          type="button"
          aria-pressed={settings.desktopKeyboard}
          title={settings.desktopKeyboard ? "Masquer le clavier à l'écran" : "Afficher le clavier à l'écran"}
          aria-label="Clavier à l'écran"
          onClick={() => onSettingsChange({ desktopKeyboard: !settings.desktopKeyboard })}
          className={`${ICON_BUTTON} ${settings.desktopKeyboard ? "bg-ink text-white" : "bg-white"}`}
        >
          <KeyboardIcon />
        </button>
      )}

      <button
        type="button"
        aria-pressed={settings.sound}
        aria-label="Son"
        title={settings.sound ? "Couper le son" : "Activer le son"}
        onClick={() => {
          if (settings.sound) stopSpeaking();
          onSettingsChange({ sound: !settings.sound });
        }}
        className={`${ICON_BUTTON} bg-white`}
      >
        <SoundIcon muted={!settings.sound} />
      </button>
    </header>
  );
}
