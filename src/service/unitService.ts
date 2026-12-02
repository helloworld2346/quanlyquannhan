import type { Unit } from "../type/units";

const STORAGE_KEY = "app_units";

// Fallback cho môi trường không có electronAPI và không có dev server (chế độ CLIENT)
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

// Dev server (vite) có endpoint /api/units — thử fetch, fail thì fallback
const devApi = {
  async read(): Promise<Unit[] | null> {
    try {
      const res = await fetch("/api/units");
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  },
  async write(units: Unit[]): Promise<boolean> {
    try {
      const res = await fetch("/api/units", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(units, null, 2),
      });
      return res.ok;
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
    if (api) return api.read();
    const fromFile = await devApi.read();
    if (fromFile !== null) return fromFile;
    return localStore.read();
  },

  async save(units: Unit[]): Promise<boolean> {
    const api = getElectronUnits();
    if (api) {
      const result = await api.write(units);
      return result.success;
    }
    if (await devApi.write(units)) return true;
    return localStore.write(units);
  },
};
