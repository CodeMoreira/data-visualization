import { useState } from "preact/hooks";
import { appSettings } from "../../../utils/appSettings.ts";

export default function SettingsSection() {
  const [settingsForm, setSettingsForm] = useState(appSettings.value);
  const [error, setError] = useState("");

  const onSave = async () => {
    try {
      await fetch("/api/app-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm)
      });
      globalThis.location.reload();
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
      }
      console.error("Erro ao salvar configurações:", error);
      alert("Erro ao salvar configurações");
    }
  };

  return (
    <div>
      <h2 class="text-2xl font-bold mb-6">Configurações</h2>
      <div class="bg-slate-800 rounded-lg p-6 max-w-md">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-2">
              Título da Aplicação
            </label>
            <input
              type="text"
              value={settingsForm.appTitle}
              onInput={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  appTitle: (e.target as HTMLInputElement).value
                })
              }
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-2">
              Idioma
            </label>
            <select
              value={settingsForm.language}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  language: (e.target as HTMLSelectElement).value
                })
              }
              class="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              <option value="pt-BR">Português (Brasil)</option>
              <option value="en-US">English (US)</option>
            </select>
          </div>
        </div>
        {error && <p class="text-red-500 mt-4">{error}</p>}
        <div class="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onSave}
            class="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
          >
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  );
}
