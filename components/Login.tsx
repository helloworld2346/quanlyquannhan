import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  KeyRound,
  HelpCircle,
  Shield,
  User,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Wifi,
  Server,
} from "lucide-react";
import { NetworkSettingsModal } from "./NetworkSettingsModal";
import { UnitTreeSelect } from "./UnitTreeSelect";
import { unitService } from "../src/service/unitService";
import type { Unit } from "../src/type/units";

type AuthMode = "login" | "register" | "change_password" | "forgot_password";

export const Login = ({ onLogin }: any) => {
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [isFirstUser, setIsFirstUser] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [networkMode, setNetworkMode] = useState<"HOST" | "CLIENT">("HOST");

  // Các trường dữ liệu cơ bản
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Đổi mật khẩu
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // Các trường dữ liệu bổ sung khi đăng ký
  const [fullName, setFullName] = useState("");
  const [unit, setUnit] = useState("");
  const [rank, setRank] = useState("");
  const [position, setPosition] = useState("");

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // --- TỐI ƯU HÓA FOCUS CHUẨN XÁC ---
  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    // 1. Chuyển OS Focus từ Electron xuống WebContents
    if (
      window.electronAPI &&
      typeof window.electronAPI.focusWindow === "function"
    ) {
      window.electronAPI.focusWindow().catch(() => {});
    }
    // 2. Kích hoạt con trỏ vào ô nhập liệu
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const [unitTree, setUnitTree] = useState<Unit[]>([]);

  useEffect(() => {
    unitService
      .getAll()
      .then(setUnitTree)
      .catch(() => setUnitTree([]));
  }, []);

  useEffect(() => {
    focusInput();
    const t1 = setTimeout(focusInput, 50);
    const t2 = setTimeout(focusInput, 200);
    const t3 = setTimeout(focusInput, 500);

    const handleWindowFocus = () => {
      focusInput();
    };

    window.addEventListener("focus", handleWindowFocus);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("focus", handleWindowFocus);
    };
  }, [authMode]);

  // Kiểm tra xem hệ thống đã có tài khoản nào chưa & Đồng bộ CSDL người dùng
  useEffect(() => {
    const checkAccounts = async () => {
      if (window.electronAPI) {
        try {
          const cfg = await window.electronAPI.getNetworkConfig();
          if (cfg) setNetworkMode(cfg.mode || "HOST");

          // Kiểm tra db trực tiếp
          const dbData = await window.electronAPI.loadDatabase();
          if (
            dbData &&
            dbData.success &&
            dbData.data &&
            Array.isArray(dbData.data.users)
          ) {
            // Luôn đồng bộ danh sách tài khoản từ SQLite/Server vào bộ nhớ cục bộ
            if (dbData.data.users.length > 0) {
              localStorage.setItem(
                "qltt_users",
                JSON.stringify(dbData.data.users),
              );
            }

            if (dbData.data.users.length === 0) {
              setIsFirstUser(true);
              setAuthMode("register");
              return;
            } else {
              setIsFirstUser(false);
              return;
            }
          }
        } catch (e) {
          console.error(e);
        }
      }

      const existingUsers = JSON.parse(
        localStorage.getItem("qltt_users") || "[]",
      );
      if (existingUsers.length === 0) {
        setIsFirstUser(true);
        setAuthMode("register");
      } else {
        setIsFirstUser(false);
      }
    };

    checkAccounts();
  }, []);

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setFullName("");
    setUnit("");
    setRank("");
    setPosition("");
    setError("");
    setSuccessMsg("");
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const currentUsers = JSON.parse(localStorage.getItem("qltt_users") || "[]");

    if (authMode === "register") {
      // KIỂM TRA NHẬP LIỆU
      if (
        !fullName ||
        !unit ||
        !rank ||
        !position ||
        !username ||
        !password ||
        !confirmPassword
      ) {
        setError("Vui lòng điền đầy đủ tất cả thông tin!");
        return;
      }
      if (password !== confirmPassword) {
        setError("Mật khẩu nhập lại không khớp!");
        return;
      }

      if (window.electronAPI) {
        try {
          const res = await window.electronAPI.register({
            username,
            password,
            fullName,
            unit,
            rank,
            position,
          });

          if (!res.success) {
            setError(res.message || "Đăng ký tài khoản thất bại");
            return;
          }

          // Cập nhật ngay tài khoản vừa đăng ký vào localStorage để Admin và hệ thống thấy ngay
          if (res.user) {
            const users = JSON.parse(
              localStorage.getItem("qltt_users") || "[]",
            );
            const idx = users.findIndex(
              (u: any) => u.username === res.user.username,
            );
            if (idx >= 0) users[idx] = res.user;
            else users.push(res.user);
            localStorage.setItem("qltt_users", JSON.stringify(users));
          }

          alert(res.message || "Đăng ký thành công!");
          if (res.isFirstAdmin) {
            setIsFirstUser(false);
          }
          setAuthMode("login");
          resetForm();
          return;
        } catch (err: any) {
          setError(`Lỗi kết nối máy chủ: ${err.message}`);
          return;
        }
      }

      if (currentUsers.find((u: any) => u.username === username)) {
        setError("Tên đăng nhập đã tồn tại, vui lòng chọn tên khác!");
        return;
      }

      const isCreatingAdmin = currentUsers.length === 0;

      // TẠO OBJECT NGƯỜI DÙNG MỚI ĐẦY ĐỦ THÔNG TIN
      const newUser = {
        username,
        password,
        fullName,
        unit,
        rank,
        position,
        role: isCreatingAdmin ? "admin" : "user",
        status: isCreatingAdmin ? "approved" : "pending",
        unitAccess: isCreatingAdmin ? "ALL" : "",
        canEdit: isCreatingAdmin ? true : false,
      };

      localStorage.setItem(
        "qltt_users",
        JSON.stringify([...currentUsers, newUser]),
      );

      if (isCreatingAdmin) {
        alert(
          "Khởi tạo tài khoản Quản trị viên (Admin) thành công! Bạn có thể đăng nhập ngay.",
        );
        setIsFirstUser(false);
      } else {
        alert(
          "Đăng ký thành công! Vui lòng chờ Chỉ huy / Admin phê duyệt tài khoản.",
        );
      }

      setAuthMode("login");
      resetForm();
    } else if (authMode === "change_password") {
      // ĐỔI MẬT KHẨU
      if (
        !username ||
        !currentPassword ||
        !newPassword ||
        !confirmNewPassword
      ) {
        setError("Vui lòng điền đầy đủ tất cả các trường!");
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setError("Mật khẩu mới nhập lại không khớp!");
        return;
      }
      if (newPassword.length < 4) {
        setError("Mật khẩu mới phải có ít nhất 4 ký tự!");
        return;
      }

      const userIndex = currentUsers.findIndex(
        (u: any) => u.username === username && u.password === currentPassword,
      );
      if (userIndex === -1) {
        setError("Tên đăng nhập hoặc mật khẩu hiện tại không chính xác!");
        return;
      }

      // Cập nhật mật khẩu mới
      currentUsers[userIndex].password = newPassword;
      localStorage.setItem("qltt_users", JSON.stringify(currentUsers));

      alert(
        "Đổi mật khẩu thành công! Đồng chí vui lòng đăng nhập lại bằng mật khẩu mới.",
      );
      setAuthMode("login");
      resetForm();
    } else {
      // ĐĂNG NHẬP
      if (!username || !password) {
        setError("Vui lòng nhập tên tài khoản và mật khẩu!");
        return;
      }

      if (window.electronAPI) {
        try {
          const res = await window.electronAPI.login({ username, password });
          if (!res.success) {
            setError(res.message || "Sai tên đăng nhập hoặc mật khẩu!");
            return;
          }

          // Cập nhật bộ nhớ đệm
          if (res.user) {
            const users = JSON.parse(
              localStorage.getItem("qltt_users") || "[]",
            );
            const idx = users.findIndex(
              (u: any) => u.username === res.user.username,
            );
            if (idx >= 0) users[idx] = res.user;
            else users.push(res.user);
            localStorage.setItem("qltt_users", JSON.stringify(users));
            onLogin(res.user);
            return;
          }
        } catch (err: any) {
          setError(`Lỗi kết nối máy chủ: ${err.message}`);
          return;
        }
      }

      const user = currentUsers.find(
        (u: any) => u.username === username && u.password === password,
      );

      if (user) {
        if (user.status === "pending") {
          setError("Tài khoản của bạn đang chờ Chỉ huy / Admin phê duyệt.");
        } else if (user.status === "rejected") {
          setError("Tài khoản của bạn đã bị từ chối truy cập.");
        } else {
          onLogin(user);
        }
      } else {
        setError("Sai tên đăng nhập hoặc mật khẩu!");
      }
    }
  };

  const currentUsers = JSON.parse(localStorage.getItem("qltt_users") || "[]");
  const adminUsers = currentUsers.filter((u: any) => u.role === "admin");

  const flatUnits = useMemo(() => {
    const units = unitTree.filter((u) => u && u.isActive !== false);
    const childrenOf = new Map<string | null, Unit[]>();
    units.forEach((u) => {
      const key = u.parentId ?? null;
      if (!childrenOf.has(key)) childrenOf.set(key, []);
      childrenOf.get(key)!.push(u);
    });

    const result: {
      id: string;
      name: string;
      depth: number;
      hasChildren: boolean;
      ancestors: string[];
    }[] = [];

    const walk = (
      parentId: string | null,
      depth: number,
      ancestors: string[],
      visited: Set<string>,
    ) => {
      (childrenOf.get(parentId) || []).forEach((u) => {
        if (visited.has(u.id)) return; // chống vòng lặp
        visited.add(u.id);
        const kids = childrenOf.get(u.id) || [];
        result.push({
          id: u.id,
          name: u.name,
          depth,
          hasChildren: kids.length > 0,
          ancestors,
        });
        walk(u.id, depth + 1, [...ancestors, u.id], visited);
      });
    };

    walk(null, 0, [], new Set());
    return result;
  }, [unitTree]);

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center font-sans text-white p-4 overflow-hidden bg-slate-950 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('./bg.png')" }}
    >
      <div className="absolute inset-0 bg-black/60 z-0 pointer-events-none"></div>

      {/* NÚT CẤU HÌNH MẠNG LAN GÓC TRÊN BÊN PHẢI */}
      <button
        type="button"
        onClick={() => setShowNetworkModal(true)}
        className="absolute top-4 right-4 z-30 flex items-center gap-2 px-3 py-2 rounded-xl border border-white/20 bg-black/50 hover:bg-black/75 backdrop-blur-md text-xs font-bold text-white hover:text-yellow-400 transition-all shadow-lg active:scale-95"
        title="Cấu hình Chế độ kép (HOST / CLIENT) trong mạng LAN"
      >
        {networkMode === "HOST" ? (
          <Server size={15} className="text-emerald-400" />
        ) : (
          <Wifi size={15} className="text-sky-400" />
        )}
        <span>
          Mạng:{" "}
          <strong
            className={
              networkMode === "HOST" ? "text-emerald-400" : "text-sky-400"
            }
          >
            {networkMode}
          </strong>
        </span>
      </button>

      <div
        className={`z-10 flex flex-col items-center w-full relative transition-all duration-300 ${authMode === "register" ? "max-w-xl" : "max-w-md"}`}
      >
        {/* TIÊU ĐỀ CHÍNH */}
        <h1 className="text-xl md:text-3xl font-black uppercase text-center tracking-tight mb-6 text-yellow-400 drop-shadow-md leading-tight max-w-2xl px-2 whitespace-nowrap">
          QUẢN LÝ QUÂN NHÂN <br /> VÀ TỔNG HỢP CHẤT LƯỢNG CHÍNH TRỊ
        </h1>

        {/* FORM CONTAINER */}
        <div
          onMouseDown={(e) => {
            // Nếu click vào vùng đệm của khung viền, tự động kích hoạt con trỏ vào ô nhập
            const target = e.target as HTMLElement;
            if (
              target &&
              !["INPUT", "BUTTON", "A", "SELECT"].includes(target.tagName)
            ) {
              focusInput();
            }
          }}
          className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-[2rem] w-full shadow-2xl relative z-20 select-none"
        >
          <h3 className="text-center font-black uppercase tracking-widest mb-6 border-b border-white/10 pb-4 text-sm text-yellow-400">
            {authMode === "register"
              ? isFirstUser
                ? "TẠO TÀI KHOẢN QUẢN TRỊ (ADMIN)"
                : "ĐĂNG KÝ TÀI KHOẢN MỚI"
              : authMode === "change_password"
                ? "ĐỔI MẬT KHẨU TÀI KHOẢN"
                : authMode === "forgot_password"
                  ? "HƯỚNG DẪN QUÊN MẬT KHẨU"
                  : "ĐĂNG NHẬP HỆ THỐNG"}
          </h3>

          {isFirstUser && (
            <div className="mb-6 p-3 bg-yellow-400/20 border border-yellow-400/50 rounded-xl text-yellow-400 text-xs font-bold text-center animate-pulse shadow-inner">
              Chào mừng! Hãy tạo tài khoản Quản trị viên đầu tiên để thiết lập
              hệ thống.
            </div>
          )}

          {/* GIAO DIỆN QUÊN MẬT KHẨU */}
          {authMode === "forgot_password" ? (
            <div className="space-y-4 animate-in fade-in duration-300 text-xs">
              <div className="bg-white/10 border border-yellow-400/30 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-yellow-400 font-black uppercase">
                  <Shield size={16} /> Quy định bảo mật quân sự
                </div>
                <p className="text-white leading-relaxed">
                  Nhằm bảo mật tuyệt đối hồ sơ và thông tin quân nhân, hệ thống
                  không tự động cấp lại mật khẩu qua mạng công cộng.
                </p>
                <p className="text-white leading-relaxed">
                  Nếu quên mật khẩu, đồng chí vui lòng{" "}
                  <strong>
                    báo cáo trực tiếp với Chỉ huy đơn vị hoặc Quản trị viên
                    (Admin)
                  </strong>{" "}
                  để được đặt lại mật khẩu trong mục{" "}
                  <span className="text-yellow-400 font-bold">
                    16. Quản lý tài khoản
                  </span>
                  .
                </p>
              </div>

              {adminUsers.length > 0 && (
                <div className="bg-black/30 border border-white/10 p-3 rounded-xl space-y-1.5">
                  <p className="text-[11px] font-bold text-white hover:text-white uppercase tracking-wider">
                    Danh sách Cán bộ Quản trị hệ thống:
                  </p>
                  {adminUsers.map((adm: any) => (
                    <div
                      key={adm.username}
                      className="flex justify-between items-center text-xs py-1 border-b border-white/5 last:border-0"
                    >
                      <span className="font-bold text-white uppercase">
                        {adm.fullName || adm.username} (
                        {adm.position || "Chỉ huy"})
                      </span>
                      <span className="text-yellow-400 text-[11px]">
                        {adm.unit || "Cơ quan"}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  resetForm();
                }}
                className="w-full py-3.5 bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/50 text-yellow-400 font-black uppercase tracking-wider text-xs rounded-xl flex items-center justify-center gap-2 transition-all mt-4"
              >
                <ArrowLeft size={16} /> Quay lại Đăng nhập
              </button>
            </div>
          ) : (
            <form onSubmit={handleAuth} className="space-y-4">
              {/* FORM ĐĂNG KÝ */}
              {authMode === "register" && (
                <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                  <div className="col-span-2">
                    <input
                      ref={inputRef}
                      autoFocus
                      type="text"
                      placeholder="Họ và tên người dùng *"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Cấp bậc *"
                      value={rank}
                      onChange={(e) => setRank(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="text"
                      placeholder="Chức vụ *"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                  <div className="col-span-2">
                    {flatUnits.length > 0 ? (
                      <UnitTreeSelect
                        units={flatUnits}
                        value={unit}
                        onChange={setUnit}
                        variant="form"
                        placeholder="Tên Đơn vị đang công tác *"
                      />
                    ) : (
                      <input
                        type="text"
                        placeholder="Tên Đơn vị đang công tác *"
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                      />
                    )}
                  </div>

                  <div className="col-span-2 border-t border-white/10 my-1 pt-4">
                    <input
                      type="text"
                      placeholder="Tên đăng nhập hệ thống *"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="password"
                      placeholder="Mật khẩu *"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                  <div className="col-span-1">
                    <input
                      type="password"
                      placeholder="Nhập lại mật khẩu *"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                    />
                  </div>
                </div>
              )}

              {/* FORM ĐỔI MẬT KHẨU */}
              {authMode === "change_password" && (
                <div className="space-y-4 animate-in slide-in-from-top-2">
                  <input
                    ref={inputRef}
                    autoFocus
                    type="text"
                    placeholder="Tên đăng nhập *"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                  />
                  <input
                    type="password"
                    placeholder="Mật khẩu hiện tại *"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                  />
                  <input
                    type="password"
                    placeholder="Mật khẩu mới *"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                  />
                  <input
                    type="password"
                    placeholder="Nhập lại mật khẩu mới *"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-colors duration-200 placeholder-gray-400 font-bold text-sm cursor-text select-text relative z-20"
                  />
                </div>
              )}

              {/* FORM ĐĂNG NHẬP BÌNH THƯỜNG */}
              {authMode === "login" && (
                <div className="space-y-4">
                  <input
                    ref={inputRef}
                    autoFocus
                    type="text"
                    name="username"
                    autoComplete="username"
                    placeholder="Tên đăng nhập"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-all duration-200 placeholder-gray-400 font-bold text-sm relative z-20 cursor-text select-text"
                  />
                  <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="Mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-xl bg-white/10 border border-white/10 focus:border-yellow-400 focus:bg-black/60 outline-none transition-all duration-200 placeholder-gray-400 font-bold text-sm relative z-20 cursor-text select-text"
                  />
                </div>
              )}

              {error && (
                <p className="text-yellow-300 text-xs font-bold text-center bg-red-900/80 py-2.5 rounded-lg border border-red-500/50">
                  {error}
                </p>
              )}
              {successMsg && (
                <p className="text-green-300 text-xs font-bold text-center bg-green-900/80 py-2.5 rounded-lg border border-green-500/50">
                  {successMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-yellow-400 hover:bg-yellow-300 text-red-900 font-black uppercase tracking-widest text-sm rounded-xl shadow-[0_0_15px_rgba(250,204,21,0.4)] transition-all active:scale-95 mt-4 relative z-20"
              >
                {authMode === "register"
                  ? isFirstUser
                    ? "Khởi tạo Admin"
                    : "Gửi Yêu Cầu Đăng Ký"
                  : authMode === "change_password"
                    ? "Xác Nhận Đổi Mật Khẩu"
                    : "Đăng Nhập"}
              </button>
            </form>
          )}

          {/* CÁC NÚT ĐIỀU HƯỚNG BỔ SUNG */}
          {!isFirstUser && (
            <div className="mt-6 pt-4 border-t border-white/10 flex flex-col gap-2.5 text-center">
              {authMode === "login" ? (
                <>
                  <button
                    onClick={() => {
                      setAuthMode("register");
                      resetForm();
                    }}
                    className="text-xs font-bold text-yellow-400 hover:text-yellow-300 uppercase tracking-wider transition-colors relative z-20"
                  >
                    Cấp dưới: Đăng ký tài khoản mới
                  </button>

                  <div className="flex justify-center items-center gap-4 text-xs font-bold text-white mt-1">
                    <button
                      onClick={() => {
                        setAuthMode("change_password");
                        resetForm();
                      }}
                      className="hover:text-white uppercase tracking-wider underline decoration-dotted underline-offset-4 transition-colors relative z-20 flex items-center gap-1"
                    >
                      <KeyRound size={13} /> Đổi mật khẩu
                    </button>
                    <span className="text-white">|</span>
                    <button
                      onClick={() => {
                        setAuthMode("forgot_password");
                        resetForm();
                      }}
                      className="hover:text-white uppercase tracking-wider underline decoration-dotted underline-offset-4 transition-colors relative z-20 flex items-center gap-1"
                    >
                      <HelpCircle size={13} /> Quên mật khẩu?
                    </button>
                  </div>
                </>
              ) : (
                authMode !== "forgot_password" && (
                  <button
                    onClick={() => {
                      setAuthMode("login");
                      resetForm();
                    }}
                    className="text-xs font-bold text-white hover:text-white uppercase tracking-wider underline decoration-dotted underline-offset-4 transition-colors relative z-20 flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft size={14} /> Quay lại Đăng nhập
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="mt-8 text-center opacity-80 drop-shadow-md">
          <p className="text-[12px] font-black uppercase tracking-[0.15em]">
            SƯ ĐOÀN 5 - QUÂN KHU 7
          </p>
          <p className="text-[10px] mt-1 font-bold tracking-wider text-yellow-400">
            Sản phẩm đổi mới sáng tạo năm 2026
          </p>
        </div>
      </div>

      {showNetworkModal && (
        <NetworkSettingsModal
          isOpen={showNetworkModal}
          onClose={() => setShowNetworkModal(false)}
          onConfigChanged={(cfg) => setNetworkMode(cfg.mode || "HOST")}
        />
      )}
    </div>
  );
};
