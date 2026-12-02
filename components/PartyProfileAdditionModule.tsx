import React, { useState, useMemo } from "react";
import { Soldier, PartyProfileAddition, SoldierCategory } from "../types";
import {
  Search,
  FileText,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
  Download,
} from "lucide-react";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  WidthType,
  AlignmentType,
  TextRun,
  BorderStyle,
} from "docx";
import { saveAs } from "file-saver";

interface PartyProfileAdditionModuleProps {
  soldiers: Soldier[];
  partyProfileAdditions: PartyProfileAddition[];
  setPartyProfileAdditions: React.Dispatch<
    React.SetStateAction<PartyProfileAddition[]>
  >;
}

export const PartyProfileAdditionModule = ({
  soldiers,
  partyProfileAdditions,
  setPartyProfileAdditions,
}: PartyProfileAdditionModuleProps) => {
  const [view, setView] = useState<"list" | "form">("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear(),
  );
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [selectedSoldierId, setSelectedSoldierId] = useState("");
  const [soLL, setSoLL] = useState("");
  const [soTDV, setSoTDV] = useState("");
  const [soHieuSQ, setSoHieuSQ] = useState("");
  const [tenGoiKhac, setTenGoiKhac] = useState("");
  const [noiO, setNoiO] = useState("");
  const [ngheNghiepDonVi, setNgheNghiepDonVi] = useState("");
  const [capBacChucVuDang, setCapBacChucVuDang] = useState("");
  const [capBacChucVuChinhQuyen, setCapBacChucVuChinhQuyen] = useState("");
  const [capBacChucVuDoanThe, setCapBacChucVuDoanThe] = useState("");
  const [capBacChucVuDoanhNghiep, setCapBacChucVuDoanhNghiep] = useState("");

  const [trinhDoPhoThong, setTrinhDoPhoThong] = useState("");
  const [trinhDoChuyenMon, setTrinhDoChuyenMon] = useState("");
  const [hocVi, setHocVi] = useState("");
  const [hocHam, setHocHam] = useState("");
  const [lyLuanChinhTri, setLyLuanChinhTri] = useState("");
  const [ngoaiNgu, setNgoaiNgu] = useState("");

  const [sucKhoeThuongTat, setSucKhoeThuongTat] = useState("");
  const [yeuToNuocNgoai, setYeuToNuocNgoai] = useState("");
  const [khenThuong, setKhenThuong] = useState("");
  const [kyLuat, setKyLuat] = useState("");

  const [giaDinhChaDe, setGiaDinhChaDe] = useState("");
  const [giaDinhMeDe, setGiaDinhMeDe] = useState("");
  const [giaDinhChaVoChong, setGiaDinhChaVoChong] = useState("");
  const [giaDinhMeVoChong, setGiaDinhMeVoChong] = useState("");
  const [giaDinhVoChong, setGiaDinhVoChong] = useState("");
  const [giaDinhCon, setGiaDinhCon] = useState("");

  const [kinhTeThuNhapHoGiaDinh, setKinhTeThuNhapHoGiaDinh] = useState("");
  const [kinhTeBinhQuanDauNguoi, setKinhTeBinhQuanDauNguoi] = useState("");
  const [kinhTeNhaO, setKinhTeNhaO] = useState("");
  const [kinhTeDatO, setKinhTeDatO] = useState("");
  const [kinhTeHoatDong, setKinhTeHoatDong] = useState("");
  const [kinhTeTaiSanMoiTen, setKinhTeTaiSanMoiTen] = useState("");
  const [kinhTeTaiSanMoiGiaTri, setKinhTeTaiSanMoiGiaTri] = useState("");

  const [mienSinhHoatDangNgay, setMienSinhHoatDangNgay] = useState("");
  const [danhGiaCanBo, setDanhGiaCanBo] = useState("");
  const [danhGiaDangVien, setDanhGiaDangVien] = useState("");

  const [nguyenVong, setNguyenVong] = useState(
    "Phục vụ lâu dài trong quân đội.",
  );

  const [diaDiemKy, setDiaDiemKy] = useState("An Giang");
  const [ngayKy, setNgayKy] = useState(() => {
    const today = new Date();
    return `${today.getDate().toString().padStart(2, "0")}/${(today.getMonth() + 1).toString().padStart(2, "0")}/${today.getFullYear()}`;
  });
  const [nguoiKhai, setNguoiKhai] = useState("");
  const [biThuCapUy, setBiThuCapUy] = useState("");

  // Lọc danh sách quân nhân là Đảng viên hoặc tất cả quân nhân
  const partyMembers = useMemo(() => {
    return soldiers.filter((s) => s.party_date && s.party_date.trim() !== "");
  }, [soldiers]);

  // Tìm thông tin quân nhân được chọn để hiển thị thông tin mặc định
  const activeSoldier = useMemo(() => {
    return soldiers.find((s) => s.id === selectedSoldierId);
  }, [selectedSoldierId, soldiers]);

  // Tự động điền các thông tin mặc định khi chọn quân nhân
  const handleSoldierChange = (soldierId: string) => {
    setSelectedSoldierId(soldierId);
    const s = soldiers.find((item) => item.id === soldierId);
    if (s) {
      setSoTDV(s.party_card_number || "");
      setSoHieuSQ(s.service_id || "");
      setNguoiKhai(s.fullname_birth || "");
      setCapBacChucVuChinhQuyen(
        `${s.rank || ""}, ${s.position || ""}, ${s.unit || ""}`,
      );
    }
  };

  // Lọc danh sách các phiếu bổ sung
  const filteredAdditions = useMemo(() => {
    return partyProfileAdditions.filter((item) => {
      const soldier = soldiers.find((s) => s.id === item.soldier_id);
      const matchSearch =
        soldier?.fullname_birth
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        soldier?.service_id.includes(searchTerm) ||
        item.year.toString().includes(searchTerm);
      return matchSearch;
    });
  }, [partyProfileAdditions, soldiers, searchTerm]);

  // Chuyển sang view form thêm mới
  const handleAddNew = () => {
    setView("form");
    setEditingId(null);
    setSelectedSoldierId("");
    setSoLL("");
    setSoTDV("");
    setSoHieuSQ("");
    setTenGoiKhac("");
    setNoiO("");
    setNgheNghiepDonVi("");
    setCapBacChucVuDang("");
    setCapBacChucVuChinhQuyen("");
    setCapBacChucVuDoanThe("");
    setCapBacChucVuDoanhNghiep("");
    setTrinhDoPhoThong("");
    setTrinhDoChuyenMon("");
    setHocVi("");
    setHocHam("");
    setLyLuanChinhTri("");
    setNgoaiNgu("");
    setSucKhoeThuongTat("");
    setYeuToNuocNgoai("");
    setKhenThuong("");
    setKyLuat("");
    setGiaDinhChaDe("");
    setGiaDinhMeDe("");
    setGiaDinhChaVoChong("");
    setGiaDinhMeVoChong("");
    setGiaDinhVoChong("");
    setGiaDinhCon("");
    setKinhTeThuNhapHoGiaDinh("");
    setKinhTeBinhQuanDauNguoi("");
    setKinhTeNhaO("");
    setKinhTeDatO("");
    setKinhTeHoatDong("");
    setKinhTeTaiSanMoiTen("");
    setKinhTeTaiSanMoiGiaTri("");
    setMienSinhHoatDangNgay("");
    setDanhGiaCanBo("");
    setDanhGiaDangVien("");
    setNguyenVong("Phục vụ lâu dài trong quân đội.");
    setDiaDiemKy("An Giang");

    const today = new Date();
    setNgayKy(
      `${today.getDate().toString().padStart(2, "0")}/${(today.getMonth() + 1).toString().padStart(2, "0")}/${today.getFullYear()}`,
    );
    setNguoiKhai("");
    setBiThuCapUy("");
  };

  // Chọn sửa một phiếu bổ sung
  const handleEdit = (item: PartyProfileAddition) => {
    setView("form");
    setEditingId(item.id);
    setSelectedSoldierId(item.soldier_id);
    setSelectedYear(item.year);
    setSoLL(item.so_ll || "");
    setSoTDV(item.so_tdv || "");
    setSoHieuSQ(item.so_hieu_sq || "");
    setTenGoiKhac(item.ten_goi_khac || "");
    setNoiO(item.noi_o || "");
    setNgheNghiepDonVi(item.nghe_nghiep_don_vi || "");
    setCapBacChucVuDang(item.cap_bac_chuc_vu_dang || "");
    setCapBacChucVuChinhQuyen(item.cap_bac_chuc_vu_chinh_quyen || "");
    setCapBacChucVuDoanThe(item.cap_bac_chuc_vu_doan_the || "");
    setCapBacChucVuDoanhNghiep(item.cap_bac_chuc_vu_doanh_nghiep || "");
    setTrinhDoPhoThong(item.trinh_do_pho_thong || "");
    setTrinhDoChuyenMon(item.trinh_do_chuyen_mon || "");
    setHocVi(item.hoc_vi || "");
    setHocHam(item.hoc_ham || "");
    setLyLuanChinhTri(item.ly_luan_chinh_tri || "");
    setNgoaiNgu(item.ngoai_ngu || "");
    setSucKhoeThuongTat(item.suc_khoe_thuong_tat || "");
    setYeuToNuocNgoai(item.yeu_to_nuoc_ngoai || "");
    setKhenThuong(item.khen_thuong || "");
    setKyLuat(item.ky_luat || "");
    setGiaDinhChaDe(item.gia_dinh_cha_de || "");
    setGiaDinhMeDe(item.gia_dinh_me_de || "");
    setGiaDinhChaVoChong(item.gia_dinh_cha_vo_chong || "");
    setGiaDinhMeVoChong(item.gia_dinh_me_vo_chong || "");
    setGiaDinhVoChong(item.gia_dinh_vo_chong || "");
    setGiaDinhCon(item.gia_dinh_con || "");
    setKinhTeThuNhapHoGiaDinh(item.kinh_te_thu_nhap_ho_gia_dinh || "");
    setKinhTeBinhQuanDauNguoi(item.kinh_te_binh_quan_dau_nguoi || "");
    setKinhTeNhaO(item.kinh_te_nha_o || "");
    setKinhTeDatO(item.kinh_te_dat_o || "");
    setKinhTeHoatDong(item.kinh_te_hoat_dong || "");
    setKinhTeTaiSanMoiTen(item.kinh_te_tai_san_moi_ten || "");
    setKinhTeTaiSanMoiGiaTri(item.kinh_te_tai_san_moi_gia_tri || "");
    setMienSinhHoatDangNgay(item.mien_sinh_hoat_dang_ngay || "");
    setDanhGiaCanBo(item.danh_gia_can_bo || "");
    setDanhGiaDangVien(item.danh_gia_dang_vien || "");
    setNguyenVong(item.nguyen_vong || "Phục vụ lâu dài trong quân đội.");
    setDiaDiemKy(item.dia_diem_ky || "An Giang");
    setNgayKy(item.ngay_ky || "");
    setNguoiKhai(item.nguoi_khai || "");
    setBiThuCapUy(item.bi_thu_cap_uy || "");
  };

  // Lưu phiếu bổ sơ
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSoldierId) {
      alert("Vui lòng chọn Quân nhân/Đảng viên!");
      return;
    }

    const recordData: PartyProfileAddition = {
      id: editingId || Date.now().toString(),
      soldier_id: selectedSoldierId,
      year: selectedYear,
      so_ll: soLL.trim(),
      so_tdv: soTDV.trim(),
      so_hieu_sq: soHieuSQ.trim(),
      ten_goi_khac: tenGoiKhac.trim(),
      noi_o: noiO.trim(),
      nghe_nghiep_don_vi: ngheNghiepDonVi.trim(),
      cap_bac_chuc_vu_dang: capBacChucVuDang.trim(),
      cap_bac_chuc_vu_chinh_quyen: capBacChucVuChinhQuyen.trim(),
      cap_bac_chuc_vu_doan_the: capBacChucVuDoanThe.trim(),
      cap_bac_chuc_vu_doanh_nghiep: capBacChucVuDoanhNghiep.trim(),
      trinh_do_pho_thong: trinhDoPhoThong.trim(),
      trinh_do_chuyen_mon: trinhDoChuyenMon.trim(),
      hoc_vi: hocVi.trim(),
      hoc_ham: hocHam.trim(),
      ly_luan_chinh_tri: lyLuanChinhTri.trim(),
      ngoai_ngu: ngoaiNgu.trim(),
      suc_khoe_thuong_tat: sucKhoeThuongTat.trim(),
      yeu_to_nuoc_ngoai: yeuToNuocNgoai.trim(),
      khen_thuong: khenThuong.trim(),
      ky_luat: kyLuat.trim(),
      gia_dinh_cha_de: giaDinhChaDe.trim(),
      gia_dinh_me_de: giaDinhMeDe.trim(),
      gia_dinh_cha_vo_chong: giaDinhChaVoChong.trim(),
      gia_dinh_me_vo_chong: giaDinhMeVoChong.trim(),
      gia_dinh_vo_chong: giaDinhVoChong.trim(),
      gia_dinh_con: giaDinhCon.trim(),
      kinh_te_thu_nhap_ho_gia_dinh: kinhTeThuNhapHoGiaDinh.trim(),
      kinh_te_binh_quan_dau_nguoi: kinhTeBinhQuanDauNguoi.trim(),
      kinh_te_nha_o: kinhTeNhaO.trim(),
      kinh_te_dat_o: kinhTeDatO.trim(),
      kinh_te_hoat_dong: kinhTeHoatDong.trim(),
      kinh_te_tai_san_moi_ten: kinhTeTaiSanMoiTen.trim(),
      kinh_te_tai_san_moi_gia_tri: kinhTeTaiSanMoiGiaTri.trim(),
      mien_sinh_hoat_dang_ngay: mienSinhHoatDangNgay.trim(),
      danh_gia_can_bo: danhGiaCanBo.trim(),
      danh_gia_dang_vien: danhGiaDangVien.trim(),
      nguyen_vong: nguyenVong.trim(),
      dia_diem_ky: diaDiemKy.trim(),
      ngay_ky: ngayKy.trim(),
      nguoi_khai: nguoiKhai.trim(),
      bi_thu_cap_uy: biThuCapUy.trim(),
    };

    if (editingId) {
      setPartyProfileAdditions(
        partyProfileAdditions.map((item) =>
          item.id === editingId ? recordData : item,
        ),
      );
      alert("Cập nhật phiếu bổ sung thành công!");
    } else {
      setPartyProfileAdditions([...partyProfileAdditions, recordData]);
      alert("Tạo phiếu bổ sung mới thành công!");
    }
    setView("list");
  };

  // Xóa phiếu
  const handleDelete = (id: string) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa phiếu bổ sung này?")) {
      setPartyProfileAdditions(
        partyProfileAdditions.filter((item) => item.id !== id),
      );
    }
  };

  // Helper điền "K" tự động nếu để trống
  const displayOrK = (
    val: string | undefined,
    dotsBefore = "…………………………",
    dotsAfter = "…………………………",
  ) => {
    if (!val || val.trim() === "" || val.trim().toLowerCase() === "k") {
      return `${dotsBefore}K${dotsAfter}`;
    }
    return val;
  };

  // Helper xuất Word với định dạng A4 chuẩn, layout chính xác 100% theo mẫu
  const handleExportWord = async (item: PartyProfileAddition) => {
    const soldier = soldiers.find((s) => s.id === item.soldier_id);
    if (!soldier) {
      alert("Không tìm thấy thông tin đảng viên liên kết!");
      return;
    }

    // Phân tích ngày tháng năm sinh
    let dobText = soldier.dob || "";
    let day = "",
      month = "",
      year = "";
    if (dobText.includes("/")) {
      const parts = dobText.split("/");
      day = parts[0] || "";
      month = parts[1] || "";
      year = parts[2] || "";
    }

    // Đọc từ localStorage cho cấp trên
    const unit1 =
      localStorage.getItem("app_unit_level_1") ||
      "BAN CHỈ HUY BĐBP TỈNH AN GIANG";
    const unit2 =
      localStorage.getItem("app_unit_level_2") || "ĐỒN BIÊN PHÒNG GÀNH DẦU";

    // Ngày ký
    let kDay = "25",
      kMonth = "10",
      kYear = "2025";
    if (item.ngay_ky && item.ngay_ky.includes("/")) {
      const kParts = item.ngay_ky.split("/");
      kDay = kParts[0] || "";
      kMonth = kParts[1] || "";
      kYear = kParts[2] || "";
    }

    // Cấu hình font, cỡ chữ cho nội dung
    const docFont = "Times New Roman";
    const sizeNormal = 22; // 11pt
    const sizeTitle = 26; // 13pt
    const sizeHeaderInfo = 19; // 9.5pt (cho phần 3 cột ở header)
    const sizeNote = 17; // 8.5pt (cho phần Ghi chú ở header)

    // Helper tạo Paragraph có sẵn font, căn lề và line-spacing tối ưu
    const createP = (
      runs: TextRun[],
      alignment: any = AlignmentType.LEFT,
      spacingAfter = 30,
      spacingBefore = 0,
    ) => {
      return new Paragraph({
        alignment,
        spacing: { before: spacingBefore, after: spacingAfter, line: 200 }, // Giãn dòng 1.0
        children: runs,
      });
    };

    const runNormal = (text: string, bold = false, italics = false) => {
      return new TextRun({
        text,
        font: docFont,
        size: sizeNormal,
        bold,
        italics,
      });
    };

    const borderNone = {
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
      left: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
    };

    // 1. BẢNG TRÊN CÙNG CHỨA QUỐC HIỆU VÀ Ô MẪU 04-HD SONG SONG
    const topTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 15, type: WidthType.PERCENTAGE },
              children: [], // Trống để căn lề cân đối
            }),
            new TableCell({
              width: { size: 60, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 40, after: 40 },
                  children: [
                    new TextRun({
                      text: "ĐẢNG CỘNG SẢN VIỆT NAM",
                      font: docFont,
                      size: 26,
                      bold: true,
                      underline: {},
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              borders: {
                top: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                left: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                right: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 30, after: 30 },
                  children: [
                    new TextRun({
                      text: "Mẫu 04-HD KĐ.ĐG 2025",
                      font: docFont,
                      size: 19,
                      bold: true,
                      italics: true,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // 3. BẢNG 3 CỘT Ở HEADER (Đảng bộ | Tiêu đề | Số hiệu + Ghi chú)
    const headerInfoTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            // Cột 1 (Trái): Đảng bộ, Chi bộ
            new TableCell({
              width: { size: 42, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "ĐẢNG BỘ:...........................................................",
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "ĐẢNG BỘ:...........................................................",
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "ĐẢNG BỘ, CHI BỘ CƠ SỞ: ",
                      font: docFont,
                      size: sizeHeaderInfo,
                      bold: true,
                    }),
                    new TextRun({
                      text: unit1.toUpperCase(),
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "ĐẢNG BỘ BỘ PHẬN:............................................",
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: "CHI BỘ: ",
                      font: docFont,
                      size: sizeHeaderInfo,
                      bold: true,
                    }),
                    new TextRun({
                      text: unit2.toUpperCase(),
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
              ],
            }),
            // Cột 2 (Giữa): Tiêu đề chính
            new TableCell({
              width: { size: 28, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "PHIẾU BỔ SUNG",
                      font: docFont,
                      size: 22,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "HỒ SƠ CÁN BỘ, ĐẢNG VIÊN",
                      font: docFont,
                      size: 22,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: `(Năm ${item.year})`,
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
              ],
            }),
            // Cột 3 (Phải): Mã số lý lịch, thẻ đảng, số hiệu & Ghi chú
            new TableCell({
              width: { size: 30, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Số LL: ${item.so_ll || "......................................................."}`,
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Số TĐV: ${item.so_tdv || soldier.party_card_number || "......................................................."}`,
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Số hiệu SQ/CB: ${item.so_hieu_sq || soldier.service_id || "......................................................."}`,
                      font: docFont,
                      size: sizeHeaderInfo,
                    }),
                  ],
                  spacing: { after: 30 },
                }),
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 150 },
                  children: [
                    new TextRun({
                      text: "Ghi chú: ",
                      font: docFont,
                      size: sizeNote,
                      bold: true,
                      italics: true,
                    }),
                    new TextRun({
                      text: "những mục có nội dung thay đổi so với năm trước, nếu không thay đổi thì ghi vào mục đó chữ ",
                      font: docFont,
                      size: sizeNote,
                      italics: true,
                    }),
                    new TextRun({
                      text: "“K”",
                      font: docFont,
                      size: sizeNote,
                      bold: true,
                      italics: true,
                    }),
                    new TextRun({
                      text: " (không để trống).",
                      font: docFont,
                      size: sizeNote,
                      italics: true,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // 4. BẢNG THAY ĐỔI CẤP BẬC CHỨC VỤ MỚI (Đảng | Chính quyền | Đoàn thể | Doanh nghiệp)
    const positionTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 45, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({ text: "+ Đảng: ", font: docFont, size: 22 }),
                    new TextRun({
                      text: displayOrK(
                        item.cap_bac_chuc_vu_dang,
                        "………………………",
                        "………………………;",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 55, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "Chính quyền: ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.cap_bac_chuc_vu_chinh_quyen,
                        "…………………………",
                        "…………………………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 45, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "+ Đoàn thể: ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.cap_bac_chuc_vu_doan_the,
                        "………………………",
                        "………………………;",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 55, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "Doanh nghiệp, đơn vị sự nghiệp: ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.cap_bac_chuc_vu_doanh_nghiep,
                        "………………",
                        "………………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // 5. BẢNG TRÌNH ĐỘ HỌC VẤN (Phổ thông | Chuyên môn | Học vị | Học hàm | Lý luận | Ngoại ngữ)
    const educationTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 45, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "+ Giáo dục phổ thông (lớp mấy): ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.trinh_do_pho_thong,
                        "………………",
                        "…………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 55, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "- Chuyên môn nghiệp vụ: ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.trinh_do_chuyen_mon,
                        "…………………………",
                        "…………………………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 45, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "+ Học vị (Tiến sĩ, thạc sỹ): ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(item.hoc_vi, "…………………", "………………"),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 55, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "- Học hàm (Giáo sư, Phó Giáo sư): ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(item.hoc_ham, "……", "……"),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    const politicalP = new Paragraph({
      indent: { left: 360 },
      spacing: { before: 20, after: 20, line: 200 },
      children: [
        new TextRun({
          text: "+ Lý luận chính trị (cử nhân, cao cấp, trung cấp, sơ cấp): ",
          font: docFont,
          size: 22,
        }),
        new TextRun({
          text: displayOrK(
            item.ly_luan_chinh_tri,
            "……………………………………………",
            "…………………………………………………………",
          ),
          font: docFont,
          size: 22,
        }),
      ],
    });

    const languageP = new Paragraph({
      indent: { left: 360 },
      spacing: { before: 20, after: 20, line: 200 },
      children: [
        new TextRun({
          text: "+Ngoại ngữ (Anh, Nga, Pháp.... Trình độ A, B, C, D): ",
          font: docFont,
          size: 22,
        }),
        new TextRun({
          text: displayOrK(
            item.ngoai_ngu,
            "……………………………………………",
            "…………………………………………………………",
          ),
          font: docFont,
          size: 22,
        }),
      ],
    });

    // 6. BẢNG GIA ĐÌNH SONG SONG (Cha mẹ đẻ | Cha mẹ vợ chồng)
    const familyTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "+ Cha đẻ: ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.gia_dinh_cha_de,
                        "……………..…",
                        "……………………………..;",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({ text: "Mẹ đẻ: ", font: docFont, size: 22 }),
                    new TextRun({
                      text: displayOrK(
                        item.gia_dinh_me_de,
                        "…………………..",
                        "……………….",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "+ Cha (vợ hoặc chồng): ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.gia_dinh_cha_vo_chong,
                        "………………",
                        "………………;",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({
                      text: "Mẹ (vợ hoặc chồng): ",
                      font: docFont,
                      size: 22,
                    }),
                    new TextRun({
                      text: displayOrK(
                        item.gia_dinh_me_vo_chong,
                        "…………………",
                        "……………………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // 7. BẢNG KINH TẾ (Nhà ở | Đất ở)
    const economyTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  indent: { left: 360 },
                  spacing: { after: 30 },
                  children: [
                    new TextRun({ text: "+ Nhà ở: ", font: docFont, size: 22 }),
                    new TextRun({
                      text: displayOrK(
                        item.kinh_te_nha_o,
                        "……………………………………",
                        "……………………………………;",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 30 },
                  children: [
                    new TextRun({ text: "Đất ở: ", font: docFont, size: 22 }),
                    new TextRun({
                      text: displayOrK(
                        item.kinh_te_dat_o,
                        "……………………………………",
                        "……………………………………",
                      ),
                      font: docFont,
                      size: 22,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // 8. BẢNG CHỮ KÝ DƯỚI CÙNG (3 cột)
    const signatureTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 38, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "XÁC NHẬN CỦA CẤP ỦY CƠ SỞ",
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "(Ký, đóng dấu, ghi rõ họ tên)",
                      font: docFont,
                      size: 18,
                      italics: true,
                    }),
                  ],
                  spacing: { after: 700 }, // Khoảng trống ký tên vừa phải
                }),
              ],
            }),
            new TableCell({
              width: { size: 34, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "XÁC NHẬN CỦA CẤP UỶ",
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "BÍ THƯ",
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "(Ký, đóng dấu, ghi rõ họ tên)",
                      font: docFont,
                      size: 18,
                      italics: true,
                    }),
                  ],
                  spacing: { after: 700 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: item.bi_thu_cap_uy || "Trần Quốc Phú",
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 28, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "NGƯỜI KHAI",
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                  spacing: { after: 15 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text: "(ký, ghi rõ họ và tên)",
                      font: docFont,
                      size: 18,
                      italics: true,
                    }),
                  ],
                  spacing: { after: 700 },
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [
                    new TextRun({
                      text:
                        item.nguoi_khai || soldier.fullname_birth.toUpperCase(),
                      font: docFont,
                      size: 20,
                      bold: true,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    });

    // Tạo Document với lề trang tối ưu
    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: 800, // Lề hẹp (~1.4 cm)
                bottom: 800, // Lề hẹp (~1.4 cm)
                left: 1000, // ~1.76 cm
                right: 800,
              },
            },
          },
          children: [
            topTable,
            headerInfoTable,

            // Dòng kẻ ngăn cách nhẹ (không cần dòng trống quá lớn)
            createP([], AlignmentType.CENTER, 30),

            // Họ tên, ngày sinh
            createP(
              [
                runNormal("Họ và tên (viết chữ in hoa): "),
                runNormal(soldier.fullname_birth.toUpperCase(), true),
                new TextRun({ text: "\t\t\t\t", font: docFont }),
                runNormal(
                  `Sinh ngày ${day || "……"} tháng ${month || "……"} năm ${year || "……"}`,
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Các tên gọi khác
            createP(
              [
                runNormal("Các tên gọi khác: "),
                runNormal(
                  item.ten_goi_khac ||
                    "..................................................................................................................................................",
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Cấp bậc, chức danh, chức vụ, đơn vị
            createP(
              [
                runNormal("Cấp bậc, chức danh, chức vụ, đơn vị: "),
                runNormal(
                  item.cap_bac_chuc_vu_chinh_quyen ||
                    `${soldier.rank || ""}, ${soldier.position || ""}, ${soldier.unit || ""}`,
                ),
              ],
              AlignmentType.LEFT,
              50,
            ),

            // 1. Những thay đổi trong năm
            createP(
              [runNormal("1. Những thay đổi trong năm:", true)],
              AlignmentType.LEFT,
              30,
            ),

            // Nơi ở
            createP(
              [
                runNormal("- Nơi ở: "),
                runNormal(
                  displayOrK(
                    item.noi_o,
                    "…………………………………………………………………",
                    "…………………………………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Nghề nghiệp, đơn vị công tác
            createP(
              [
                runNormal("- Nghề nghiệp, đơn vị công tác: "),
                runNormal(
                  displayOrK(
                    item.nghe_nghiep_don_vi,
                    "…………………………………………………",
                    "…………………………………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Cấp bậc, chức vụ mới được giao
            createP(
              [
                runNormal("- Cấp bậc, chức vụ mới được giao: "),
                runNormal(
                  item.cap_bac_chuc_vu_dang || item.cap_bac_chuc_vu_chinh_quyen
                    ? item.cap_bac_chuc_vu_chinh_quyen ||
                        item.cap_bac_chuc_vu_dang ||
                        ""
                    : "…………………………………………………………………K…………………………………………………………………",
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Nhúng bảng chức vụ song song
            positionTable,

            // Trình độ học vấn
            createP(
              [
                runNormal("- Trình độ học vấn, chuyên môn nghiệp vụ: "),
                runNormal(
                  item.trinh_do_pho_thong ||
                    item.trinh_do_chuyen_mon ||
                    item.hoc_vi ||
                    item.hoc_ham ||
                    item.ly_luan_chinh_tri ||
                    item.ngoai_ngu
                    ? ""
                    : "…………………………………………………………………K…………………………………………………………………",
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Nhúng bảng trình độ học vấn song song
            educationTable,
            politicalP,
            languageP,

            // Sức khỏe, thương tật
            createP(
              [
                runNormal("- Sức khỏe, thương tật: "),
                runNormal(
                  displayOrK(
                    item.suc_khoe_thuong_tat,
                    "…………………………………………………",
                    "…………………………………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Nước ngoài
            createP(
              [
                runNormal("- Liên quan đến yếu tố nước ngoài: "),
                runNormal(
                  displayOrK(
                    item.yeu_to_nuoc_ngoai,
                    "…………………………………………",
                    "…………………………………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Khen thưởng
            createP(
              [
                runNormal(
                  "- Hình thức khen thưởng mới trong năm (từ bằng khen trở lên): ",
                ),
                runNormal(
                  displayOrK(
                    item.khen_thuong,
                    "……………………………………",
                    "……………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Kỷ luật
            createP(
              [
                runNormal(
                  "- Bị kỷ luật trong năm (Đảng, chính quyền, pháp luật): ",
                ),
                runNormal(
                  displayOrK(
                    item.ky_luat,
                    "………………………………………",
                    "………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Gia đình
            createP(
              [runNormal("- Gia đình có gì thay đổi trong năm:")],
              AlignmentType.LEFT,
              30,
            ),

            // Nhúng bảng gia đình song song
            familyTable,

            // Vợ hoặc chồng
            createP(
              [
                new TextRun({ text: "\t", font: docFont }),
                runNormal(
                  "+ Vợ hoặc chồng (họ và tên, kết hôn, ly hôn, từ trần...): ",
                ),
                runNormal(
                  displayOrK(
                    item.gia_dinh_vo_chong,
                    "………………………………",
                    "………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Con cái
            createP(
              [
                new TextRun({ text: "\t", font: docFont }),
                runNormal(
                  "+ Con (họ và tên, mới sinh, nhận con nuôi, làm gì, ở đâu): ",
                ),
                runNormal(
                  displayOrK(item.gia_dinh_con, "………………………………", "………………………………"),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Kinh tế
            createP(
              [runNormal("- Về kinh tế của bản thân và gia đình trong năm:")],
              AlignmentType.LEFT,
              30,
            ),

            createP(
              [
                new TextRun({ text: "\t", font: docFont }),
                runNormal("+ Tổng mức thu nhập của hộ gia đình: "),
                runNormal(
                  item.kinh_te_thu_nhap_ho_gia_dinh
                    ? `${item.kinh_te_thu_nhap_ho_gia_dinh} đồng`
                    : "……………………K…………………… đồng",
                ),
                runNormal(", bình quân đầu người/hộ: "),
                runNormal(
                  item.kinh_te_binh_quan_dau_nguoi
                    ? `${item.kinh_te_binh_quan_dau_nguoi} đồng`
                    : "…………K………… đồng",
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Nhúng bảng nhà đất song song
            economyTable,

            // Hoạt động kinh tế
            createP(
              [
                new TextRun({ text: "\t", font: docFont }),
                runNormal("+ Hoạt động kinh tế: "),
                runNormal(
                  displayOrK(
                    item.kinh_te_hoat_dong,
                    "……………………………………………………",
                    "……………………………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Tài sản mới
            createP(
              [
                new TextRun({ text: "\t", font: docFont }),
                runNormal(
                  "+ Tài sản mới có giá trị (từ 50 triệu đồng trở lên): Tên tài sản mới: ",
                ),
                runNormal(item.kinh_te_tai_san_moi_ten || "…………K………………"),
                runNormal(" giá trị: "),
                runNormal(
                  item.kinh_te_tai_san_moi_gia_tri
                    ? `${item.kinh_te_tai_san_moi_gia_tri} đồng`
                    : "K đồng.",
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Miễn sinh hoạt
            createP(
              [
                runNormal(
                  "- Được miễn (tạm đình chỉ, đình chỉ) công tác và sinh hoạt đảng ngày: ",
                ),
                runNormal(
                  displayOrK(
                    item.mien_sinh_hoat_dang_ngay,
                    "……………………………",
                    "……………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Đánh giá cán bộ
            createP(
              [
                runNormal(
                  "- Kết quả đánh giá, xếp loại chất lượng cán bộ năm: ",
                ),
                runNormal(
                  displayOrK(
                    item.danh_gia_can_bo,
                    "……………………………………",
                    "……………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // Đánh giá đảng viên
            createP(
              [
                runNormal(
                  "- Kết quả đánh giá, xếp loại chất lượng đảng viên năm: ",
                ),
                runNormal(
                  displayOrK(
                    item.danh_gia_dang_vien,
                    "……………………………………",
                    "……………………………………",
                  ),
                ),
              ],
              AlignmentType.LEFT,
              30,
            ),

            // 2. Nguyện vọng
            createP(
              [
                runNormal("2. Nguyện vọng: ", true),
                runNormal(
                  item.nguyen_vong || "Phục vụ lâu dài trong quân đội.",
                ),
              ],
              AlignmentType.LEFT,
              40,
            ),

            // Ngày tháng ký
            createP(
              [
                runNormal(
                  `${item.dia_diem_ky || "An Giang"}, ngày ${kDay || "……"} tháng ${kMonth || "……"} năm ${kYear || "202…"}`,
                  false,
                  true,
                ),
              ],
              AlignmentType.RIGHT,
              40,
            ),

            // Bảng Chữ ký
            signatureTable,
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(
      blob,
      `PhieuBoSungHoSo_${soldier.fullname_birth.replace(/\s+/g, "_")}_${item.year}.docx`,
    );
  };

  return (
    <div className="space-y-6 text-white font-sans">
      {/* View Danh sách */}
      {view === "list" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 justify-between">
            <h3 className="text-yellow-400 font-black uppercase tracking-wider text-sm pl-4 flex items-center gap-2">
              <FileText size={18} /> PHIẾU BỔ SUNG HỒ SƠ ĐẢNG VIÊN
            </h3>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
              <div className="flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 shadow-inner focus-within:border-yellow-400/50 transition-colors w-full sm:w-64">
                <Search
                  className="text-white hover:text-white mr-2"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Tìm tên, năm, số hiệu..."
                  className="bg-transparent outline-none text-xs font-bold text-white placeholder-gray-500 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <button
                onClick={handleAddNew}
                className="bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/50 text-yellow-400 px-5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(250,204,21,0.3)] shrink-0 w-full sm:w-auto justify-center"
              >
                <Plus size={16} /> Tạo Phiếu Mới
              </button>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
            <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-5">Đảng viên</th>
                    <th className="px-6 py-5">Số thẻ ĐV / SQ</th>
                    <th className="px-6 py-5 text-center">Năm bổ sung</th>
                    <th className="px-6 py-5">Nơi công tác (Đơn vị)</th>
                    <th className="px-6 py-5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredAdditions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-8 py-12 text-center text-white font-bold text-sm"
                      >
                        Chưa có phiếu bổ sung hồ sơ nào được lập.
                      </td>
                    </tr>
                  ) : (
                    filteredAdditions.map((item) => {
                      const soldier = soldiers.find(
                        (s) => s.id === item.soldier_id,
                      );
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-white/5 transition-colors group"
                        >
                          <td className="px-8 py-4">
                            <div className="font-black text-white uppercase text-sm drop-shadow-sm">
                              {soldier?.fullname_birth || "---"}
                            </div>
                            <div className="text-[10px] text-yellow-500 font-bold mt-0.5">
                              {soldier?.rank || "---"}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-white">
                            <div>
                              TĐV:{" "}
                              {item.so_tdv ||
                                soldier?.party_card_number ||
                                "---"}
                            </div>
                            <div className="text-[10px] text-white mt-0.5">
                              SQ/CB:{" "}
                              {item.so_hieu_sq || soldier?.service_id || "---"}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-center text-yellow-400">
                            {item.year}
                          </td>
                          <td className="px-6 py-4 text-xs font-bold text-white">
                            {soldier?.unit || "---"}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleExportWord(item)}
                                className="p-2 text-green-400 bg-green-400/10 border border-green-400/20 rounded-lg hover:bg-green-400/30 transition"
                                title="Xuất Word A4"
                              >
                                <Download size={16} />
                              </button>
                              <button
                                onClick={() => handleEdit(item)}
                                className="p-2 text-orange-400 bg-orange-400/10 border border-orange-400/20 rounded-lg hover:bg-orange-400/30 transition"
                                title="Sửa thông tin"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg hover:bg-red-400/30 transition"
                                title="Xóa phiếu"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View Form Nhập liệu */}
      {view === "form" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-md">
            <button
              onClick={() => setView("list")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase text-white hover:text-white bg-white/5 border border-white/10 hover:border-white/20 transition-all"
            >
              <ArrowLeft size={16} /> Quay Lại
            </button>
            <h3 className="text-yellow-400 font-black uppercase tracking-wider text-sm pr-4">
              {editingId ? "CẬP NHẬT PHIẾU BỔ SUNG" : "TẠO PHIẾU BỔ SUNG MỚI"}
            </h3>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* NHÓM 1: THÔNG TIN CHUNG */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                I. THÔNG TIN ĐẢNG VIÊN & MÃ SỐ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Chọn Đảng viên/Quân nhân *
                  </label>
                  <select
                    value={selectedSoldierId}
                    onChange={(e) => handleSoldierChange(e.target.value)}
                    disabled={!!editingId}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none cursor-pointer focus:border-yellow-400/50"
                    required
                  >
                    <option value="">-- Chọn Quân nhân --</option>
                    {soldiers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullname_birth.toUpperCase()} ({s.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Năm bổ sung hồ sơ
                  </label>
                  <input
                    type="number"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Số LL (Lý lịch)
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập số lý lịch (nếu có)"
                    value={soLL}
                    onChange={(e) => setSoLL(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Số TĐV (Thẻ đảng viên)
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập số thẻ Đảng viên"
                    value={soTDV}
                    onChange={(e) => setSoTDV(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Số hiệu SQ/CB
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập số hiệu quân nhân"
                    value={soHieuSQ}
                    onChange={(e) => setSoHieuSQ(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Tên gọi khác
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập các tên gọi khác (nếu có)"
                    value={tenGoiKhac}
                    onChange={(e) => setTenGoiKhac(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Họ tên & Cấp bậc, Chức vụ mặc định
                  </label>
                  <input
                    type="text"
                    value={
                      activeSoldier
                        ? `${activeSoldier.fullname_birth.toUpperCase()} - ${activeSoldier.rank || ""}, ${activeSoldier.position || ""}`
                        : "Chưa chọn quân nhân"
                    }
                    className="w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 text-white hover:text-white text-xs font-bold outline-none cursor-not-allowed"
                    disabled
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 2: BIẾN ĐỘNG BẢN THÂN */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                II. THAY ĐỔI CỦA BẢN THÂN TRONG NĂM
              </h4>
              <p className="text-[10px] text-white font-bold mb-4 -mt-2">
                * Nếu không có thay đổi gì, hãy để trống. Hệ thống sẽ tự động
                điền chữ "K".
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Nơi ở
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập nơi ở mới (nếu thay đổi)"
                    value={noiO}
                    onChange={(e) => setNoiO(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Nghề nghiệp, đơn vị công tác
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập nghề nghiệp, đơn vị mới (nếu thay đổi)"
                    value={ngheNghiepDonVi}
                    onChange={(e) => setNgheNghiepDonVi(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>

              <div className="mt-6">
                <h5 className="text-yellow-500/80 font-bold text-[10px] uppercase mb-4 tracking-widest">
                  Chức danh, chức vụ mới được giao:
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[10px] text-white hover:text-white font-bold mb-2">
                      Về Đảng
                    </label>
                    <input
                      type="text"
                      placeholder="Chức vụ Đảng mới"
                      value={capBacChucVuDang}
                      onChange={(e) => setCapBacChucVuDang(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white hover:text-white font-bold mb-2">
                      Chính quyền
                    </label>
                    <input
                      type="text"
                      placeholder="Chức vụ chính quyền"
                      value={capBacChucVuChinhQuyen}
                      onChange={(e) =>
                        setCapBacChucVuChinhQuyen(e.target.value)
                      }
                      className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white hover:text-white font-bold mb-2">
                      Đoàn thể
                    </label>
                    <input
                      type="text"
                      placeholder="Chức vụ đoàn thể mới"
                      value={capBacChucVuDoanThe}
                      onChange={(e) => setCapBacChucVuDoanThe(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-white hover:text-white font-bold mb-2">
                      Doanh nghiệp, đơn vị sự nghiệp
                    </label>
                    <input
                      type="text"
                      placeholder="Chức vụ doanh nghiệp"
                      value={capBacChucVuDoanhNghiep}
                      onChange={(e) =>
                        setCapBacChucVuDoanhNghiep(e.target.value)
                      }
                      className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* NHÓM 3: TRÌNH ĐỘ HỌC VẤN */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                III. TRÌNH ĐỘ HỌC VẤN, CHUYÊN MÔN NGHIỆP VỤ MỚI
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Giáo dục phổ thông (lớp mấy)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 12/12"
                    value={trinhDoPhoThong}
                    onChange={(e) => setTrinhDoPhoThong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Chuyên môn nghiệp vụ
                  </label>
                  <input
                    type="text"
                    placeholder="Chuyên ngành mới tốt nghiệp"
                    value={trinhDoChuyenMon}
                    onChange={(e) => setTrinhDoChuyenMon(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Học vị (Tiến sĩ, Thạc sĩ)
                  </label>
                  <input
                    type="text"
                    placeholder="Học vị đạt được trong năm"
                    value={hocVi}
                    onChange={(e) => setHocVi(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Học hàm (Giáo sư, Phó GS)
                  </label>
                  <input
                    type="text"
                    placeholder="Học hàm mới phong"
                    value={hocHam}
                    onChange={(e) => setHocHam(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Lý luận chính trị
                  </label>
                  <input
                    type="text"
                    placeholder="Cao cấp, trung cấp, sơ cấp..."
                    value={lyLuanChinhTri}
                    onChange={(e) => setLyLuanChinhTri(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Ngoại ngữ
                  </label>
                  <input
                    type="text"
                    placeholder="Anh, Pháp... trình độ A, B, C, D"
                    value={ngoaiNgu}
                    onChange={(e) => setNgoaiNgu(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 4: SỨC KHỎE, KHEN THƯỞNG, KỶ LUẬT */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                IV. SỨC KHỎE, KHEN THƯỞNG, KỶ LUẬT & YẾU TỐ NƯỚC NGOÀI
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Tình trạng sức khỏe, bệnh tật, thương tật
                  </label>
                  <input
                    type="text"
                    placeholder="Tốt, loại bệnh tật mới phát hiện, hạng thương binh..."
                    value={sucKhoeThuongTat}
                    onChange={(e) => setSucKhoeThuongTat(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Liên quan đến yếu tố nước ngoài
                  </label>
                  <input
                    type="text"
                    placeholder="Đi nước ngoài học tập, công tác, có thân nhân ở nước ngoài..."
                    value={yeuToNuocNgoai}
                    onChange={(e) => setYeuToNuocNgoai(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Hình thức khen thưởng mới trong năm
                  </label>
                  <input
                    type="text"
                    placeholder="Bằng khen, huy chương, danh hiệu thi đua (Chiến sĩ thi đua...)"
                    value={khenThuong}
                    onChange={(e) => setKhenThuong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Bị kỷ luật trong năm
                  </label>
                  <input
                    type="text"
                    placeholder="Bị kỷ luật Đảng, chính quyền, pháp luật"
                    value={kyLuat}
                    onChange={(e) => setKyLuat(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 5: THAY ĐỔI GIA ĐÌNH */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                V. THAY ĐỔI VỀ GIA ĐÌNH TRONG NĂM
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Cha đẻ
                  </label>
                  <input
                    type="text"
                    placeholder="Có thay đổi gì (từ trần, công việc mới...)"
                    value={giaDinhChaDe}
                    onChange={(e) => setGiaDinhChaDe(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Mẹ đẻ
                  </label>
                  <input
                    type="text"
                    placeholder="Có thay đổi gì"
                    value={giaDinhMeDe}
                    onChange={(e) => setGiaDinhMeDe(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Cha (Vợ hoặc chồng)
                  </label>
                  <input
                    type="text"
                    placeholder="Họ tên, thay đổi (nếu có)"
                    value={giaDinhChaVoChong}
                    onChange={(e) => setGiaDinhChaVoChong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Mẹ (Vợ hoặc chồng)
                  </label>
                  <input
                    type="text"
                    placeholder="Họ tên, thay đổi (nếu có)"
                    value={giaDinhMeVoChong}
                    onChange={(e) => setGiaDinhMeVoChong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Vợ hoặc Chồng
                  </label>
                  <input
                    type="text"
                    placeholder="Họ tên, kết hôn, ly hôn, công việc mới..."
                    value={giaDinhVoChong}
                    onChange={(e) => setGiaDinhVoChong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Con cái
                  </label>
                  <input
                    type="text"
                    placeholder="Mới sinh, làm gì, ở đâu..."
                    value={giaDinhCon}
                    onChange={(e) => setGiaDinhCon(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 6: THAY ĐỔI KINH TẾ */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                VI. THAY ĐỔI VỀ KINH TẾ BẢN THÂN VÀ GIA ĐÌNH
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Tổng thu nhập hộ gia đình (đồng/năm)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 240.000.000"
                    value={kinhTeThuNhapHoGiaDinh}
                    onChange={(e) => setKinhTeThuNhapHoGiaDinh(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Bình quân đầu người (đồng/năm)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 120.000.000"
                    value={kinhTeBinhQuanDauNguoi}
                    onChange={(e) => setKinhTeBinhQuanDauNguoi(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Nhà ở mới xây/mua
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập thông tin thay đổi nhà ở"
                    value={kinhTeNhaO}
                    onChange={(e) => setKinhTeNhaO(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Đất ở
                  </label>
                  <input
                    type="text"
                    placeholder="Nhập thông tin đất ở mới"
                    value={kinhTeDatO}
                    onChange={(e) => setKinhTeDatO(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Hoạt động kinh tế mới
                  </label>
                  <input
                    type="text"
                    placeholder="Trang trại, công ty, kinh doanh thêm..."
                    value={kinhTeHoatDong}
                    onChange={(e) => setKinhTeHoatDong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Tên tài sản mới có giá trị (&gt;50tr)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Ô tô Hyundai, Xe máy SH..."
                    value={kinhTeTaiSanMoiTen}
                    onChange={(e) => setKinhTeTaiSanMoiTen(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Giá trị tài sản mới (đồng)
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 600.000.000"
                    value={kinhTeTaiSanMoiGiaTri}
                    onChange={(e) => setKinhTeTaiSanMoiGiaTri(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 7: ĐÁNH GIÁ, MIỄN SINH HOẠT & NGUYỆN VỌNG */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                VII. MIỄN SINH HOẠT, ĐÁNH GIÁ & NGUYỆN VỌNG
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Được miễn/đình chỉ sinh hoạt Đảng ngày
                  </label>
                  <input
                    type="text"
                    placeholder="Ghi rõ ngày (nếu có)"
                    value={mienSinhHoatDangNgay}
                    onChange={(e) => setMienSinhHoatDangNgay(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Xếp loại chất lượng Cán bộ năm
                  </label>
                  <select
                    value={danhGiaCanBo}
                    onChange={(e) => setDanhGiaCanBo(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none cursor-pointer focus:border-yellow-400/50"
                  >
                    <option value="">-- Để trống / Không đổi --</option>
                    <option value="Hoàn thành xuất sắc nhiệm vụ">
                      Hoàn thành xuất sắc nhiệm vụ
                    </option>
                    <option value="Hoàn thành tốt nhiệm vụ">
                      Hoàn thành tốt nhiệm vụ
                    </option>
                    <option value="Hoàn thành nhiệm vụ">
                      Hoàn thành nhiệm vụ
                    </option>
                    <option value="Không hoàn thành nhiệm vụ">
                      Không hoàn thành nhiệm vụ
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Xếp loại chất lượng Đảng viên năm
                  </label>
                  <select
                    value={danhGiaDangVien}
                    onChange={(e) => setDanhGiaDangVien(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none cursor-pointer focus:border-yellow-400/50"
                  >
                    <option value="">-- Để trống / Không đổi --</option>
                    <option value="Hoàn thành xuất sắc nhiệm vụ">
                      Hoàn thành xuất sắc nhiệm vụ
                    </option>
                    <option value="Hoàn thành tốt nhiệm vụ">
                      Hoàn thành tốt nhiệm vụ
                    </option>
                    <option value="Hoàn thành nhiệm vụ">
                      Hoàn thành nhiệm vụ
                    </option>
                    <option value="Không hoàn thành nhiệm vụ">
                      Không hoàn thành nhiệm vụ
                    </option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Nguyện vọng của bản thân
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Nhập nguyện vọng (mặc định: Phục vụ lâu dài trong quân đội.)"
                    value={nguyenVong}
                    onChange={(e) => setNguyenVong(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* NHÓM 8: CHỮ KÝ & XÁC NHẬN */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-xs mb-6 pb-2 border-b border-white/10">
                VIII. THỜI GIAN KÝ & HỌ TÊN XÁC NHẬN
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Địa điểm ký
                  </label>
                  <input
                    type="text"
                    value={diaDiemKy}
                    onChange={(e) => setDiaDiemKy(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Ngày ký (dd/mm/yyyy)
                  </label>
                  <input
                    type="text"
                    value={ngayKy}
                    onChange={(e) => setNgayKy(e.target.value)}
                    placeholder="Ví dụ: 25/10/2025"
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Họ tên người khai
                  </label>
                  <input
                    type="text"
                    value={nguoiKhai}
                    onChange={(e) => setNguoiKhai(e.target.value)}
                    placeholder="Tên Đảng viên tự khai"
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-white hover:text-white uppercase tracking-wider mb-2">
                    Họ tên Bí thư cấp ủy
                  </label>
                  <input
                    type="text"
                    value={biThuCapUy}
                    onChange={(e) => setBiThuCapUy(e.target.value)}
                    placeholder="Ví dụ: Trần Quốc Phú"
                    className="w-full px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-white text-xs font-bold outline-none focus:border-yellow-400/50"
                  />
                </div>
              </div>
            </div>

            {/* BUTTONS LƯU VÀ HỦY */}
            <div className="flex justify-end gap-3 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20">
              <button
                type="button"
                onClick={() => setView("list")}
                className="px-6 py-3 rounded-xl border border-white/20 text-white hover:text-white bg-white/5 hover:bg-white/10 font-bold text-xs uppercase tracking-wider transition-all"
              >
                Hủy Bỏ
              </button>
              <button
                type="submit"
                className="bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/50 text-yellow-400 px-6 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(250,204,21,0.3)]"
              >
                <Save size={16} /> Lưu Dữ Liệu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
