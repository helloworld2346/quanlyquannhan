// electron/lanServer.cjs
const express = require('express');
const cors = require('cors');
const http = require('http');
const os = require('os');
const dbManager = require('./database.cjs');

let serverInstance = null;
let currentPort = 8080;
let isStarting = false;

/**
 * Tự động quét và lấy danh sách địa chỉ IPv4 nội bộ của máy chủ (LAN)
 * Bỏ qua IPv6 và địa chỉ loopback nội bộ (127.0.0.1).
 */
function getLocalIPv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Chỉ lấy IPv4 và không phải loopback nội bộ
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push(iface.address);
      }
    }
  }

  // Trường hợp máy trạm hoàn toàn ngắt mạng (offline)
  if (addresses.length === 0) {
    addresses.push('127.0.0.1');
  }

  return addresses;
}

/**
 * Khởi tạo ứng dụng Express với đầy đủ Middleware và API Endpoints
 */
function createExpressApp() {
  const app = express();

  // 1. Cho phép CORS truy cập trong mạng nội bộ LAN
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // 2. Tăng dung lượng JSON Parser lên 100MB để hỗ trợ đồng bộ dữ liệu lớn
  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ extended: true, limit: '100mb' }));

  // Request logger (trong dev mode)
  if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
      console.log(`[LAN Server] ${req.method} ${req.url} from ${req.ip}`);
      next();
    });
  }

  // --- REST API ENDPOINTS ---

  /**
   * GET /api/health
   * Trả về trạng thái máy chủ, phiên bản, thời gian và trạng thái tài khoản Admin
   * Dùng cho máy trạm ping kiểm tra kết nối & đo độ trễ (latency)
   */
  app.get('/api/health', (req, res) => {
    try {
      const hasAdmin = dbManager.hasAdminAccount();
      const accountsCount = dbManager.getAccountsCount();
      res.json({
        status: 'ok',
        serverName: 'QLQN-LAN-Host',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        hasAdmin,
        accountsCount,
        port: currentPort,
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  });

  /**
   * GET /api/network-info
   * Trả về cổng và danh sách IP của máy chủ
   */
  app.get('/api/network-info', (req, res) => {
    const ipList = getLocalIPv4Addresses();
    res.json({
      port: currentPort,
      ipAddresses: ipList,
      serverUrls: ipList.map((ip) => `http://${ip}:${currentPort}`),
      isRunning: Boolean(serverInstance),
    });
  });

  /**
   * GET /api/database
   * Trả về toàn bộ dữ liệu hiện tại từ SQLite dưới dạng JSON
   */
  app.get('/api/database', (req, res) => {
    try {
      const data = dbManager.getAllData();
      res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error('[LAN Server] Lỗi GET /api/database:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /**
   * POST /api/database
   * Nhận payload cập nhật và ghi đồng bộ vào SQLite thông qua Transaction Queue an toàn
   */
  app.post('/api/database', async (req, res) => {
    try {
      const payload = req.body;
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ success: false, message: 'Dữ liệu không hợp lệ' });
      }

      const saveResult = await dbManager.saveAllData(payload);
      res.json({
        success: true,
        message: 'Đồng bộ dữ liệu thành công',
        ...saveResult,
      });
    } catch (error) {
      console.error('[LAN Server] Lỗi POST /api/database:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /**
   * POST /api/accounts/login
   * Xác thực đăng nhập tập trung trên máy chủ
   */
  app.post('/api/accounts/login', (req, res) => {
    try {
      const { username, password } = req.body;
      const result = dbManager.authenticateUser(username, password);

      if (!result.success) {
        return res.status(401).json(result);
      }

      res.json(result);
    } catch (error) {
      console.error('[LAN Server] Lỗi POST /api/accounts/login:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /**
   * POST /api/accounts/register
   * Đăng ký tài khoản (tài khoản đầu tiên tự động thành Admin, các tài khoản sau PENDING)
   */
  app.post('/api/accounts/register', async (req, res) => {
    try {
      const result = await dbManager.registerUser(req.body);
      if (!result.success) {
        return res.status(400).json(result);
      }
      res.status(201).json(result);
    } catch (error) {
      console.error('[LAN Server] Lỗi POST /api/accounts/register:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /**
   * GET /api/accounts/list
   * Lấy danh sách tất cả tài khoản người dùng từ SQLite
   */
  app.get('/api/accounts/list', (req, res) => {
    try {
      const data = dbManager.getAllData();
      res.json({
        success: true,
        users: data.users || [],
      });
    } catch (error) {
      console.error('[LAN Server] Lỗi GET /api/accounts/list:', error);
      res.status(500).json({ success: false, message: error.message, users: [] });
    }
  });

  // Catch-all 404 cho API không xác định
  app.use((req, res) => {
    res.status(404).json({ success: false, message: `Endpoint ${req.url} không tồn tại` });
  });

  return app;
}

/**
 * Khởi động máy chủ Express LAN
 * @param {number} port - Cổng lắng nghe (mặc định 8080)
 */
function startLanServer(port = 8080) {
  if (serverInstance) {
    if (currentPort === port) {
      console.log(`[LAN Server] Máy chủ đã đang chạy trên cổng ${port}`);
      return Promise.resolve(getServerStatus());
    }
    // Cần đổi cổng: Dừng máy chủ cũ trước
    return stopLanServer().then(() => startLanServer(port));
  }

  if (isStarting) {
    return Promise.resolve(getServerStatus());
  }

  isStarting = true;
  currentPort = port;

  return new Promise((resolve, reject) => {
    const app = createExpressApp();
    const server = http.createServer(app);

    server.on('error', (err) => {
      isStarting = false;
      serverInstance = null;
      console.error(`[LAN Server] Lỗi khởi động máy chủ trên cổng ${port}:`, err);
      reject(err);
    });

    server.listen(port, '0.0.0.0', () => {
      isStarting = false;
      serverInstance = server;
      const ips = getLocalIPv4Addresses();
      console.log(`=======================================================`);
      console.log(`[LAN Server] Máy chủ HOST đã khởi chạy thành công!`);
      console.log(`[LAN Server] Lắng nghe trên cổng: ${port} (0.0.0.0)`);
      console.log(`[LAN Server] Các địa chỉ kết nối cho Máy trạm (CLIENT):`);
      ips.forEach((ip) => {
        console.log(`  -> http://${ip}:${port}`);
      });
      console.log(`=======================================================`);

      resolve(getServerStatus());
    });
  });
}

/**
 * Dừng máy chủ Express LAN
 */
function stopLanServer() {
  return new Promise((resolve) => {
    if (!serverInstance) {
      resolve(true);
      return;
    }

    serverInstance.close(() => {
      console.log('[LAN Server] Đã dừng máy chủ Express LAN.');
      serverInstance = null;
      resolve(true);
    });
  });
}

/**
 * Lấy trạng thái hiện tại của máy chủ
 */
function getServerStatus() {
  const ipList = getLocalIPv4Addresses();
  return {
    isRunning: Boolean(serverInstance),
    port: currentPort,
    ipAddresses: ipList,
    serverUrls: ipList.map((ip) => `http://${ip}:${currentPort}`),
  };
}

module.exports = {
  startLanServer,
  stopLanServer,
  getServerStatus,
  getLocalIPv4Addresses,
};
