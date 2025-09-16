import { signal } from "@preact/signals";

export interface Settings {
  appTitle: string;
  language: string;
}

export const appSettings = signal<Settings>({} as Settings);

export async function loadSettings() {
  try {
    const res = await fetch("/api/app-settings");
    if (res.ok) {
      const data = await res.json();
      appSettings.value = data;

      return { success: true };
    }

    return { success: false };
  } catch (_e) {
    return { success: false };
  }
}
