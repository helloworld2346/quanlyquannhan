import type { Unit } from "./type/units";

export interface ElectronAPI {
    units: {
        read: () => Promise<Unit[]>;
        write: (units: Unit[]) => Promise<{
            success: boolean;
            message?: string;
        }>;
    };

    // Giữ nguyên các API hiện tại của bạn ở đây
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}