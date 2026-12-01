// electron/database.cjs
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db = null;
let writeQueue = Promise.resolve();

/**
 * Mutex Queue Transaction: Xử lý tuần tự mọi yêu cầu ghi/sửa dữ liệu.
 * Ngăn chặn triệt để lỗi khóa database (SQLITE_BUSY / database is locked)
 * khi nhiều máy trạm gửi yêu cầu ghi dữ liệu cùng lúc.
 */
function enqueueWrite(task) {
  return new Promise((resolve, reject) => {
    writeQueue = writeQueue
      .then(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (err) {
          reject(err);
        }
      })
      .catch((err) => {
        reject(err);
      });
  });
}

/**
 * Khởi tạo CSDL SQLite với cấu hình tối ưu cho mạng LAN
 * @param {string} customUserDataPath - Đường dẫn thư mục lưu file database.sqlite
 */
function initDatabase(customUserDataPath) {
  if (db) return db;

  let userDataPath = customUserDataPath;
  if (!userDataPath) {
    try {
      const { app } = require('electron');
      userDataPath = app ? app.getPath('userData') : process.cwd();
    } catch {
      userDataPath = process.cwd();
    }
  }

  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }

  const dbPath = path.join(userDataPath, 'database.sqlite');
  console.log('[SQLite] Đang mở cơ sở dữ liệu tại:', dbPath);

  db = new Database(dbPath, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : null,
  });

  // Cấu hình SQLite tối ưu cho môi trường mạng & đọc ghi đồng thời
  db.pragma('journal_mode = WAL');       // Write-Ahead Logging để đọc và ghi song song
  db.pragma('synchronous = NORMAL');     // Tăng tốc ghi đĩa mà vẫn đảm bảo toàn vẹn WAL
  db.pragma('busy_timeout = 5000');      // Tự động chờ tối đa 5000ms khi DB bị tranh chấp

  createTables();
  return db;
}

/**
 * Tạo cấu trúc bảng
 */
function createTables() {
  const schema = `
    -- Bảng cài đặt hệ thống (Key-Value)
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at TEXT
    );

    -- Bảng quản lý người dùng tập trung
    CREATE TABLE IF NOT EXISTS accounts (
      username TEXT PRIMARY KEY,
      password TEXT NOT NULL,
      fullName TEXT,
      unit TEXT,
      rank TEXT,
      position TEXT,
      role TEXT DEFAULT 'user',
      status TEXT DEFAULT 'pending',
      unitAccess TEXT DEFAULT '',
      canEdit INTEGER DEFAULT 0,
      tabPermissions TEXT DEFAULT '{}',
      createdAt TEXT,
      updatedAt TEXT
    );

    -- Bảng lưu trữ phân hệ dữ liệu ứng dụng (Soldiers, Evaluations,...)
    CREATE TABLE IF NOT EXISTS app_data (
      key TEXT PRIMARY KEY,
      json_value TEXT,
      updated_at TEXT
    );
  `;

  db.exec(schema);

  // Đảm bảo có cấu hình mạng mặc định
  const getSettingStmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const existingNetConfig = getSettingStmt.get('network_config');
  if (!existingNetConfig) {
    const defaultNetConfig = {
      mode: 'HOST',
      hostPort: 8080,
      serverUrl: 'http://127.0.0.1:8080',
    };
    const setSettingStmt = db.prepare(`
      INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
    `);
    setSettingStmt.run('network_config', JSON.stringify(defaultNetConfig), new Date().toISOString());
  }
}

/**
 * Lấy cấu hình mạng từ CSDL
 */
function getNetworkConfig() {
  try {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('network_config');
    if (row && row.value) {
      return JSON.parse(row.value);
    }
  } catch (err) {
    console.error('[SQLite] Lỗi getNetworkConfig:', err);
  }
  return {
    mode: 'HOST',
    hostPort: 8080,
    serverUrl: 'http://127.0.0.1:8080',
  };
}

/**
 * Lưu cấu hình mạng vào CSDL
 */
function saveNetworkConfig(config) {
  return enqueueWrite(() => {
    const stmt = db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);
    const now = new Date().toISOString();
    stmt.run('network_config', JSON.stringify(config), now);
    return config;
  });
}

/**
 * Lấy toàn bộ dữ liệu ứng dụng dưới dạng JSON Object
 */
function getAllData() {
  const result = {
    soldiers: [],
    evaluations: [],
    daily: {},
    partyEvaluations: [],
    studyEvaluations: [],
    officerEvaluations: [],
    qncnEvaluations: [],
    hsqcsEvaluations: [],
    partyProfileAdditions: [],
    users: [],
    settings: {},
    lastSyncedAt: new Date().toISOString(),
  };

  // 1. Đọc app_data
  const rows = db.prepare('SELECT key, json_value FROM app_data').all();
  for (const row of rows) {
    try {
      result[row.key] = JSON.parse(row.json_value);
    } catch {
      result[row.key] = row.json_value;
    }
  }

  // 2. Đọc accounts
  const users = db.prepare('SELECT * FROM accounts').all();
  result.users = users.map((u) => {
    let tabPermissions = {};
    try {
      tabPermissions = JSON.parse(u.tabPermissions || '{}');
    } catch {
      tabPermissions = {};
    }

    let unitAccess = u.unitAccess || '';
    if (typeof unitAccess === 'string' && (unitAccess.startsWith('[') || unitAccess.startsWith('{'))) {
      try {
        unitAccess = JSON.parse(unitAccess);
      } catch {}
    }

    return {
      ...u,
      unitAccess,
      canEdit: Boolean(u.canEdit),
      tabPermissions,
    };
  });

  // 3. Đọc settings
  const settingsRows = db.prepare('SELECT key, value FROM settings').all();
  for (const s of settingsRows) {
    try {
      result.settings[s.key] = JSON.parse(s.value);
    } catch {
      result.settings[s.key] = s.value;
    }
  }

  return result;
}

/**
 * Lưu toàn bộ dữ liệu (hoặc từng phần) vào SQLite thông qua Transaction Queue an toàn
 * @param {Object} payload - Dữ liệu cần đồng bộ
 */
function saveAllData(payload) {
  return enqueueWrite(() => {
    const runTransaction = db.transaction(() => {
      const now = new Date().toISOString();
      const upsertDataStmt = db.prepare(`
        INSERT INTO app_data (key, json_value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET json_value = excluded.json_value, updated_at = excluded.updated_at
      `);

      // Các trường dữ liệu chính của ứng dụng
      const dataKeys = [
        'soldiers',
        'evaluations',
        'daily',
        'partyEvaluations',
        'studyEvaluations',
        'officerEvaluations',
        'qncnEvaluations',
        'hsqcsEvaluations',
        'partyProfileAdditions',
      ];

      for (const key of dataKeys) {
        if (payload[key] !== undefined) {
          upsertDataStmt.run(key, JSON.stringify(payload[key]), now);
        }
      }

      // Cập nhật users nếu có trong payload
      if (Array.isArray(payload.users)) {
        const upsertUserStmt = db.prepare(`
          INSERT INTO accounts (username, password, fullName, unit, rank, position, role, status, unitAccess, canEdit, tabPermissions, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(username) DO UPDATE SET
            password = excluded.password,
            fullName = excluded.fullName,
            unit = excluded.unit,
            rank = excluded.rank,
            position = excluded.position,
            role = excluded.role,
            status = excluded.status,
            unitAccess = excluded.unitAccess,
            canEdit = excluded.canEdit,
            tabPermissions = excluded.tabPermissions,
            updatedAt = excluded.updatedAt
        `);

        for (const u of payload.users) {
          if (!u || !u.username) continue;
          upsertUserStmt.run(
            u.username,
            u.password || '',
            u.fullName || '',
            u.unit || '',
            u.rank || '',
            u.position || '',
            u.role || 'user',
            u.status || 'pending',
            typeof u.unitAccess === 'string' ? u.unitAccess : JSON.stringify(u.unitAccess || ''),
            u.canEdit ? 1 : 0,
            typeof u.tabPermissions === 'string' ? u.tabPermissions : JSON.stringify(u.tabPermissions || {}),
            u.createdAt || now,
            now
          );
        }

        // Đồng bộ xóa tài khoản khỏi CSDL nếu Admin đã chủ động xóa khỏi danh sách
        if (payload.users.length > 0) {
          const currentDbUsers = db.prepare('SELECT username FROM accounts').all();
          const payloadUsernames = new Set(payload.users.map((u) => u.username));
          const deleteStmt = db.prepare('DELETE FROM accounts WHERE username = ?');
          for (const row of currentDbUsers) {
            if (!payloadUsernames.has(row.username)) {
              deleteStmt.run(row.username);
            }
          }
        }
      }

      // Cập nhật settings nếu có
      if (payload.settings && typeof payload.settings === 'object') {
        const upsertSettingStmt = db.prepare(`
          INSERT INTO settings (key, value, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
        `);
        for (const [k, v] of Object.entries(payload.settings)) {
          upsertSettingStmt.run(k, typeof v === 'string' ? v : JSON.stringify(v), now);
        }
      }
    });

    // Thực thi transaction
    runTransaction();

    return {
      success: true,
      updatedAt: new Date().toISOString(),
    };
  });
}

/**
 * Đếm số lượng tài khoản trong CSDL
 */
function getAccountsCount() {
  const row = db.prepare('SELECT COUNT(*) as count FROM accounts').get();
  return row ? row.count : 0;
}

/**
 * Xác thực đăng nhập tập trung
 */
function authenticateUser(username, password) {
  if (!username || !password) {
    return { success: false, message: 'Vui lòng cung cấp đầy đủ tên đăng nhập và mật khẩu.' };
  }

  const user = db.prepare('SELECT * FROM accounts WHERE username = ?').get(username);
  if (!user) {
    return { success: false, message: 'Tên đăng nhập không tồn tại trong hệ thống.' };
  }

  if (user.password !== password) {
    return { success: false, message: 'Mật khẩu đăng nhập không chính xác.' };
  }

  if (user.status === 'pending') {
    return { success: false, status: 'pending', message: 'Tài khoản của bạn đang chờ Chỉ huy / Admin phê duyệt.' };
  }

  if (user.status === 'rejected') {
    return { success: false, status: 'rejected', message: 'Tài khoản của bạn đã bị từ chối truy cập.' };
  }

  let tabPermissions = {};
  try {
    tabPermissions = JSON.parse(user.tabPermissions || '{}');
  } catch {
    tabPermissions = {};
  }

  const safeUser = {
    ...user,
    canEdit: Boolean(user.canEdit),
    tabPermissions,
  };

  return {
    success: true,
    user: safeUser,
  };
}

/**
 * Đăng ký tài khoản người dùng
 * Quy tắc: Tài khoản đầu tiên đăng ký sẽ tự động thành Quản trị viên (Admin - approved).
 * Các tài khoản sau sẽ ở trạng thái PENDING chờ Admin duyệt.
 */
function registerUser(userData) {
  return enqueueWrite(() => {
    const { username, password, fullName, unit, rank, position } = userData;

    if (!username || !password || !fullName || !unit || !rank || !position) {
      return { success: false, message: 'Vui lòng điền đầy đủ tất cả thông tin đăng ký!' };
    }

    const existing = db.prepare('SELECT username FROM accounts WHERE username = ?').get(username);
    if (existing) {
      return { success: false, message: 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác!' };
    }

    const userCount = getAccountsCount();
    const isFirstAdmin = userCount === 0;

    const role = isFirstAdmin ? 'admin' : 'user';
    const status = isFirstAdmin ? 'approved' : 'pending';
    const unitAccess = isFirstAdmin ? 'ALL' : '';
    const canEdit = isFirstAdmin ? 1 : 0;
    const tabPermissions = '{}';
    const now = new Date().toISOString();

    const insertStmt = db.prepare(`
      INSERT INTO accounts (username, password, fullName, unit, rank, position, role, status, unitAccess, canEdit, tabPermissions, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertStmt.run(
      username,
      password,
      fullName,
      unit,
      rank,
      position,
      role,
      status,
      unitAccess,
      canEdit,
      tabPermissions,
      now,
      now
    );

    return {
      success: true,
      isFirstAdmin,
      message: isFirstAdmin
        ? 'Khởi tạo tài khoản Quản trị viên (Admin) thành công! Bạn có thể đăng nhập ngay.'
        : 'Đăng ký thành công! Vui lòng chờ Chỉ huy / Admin phê duyệt tài khoản.',
      user: {
        username,
        fullName,
        unit,
        rank,
        position,
        role,
        status,
        unitAccess,
        canEdit: Boolean(canEdit),
        tabPermissions: {},
      },
    };
  });
}

/**
 * Kiểm tra xem hệ thống đã có tài khoản Admin chưa
 */
function hasAdminAccount() {
  const row = db.prepare("SELECT COUNT(*) as count FROM accounts WHERE role = 'admin'").get();
  return Boolean(row && row.count > 0);
}

module.exports = {
  initDatabase,
  enqueueWrite,
  getNetworkConfig,
  saveNetworkConfig,
  getAllData,
  saveAllData,
  authenticateUser,
  registerUser,
  getAccountsCount,
  hasAdminAccount,
};
