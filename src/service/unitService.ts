import type { Unit } from "../type/units";

export const unitService = {
    async getAll(): Promise<Unit[]> {
        return window.electronAPI.units.read();
    },

    async save(units: Unit[]): Promise<boolean> {
        const result = await window.electronAPI.units.write(units);
        return result.success;
    },
};