// components/NetworkSettingsModal.tsx
import React, {useEffect, useState} from "react";
import {
    Activity,
    AlertCircle,
    Check,
    CheckCircle2,
    Copy,
    Globe,
    Info,
    Laptop,
    Radio,
    RefreshCw,
    Server,
    ShieldCheck,
    Wifi,
    X,
} from "lucide-react";
import {NetworkConfig, TestConnectionResult} from "../types";

interface NetworkSettingsModalProps {
    isOpen?: boolean;
    onClose: () => void;
    onConfigChanged?: (newConfig: NetworkConfig) => void;
}

export const NetworkSettingsModal: React.FC<NetworkSettingsModalProps> = ({
                                                                              isOpen = true,
                                                                              onClose,
                                                                              onConfigChanged,
                                                                          }) => {
    const isElectron = Boolean(window.electronAPI);

    const [mode, setMode] = useState<"HOST" | "CLIENT">("HOST");
    const [hostPort, setHostPort] = useState<number>(8080);
    const [serverUrl, setServerUrl] = useState<string>("http://127.0.0.1:8080");

    const [ipAddresses, setIpAddresses] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState<boolean>(false);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    const [isTesting, setIsTesting] = useState(false);
    const [testResult, setTestResult] = useState<TestConnectionResult | null>(
        null,
    );

    const [isSaving, setIsSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{
        type: "success" | "error" | "info";
        text: string;
    } | null>(null);

    // Tải cấu hình mạng hiện tại từ Electron Main Process
    useEffect(() => {
        if (!isOpen) return;

        loadCurrentConfig();
    }, [isOpen]);

    const loadCurrentConfig = async () => {
        if (!window.electronAPI) {
            // Fallback khi chạy trên browser dev
            const savedConfig = localStorage.getItem("qltt_lan_network_config");
            if (savedConfig) {
                try {
                    const parsed = JSON.parse(savedConfig);
                    setMode(parsed.mode || "HOST");
                    setHostPort(parsed.hostPort || 8080);
                    setServerUrl(parsed.serverUrl || "http://127.0.0.1:8080");
                } catch (e) {
                    console.error(e);
                }
            }
            setIpAddresses(["192.168.1.15", "10.0.0.5"]);
            return;
        }

        try {
            const config = await window.electronAPI.getNetworkConfig();
            if (config) {
                setMode(config.mode || "HOST");
                setHostPort(config.hostPort || 8080);
                setServerUrl(config.serverUrl || "http://127.0.0.1:8080");
                setIsRunning(Boolean(config.isRunning));
                if (Array.isArray(config.ipAddresses)) {
                    setIpAddresses(config.ipAddresses);
                }
            }
        } catch (err) {
            console.error("Lỗi tải cấu hình mạng:", err);
        }
    };

    // Kiểm tra kết nối tới Máy chủ
    const handleTestConnection = async () => {
        if (!serverUrl.trim()) {
            setTestResult({
                success: false,
                message: "Vui lòng nhập địa chỉ URL hoặc IP máy chủ!",
            });
            return;
        }

        setIsTesting(true);
        setTestResult(null);

        if (!window.electronAPI) {
            // Mô phỏng trong browser dev
            setTimeout(() => {
                setIsTesting(false);
                setTestResult({
                    success: true,
                    latencyMs: 12,
                    serverInfo: {
                        status: "ok",
                        serverName: "QLQN-LAN-Host",
                        version: "1.0.0",
                        hasAdmin: true,
                        accountsCount: 1,
                        port: 8080,
                    },
                    message: "Kết nối thành công! Độ trễ: 12ms",
                });
            }, 600);
            return;
        }

        try {
            const result = await window.electronAPI.testConnection(serverUrl.trim());
            setTestResult(result);
        } catch (err: any) {
            setTestResult({
                success: false,
                message: `Lỗi kiểm tra kết nối: ${err.message || "Không xác định"}`,
            });
        } finally {
            setIsTesting(false);
        }
    };

    // Lưu và áp dụng cấu hình
    const handleSaveConfig = async () => {
        setIsSaving(true);
        setStatusMessage(null);

        const payload: NetworkConfig = {
            mode,
            hostPort: Number(hostPort) || 8080,
            serverUrl: serverUrl.trim(),
        };

        if (!window.electronAPI) {
            localStorage.setItem("qltt_lan_network_config", JSON.stringify(payload));
            setIsSaving(false);
            setStatusMessage({
                type: "success",
                text: "Đã lưu cấu hình mạng vào trình duyệt (Dev Mode).",
            });
            if (onConfigChanged) onConfigChanged(payload);
            return;
        }

        try {
            const res = await window.electronAPI.setNetworkConfig(payload);
            if (res && res.success) {
                setStatusMessage({
                    type: "success",
                    text: `Cấu hình thành công! Ứng dụng đang hoạt động ở chế độ: ${
                        mode === "HOST" ? "MÁY CHỦ (HOST)" : "MÁY TRẠM (CLIENT)"
                    }.`,
                });
                await loadCurrentConfig();
                if (onConfigChanged) onConfigChanged(payload);
            } else {
                setStatusMessage({
                    type: "error",
                    text: res?.message || "Có lỗi khi lưu cấu hình mạng.",
                });
            }
        } catch (err: any) {
            setStatusMessage({
                type: "error",
                text: `Lỗi hệ thống: ${err.message}`,
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCopyUrl = (url: string, index: number) => {
        navigator.clipboard.writeText(url);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div
                className="bg-[#181a1f] border border-yellow-500/40 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-[0_0_50px_rgba(234,179,8,0.2)] text-white overflow-hidden">
                {/* HEADER */}
                <div
                    className="px-6 py-4 border-b border-white/10 bg-white/5 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div
                            className="p-2.5 rounded-xl bg-yellow-400/20 text-yellow-400 border border-yellow-400/40 shadow-inner">
                            <Server size={22}/>
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg font-black uppercase text-yellow-400 tracking-wide drop-shadow">
                                Cấu hình Mạng LAN & Chế độ hoạt động
                            </h2>
                            <p className="text-xs text-white font-medium">
                                Mô hình Chế độ kép (Dual-Mode): Máy chủ HOST & Máy trạm CLIENT
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-white hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                    >
                        <X size={20}/>
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-sm">
                    {/* LỰA CHỌN CHẾ ĐỘ HOẠT ĐỘNG */}
                    <div>
                        <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2.5">
                            1. Chọn Chế độ hoạt động của máy này:
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* CHẾ ĐỘ MÁY CHỦ (HOST) */}
                            <div
                                onClick={() => setMode("HOST")}
                                className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col gap-2 relative ${
                                    mode === "HOST"
                                        ? "bg-yellow-400/10 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.15)] ring-1 ring-yellow-400"
                                        : "bg-black/30 border-white/10 hover:border-white/20 hover:bg-white/5 opacity-70 hover:opacity-100"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={`p-2 rounded-lg ${mode === "HOST" ? "bg-yellow-400 text-black" : "bg-white/10 text-white"}`}
                                        >
                                            <Server size={18}/>
                                        </div>
                                        <span className="font-bold text-sm uppercase text-yellow-400">
                      Máy chủ (HOST)
                    </span>
                                    </div>
                                    <input
                                        type="radio"
                                        name="lanMode"
                                        checked={mode === "HOST"}
                                        onChange={() => setMode("HOST")}
                                        className="w-4 h-4 accent-yellow-400 cursor-pointer"
                                    />
                                </div>
                                <p className="text-xs text-white leading-relaxed">
                                    Lưu trữ CSDL SQLite gốc. Tự động khởi chạy Express Server để
                                    chia sẻ dữ liệu cho các máy con trong cùng mạng LAN.
                                </p>
                                {mode === "HOST" && isRunning && (
                                    <div
                                        className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-md w-fit">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                        Máy chủ đang phát sóng trên cổng {hostPort}
                                    </div>
                                )}
                            </div>

                            {/* CHẾ ĐỘ MÁY TRẠM (CLIENT) */}
                            <div
                                onClick={() => setMode("CLIENT")}
                                className={`cursor-pointer rounded-xl p-4 border transition-all flex flex-col gap-2 relative ${
                                    mode === "CLIENT"
                                        ? "bg-yellow-400/10 border-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.15)] ring-1 ring-yellow-400"
                                        : "bg-black/30 border-white/10 hover:border-white/20 hover:bg-white/5 opacity-70 hover:opacity-100"
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={`p-2 rounded-lg ${mode === "CLIENT" ? "bg-yellow-400 text-black" : "bg-white/10 text-white"}`}
                                        >
                                            <Laptop size={18}/>
                                        </div>
                                        <span className="font-bold text-sm uppercase text-yellow-400">
                      Máy trạm (CLIENT)
                    </span>
                                    </div>
                                    <input
                                        type="radio"
                                        name="lanMode"
                                        checked={mode === "CLIENT"}
                                        onChange={() => setMode("CLIENT")}
                                        className="w-4 h-4 accent-yellow-400 cursor-pointer"
                                    />
                                </div>
                                <p className="text-xs text-white leading-relaxed">
                                    Không lưu CSDL tại máy. Tự động kết nối, đồng bộ và gửi mọi
                                    yêu cầu đọc/ghi qua mạng LAN tới Máy chủ HOST.
                                </p>
                                {mode === "CLIENT" && (
                                    <div
                                        className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-sky-400 bg-sky-500/10 border border-sky-500/30 px-2.5 py-1 rounded-md w-fit">
                                        <Wifi size={12}/>
                                        Tự động đồng bộ ngầm chu kỳ 10s
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CHI TIẾT CẤU HÌNH THEO CHẾ ĐỘ */}
                    <div className="bg-white/10 border border-white/10 rounded-xl p-4 space-y-4">
                        {/* CẤU HÌNH CHO MÁY CHỦ (HOST) */}
                        {mode === "HOST" ? (
                            <div className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <h3 className="text-sm font-bold text-yellow-400 uppercase flex items-center gap-2">
                                            <Radio size={16}/> Cổng dịch vụ (Port):
                                        </h3>
                                        <p className="text-xs text-white">
                                            Cổng lắng nghe của máy chủ Express LAN (Mặc định: 8080)
                                        </p>
                                    </div>
                                    <input
                                        type="number"
                                        value={hostPort}
                                        onChange={(e) => setHostPort(Number(e.target.value))}
                                        min={1024}
                                        max={65535}
                                        className="w-32 bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-yellow-300 font-mono text-center font-bold focus:border-yellow-400 focus:outline-none"
                                    />
                                </div>

                                {/* DANH SÁCH ĐỊA CHỈ IP LAN ĐỂ KẾT NỐI */}
                                <div className="border-t border-white/10 pt-3">
                                    <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                      <Globe size={14} className="text-yellow-400"/>
                      Địa chỉ kết nối dành cho các Máy trạm (CLIENT):
                    </span>
                                        <button
                                            type="button"
                                            onClick={loadCurrentConfig}
                                            className="text-[11px] text-white hover:text-yellow-400 flex items-center gap-1 transition-colors"
                                            title="Làm mới danh sách IP"
                                        >
                                            <RefreshCw size={12}/> Làm mới IP
                                        </button>
                                    </div>

                                    {ipAddresses.length > 0 ? (
                                        <div className="space-y-2">
                                            {ipAddresses.map((ip, idx) => {
                                                const fullHostUrl = `http://${ip}:${hostPort}`;
                                                const isCopied = copiedIndex === idx;

                                                return (
                                                    <div
                                                        key={idx}
                                                        className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono"
                                                    >
                            <span className="text-emerald-300 font-bold select-all truncate">
                              {fullHostUrl}
                            </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyUrl(fullHostUrl, idx)}
                                                            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-sans font-bold transition-all ${
                                                                isCopied
                                                                    ? "bg-emerald-500 text-white"
                                                                    : "bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-300 border border-yellow-400/40"
                                                            }`}
                                                        >
                                                            {isCopied ? (
                                                                <>
                                                                    <Check size={12}/> Đã sao chép
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Copy size={12}/> Sao chép URL
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div
                                            className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-lg flex items-center gap-2">
                                            <AlertCircle size={16} className="shrink-0"/>
                                            <span>
                        Không phát hiện thấy card mạng LAN nào hoạt động ngoài
                        Loopback 127.0.0.1. Vui lòng cắm dây mạng hoặc kết nối
                        Wi-Fi nội bộ.
                      </span>
                                        </div>
                                    )}

                                    <p className="text-[11px] text-white italic mt-2.5 leading-normal">
                                        * Hướng dẫn: Đồng chí chỉ cần sao chép một trong các địa chỉ
                                        trên và nhập vào phần cấu hình mạng của các Máy trạm
                                        (CLIENT) trong cùng mạng LAN. Đảm bảo tường lửa Windows
                                        (Windows Firewall) không chặn cổng {hostPort}.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* CẤU HÌNH CHO MÁY TRẠM (CLIENT) */
                            <div className="space-y-4">
                                <div>
                                    <label
                                        className="text-xs font-bold text-yellow-400 uppercase tracking-wide mb-1 flex items-center gap-1.5">
                                        <Globe size={14}/> Địa chỉ URL Máy chủ (HOST Server):
                                    </label>
                                    <p className="text-xs text-white mb-2">
                                        Nhập địa chỉ IP và Port do Máy chủ cung cấp (Ví dụ:{" "}
                                        <code className="text-yellow-300">
                                            http://192.168.1.15:8080
                                        </code>
                                        )
                                    </p>

                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={serverUrl}
                                            onChange={(e) => setServerUrl(e.target.value)}
                                            placeholder="http://192.168.1.100:8080"
                                            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-yellow-300 font-mono focus:border-yellow-400 focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleTestConnection}
                                            disabled={isTesting}
                                            className="px-4 py-2 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all disabled:opacity-50 shrink-0"
                                        >
                                            {isTesting ? (
                                                <>
                                                    <RefreshCw size={14} className="animate-spin"/>
                                                    Đang Ping...
                                                </>
                                            ) : (
                                                <>
                                                    <Activity size={14}/>
                                                    Kiểm tra kết nối
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* KẾT QUẢ KIỂM TRA KẾT NỐI (PING LATENCY) */}
                                {testResult && (
                                    <div
                                        className={`p-3.5 rounded-xl border text-xs leading-relaxed animate-in fade-in duration-150 ${
                                            testResult.success
                                                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-200"
                                                : "bg-red-500/10 border-red-500/40 text-red-200"
                                        }`}
                                    >
                                        <div className="flex items-center gap-2 font-bold text-sm mb-1">
                                            {testResult.success ? (
                                                <>
                                                    <CheckCircle2
                                                        size={18}
                                                        className="text-emerald-400"
                                                    />
                                                    <span>
                            Máy chủ khả dụng (Độ trễ: {testResult.latencyMs} ms)
                          </span>
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle size={18} className="text-red-400"/>
                                                    <span>Không thể kết nối tới máy chủ</span>
                                                </>
                                            )}
                                        </div>
                                        <p className="text-xs opacity-90">{testResult.message}</p>

                                        {testResult.serverInfo && (
                                            <div
                                                className="mt-2.5 pt-2 border-t border-white/10 grid grid-cols-2 gap-2 text-[11px] font-mono">
                                                <div>
                                                    <span className="text-white">Tên dịch vụ:</span>{" "}
                                                    <span className="text-yellow-300 font-bold">
                            {testResult.serverInfo.serverName || "Host"}
                          </span>
                                                </div>
                                                <div>
                                                    <span className="text-white">Phiên bản:</span>{" "}
                                                    <span className="text-yellow-300">
                            {testResult.serverInfo.version || "1.0.0"}
                          </span>
                                                </div>
                                                <div>
                                                    <span className="text-white">Tài khoản Admin:</span>{" "}
                                                    <span
                                                        className={
                                                            testResult.serverInfo.hasAdmin
                                                                ? "text-emerald-400"
                                                                : "text-amber-400"
                                                        }
                                                    >
                            {testResult.serverInfo.hasAdmin
                                ? "Đã khởi tạo"
                                : "Chưa có"}
                          </span>
                                                </div>
                                                <div>
                                                    <span className="text-white">Số tài khoản:</span>{" "}
                                                    <span className="text-yellow-300">
                            {testResult.serverInfo.accountsCount || 0}
                          </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* THÔNG BÁO PHẢN HỒI KHI LƯU */}
                    {statusMessage && (
                        <div
                            className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                                statusMessage.type === "success"
                                    ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                                    : "bg-red-500/10 border-red-500/40 text-red-300"
                            }`}
                        >
                            {statusMessage.type === "success" ? (
                                <CheckCircle2 size={16}/>
                            ) : (
                                <AlertCircle size={16}/>
                            )}
                            <span>{statusMessage.text}</span>
                        </div>
                    )}
                </div>

                {/* FOOTER ACTIONS */}
                <div
                    className="px-6 py-4 border-t border-white/10 bg-white/5 flex items-center justify-between shrink-0">
                    <div className="text-[11px] text-white flex items-center gap-1.5">
                        <Info size={14} className="text-yellow-400 shrink-0"/>
                        <span>
              Chế độ kép hoạt động trong cùng một bộ cài phần mềm duy nhất.
            </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider text-white hover:text-white transition-all"
                        >
                            Đóng
                        </button>
                        <button
                            type="button"
                            onClick={handleSaveConfig}
                            disabled={isSaving}
                            className="px-5 py-2 rounded-xl border border-yellow-500/50 bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black uppercase tracking-wider shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <RefreshCw size={14} className="animate-spin"/>
                                    Đang lưu...
                                </>
                            ) : (
                                <>
                                    <ShieldCheck size={16}/>
                                    Lưu & Áp dụng
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
