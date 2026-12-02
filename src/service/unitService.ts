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

const getElectronUnits = () =>
  typeof window !== "undefined" ? window.electronAPI?.units : undefined;

export const unitService = {
  async getAll(): Promise<Unit[]> {
    const api = getElectronUnits();
    if (api) {
      return api.read();
    }
    return localStore.read();
  },

  async save(units: Unit[]): Promise<boolean> {
    const api = getElectronUnits();
    if (api) {
      const result = await api.write(units);
      return result.success;
    }
    return localStore.write(units);
  },
};
