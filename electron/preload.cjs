// electron/preload.cjs
const { contextBridge, ipcRenderer } = require('electron');

/**
 * Expose các API an toàn từ Electron Main Process vào window.electronAPI trong Renderer Process
 */
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,

  // --- CẤU HÌNH MẠNG VÀ TRẠNG THÁI ---
  getNetworkConfig: () => ipcRenderer.invoke('network:get-config'),
  setNetworkConfig: (config) => ipcRenderer.invoke('network:set-config', config),
  testConnection: (serverUrl) => ipcRenderer.invoke('network:test-connection', serverUrl),
  getNetworkInfo: () => ipcRenderer.invoke('network:get-info'),

  // --- CƠ SỞ DỮ LIỆU SQLITE & ĐỒNG BỘ LAN ---
  loadDatabase: () => ipcRenderer.invoke('db:load'),
  saveDatabase: (payload) => ipcRenderer.invoke('db:save', payload),

  // --- ĐIỀU KHIỂN CỬA SỔ & FOCUS ---
  focusWindow: () => ipcRenderer.invoke('window:focus'),

  // --- XÁC THỰC TÀI KHOẢN TẬP TRUNG ---
  login: (credentials) => ipcRenderer.invoke('auth:login', credentials),
  register: (userData) => ipcRenderer.invoke('auth:register', userData),

  // --- LẮNG NGHE SỰ KIỆN TỪ MAIN PROCESS ---
  onNetworkConfigChanged: (callback) => {
    const subscription = (_event, data) => callback(data);
    ipcRenderer.on('network:config-changed', subscription);
    return () => ipcRenderer.removeListener('network:config-changed', subscription);
  },
  units: {
    read: () => ipcRenderer.invoke("units:read"),
    write: (units) => ipcRenderer.invoke("units:write", units),
  },
});
