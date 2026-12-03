/**
 * Helper hỗ trợ phân cấp và so khớp đơn vị thông minh
 * Hỗ trợ lọc theo phân cấp đa tầng (cấp toàn e, toàn d, hoặc cụ thể từng đại đội c)
 */

// Bảng ánh xạ viết tắt và tên đầy đủ phổ biến trong quân đội
const UNIT_ALIAS_MAP: Record<string, string[]> = {
  ptm: ["phòng tham mưu", "tham mưu", "ptm"],
  "phòng tham mưu": ["ptm", "tham mưu"],
  pct: ["phòng chính trị", "chính trị", "pct"],
  "phòng chính trị": ["pct", "chính trị"],
  phc: ["phòng hậu cần", "hậu cần", "phc"],
  "phòng hậu cần": ["phc", "hậu cần"],
  pkt: ["phòng kỹ thuật", "kỹ thuật", "pkt"],
  "phòng kỹ thuật": ["pkt", "kỹ thuật"],
  phck: ["phòng hậu cần - kỹ thuật", "phòng hậu cần kỹ thuật", "phck", "hck"],
};

/**
 * Kiểm tra xem đơn vị của quân nhân có thuộc bộ lọc đơn vị hay không
 * @param soldierUnit Đơn vị được lưu trong hồ sơ quân nhân (VD: 'e5/d4/c252')
 * @param filterUnit Giá trị bộ lọc đang chọn ('ALL', 'e5', 'e5/d4', 'd4', 'e5/d4/c252',...)
 */
export function isUnitMatch(
  soldierUnit: string | undefined | null,
  filterUnit: string,
): boolean {
  if (!filterUnit || filterUnit === "ALL") return true;
  if (!soldierUnit) return false;

  const s = soldierUnit.trim();
  const f = filterUnit.trim();

  // Khớp chính xác (không phân biệt hoa thường)
  if (s.toLowerCase() === f.toLowerCase()) return true;

  const lowerS = s.toLowerCase();
  const lowerF = f.toLowerCase();

  // 1. Kiểm tra tiền tố phân cấp trực tiếp (dấu gạch chéo '/', gạch dưới '_', gạch ngang '-')
  // Ví dụ: filter='e5' hoặc 'e5/d4', soldier='e5/d4/c233' -> true
  if (
    lowerS.startsWith(lowerF + "/") ||
    lowerS.startsWith(lowerF + "_") ||
    lowerS.startsWith(lowerF + " - ") ||
    lowerS.startsWith(lowerF + "-") ||
    lowerS.startsWith(lowerF + " ")
  ) {
    return true;
  }

  // 2. Khớp phân đoạn cụ thể (segment)
  // Ví dụ: filter='d4' hoặc filter='c233', soldier='e5/d4/c233' -> true
  const sSegments = lowerS
    .split(/[/_\-]|\s+-\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
  if (sSegments.includes(lowerF)) {
    return true;
  }

  // Khớp sub-path ở giữa (ví dụ soldier='qd3/e5/d4/c233' và filter='e5/d4')
  if (lowerS.includes("/" + lowerF + "/") || lowerS.endsWith("/" + lowerF)) {
    return true;
  }

  // 3. Kiểm tra từ khóa bí danh (Alias)
  const aliases = UNIT_ALIAS_MAP[lowerF];
  if (aliases) {
    for (const alias of aliases) {
      if (lowerS === alias) return true;
      if (
        lowerS.startsWith(alias + "/") ||
        lowerS.startsWith(alias + "_") ||
        lowerS.startsWith(alias + " - ") ||
        lowerS.startsWith(alias + "-") ||
        lowerS.startsWith(alias + " ")
      ) {
        return true;
      }
      if (sSegments.includes(alias)) return true;
    }
  }

  // 4. Nếu đơn vị trong hồ sơ chứa dấu '/', kiểm tra tiền tố cha
  const slashIndex = s.indexOf("/");
  if (slashIndex > 0) {
    const parentUnit = s.substring(0, slashIndex).trim().toLowerCase();
    if (parentUnit === lowerF) return true;
    if (aliases && aliases.includes(parentUnit)) return true;
  }

  return false;
}

export interface UnitFilterOption {
  value: string;
  label: string;
  isParent?: boolean;
}

interface TreeNode {
  name: string;
  fullPath: string;
  isLeaf: boolean;
  children: Map<string, TreeNode>;
}

/**
 * Xây dựng danh sách tùy chọn cho dropdown lọc đơn vị theo cây phân cấp đa tầng:
 * - Cấp toàn e (Toàn trung đoàn)
 * - Cấp toàn d (Toàn tiểu đoàn)
 * - Từng c cụ thể (Đại đội)
 */
export function buildUnitFilterOptions(
  rawUnits: (string | any)[],
): UnitFilterOption[] {
  const cleanUnits = Array.from(
    new Set(rawUnits.map((u) => String(u || "").trim()).filter(Boolean)),
  ).sort((a, b) =>
    a.localeCompare(b, "vi", { numeric: true, sensitivity: "base" }),
  );

  const rootNodes = new Map<string, TreeNode>();

  cleanUnits.forEach((u) => {
    const parts = u
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    let currentMap = rootNodes;
    let pathAcc = "";

    parts.forEach((part, idx) => {
      pathAcc = pathAcc ? `${pathAcc}/${part}` : part;
      const isLast = idx === parts.length - 1;

      if (!currentMap.has(part)) {
        currentMap.set(part, {
          name: part,
          fullPath: pathAcc,
          isLeaf: isLast,
          children: new Map(),
        });
      } else {
        if (isLast) {
          currentMap.get(part)!.isLeaf = true;
        }
      }
      currentMap = currentMap.get(part)!.children;
    });
  });

  const options: UnitFilterOption[] = [];

  function traverse(node: TreeNode, depth: number) {
    const hasChildren = node.children.size > 0;
    const name = node.name;
    const path = node.fullPath;

    if (hasChildren) {
      let prefixType = "📁 [CẢ ĐƠN VỊ]";
      if (/^(e\d+|trung\s*đoàn)/i.test(name)) {
        prefixType = depth === 0 ? "⭐ [TOÀN e]" : "📁 [TOÀN e]";
      } else if (/^(d\d+|tiểu\s*đoàn)/i.test(name)) {
        prefixType = "📁 [TOÀN d]";
      } else if (/^(c\d+|đại\s*đội)/i.test(name)) {
        prefixType = "📁 [TOÀN c]";
      } else if (/^(lữ|lđ|l\d+)/i.test(name)) {
        prefixType = "⭐ [TOÀN LỮ ĐOÀN]";
      } else if (/^(f\d+|sư\s*đoàn)/i.test(name)) {
        prefixType = "⭐ [TOÀN SƯ ĐOÀN]";
      }

      const indent = "\u00A0\u00A0".repeat(depth);
      const arrow = depth > 0 ? "↳ " : "";

      options.push({
        value: path,
        label: `${indent}${arrow}${prefixType} ${path}`,
        isParent: true,
      });

      // Duyệt qua các con theo thứ tự bảng chữ cái
      const sortedChildren = Array.from(node.children.values()).sort((a, b) =>
        a.name.localeCompare(b.name, "vi", {
          numeric: true,
          sensitivity: "base",
        }),
      );
      sortedChildren.forEach((child) => traverse(child, depth + 1));
    } else {
      // Đơn vị lá (cụ thể)
      const indent = "\u00A0\u00A0".repeat(depth);
      const dot = depth > 0 ? "• " : "";
      options.push({
        value: path,
        label: `${indent}${dot}${path}`,
        isParent: false,
      });
    }
  }

  const sortedRoots = Array.from(rootNodes.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "vi", { numeric: true, sensitivity: "base" }),
  );

  sortedRoots.forEach((root) => traverse(root, 0));

  return options;
}

/**
 * Flatten cây đơn vị admin (Unit[] có id/parentId) thành mảng tên đơn vị
 * theo thứ tự cha → con, chỉ lấy đơn vị isActive.
 * Dùng chung cho mọi module cần merge đơn vị admin vào filter.
 */
export function flattenUnitNames(unitTree: any[]): string[] {
  if (!Array.isArray(unitTree) || unitTree.length === 0) return [];
  const result: string[] = [];
  const walk = (parentId: string | null, visited: Set<string>) => {
    unitTree
      .filter((u) => u && u.parentId === parentId && u.isActive !== false)
      .forEach((u) => {
        if (visited.has(u.id)) return; // chống vòng lặp
        visited.add(u.id);
        result.push(u.name);
        walk(u.id, visited);
      });
  };
  walk(null, new Set());
  return result;
}

export function buildFlatUnits(
  unitTree: any[] | undefined,
  fallbackNames: string[] = [],
): {
  id: string;
  name: string;
  depth: number;
  hasChildren: boolean;
  ancestors: string[];
}[] {
  if (!unitTree?.length) {
    return fallbackNames.map((name, i) => ({
      id: `flat-${i}`,
      name,
      depth: 0,
      hasChildren: false,
      ancestors: [],
    }));
  }

  const result: {
    id: string;
    name: string;
    depth: number;
    hasChildren: boolean;
    ancestors: string[];
  }[] = [];
  const childrenOf = (parentId: string | null) =>
    unitTree.filter(
      (unit: any) => unit.parentId === parentId && unit.isActive !== false,
    );
  const walk = (
    parentId: string | null,
    depth: number,
    ancestors: string[],
    visited: Set<string>,
  ) => {
    childrenOf(parentId).forEach((unit: any) => {
      if (visited.has(unit.id)) return;
      visited.add(unit.id);
      result.push({
        id: unit.id,
        name: unit.name,
        depth,
        hasChildren: childrenOf(unit.id).length > 0,
        ancestors,
      });
      walk(unit.id, depth + 1, [...ancestors, unit.id], visited);
    });
  };
  walk(null, 0, [], new Set());
  return result;
}
