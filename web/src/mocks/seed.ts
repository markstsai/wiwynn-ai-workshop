import type { ActivityAction, ActivityLog, ActivityResourceType, Employee, Vehicle } from "@/lib/types";

export interface SeedUser {
  id: string;
  username: string;
  password: string;
  name: string;
  role: "admin" | "user";
}

export const seedUsers: SeedUser[] = [
  {
    id: "u-admin",
    username: "admin",
    password: "admin123",
    name: "系統管理員",
    role: "admin",
  },
  {
    id: "u-user",
    username: "user",
    password: "user123",
    name: "王小明",
    role: "user",
  },
];

const now = () => new Date().toISOString();

export const seedEmployees: Employee[] = [
  {
    id: "e-001",
    empNo: "E001",
    name: "系統管理員",
    email: "admin@example.com",
    department: "資訊部",
    role: "admin",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-002",
    empNo: "E002",
    name: "王小明",
    email: "ming.wang@example.com",
    department: "業務部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-003",
    empNo: "E003",
    name: "李大華",
    email: "dahua.li@example.com",
    department: "業務部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-004",
    empNo: "E004",
    name: "陳美玲",
    email: "meiling.chen@example.com",
    department: "人資部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-005",
    empNo: "E005",
    name: "張志偉",
    email: "zhiwei.zhang@example.com",
    department: "工程部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-006",
    empNo: "E006",
    name: "林雅婷",
    email: "yating.lin@example.com",
    department: "財務部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-007",
    empNo: "E007",
    name: "黃建宏",
    email: "jianhong.huang@example.com",
    department: "工程部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "e-008",
    empNo: "E008",
    name: "周怡君",
    email: "yijun.zhou@example.com",
    department: "行政部",
    role: "user",
    createdAt: now(),
    updatedAt: now(),
  },
];

export const seedVehicles: Vehicle[] = [
  {
    id: "v-001",
    plateNo: "ABC-001",
    brand: "Toyota",
    model: "Camry",
    year: 2022,
    status: "available",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-002",
    plateNo: "ABC-002",
    brand: "Toyota",
    model: "Corolla",
    year: 2021,
    status: "in-use",
    assigneeId: "e-002",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-003",
    plateNo: "ABC-003",
    brand: "Honda",
    model: "Civic",
    year: 2023,
    status: "available",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-004",
    plateNo: "ABC-004",
    brand: "Honda",
    model: "CR-V",
    year: 2022,
    status: "maintenance",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-005",
    plateNo: "ABC-005",
    brand: "Tesla",
    model: "Model 3",
    year: 2023,
    status: "available",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-006",
    plateNo: "ABC-006",
    brand: "BMW",
    model: "X3",
    year: 2021,
    status: "in-use",
    assigneeId: "e-003",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-007",
    plateNo: "ABC-007",
    brand: "Ford",
    model: "Focus",
    year: 2020,
    status: "maintenance",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-008",
    plateNo: "ABC-008",
    brand: "Mazda",
    model: "CX-5",
    year: 2022,
    status: "available",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-009",
    plateNo: "ABC-009",
    brand: "Toyota",
    model: "RAV4",
    year: 2023,
    status: "in-use",
    assigneeId: "e-005",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-010",
    plateNo: "ABC-010",
    brand: "Nissan",
    model: "Sentra",
    year: 2021,
    status: "available",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-011",
    plateNo: "ABC-011",
    brand: "Hyundai",
    model: "Elantra",
    year: 2022,
    status: "in-use",
    assigneeId: "e-007",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: "v-012",
    plateNo: "ABC-012",
    brand: "Kia",
    model: "Sorento",
    year: 2023,
    status: "maintenance",
    assigneeId: null,
    createdAt: now(),
    updatedAt: now(),
  },
];

interface LogTemplate {
  userId: string;
  userName: string;
  action: ActivityAction;
  resourceType: ActivityResourceType;
  resourceId: string | null;
  detail: string;
  daysAgo: number;
  hour: number;
  minute: number;
}

const logTemplates: LogTemplate[] = [
  // 7 天前
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 7, hour: 9, minute: 5 },
  { userId: "u-admin", userName: "系統管理員", action: "vehicle.create", resourceType: "vehicle", resourceId: "v-009", detail: "新增車輛 ABC-009 Toyota RAV4", daysAgo: 7, hour: 9, minute: 25 },
  { userId: "u-admin", userName: "系統管理員", action: "logout", resourceType: "auth", resourceId: null, detail: "系統管理員 登出系統", daysAgo: 7, hour: 18, minute: 12 },

  // 6 天前
  { userId: "u-user", userName: "王小明", action: "login", resourceType: "auth", resourceId: null, detail: "王小明 登入系統", daysAgo: 6, hour: 8, minute: 50 },
  { userId: "u-user", userName: "王小明", action: "vehicle.update", resourceType: "vehicle", resourceId: "v-002", detail: "車牌 ABC-002 狀態 available → in-use", daysAgo: 6, hour: 10, minute: 15 },
  { userId: "u-user", userName: "王小明", action: "logout", resourceType: "auth", resourceId: null, detail: "王小明 登出系統", daysAgo: 6, hour: 17, minute: 40 },

  // 5 天前
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 5, hour: 9, minute: 0 },
  { userId: "u-admin", userName: "系統管理員", action: "employee.create", resourceType: "employee", resourceId: "e-007", detail: "新增員工 E007 黃建宏", daysAgo: 5, hour: 9, minute: 30 },
  { userId: "u-admin", userName: "系統管理員", action: "employee.create", resourceType: "employee", resourceId: "e-008", detail: "新增員工 E008 周怡君", daysAgo: 5, hour: 9, minute: 35 },
  { userId: "u-admin", userName: "系統管理員", action: "logout", resourceType: "auth", resourceId: null, detail: "系統管理員 登出系統", daysAgo: 5, hour: 18, minute: 0 },

  // 4 天前
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 4, hour: 9, minute: 10 },
  { userId: "u-admin", userName: "系統管理員", action: "employee.update", resourceType: "employee", resourceId: "e-003", detail: "員工 E003 部門 工程部 → 業務部", daysAgo: 4, hour: 11, minute: 20 },
  { userId: "u-admin", userName: "系統管理員", action: "vehicle.update", resourceType: "vehicle", resourceId: "v-007", detail: "車牌 ABC-007 狀態 in-use → maintenance", daysAgo: 4, hour: 14, minute: 5 },
  { userId: "u-admin", userName: "系統管理員", action: "logout", resourceType: "auth", resourceId: null, detail: "系統管理員 登出系統", daysAgo: 4, hour: 18, minute: 30 },

  // 3 天前
  { userId: "u-user", userName: "王小明", action: "login", resourceType: "auth", resourceId: null, detail: "王小明 登入系統", daysAgo: 3, hour: 9, minute: 15 },
  { userId: "u-user", userName: "王小明", action: "vehicle.create", resourceType: "vehicle", resourceId: "v-013", detail: "新增車輛 ABC-013 Lexus ES", daysAgo: 3, hour: 10, minute: 40 },
  { userId: "u-user", userName: "王小明", action: "vehicle.delete", resourceType: "vehicle", resourceId: "v-013", detail: "刪除車輛 ABC-013", daysAgo: 3, hour: 11, minute: 5 },
  { userId: "u-user", userName: "王小明", action: "logout", resourceType: "auth", resourceId: null, detail: "王小明 登出系統", daysAgo: 3, hour: 17, minute: 50 },

  // 2 天前
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 2, hour: 8, minute: 55 },
  { userId: "u-admin", userName: "系統管理員", action: "employee.update", resourceType: "employee", resourceId: "e-005", detail: "員工 E005 部門 工程部 → 研發部", daysAgo: 2, hour: 10, minute: 0 },
  { userId: "u-admin", userName: "系統管理員", action: "vehicle.update", resourceType: "vehicle", resourceId: "v-001", detail: "車牌 ABC-001 狀態 available → maintenance", daysAgo: 2, hour: 13, minute: 30 },
  { userId: "u-admin", userName: "系統管理員", action: "vehicle.delete", resourceType: "vehicle", resourceId: "v-099", detail: "刪除車輛 OLD-099", daysAgo: 2, hour: 15, minute: 10 },
  { userId: "u-admin", userName: "系統管理員", action: "logout", resourceType: "auth", resourceId: null, detail: "系統管理員 登出系統", daysAgo: 2, hour: 18, minute: 5 },

  // 1 天前
  { userId: "u-user", userName: "王小明", action: "login", resourceType: "auth", resourceId: null, detail: "王小明 登入系統", daysAgo: 1, hour: 9, minute: 0 },
  { userId: "u-user", userName: "王小明", action: "vehicle.update", resourceType: "vehicle", resourceId: "v-006", detail: "車牌 ABC-006 指派員工 e-002 → e-003", daysAgo: 1, hour: 10, minute: 25 },
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 1, hour: 13, minute: 0 },
  { userId: "u-admin", userName: "系統管理員", action: "employee.delete", resourceType: "employee", resourceId: "e-099", detail: "刪除員工 E099 測試帳號", daysAgo: 1, hour: 14, minute: 15 },
  { userId: "u-admin", userName: "系統管理員", action: "logout", resourceType: "auth", resourceId: null, detail: "系統管理員 登出系統", daysAgo: 1, hour: 17, minute: 45 },
  { userId: "u-user", userName: "王小明", action: "logout", resourceType: "auth", resourceId: null, detail: "王小明 登出系統", daysAgo: 1, hour: 18, minute: 0 },

  // 今天
  { userId: "u-admin", userName: "系統管理員", action: "login", resourceType: "auth", resourceId: null, detail: "系統管理員 登入系統", daysAgo: 0, hour: 9, minute: 5 },
  { userId: "u-admin", userName: "系統管理員", action: "vehicle.update", resourceType: "vehicle", resourceId: "v-004", detail: "車牌 ABC-004 狀態 maintenance → available", daysAgo: 0, hour: 10, minute: 30 },
];

function buildSeedLogs(): ActivityLog[] {
  const start = Date.now();
  return logTemplates.map((t, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() - t.daysAgo);
    d.setHours(t.hour, t.minute, 0, 0);
    return {
      id: `log-seed-${String(i + 1).padStart(3, "0")}`,
      userId: t.userId,
      userName: t.userName,
      action: t.action,
      resourceType: t.resourceType,
      resourceId: t.resourceId,
      detail: t.detail,
      createdAt: d.toISOString(),
    };
  });
}

export const seedActivityLogs: ActivityLog[] = buildSeedLogs();
