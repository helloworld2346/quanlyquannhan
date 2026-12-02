// electron/main.cjs
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const dbManager = require("./database.cjs");
const lanServer = require("./lanServer.cjs");
import fs from "node:fs/promises";
import path from "node:path";

let mainWindow = null;
let currentNetworkConfig = {
  mode: "HOST",
  hostPort: 8080,
  serverUrl: "http://127.0.0.1:8080",
};

/**
 * Hàm gọi API chuyển tiếp từ Máy trạm (CLIENT) tới Máy chủ (HOST)
 */
async function clientFetch(endpoint, options = {}, timeoutMs = 7000) {
  let baseUrl = (
    currentNetworkConfig.serverUrl || "http://127.0.0.1:8080"
  ).trim();
  if (!baseUrl.startsWith("http://") && !baseUrl.startsWith("https://")) {
    baseUrl = `http://${baseUrl}`;
  }
  baseUrl = baseUrl.replace(/\/+$/, "");

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const fullUrl = `${baseUrl}${cleanEndpoint}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(fullUrl, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    clearTimeout(timer);

    const json = await response.json().catch(() => null);
    return {
      ok: response.ok,
      status: response.status,
      data: json,
    };
  } catch (err) {
    clearTimeout(timer);
    const isTimeout = err.name === "AbortError";
    return {
      ok: false,
      status: 0,
      error: isTimeout
        ? "Hết thời gian chờ phản hồi từ máy chủ (Timeout)"
        : err.message,
    };
  }
}

/**
 * Đăng ký tất cả các IPC Handlers
 */
function registerIpcHandlers() {
  // 1. Lấy cấu hình mạng hiện tại
  ipcMain.handle("network:get-config", async () => {
    const status = lanServer.getServerStatus();
    return {
      ...currentNetworkConfig,
      ...status,
    };
  });

  // 2. Lấy thông tin mạng & danh sách IP
  ipcMain.handle("network:get-info", async () => {
    return {
      ...lanServer.getServerStatus(),
      mode: currentNetworkConfig.mode,
    };
  });

  // 3. Cập nhật cấu hình mạng (Đổi Mode HOST <-> CLIENT hoặc đổi Port/ServerUrl)
  ipcMain.handle("network:set-config", async (_event, newConfig) => {
    try {
      const mergedConfig = {
        mode: newConfig.mode === "CLIENT" ? "CLIENT" : "HOST",
        hostPort: Number(newConfig.hostPort) || 8080,
        serverUrl: (newConfig.serverUrl || "http://127.0.0.1:8080").trim(),
      };

      // Lưu vào SQLite
      await dbManager.saveNetworkConfig(mergedConfig);
      currentNetworkConfig = mergedConfig;

      // Áp dụng chế độ
      if (currentNetworkConfig.mode === "HOST") {
        await lanServer.startLanServer(currentNetworkConfig.hostPort);
      } else {
        await lanServer.stopLanServer();
      }

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send(
          "network:config-changed",
          currentNetworkConfig,
        );
      }

      return {
        success: true,
        config: currentNetworkConfig,
        ...lanServer.getServerStatus(),
      };
    } catch (err) {
      console.error("[Main] Lỗi thiết lập cấu hình mạng:", err);
      return {
        success: false,
        message: err.message,
      };
    }
  });

  // 4. Kiểm tra kết nối tới Máy chủ (Ping & đo độ trễ Latency)
  ipcMain.handle("network:test-connection", async (_event, targetUrl) => {
    if (!targetUrl) {
      return {
        success: false,
        message: "Vui lòng cung cấp URL hoặc địa chỉ IP của máy chủ!",
      };
    }

    let cleanUrl = targetUrl.trim();
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
      cleanUrl = `http://${cleanUrl}`;
    }
    cleanUrl = cleanUrl.replace(/\/+$/, "");

    const testUrl = `${cleanUrl}/api/health`;
    const startTime = Date.now();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(testUrl, { signal: controller.signal });
      clearTimeout(timeout);
      const latencyMs = Date.now() - startTime;

      if (!response.ok) {
        return {
          success: false,
          latencyMs,
          message: `Máy chủ phản hồi với mã lỗi HTTP ${response.status}`,
        };
      }

      const info = await response.json();
      return {
        success: true,
        latencyMs,
        serverInfo: info,
        message: `Kết nối thành công! Độ trễ: ${latencyMs}ms`,
      };
    } catch (err) {
      clearTimeout(timeout);
      const latencyMs = Date.now() - startTime;
      const isTimeout = err.name === "AbortError";
      return {
        success: false,
        latencyMs,
        message: isTimeout
          ? "Không thể kết nối: Quá thời gian chờ (Timeout - 5000ms). Vui lòng kiểm tra lại IP/Port và tường lửa (Firewall)."
          : `Không thể kết nối tới máy chủ (${err.message}). Vui lòng kiểm tra địa chỉ và dây mạng.`,
      };
    }
  });

  // 5. Tải dữ liệu CSDL (IPC db:load)
  ipcMain.handle("db:load", async () => {
    if (currentNetworkConfig.mode === "HOST") {
      try {
        const data = dbManager.getAllData();
        return { success: true, mode: "HOST", data };
      } catch (err) {
        console.error("[Main] Lỗi đọc SQLite cục bộ:", err);
        return { success: false, mode: "HOST", message: err.message };
      }
    } else {
      // Chế độ CLIENT: Chuyển tiếp HTTP GET tới máy chủ
      const res = await clientFetch("/api/database", { method: "GET" });
      if (!res.ok) {
        return {
          success: false,
          mode: "CLIENT",
          message:
            res.error ||
            (res.data && res.data.message) ||
            "Không thể lấy dữ liệu từ Máy chủ HOST",
        };
      }
      return {
        success: true,
        mode: "CLIENT",
        data: res.data ? res.data.data : null,
      };
    }
  });

  // 6. Ghi lưu dữ liệu CSDL (IPC db:save)
  ipcMain.handle("db:save", async (_event, payload) => {
    if (currentNetworkConfig.mode === "HOST") {
      try {
        const result = await dbManager.saveAllData(payload);
        return { success: true, mode: "HOST", ...result };
      } catch (err) {
        console.error("[Main] Lỗi ghi SQLite cục bộ:", err);
        return { success: false, mode: "HOST", message: err.message };
      }
    } else {
      // Chế độ CLIENT: Chuyển tiếp HTTP POST tới máy chủ
      const res = await clientFetch("/api/database", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return {
          success: false,
          mode: "CLIENT",
          message:
            res.error ||
            (res.data && res.data.message) ||
            "Không thể lưu dữ liệu lên Máy chủ HOST",
        };
      }
      return {
        success: true,
        mode: "CLIENT",
        ...(res.data || {}),
      };
    }
  });

  // 7. Xác thực đăng nhập tập trung (IPC auth:login)
  ipcMain.handle("auth:login", async (_event, credentials) => {
    const { username, password } = credentials || {};
    if (currentNetworkConfig.mode === "HOST") {
      return dbManager.authenticateUser(username, password);
    } else {
      const res = await clientFetch("/api/accounts/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        return {
          success: false,
          message:
            res.error ||
            (res.data && res.data.message) ||
            "Đăng nhập qua Máy chủ thất bại",
        };
      }
      return res.data;
    }
  });

  // 8. Đăng ký tài khoản (IPC auth:register)
  ipcMain.handle("auth:register", async (_event, userData) => {
    if (currentNetworkConfig.mode === "HOST") {
      return await dbManager.registerUser(userData);
    } else {
      const res = await clientFetch("/api/accounts/register", {
        method: "POST",
        body: JSON.stringify(userData),
      });
      if (!res.ok) {
        return {
          success: false,
          message:
            res.error ||
            (res.data && res.data.message) ||
            "Đăng ký qua Máy chủ thất bại",
        };
      }
      return res.data;
    }
  });

  // 9. Yêu cầu chuyển OS focus vào cửa sổ và webContents (Khắc phục triệt để lỗi không focus vào ô nhập)
  ipcMain.handle("window:focus", () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.focus();
      if (mainWindow.webContents) {
        mainWindow.webContents.focus();
      }
    }
    return true;
  });
}

/**
 * Khởi tạo cửa sổ BrowserWindow chính
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 850,
    minWidth: 1024,
    minHeight: 700,
    show: false, // Ngăn hiển thị trước khi webContents sẵn sàng, tránh mất focus trên Windows
    title: "QUẢN LÝ QUÂN NHÂN VÀ TỔNG HỢP CHẤT LƯỢNG CHÍNH TRỊ",
    icon: path.join(__dirname, "../public/logo.ico"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // Hỗ trợ tải blob/ảnh cục bộ mượt mà
    },
    autoHideMenuBar: true,
  });

  // Gỡ bỏ hoàn toàn menu hệ thống để tránh lỗi kẹt focus phím Alt / menu bar trên Windows
  mainWindow.setMenu(null);

  const isDev = process.env.NODE_ENV === "development";

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  // Khi cửa sổ đã sẵn sàng hiển thị, kích hoạt và focus ngay vào webContents
  mainWindow.once("ready-to-show", () => {
    if (!mainWindow) return;
    mainWindow.show();
    mainWindow.focus();
    if (mainWindow.webContents) {
      mainWindow.webContents.focus();
    }
  });

  // Đảm bảo webContents luôn nhận focus khi tải trang xong
  mainWindow.webContents.on("did-finish-load", () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.focus();
      if (mainWindow.webContents) {
        mainWindow.webContents.focus();
      }
    }
  });

  // Khi cửa sổ nhận focus từ hệ điều hành (Alt+Tab hoặc click), chuyển ngay focus vào webContents
  mainWindow.on("focus", () => {
    if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
      mainWindow.webContents.focus();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Khởi chạy ứng dụng
app.whenReady().then(async () => {
  try {
    // 1. Khởi tạo CSDL SQLite & tối ưu WAL
    dbManager.initDatabase();

    // 2. Đọc cấu hình mạng đã lưu
    currentNetworkConfig = dbManager.getNetworkConfig();
    console.log("[Main] Khởi động với cấu hình mạng:", currentNetworkConfig);

    // 3. Nếu là chế độ HOST, tự động bật máy chủ LAN
    if (currentNetworkConfig.mode === "HOST") {
      await lanServer.startLanServer(currentNetworkConfig.hostPort || 8080);
    }

    // 4. Đăng ký các IPC Handlers
    registerIpcHandlers();

    // 5. Mở cửa sổ giao diện
    createWindow();
  } catch (err) {
    console.error("[Main] Lỗi khởi động ứng dụng:", err);
    createWindow();
  }
});

app.on("window-all-closed", () => {
  lanServer.stopLanServer();
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
const getUnitsFilePath = () => {
  if (!app.isPackaged) {
    // Khi chạy dự án ở chế độ development
    return path.join(app.getAppPath(), "src", "data", "units.json");
  }

  // Khi đóng gói ứng dụng, không ghi vào app.asar
  return path.join(app.getPath("userData"), "data", "units.json");
};

// Đọc danh sách đơn vị
ipcMain.handle("units:read", async () => {
  try {
    const content = await fs.readFile(getUnitsFilePath(), "utf-8");
    return JSON.parse(content);
  } catch {
    return [];
  }
});

ipcMain.handle("units:write", async (_event, units) => {
  if (!Array.isArray(units)) {
    throw new Error("Dữ liệu đơn vị không hợp lệ");
  }

  const filePath = getUnitsFilePath();

  await fs.writeFile(filePath, JSON.stringify(units, null, 2), "utf-8");

  return {
    success: true,
    message: "Lưu dữ liệu đơn vị thành công",
  };
});
