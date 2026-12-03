// src/type/electron.d.ts
import type { Unit } from "./units";

export interface ElectronAPI {
  isElectron: boolean;

  // --- Cấu hình mạng ---
  getNetworkConfig: () => Promise<{
    mode: "HOST" | "CLIENT";
    serverUrl?: string;
    hostPort?: number;
  } | null>;
  setNetworkConfig: (config: any) => Promise<any>;
  testConnection: (serverUrl: string) => Promise<any>;
  getNetworkInfo: () => Promise<any>;

  // --- Cơ sở dữ liệu ---
  loadDatabase: () => Promise<{
    success: boolean;
    data?: any;
    message?: string;
  }>;
  saveDatabase: (
    payload: any,
  ) => Promise<{ success: boolean; message?: string }>;

  // --- Cửa sổ ---
  focusWindow: () => Promise<void>;

  // --- Xác thực ---
  login: (credentials: { username: string; password: string }) => Promise<any>;
  register: (userData: any) => Promise<any>;

  // --- Sự kiện ---
  onNetworkConfigChanged: (callback: (data: any) => void) => () => void;

  // --- Đơn vị ---
  units: {
    read: () => Promise<Unit[]>;
    write: (units: Unit[]) => Promise<{ success: boolean; message?: string }>;
  };
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
