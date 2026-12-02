import type { Unit } from "../type/units";

const STORAGE_KEY = "app_units";

// Fallback cho môi trường không có electronAPI (browser dev, chế độ CLIENT)
const localStore = {
  read(): Unit[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },
  write(units: Unit[]): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(units));
      return true;
    } catch {
      return false;
    }
  },
};

const hasElectronUnits = () =>
  typeof window !== "undefined" && !!window.electronAPI?.units;

export const unitService = {
  async getAll(): Promise<Unit[]> {
    if (hasElectronUnits()) {
      return window.electronAPI.units.read();
    }
    return localStore.read();
  },

  async save(units: Unit[]): Promise<boolean> {
    if (hasElectronUnits()) {
      const result = await window.electronAPI.units.write(units);
      return result.success;
    }
    return localStore.write(units);
  },
};
