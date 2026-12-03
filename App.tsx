import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { SoldierList } from "./components/SoldierList";
import { EvaluationModule } from "./components/EvaluationModule";
import { UnitStatistics } from "./components/UnitStatistics";
import { Login } from "./components/Login";
import {
  Soldier,
  Evaluation,
  SoldierCategory,
  PartyProfileAddition,
} from "./types";
import { DailyCheckModule } from "./components/DailyCheckModule";
import { PartyMemberModule } from "./components/PartyMemberModule";
import { PartyEvaluationModule } from "./components/PartyEvaluationModule";
import { StudyEvaluationModule } from "./components/StudyEvaluationModule";
import { AdminUserManagement } from "./components/AdminUserManagement";
import { OfficerModule } from "./components/OfficerModule";
import { QncnModule } from "./components/QncnModule";

// --- IMPORT MODULE HSQ-CS MỚI ---
import { HsqcsModule } from "./components/HsqcsModule";
import { PartyProfileAdditionModule } from "./components/PartyProfileAdditionModule";

// --- IMPORT CÁC MODULE PHÂN HỆ MỚI ---
import { CategoryListModule } from "./components/CategoryListModule";
import { RewardStatisticsModule } from "./components/RewardStatisticsModule";
import { DisciplineStatisticsModule } from "./components/DisciplineStatisticsModule";
import { WorkProcessStatisticsModule } from "./components/WorkProcessStatisticsModule";
import { PartyStatisticsModule } from "./components/PartyStatisticsModule";

import { get, set } from "idb-keyval";
import UnitManagement from "./components/UnitManagement";
import { unitService } from "./src/service/unitService";
import type { Unit } from "./src/type/units";

import {
  isUnitMatch,
  buildUnitFilterOptions,
  flattenUnitNames,
} from "./unitHelper";

const INITIAL_SOLDIERS: Soldier[] = [];

function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState("soldiers");

  const [allSoldiers, setAllSoldiers] = useState<Soldier[]>([]);
  const [unitTree, setUnitTree] = useState<Unit[]>([]);

  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [dailyData, setDailyData] = useState<any>({});
  const [partyEvaluations, setPartyEvaluations] = useState<any[]>([]);
  const [studyEvaluations, setStudyEvaluations] = useState<any[]>([]);
  const [officerEvaluations, setOfficerEvaluations] = useState<any[]>([]);
  const [qncnEvaluations, setQncnEvaluations] = useState<any[]>([]);

  // --- THÊM STATE ĐÁNH GIÁ HSQ-CS ---
  const [hsqcsEvaluations, setHsqcsEvaluations] = useState<any[]>([]);
  const [partyProfileAdditions, setPartyProfileAdditions] = useState<
    PartyProfileAddition[]
  >([]);

  const [isLoading, setIsLoading] = useState(false);

  const accessibleSoldiers = useMemo(() => {
    if (!currentUser || currentUser.role === "admin") return allSoldiers;

    let accessList: string[] = [];
    if (Array.isArray(currentUser.unitAccess))
      accessList = currentUser.unitAccess;
    else if (
      typeof currentUser.unitAccess === "string" &&
      currentUser.unitAccess !== ""
    ) {
      accessList = currentUser.unitAccess
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
    }

    if (accessList.includes("ALL")) return allSoldiers;
    if (accessList.length === 0) return [];

    return allSoldiers.filter((s) => accessList.includes(s.unit));
  }, [allSoldiers, currentUser]);

  // Đơn vị từ hồ sơ + đơn vị admin cấu hình (flatten cây, chỉ lấy active)
  const availableUnits = useMemo(() => {
    const fromSoldiers = allSoldiers.map((s) => s.unit).filter(Boolean);
    return Array.from(
      new Set([...flattenUnitNames(unitTree), ...fromSoldiers]),
    );
  }, [allSoldiers, unitTree]);

  const refreshUnitTree = useCallback(async () => {
    try {
      setUnitTree(await unitService.getAll());
    } catch (error) {
      console.error("[App] Không thể tải cây đơn vị:", error);
      setUnitTree([]);
    }
  }, []);

  useEffect(() => {
    void refreshUnitTree();
  }, [refreshUnitTree]);

  const handleSetSoldiers = (actionOrData: any) => {
    let updatedAccessible =
      typeof actionOrData === "function"
        ? actionOrData(accessibleSoldiers)
        : actionOrData;

    if (currentUser && currentUser.role !== "admin") {
      let accessList = Array.isArray(currentUser.unitAccess)
        ? [...currentUser.unitAccess]
        : currentUser.unitAccess
          ? currentUser.unitAccess
              .split(",")
              .map((s: string) => s.trim())
              .filter(Boolean)
          : [];
      let needsUpdate = false;

      updatedAccessible.forEach((s: any) => {
        if (
          s.unit &&
          !accessList.includes("ALL") &&
          !accessList.includes(s.unit)
        ) {
          accessList.push(s.unit);
          needsUpdate = true;
        }
      });

      if (needsUpdate) {
        const users = JSON.parse(localStorage.getItem("qltt_users") || "[]");
        const updatedUsers = users.map((u: any) =>
          u.username === currentUser.username
            ? { ...u, unitAccess: accessList }
            : u,
        );
        localStorage.setItem("qltt_users", JSON.stringify(updatedUsers));
        setCurrentUser({ ...currentUser, unitAccess: accessList });
      }
    }

    setAllSoldiers((prevAll) => {
      const updatedMap = new Map(updatedAccessible.map((s: any) => [s.id, s]));
      const accessibleIdsBefore = new Set(accessibleSoldiers.map((s) => s.id));
      const accessibleIdsAfter = new Set(
        updatedAccessible.map((s: any) => s.id),
      );

      const deletedIds = new Set(
        [...accessibleIdsBefore].filter((id) => !accessibleIdsAfter.has(id)),
      );

      const nextAllSoldiers = prevAll
        .filter((s) => !deletedIds.has(s.id))
        .map((s) => {
          if (updatedMap.has(s.id)) return updatedMap.get(s.id)!;
          return s;
        });

      const oldIds = new Set(prevAll.map((s) => s.id));
      const newlyAdded = updatedAccessible.filter(
        (s: any) => !oldIds.has(s.id),
      );

      return [...nextAllSoldiers, ...newlyAdded];
    });
  };

  const handleLogin = async (userObj: any) => {
    setIsLoading(true);
    setCurrentUser(userObj);

    const keySoldiers = `qltt_data_admin_soldiers`;
    const keyEvals = `qltt_data_admin_evaluations`;
    const keyDaily = `qltt_data_admin_daily`;
    const keyPartyEvals = `qltt_data_admin_party_evals`;
    const keyStudyEvals = `qltt_data_admin_study_evals`;
    const keyOfficerEvals = `qltt_data_admin_officer_evals`;
    const keyQncnEvals = `qltt_data_admin_qncn_evals`;
    const keyHsqcsEvals = `qltt_data_admin_hsqcs_evals`;
    const keyPartyProfileAdditions = `qltt_data_admin_party_profile_additions`;

    try {
      let savedSoldiers: any = null;
      let savedEvals: any = null;
      let savedDaily: any = null;
      let savedPartyEvals: any = null;
      let savedStudyEvals: any = null;
      let savedOfficerEvals: any = null;
      let savedQncnEvals: any = null;
      let savedHsqcsEvals: any = null;
      let savedPartyProfileAdditions: any = null;

      // 1. Nếu có Electron API, ưu tiên tải từ SQLite (HOST) hoặc API máy chủ (CLIENT)
      if (window.electronAPI) {
        try {
          const dbRes = await window.electronAPI.loadDatabase();
          if (dbRes && dbRes.success && dbRes.data) {
            const d = dbRes.data;
            savedSoldiers = d.soldiers;
            savedEvals = d.evaluations;
            savedDaily = d.daily;
            savedPartyEvals = d.partyEvaluations;
            savedStudyEvals = d.studyEvaluations;
            savedOfficerEvals = d.officerEvaluations;
            savedQncnEvals = d.qncnEvaluations;
            savedHsqcsEvals = d.hsqcsEvaluations;
            savedPartyProfileAdditions = d.partyProfileAdditions;
            if (Array.isArray(d.users) && d.users.length > 0) {
              localStorage.setItem("qltt_users", JSON.stringify(d.users));
            }
          }
        } catch (dbErr) {
          console.error("[App] Lỗi loadDatabase qua electronAPI:", dbErr);
        }
      }

      // 2. Nếu SQLite chưa có dữ liệu, thử đọc từ idb-keyval (di chuyển dữ liệu cũ lên SQLite)
      if (
        !savedSoldiers ||
        (Array.isArray(savedSoldiers) && savedSoldiers.length === 0)
      ) {
        const idbSoldiers = await get(keySoldiers);
        if (idbSoldiers && idbSoldiers.length > 0) {
          savedSoldiers = idbSoldiers;
          savedEvals = await get(keyEvals);
          savedDaily = await get(keyDaily);
          savedPartyEvals = await get(keyPartyEvals);
          savedStudyEvals = await get(keyStudyEvals);
          savedOfficerEvals = await get(keyOfficerEvals);
          savedQncnEvals = await get(keyQncnEvals);
          savedHsqcsEvals = await get(keyHsqcsEvals);
          savedPartyProfileAdditions = await get(keyPartyProfileAdditions);

          // Tự động đẩy dữ liệu cũ vào SQLite
          if (window.electronAPI) {
            window.electronAPI
              .saveDatabase({
                soldiers: savedSoldiers,
                evaluations: savedEvals || [],
                daily: savedDaily || {},
                partyEvaluations: savedPartyEvals || [],
                studyEvaluations: savedStudyEvals || [],
                officerEvaluations: savedOfficerEvals || [],
                qncnEvaluations: savedQncnEvals || [],
                hsqcsEvaluations: savedHsqcsEvals || [],
                partyProfileAdditions: savedPartyProfileAdditions || [],
              })
              .catch(console.error);
          }
        }
      }

      if (localStorage.getItem("last_saved_unit") === "Đại đội 3") {
        localStorage.removeItem("last_saved_unit");
      }

      if (savedSoldiers && Array.isArray(savedSoldiers)) {
        const sanitized = savedSoldiers
          .filter(
            (s: Soldier) =>
              !(
                s.id === "1" &&
                (s.fullname_birth === "Nguyễn Hữu Thuận" ||
                  s.fullname_birth === "Nguyễn Hữu Cường")
              ),
          )
          .map((s: Soldier) => {
            let updated = { ...s };
            if (!updated.fullname_used) {
              updated.fullname_used = updated.fullname_birth;
            }
            if (updated.edu_general && !updated.education) {
              updated.education = updated.edu_general;
            }
            if (updated.education && !updated.edu_general) {
              updated.edu_general = updated.education;
            }
            if (updated.service_id && !updated.id_card_num) {
              updated.id_card_num = updated.service_id;
            }
            return updated;
          });
        setAllSoldiers(sanitized);
      } else {
        setAllSoldiers(INITIAL_SOLDIERS);
      }
      if (savedEvals) setEvaluations(savedEvals);
      else setEvaluations([]);
      if (savedDaily) setDailyData(savedDaily);
      else setDailyData({});
      if (savedPartyEvals) setPartyEvaluations(savedPartyEvals);
      else setPartyEvaluations([]);
      if (savedStudyEvals) setStudyEvaluations(savedStudyEvals);
      else setStudyEvaluations([]);
      if (savedOfficerEvals) setOfficerEvaluations(savedOfficerEvals);
      else setOfficerEvaluations([]);
      if (savedQncnEvals) setQncnEvaluations(savedQncnEvals);
      else setQncnEvaluations([]);
      if (savedHsqcsEvals) setHsqcsEvaluations(savedHsqcsEvals);
      else setHsqcsEvaluations([]);
      if (savedPartyProfileAdditions)
        setPartyProfileAdditions(savedPartyProfileAdditions);
      else setPartyProfileAdditions([]);
    } catch (error) {
      console.error("Lỗi tải dữ liệu:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAllSoldiers([]);
    setEvaluations([]);
    setDailyData({});
    setPartyEvaluations([]);
    setStudyEvaluations([]);
    setOfficerEvaluations([]);
    setQncnEvaluations([]);
    setHsqcsEvaluations([]);
    setPartyProfileAdditions([]);
    setCurrentTab("soldiers");
  };

  // --- LƯU TRỮ VÀO SQLITE & BỘ NHỚ CỤC BỘ KHI CÓ THAY ĐỔI ---
  useEffect(() => {
    if (currentUser && !isLoading) {
      // 1. Lưu idb-keyval đệm
      if (allSoldiers.length > 0) {
        set(`qltt_data_admin_soldiers`, allSoldiers).catch(console.error);
      }
      set(`qltt_data_admin_evaluations`, evaluations).catch(console.error);
      set(`qltt_data_admin_daily`, dailyData).catch(console.error);
      set(`qltt_data_admin_party_evals`, partyEvaluations).catch(console.error);
      set(`qltt_data_admin_study_evals`, studyEvaluations).catch(console.error);
      set(`qltt_data_admin_officer_evals`, officerEvaluations).catch(
        console.error,
      );
      set(`qltt_data_admin_qncn_evals`, qncnEvaluations).catch(console.error);
      set(`qltt_data_admin_hsqcs_evals`, hsqcsEvaluations).catch(console.error);
      set(
        `qltt_data_admin_party_profile_additions`,
        partyProfileAdditions,
      ).catch(console.error);

      // 2. Lưu vào SQLite (HOST) hoặc chuyển tiếp lên Máy chủ (CLIENT)
      if (window.electronAPI) {
        window.electronAPI
          .saveDatabase({
            soldiers: allSoldiers,
            evaluations,
            daily: dailyData,
            partyEvaluations,
            studyEvaluations,
            officerEvaluations,
            qncnEvaluations,
            hsqcsEvaluations,
            partyProfileAdditions,
          })
          .catch((err: unknown) =>
            console.error("[App] Lỗi saveDatabase qua electronAPI:", err),
          );
      }
    }
  }, [
    allSoldiers,
    evaluations,
    dailyData,
    partyEvaluations,
    studyEvaluations,
    officerEvaluations,
    qncnEvaluations,
    hsqcsEvaluations,
    partyProfileAdditions,
    currentUser,
    isLoading,
  ]);

  // --- CƠ CHẾ AUTO-SYNC POLLING (10 GIÂY/LẦN KHI Ở CHẾ ĐỘ CLIENT) ---
  useEffect(() => {
    if (!currentUser || isLoading || !window.electronAPI) return;

    let intervalId: any = null;

    const setupAutoSync = async () => {
      try {
        const netConfig = await window.electronAPI!.getNetworkConfig();
        if (netConfig && netConfig.mode === "CLIENT") {
          console.log(
            "[Auto-Sync] Đang chạy ở chế độ CLIENT -> Bật đồng bộ ngầm định kỳ 10s...",
          );

          intervalId = setInterval(async () => {
            try {
              const res = await window.electronAPI!.loadDatabase();
              if (res && res.success && res.data) {
                const d = res.data;
                if (Array.isArray(d.soldiers)) setAllSoldiers(d.soldiers);
                if (Array.isArray(d.evaluations)) setEvaluations(d.evaluations);
                if (d.daily && typeof d.daily === "object")
                  setDailyData(d.daily);
                if (Array.isArray(d.partyEvaluations))
                  setPartyEvaluations(d.partyEvaluations);
                if (Array.isArray(d.studyEvaluations))
                  setStudyEvaluations(d.studyEvaluations);
                if (Array.isArray(d.officerEvaluations))
                  setOfficerEvaluations(d.officerEvaluations);
                if (Array.isArray(d.qncnEvaluations))
                  setQncnEvaluations(d.qncnEvaluations);
                if (Array.isArray(d.hsqcsEvaluations))
                  setHsqcsEvaluations(d.hsqcsEvaluations);
                if (Array.isArray(d.partyProfileAdditions))
                  setPartyProfileAdditions(d.partyProfileAdditions);
                if (Array.isArray(d.users) && d.users.length > 0)
                  localStorage.setItem("qltt_users", JSON.stringify(d.users));
              }
            } catch (syncErr) {
              console.warn(
                "[Auto-Sync] Tạm thời mất kết nối với Máy chủ HOST:",
                syncErr,
              );
            }
          }, 10000);
        }
      } catch (err) {
        console.error("[Auto-Sync] Lỗi khởi tạo cấu hình:", err);
      }
    };

    setupAutoSync();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [currentUser, isLoading]);

  if (!currentUser) return <Login onLogin={handleLogin} />;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#121212] flex-col gap-4">
        <div className="w-12 h-12 border-4 border-yellow-400 border-t-red-600 rounded-full animate-spin"></div>
        <p className="text-yellow-400 font-bold animate-pulse">
          Đang tải cơ sở dữ liệu...
        </p>
      </div>
    );
  }

  return (
    <Layout
      currentTab={currentTab}
      onChangeTab={setCurrentTab}
      user={currentUser}
      onLogout={handleLogout}
    >
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {currentTab === "soldiers" && (
          <SoldierList
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            unitTree={unitTree}
            canEdit={
              currentUser?.role === "admin" ||
              currentUser?.tabPermissions?.soldiers?.edit !== false
            }
          />
        )}

        {currentTab === "rewards_statistics" && (
          <RewardStatisticsModule
            soldiers={accessibleSoldiers}
            unitTree={unitTree}
          />
        )}

        {currentTab === "disciplines_statistics" && (
          <DisciplineStatisticsModule
            soldiers={accessibleSoldiers}
            unitTree={unitTree}
          />
        )}

        {currentTab === "party_members_list" && (
          <PartyMemberModule
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            partyProfileAdditions={partyProfileAdditions}
            setPartyProfileAdditions={setPartyProfileAdditions}
            unitTree={unitTree}
            canEdit={
              currentUser?.role === "admin" ||
              currentUser?.tabPermissions?.party_members_list?.edit !== false
            }
          />
        )}

        {currentTab === "officers_list" && (
          <CategoryListModule
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            category={SoldierCategory.SY_QUAN}
            unitTree={unitTree}
            canEdit={
              currentUser?.role === "admin" ||
              currentUser?.tabPermissions?.officers_list?.edit !== false
            }
          />
        )}

        {currentTab === "party_members_statistics" && (
          <PartyStatisticsModule
            soldiers={accessibleSoldiers}
            unitTree={unitTree}
          />
        )}

        {currentTab === "officer_evaluation" && (
          <OfficerModule
            soldiers={accessibleSoldiers}
            officerEvaluations={officerEvaluations}
            setOfficerEvaluations={setOfficerEvaluations}
            unitTree={unitTree}
          />
        )}

        {currentTab === "qncn_list" && (
          <CategoryListModule
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            category={SoldierCategory.QNCN}
            unitTree={unitTree}
            canEdit={
              currentUser?.role === "admin" ||
              currentUser?.tabPermissions?.qncn_list?.edit !== false
            }
          />
        )}

        {currentTab === "qncn_evaluation" && (
          <QncnModule
            soldiers={accessibleSoldiers}
            qncnEvaluations={qncnEvaluations}
            setQncnEvaluations={setQncnEvaluations}
            unitTree={unitTree}
          />
        )}

        {currentTab === "hsqcs_list" && (
          <CategoryListModule
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            category={[SoldierCategory.HSQ_CS, SoldierCategory.CNV_QP]}
            title="DANH SÁCH HSQ-BS (CN & VCQP)"
            unitTree={unitTree}
            canEdit={
              currentUser?.role === "admin" ||
              currentUser?.tabPermissions?.hsqcs_list?.edit !== false
            }
          />
        )}

        {currentTab === "work_process_statistics" && (
          <WorkProcessStatisticsModule
            soldiers={accessibleSoldiers}
            unitTree={unitTree}
          />
        )}

        {currentTab === "study_evaluation" && (
          <StudyEvaluationModule
            soldiers={accessibleSoldiers}
            studyEvaluations={studyEvaluations}
            setStudyEvaluations={setStudyEvaluations}
            user={currentUser}
            unitTree={unitTree}
          />
        )}

        {currentTab === "statistics" && (
          <UnitStatistics soldiers={accessibleSoldiers} unitTree={unitTree} />
        )}

        {currentTab === "evaluation" && (
          <EvaluationModule
            soldiers={accessibleSoldiers}
            setSoldiers={handleSetSoldiers}
            evaluations={evaluations}
            setEvaluations={setEvaluations}
            unitTree={unitTree}
          />
        )}

        {currentTab === "daily_check" &&
          (currentUser?.role === "admin" ||
            currentUser?.canViewDailyReport ||
            currentUser?.tabPermissions?.daily_check?.view !== false) && (
            <DailyCheckModule
              soldiers={accessibleSoldiers}
              dailyData={dailyData}
              setDailyData={setDailyData}
              unitTree={unitTree}
            />
          )}

        {currentTab === "user_management" && currentUser.role === "admin" && (
          <AdminUserManagement
            availableUnits={availableUnits}
            unitTree={unitTree}
          />
        )}
        {currentTab === "unit_management" && currentUser.role === "admin" && (
          <UnitManagement onUnitsChanged={refreshUnitTree} />
        )}
      </div>
    </Layout>
  );
}

export default App;
