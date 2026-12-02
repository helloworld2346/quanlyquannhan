
import React, { useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    Building2,
    Building,
    Network,
    Edit,
    Trash2,
    ChevronDown,
    ChevronRight,
    X,
    Save,
    Users,
    FolderTree,
    RefreshCw,
    CheckCircle2,
    Layers,
} from "lucide-react";

import {initialUnits} from "../src/data/units.tsx";
import { Unit, UnitFormData } from "../src/type/units";
import {unitService} from "../src/service/unitService.ts";

const STORAGE_KEY = "military_units";

const UnitManagement: React.FC = () => {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);

// Đọc dữ liệu trực tiếp từ units.json
    useEffect(() => {
        const loadUnits = async () => {
            try {
                const data = await unitService.getAll();
                setUnits(data);
            } catch (error) {
                console.error(error);
                alert("Không thể tải danh sách đơn vị!");
            } finally {
                setLoading(false);
            }
        };

        loadUnits();
    }, []);

    const [search, setSearch] = useState("");
    const [expanded, setExpanded] = useState<string[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState<Unit | null>(null);

    const [form, setForm] = useState<UnitFormData>({
        code: "",
        name: "",
        parentId: null,
        description: "",
        isActive: true,
    });

    // Thống kê
    const statistics = useMemo(() => {
        const parents = units.filter(u => !u.parentId).length;
        const children = units.filter(u => !!u.parentId).length;

        return {
            total: units.length,
            parents,
            children,
            active: units.filter(u => u.isActive).length,
        };
    }, [units]);

    const selectedUnit = units.find(u => u.id === selectedId);

    // Lấy toàn bộ đơn vị con đệ quy
    const getChildren = (parentId: string): Unit[] => {
        return units.filter(u => u.parentId === parentId);
    };

    // Kiểm tra đơn vị có khớp tìm kiếm hoặc có con khớp tìm kiếm
    const matchesSearch = (unit: Unit): boolean => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return true;

        const selfMatch =
            unit.name.toLowerCase().includes(keyword) ||
            unit.code.toLowerCase().includes(keyword);

        return (
            selfMatch ||
            getChildren(unit.id).some(child => matchesSearch(child))
        );
    };

    // Mở/đóng cây
    const toggleExpand = (id: string) => {
        setExpanded(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    // Mở form thêm đơn vị cha
    const handleAddParent = () => {
        setEditingUnit(null);
        setForm({
            code: "",
            name: "",
            parentId: null,
            description: "",
            isActive: true,
        });
        setModalOpen(true);
    };

    // Mở form thêm đơn vị con
    const handleAddChild = (parentId: string) => {
        setEditingUnit(null);
        setForm({
            code: "",
            name: "",
            parentId,
            description: "",
            isActive: true,
        });

        setExpanded(prev =>
            prev.includes(parentId) ? prev : [...prev, parentId]
        );

        setModalOpen(true);
    };

    // Mở form chỉnh sửa
    const handleEdit = (unit: Unit) => {
        setEditingUnit(unit);

        setForm({
            code: unit.code,
            name: unit.name,
            parentId: unit.parentId,
            description: unit.description || "",
            isActive: unit.isActive,
        });

        setModalOpen(true);
    };

    // Lưu đơn vị
    const handleSave = async (e: React.FormEvent) => {        e.preventDefault();

        const code = form.code.trim();
        const name = form.name.trim();

        if (!code || !name) {
            alert("Vui lòng nhập mã và tên đơn vị!");
            return;
        }

        // Không cho trùng mã
        const duplicate = units.some(
            u => u.code.toLowerCase() === code.toLowerCase()
                && u.id !== editingUnit?.id
        );

        if (duplicate) {
            alert("Mã đơn vị đã tồn tại!");
            return;
        }

        // Không cho chọn chính nó hoặc hậu duệ làm đơn vị cha
        if (editingUnit && form.parentId) {
            const descendants = new Set<string>();

            const collect = (id: string) => {
                getChildren(id).forEach(child => {
                    descendants.add(child.id);
                    collect(child.id);
                });
            };

            collect(editingUnit.id);

            if (
                form.parentId === editingUnit.id ||
                descendants.has(form.parentId)
            ) {
                alert("Không thể chuyển đơn vị vào chính nó hoặc đơn vị cấp dưới!");
                return;
            }
        }

        if (editingUnit) {
            const nextUnits = editingUnit
                ? units.map(u =>
                    u.id === editingUnit.id
                        ? { ...u, ...form }
                        : u
                )
                : [
                    ...units,
                    {
                        ...form,
                        id: crypto.randomUUID()
                    }
                ];

            try {
                await unitService.save(nextUnits);

                setUnits(nextUnits);
                setSelectedId(editingUnit?.id || null);
                setModalOpen(false);

                alert("Lưu đơn vị thành công!");
            } catch (error) {
                console.error(error);
                alert("Không thể ghi dữ liệu vào units.json!");
            }
        } else {
            const newUnit: Unit = {
                ...form,
                id: crypto.randomUUID(),
            };

            const nextUnits = editingUnit
                ? units.map(u =>
                    u.id === editingUnit.id
                        ? { ...u, ...form }
                        : u
                )
                : [
                    ...units,
                    {
                        ...form,
                        id: crypto.randomUUID()
                    }
                ];

            try {
                await unitService.save(nextUnits);

                setUnits(nextUnits);
                setSelectedId(editingUnit?.id || null);
                setModalOpen(false);

                alert("Lưu đơn vị thành công!");
            } catch (error) {
                console.error(error);
                alert("Không thể ghi dữ liệu vào units.json!");
            }

            if (form.parentId) {
                setExpanded(prev =>
                    prev.includes(form.parentId!)
                        ? prev
                        : [...prev, form.parentId!]
                );
            }
        }

        setSelectedId(editingUnit?.id || null);
        setModalOpen(false);
    };

    // Xóa một đơn vị và toàn bộ đơn vị trực thuộc
    const handleDelete = (unit: Unit) => {
        const idsToDelete = new Set<string>();

        const collect = (id: string) => {
            idsToDelete.add(id);
            getChildren(id).forEach(child => collect(child.id));
        };

        collect(unit.id);

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa "${unit.name}" và ${idsToDelete.size - 1} đơn vị trực thuộc?\nThao tác này không thể hoàn tác!`
        );

        if (!confirmed) return;

        setUnits(prev => prev.filter(u => !idsToDelete.has(u.id)));

        setExpanded(prev => prev.filter(id => !idsToDelete.has(id)));

        if (selectedId && idsToDelete.has(selectedId)) {
            setSelectedId(null);
        }
    };

    // Reset về dữ liệu JSON ban đầu
    const handleReset = () => {
        if (!window.confirm("Khôi phục toàn bộ dữ liệu đơn vị ban đầu?")) {
            return;
        }

        setUnits(initialUnits as Unit[]);
        setExpanded([]);
        setSelectedId(null);
    };

    // Render cây đơn vị
    const renderTree = (parentId: string | null, level = 0): React.ReactNode => {
        return units
            .filter(u => u.parentId === parentId)
            .filter(matchesSearch)
            .map(unit => {
                const children = getChildren(unit.id);
                const hasChildren = children.length > 0;
                const isExpanded = expanded.includes(unit.id);
                const isSelected = selectedId === unit.id;

                return (
                    <div key={unit.id} className="select-none">

                        <div
                            onClick={() => setSelectedId(unit.id)}
                            className={`
                group flex items-center gap-3 px-4 py-3
                rounded-xl border transition-all duration-200
                cursor-pointer mb-2
                ${isSelected
                                ? "bg-blue-500/20 border-cyan-400/50 shadow-[0_0_18px_rgba(34,211,238,0.12)]"
                                : "bg-white/[0.03] border-white/5 hover:bg-blue-500/10 hover:border-blue-300/20"
                            }
              `}
                            style={{ marginLeft: `${level * 25}px` }}
                        >

                            <button
                                type="button"
                                onClick={e => {
                                    e.stopPropagation();
                                    toggleExpand(unit.id);
                                }}
                                className={`p-1 rounded-lg ${
                                    hasChildren ? "text-cyan-300 hover:bg-white/10" : "text-white/20"
                                }`}
                            >
                                {hasChildren
                                    ? isExpanded
                                        ? <ChevronDown size={17} />
                                        : <ChevronRight size={17} />
                                    : <span className="block w-[17px]" />
                                }
                            </button>

                            <div className={`
                w-10 h-10 rounded-xl flex items-center justify-center shrink-0
                ${level === 0
                                ? "bg-blue-500/20 text-blue-300 border border-blue-400/30"
                                : "bg-cyan-500/10 text-cyan-300 border border-cyan-400/20"
                            }
              `}>
                                {level === 0
                                    ? <Building2 size={20} />
                                    : <Building size={19} />
                                }
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-black text-white uppercase truncate">
                    {unit.name}
                  </span>

                                    <span className="text-[9px] font-bold text-cyan-300 bg-cyan-400/10 px-2 py-1 rounded-md border border-cyan-400/20">
                    {unit.code}
                  </span>
                                </div>

                                <div className="text-[10px] text-blue-200/50 mt-1">
                                    {hasChildren
                                        ? `${children.length} đơn vị trực thuộc trực tiếp`
                                        : "Chưa có đơn vị trực thuộc"
                                    }
                                </div>
                            </div>

                            <span className={`hidden sm:block text-[9px] font-black uppercase px-2.5 py-1 rounded-lg border ${
                                unit.isActive
                                    ? "text-green-300 bg-green-500/10 border-green-400/20"
                                    : "text-red-300 bg-red-500/10 border-red-400/20"
                            }`}>
                {unit.isActive ? "Hoạt động" : "Ngừng hoạt động"}
              </span>

                            <div className="flex items-center gap-1 opacity-100 sm:opacity-60 sm:group-hover:opacity-100 transition">
                                <button
                                    type="button"
                                    title="Thêm đơn vị trực thuộc"
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleAddChild(unit.id);
                                    }}
                                    className="p-2 rounded-lg text-cyan-300 hover:bg-cyan-400/20"
                                >
                                    <Plus size={17} />
                                </button>

                                <button
                                    type="button"
                                    title="Chỉnh sửa"
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleEdit(unit);
                                    }}
                                    className="p-2 rounded-lg text-blue-300 hover:bg-blue-400/20"
                                >
                                    <Edit size={16} />
                                </button>

                                <button
                                    type="button"
                                    title="Xóa đơn vị"
                                    onClick={e => {
                                        e.stopPropagation();
                                        handleDelete(unit);
                                    }}
                                    className="p-2 rounded-lg text-red-400 hover:bg-red-500/20"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        {hasChildren && isExpanded && (
                            <div className="relative">
                                <div className="absolute left-6 top-0 bottom-3 border-l border-blue-400/20" />
                                {renderTree(unit.id, level + 1)}
                            </div>
                        )}

                    </div>
                );
            });
    };
    if (loading) {
        return (
            <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
                <RefreshCw
                    size={35}
                    className="text-cyan-400 animate-spin"
                />

                <p className="text-sm font-bold text-blue-200">
                    ĐANG TẢI DỮ LIỆU ĐƠN VỊ...
                </p>
            </div>
        );
    }
    return (

        <div className="space-y-6 animate-in fade-in duration-500 font-sans">

            {/* HEADER */}
            <div className="
        relative overflow-hidden rounded-3xl p-6 md:p-7
        bg-gradient-to-br from-blue-900/80 via-slate-900/90 to-cyan-950/80
        backdrop-blur-2xl border border-blue-300/20
        shadow-[0_8px_32px_rgba(0,50,150,0.2)]
      ">
                <div className="absolute -right-16 -top-20 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full" />

                <div className="relative flex flex-wrap justify-between items-center gap-5">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-blue-500/20 border border-blue-300/30">
                            <Network size={28} className="text-cyan-300" />
                        </div>

                        <div>
                            <h2 className="text-xl md:text-2xl font-black uppercase tracking-widest text-white">
                                QUẢN LÝ ĐƠN VỊ
                            </h2>
                            <p className="text-xs text-blue-200/60 mt-2">
                                QUẢN LÝ CƠ CẤU TỔ CHỨC VÀ ĐƠN VỊ TRỰC THUỘC
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleAddParent}
                        className="
              flex items-center gap-2 px-5 py-3 rounded-xl
              bg-gradient-to-r from-blue-600 to-cyan-500
              text-white text-xs font-black uppercase tracking-wider
              border border-cyan-300/30
              shadow-[0_0_20px_rgba(37,99,235,0.2)]
              hover:shadow-[0_0_25px_rgba(34,211,238,0.3)]
              transition-all active:scale-95
            "
                    >
                        <Plus size={17} />
                        Thêm đơn vị cha
                    </button>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

                {[
                    { label: "Tổng đơn vị", value: statistics.total, icon: Layers, color: "blue" },
                    { label: "Đơn vị cha", value: statistics.parents, icon: Building2, color: "cyan" },
                    { label: "Đơn vị trực thuộc", value: statistics.children, icon: Network, color: "indigo" },
                    { label: "Đang hoạt động", value: statistics.active, icon: CheckCircle2, color: "green" },
                ].map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={index}
                            className="
                p-5 rounded-2xl border border-blue-300/15
                bg-gradient-to-br from-blue-900/40 via-slate-900/50 to-cyan-950/40
                backdrop-blur-xl
              "
                        >
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-[10px] font-bold uppercase text-blue-200/60 tracking-wider">
                                        {item.label}
                                    </p>
                                    <p className="text-2xl font-black text-white mt-2">
                                        {item.value}
                                    </p>
                                </div>

                                <Icon className="text-cyan-300" size={25} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* MAIN CONTENT */}
            <div className="
        grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-5
      ">

                {/* TREE */}
                <div className="
          rounded-3xl overflow-hidden
          bg-gradient-to-br from-blue-950/70 via-slate-900/80 to-cyan-950/70
          border border-blue-300/20 backdrop-blur-xl
          shadow-xl
        ">

                    <div className="p-5 border-b border-white/10 flex flex-wrap justify-between items-center gap-3">
                        <div className="flex items-center gap-3">
                            <FolderTree className="text-cyan-300" size={21} />
                            <h3 className="text-sm font-black uppercase tracking-widest text-white">
                                Cây tổ chức đơn vị
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setExpanded(
                                    expanded.length === units.length
                                        ? []
                                        : units.map(u => u.id)
                                );
                            }}
                            className="text-[10px] font-bold text-cyan-300 hover:text-white transition"
                        >
                            {expanded.length === units.length ? "THU GỌN" : "MỞ RỘNG TẤT CẢ"}
                        </button>
                    </div>

                    <div className="p-5">
                        <div className="
              flex items-center gap-3 px-4 py-3 mb-5
              rounded-xl bg-blue-950/60 border border-blue-300/20
              focus-within:border-cyan-400/60 transition
            ">
                            <Search size={18} className="text-cyan-300" />

                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Tìm mã đơn vị, tên đơn vị..."
                                className="flex-1 min-w-0 bg-transparent outline-none text-sm text-white placeholder:text-blue-200/40"
                            />

                            {search && (
                                <button onClick={() => setSearch("")}>
                                    <X size={17} className="text-white/50" />
                                </button>
                            )}
                        </div>

                        <div className="max-h-[650px] overflow-y-auto custom-scrollbar pr-2">
                            {units.filter(u => !u.parentId && matchesSearch(u)).length > 0
                                ? renderTree(null)
                                : (
                                    <div className="text-center py-16 text-blue-200/40">
                                        <Building2 size={40} className="mx-auto mb-3 opacity-40" />
                                        <p className="text-xs font-bold">
                                            Không tìm thấy đơn vị phù hợp
                                        </p>
                                    </div>
                                )
                            }
                        </div>
                    </div>
                </div>

                {/* DETAIL */}
                <div className="
          rounded-3xl overflow-hidden
          bg-gradient-to-br from-blue-950/70 via-slate-900/80 to-cyan-950/70
          border border-blue-300/20 backdrop-blur-xl
          shadow-xl h-fit
        ">
                    <div className="p-5 border-b border-white/10">
                        <h3 className="text-sm font-black uppercase tracking-widest text-white">
                            THÔNG TIN ĐƠN VỊ
                        </h3>
                    </div>

                    {selectedUnit ? (
                        <div className="p-6 space-y-5">

                            <div className="flex justify-center">
                                <div className="w-20 h-20 rounded-3xl flex items-center justify-center bg-blue-500/15 border border-cyan-300/30">
                                    <Building2 size={38} className="text-cyan-300" />
                                </div>
                            </div>

                            <div className="text-center">
                                <h4 className="text-lg font-black text-white uppercase">
                                    {selectedUnit.name}
                                </h4>
                                <p className="text-xs text-cyan-300 font-bold mt-2">
                                    {selectedUnit.code}
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-[10px] text-blue-200/50 uppercase font-bold">
                                        Đơn vị cấp trên
                                    </p>
                                    <p className="text-sm text-white font-bold mt-2">
                                        {selectedUnit.parentId
                                            ? units.find(u => u.id === selectedUnit.parentId)?.name || "Không xác định"
                                            : "Đơn vị cấp cao nhất"
                                        }
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-[10px] text-blue-200/50 uppercase font-bold">
                                        Số đơn vị trực thuộc trực tiếp
                                    </p>
                                    <p className="text-xl text-cyan-300 font-black mt-2">
                                        {getChildren(selectedUnit.id).length}
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                    <p className="text-[10px] text-blue-200/50 uppercase font-bold">
                                        Mô tả
                                    </p>
                                    <p className="text-sm text-white/80 mt-2">
                                        {selectedUnit.description || "Chưa có mô tả"}
                                    </p>
                                </div>

                                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center">
                  <span className="text-xs text-blue-200/60 font-bold">
                    Trạng thái
                  </span>
                                    <span className="text-xs font-black text-green-300">
                    {selectedUnit.isActive ? "ĐANG HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"}
                  </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => handleAddChild(selectedUnit.id)}
                                    className="py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-[10px] font-black uppercase flex justify-center items-center gap-2 hover:brightness-110 transition"
                                >
                                    <Plus size={15} /> Thêm cấp dưới
                                </button>

                                <button
                                    onClick={() => handleEdit(selectedUnit)}
                                    className="py-3 rounded-xl bg-blue-400/10 border border-blue-300/20 text-blue-200 text-[10px] font-black uppercase flex justify-center items-center gap-2 hover:bg-blue-400/20 transition"
                                >
                                    <Edit size={15} /> Chỉnh sửa
                                </button>
                            </div>

                        </div>
                    ) : (
                        <div className="p-10 text-center text-blue-200/40">
                            <Users size={40} className="mx-auto mb-4 opacity-40" />
                            <p className="text-xs font-bold">
                                Chọn một đơn vị để xem thông tin chi tiết
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* FORM MODAL */}
            {modalOpen && (
                <div className="
          fixed inset-0 z-[100] flex items-center justify-center p-4
          bg-slate-950/80 backdrop-blur-md
        ">
                    <form
                        onSubmit={handleSave}
                        className="
              w-full max-w-xl overflow-hidden rounded-2xl
              bg-gradient-to-br from-blue-900 via-slate-900 to-cyan-950
              border border-blue-300/20 shadow-2xl
              animate-in zoom-in-95 duration-200
            "
                    >
                        <div className="p-6 flex items-center justify-between border-b border-white/10">
                            <div>
                                <h3 className="text-lg font-black uppercase text-cyan-300 tracking-wider">
                                    {editingUnit ? "CẬP NHẬT ĐƠN VỊ" : "THÊM ĐƠN VỊ MỚI"}
                                </h3>
                                <p className="text-[10px] text-blue-200/50 mt-1">
                                    QUẢN LÝ CƠ CẤU TỔ CHỨC
                                </p>
                            </div>

                            <button type="button" onClick={() => setModalOpen(false)}
                                    className="p-2 rounded-xl text-white/60 hover:bg-white/10">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-yellow-400 mb-2">
                                    Mã đơn vị *
                                </label>
                                <input
                                    required
                                    value={form.code}
                                    onChange={e => setForm({...form, code: e.target.value})}
                                    placeholder="VD: DV006"
                                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-950/70 to-cyan-950/50 border border-blue-300/20 text-white text-sm outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-yellow-400 mb-2">
                                    Tên đơn vị *
                                </label>
                                <input
                                    required
                                    value={form.name}
                                    onChange={e => setForm({...form, name: e.target.value})}
                                    placeholder="Nhập tên đơn vị..."
                                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-950/70 to-cyan-950/50 border border-blue-300/20 text-white text-sm outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-yellow-400 mb-2">
                                    Đơn vị cấp trên
                                </label>
                                <select
                                    value={form.parentId || ""}
                                    onChange={e => setForm({...form, parentId: e.target.value || null})}
                                    className="w-full px-4 py-3 rounded-xl bg-blue-950 border border-blue-300/20 text-white text-sm outline-none focus:border-cyan-400"
                                >
                                    <option value="">Không có (Đơn vị cha)</option>
                                    {units
                                        .filter(u => {
                                            if (!editingUnit) return true;

                                            const descendants = new Set<string>();

                                            const collect = (id: string) => {
                                                getChildren(id).forEach(child => {
                                                    descendants.add(child.id);
                                                    collect(child.id);
                                                });
                                            };

                                            collect(editingUnit.id);

                                            return u.id !== editingUnit.id && !descendants.has(u.id);
                                        })
                                        .map(u => (
                                            <option key={u.id} value={u.id}>
                                                {u.name} ({u.code})
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-yellow-400 mb-2">
                                    Mô tả
                                </label>
                                <textarea
                                    value={form.description}
                                    onChange={e => setForm({...form, description: e.target.value})}
                                    rows={3}
                                    placeholder="Mô tả thông tin đơn vị..."
                                    className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-950/70 to-cyan-950/50 border border-blue-300/20 text-white text-sm outline-none focus:border-cyan-400 resize-none"
                                />
                            </div>

                            <label className="flex items-center gap-3 text-sm text-white">
                                <input
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={e => setForm({...form, isActive: e.target.checked})}
                                    className="accent-cyan-400 w-4 h-4"
                                />
                                Đơn vị đang hoạt động
                            </label>

                        </div>

                        <div className="p-5 border-t border-white/10 bg-black/20 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-950/80 to-rose-900/70 border border-red-400/30 text-red-100 text-xs font-black uppercase hover:bg-red-800 transition"
                            >
                                Hủy bỏ
                            </button>

                            <button
                                type="submit"
                                className="px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-black uppercase flex items-center gap-2 hover:brightness-110 transition"
                            >
                                <Save size={16} />
                                {editingUnit ? "Cập nhật" : "Lưu đơn vị"}
                            </button>
                        </div>

                    </form>
                </div>
            )}

        </div>
    );
};

export default UnitManagement;
