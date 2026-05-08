import { delay, http, HttpResponse } from "msw";
import {
  appendLog,
  db,
  findUserByCredentials,
  getUserById,
  isoNow,
  issueToken,
  uid,
  userIdFromToken,
} from "./db";
import type { ActivityAction, Employee, Vehicle } from "@/lib/types";

const BASE = "/api";

function randomDelay() {
  return delay(200 + Math.floor(Math.random() * 300));
}

function getAuth(request: Request): { userId: string | null; role: string | null } {
  const auth = request.headers.get("Authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const userId = userIdFromToken(token);
  const user = getUserById(userId);
  return { userId, role: user?.role ?? null };
}

function unauthorized() {
  return HttpResponse.json(
    { error: "UNAUTHORIZED", message: "請先登入" },
    { status: 401 }
  );
}

function forbidden() {
  return HttpResponse.json(
    { error: "FORBIDDEN", message: "權限不足" },
    { status: 403 }
  );
}

function diffField<T>(label: string, before: T, after: T): string | null {
  if (before === after) return null;
  return `${label} ${String(before ?? "—")} → ${String(after ?? "—")}`;
}

function diffVehicle(before: Vehicle, after: Vehicle): string[] {
  return [
    diffField("車牌", before.plateNo, after.plateNo),
    diffField("廠牌", before.brand, after.brand),
    diffField("型號", before.model, after.model),
    diffField("出廠年", before.year, after.year),
    diffField("狀態", before.status, after.status),
    diffField("指派員工", before.assigneeId ?? null, after.assigneeId ?? null),
  ].filter((s): s is string => s !== null);
}

function diffEmployee(before: Employee, after: Employee): string[] {
  return [
    diffField("員工編號", before.empNo, after.empNo),
    diffField("姓名", before.name, after.name),
    diffField("Email", before.email, after.email),
    diffField("部門", before.department, after.department),
    diffField("角色", before.role, after.role),
  ].filter((s): s is string => s !== null);
}

export const handlers = [
  // -------- Auth --------
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    await randomDelay();
    const body = (await request.json()) as { username: string; password: string };
    const user = findUserByCredentials(body.username, body.password);
    if (!user) {
      return HttpResponse.json(
        { error: "INVALID_CREDENTIALS", message: "帳號或密碼錯誤" },
        { status: 401 }
      );
    }
    const token = issueToken(user.id);
    appendLog({
      userId: user.id,
      action: "login",
      resourceType: "auth",
      resourceId: null,
      detail: `${user.name} 登入系統`,
    });
    return HttpResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        username: user.username,
      },
    });
  }),

  http.post(`${BASE}/auth/logout`, async ({ request }) => {
    await randomDelay();
    const { userId } = getAuth(request);
    if (!userId) return unauthorized();
    const user = getUserById(userId);
    appendLog({
      userId,
      action: "logout",
      resourceType: "auth",
      resourceId: null,
      detail: `${user?.name ?? userId} 登出系統`,
    });
    return new HttpResponse(null, { status: 204 });
  }),

  // -------- Vehicles --------
  http.get(`${BASE}/vehicles`, async ({ request }) => {
    await randomDelay();
    const { userId } = getAuth(request);
    if (!userId) return unauthorized();

    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase().trim();
    const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
    const pageSize = Math.max(
      1,
      Math.min(100, parseInt(url.searchParams.get("pageSize") ?? "10", 10))
    );

    const filtered = q
      ? db.vehicles.filter(
          (v) =>
            v.plateNo.toLowerCase().includes(q) ||
            v.brand.toLowerCase().includes(q)
        )
      : db.vehicles;

    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      data,
      total: filtered.length,
      page,
      pageSize,
    });
  }),

  http.post(`${BASE}/vehicles`, async ({ request }) => {
    await randomDelay();
    const { userId } = getAuth(request);
    if (!userId) return unauthorized();

    const body = (await request.json()) as Partial<Vehicle>;
    if (!body.plateNo) {
      return HttpResponse.json(
        { error: "VALIDATION", message: "車牌為必填" },
        { status: 400 }
      );
    }
    if (db.vehicles.some((v) => v.plateNo === body.plateNo)) {
      return HttpResponse.json(
        { error: "PLATE_NO_DUPLICATED", message: "此車牌已存在" },
        { status: 409 }
      );
    }
    const vehicle: Vehicle = {
      id: uid("v"),
      plateNo: body.plateNo,
      brand: body.brand ?? "",
      model: body.model ?? "",
      year: body.year ?? new Date().getFullYear(),
      status: body.status ?? "available",
      assigneeId: body.assigneeId ?? null,
      createdAt: isoNow(),
      updatedAt: isoNow(),
    };
    db.vehicles.unshift(vehicle);
    appendLog({
      userId,
      action: "vehicle.create",
      resourceType: "vehicle",
      resourceId: vehicle.id,
      detail: `新增車輛 ${vehicle.plateNo} ${vehicle.brand} ${vehicle.model}`.trim(),
    });
    return HttpResponse.json(vehicle, { status: 201 });
  }),

  http.put(`${BASE}/vehicles/:id`, async ({ request, params }) => {
    await randomDelay();
    const { userId } = getAuth(request);
    if (!userId) return unauthorized();

    const id = String(params.id);
    const idx = db.vehicles.findIndex((v) => v.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: "VEHICLE_NOT_FOUND", message: "找不到車輛" },
        { status: 404 }
      );
    }
    const body = (await request.json()) as Partial<Vehicle>;
    if (body.plateNo) {
      const dup = db.vehicles.find(
        (v) => v.plateNo === body.plateNo && v.id !== id
      );
      if (dup) {
        return HttpResponse.json(
          { error: "PLATE_NO_DUPLICATED", message: "此車牌已存在" },
          { status: 409 }
        );
      }
    }
    const before = db.vehicles[idx];
    const updated: Vehicle = {
      ...before,
      ...body,
      id,
      updatedAt: isoNow(),
    };
    db.vehicles[idx] = updated;
    const diffs = diffVehicle(before, updated);
    if (diffs.length > 0) {
      appendLog({
        userId,
        action: "vehicle.update",
        resourceType: "vehicle",
        resourceId: id,
        detail: `車牌 ${before.plateNo} ${diffs.join("; ")}`,
      });
    }
    return HttpResponse.json(updated);
  }),

  http.delete(`${BASE}/vehicles/:id`, async ({ request, params }) => {
    await randomDelay();
    const { userId } = getAuth(request);
    if (!userId) return unauthorized();

    const id = String(params.id);
    const idx = db.vehicles.findIndex((v) => v.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: "VEHICLE_NOT_FOUND", message: "找不到車輛" },
        { status: 404 }
      );
    }
    const removed = db.vehicles[idx];
    db.vehicles.splice(idx, 1);
    appendLog({
      userId,
      action: "vehicle.delete",
      resourceType: "vehicle",
      resourceId: id,
      detail: `刪除車輛 ${removed.plateNo}`,
    });
    return new HttpResponse(null, { status: 204 });
  }),

  // -------- Employees (admin only) --------
  http.get(`${BASE}/employees`, async ({ request }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();
    if (role !== "admin") return forbidden();

    const url = new URL(request.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase().trim();
    const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
    const pageSize = Math.max(
      1,
      Math.min(100, parseInt(url.searchParams.get("pageSize") ?? "10", 10))
    );

    const filtered = q
      ? db.employees.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.empNo.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q)
        )
      : db.employees;

    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    return HttpResponse.json({
      data,
      total: filtered.length,
      page,
      pageSize,
    });
  }),

  http.post(`${BASE}/employees`, async ({ request }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();
    if (role !== "admin") return forbidden();

    const body = (await request.json()) as Partial<Employee>;
    if (!body.empNo || !body.name || !body.email) {
      return HttpResponse.json(
        { error: "VALIDATION", message: "員工編號、姓名、Email 為必填" },
        { status: 400 }
      );
    }
    if (db.employees.some((e) => e.empNo === body.empNo)) {
      return HttpResponse.json(
        { error: "EMP_NO_DUPLICATED", message: "此員工編號已存在" },
        { status: 409 }
      );
    }
    const employee: Employee = {
      id: uid("e"),
      empNo: body.empNo,
      name: body.name,
      email: body.email,
      department: body.department ?? "",
      role: body.role ?? "user",
      createdAt: isoNow(),
      updatedAt: isoNow(),
    };
    db.employees.unshift(employee);
    appendLog({
      userId,
      action: "employee.create",
      resourceType: "employee",
      resourceId: employee.id,
      detail: `新增員工 ${employee.empNo} ${employee.name}`,
    });
    return HttpResponse.json(employee, { status: 201 });
  }),

  http.put(`${BASE}/employees/:id`, async ({ request, params }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();
    if (role !== "admin") return forbidden();

    const id = String(params.id);
    const idx = db.employees.findIndex((e) => e.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: "EMPLOYEE_NOT_FOUND", message: "找不到員工" },
        { status: 404 }
      );
    }
    const body = (await request.json()) as Partial<Employee>;
    if (body.empNo) {
      const dup = db.employees.find(
        (e) => e.empNo === body.empNo && e.id !== id
      );
      if (dup) {
        return HttpResponse.json(
          { error: "EMP_NO_DUPLICATED", message: "此員工編號已存在" },
          { status: 409 }
        );
      }
    }
    const before = db.employees[idx];
    const updated: Employee = {
      ...before,
      ...body,
      id,
      updatedAt: isoNow(),
    };
    db.employees[idx] = updated;
    const diffs = diffEmployee(before, updated);
    if (diffs.length > 0) {
      appendLog({
        userId,
        action: "employee.update",
        resourceType: "employee",
        resourceId: id,
        detail: `員工 ${before.empNo} ${diffs.join("; ")}`,
      });
    }
    return HttpResponse.json(updated);
  }),

  http.delete(`${BASE}/employees/:id`, async ({ request, params }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();
    if (role !== "admin") return forbidden();

    const id = String(params.id);
    if (id === userId) {
      return HttpResponse.json(
        { error: "CANNOT_DELETE_SELF", message: "無法刪除自己" },
        { status: 400 }
      );
    }
    const idx = db.employees.findIndex((e) => e.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { error: "EMPLOYEE_NOT_FOUND", message: "找不到員工" },
        { status: 404 }
      );
    }
    const removed = db.employees[idx];
    db.employees.splice(idx, 1);
    appendLog({
      userId,
      action: "employee.delete",
      resourceType: "employee",
      resourceId: id,
      detail: `刪除員工 ${removed.empNo} ${removed.name}`,
    });
    return new HttpResponse(null, { status: 204 });
  }),

  // -------- Dashboard summary --------
  http.get(`${BASE}/dashboard/summary`, async ({ request }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();

    const totalVehicles = db.vehicles.length;
    const availableVehicles = db.vehicles.filter(
      (v) => v.status === "available"
    ).length;
    const inUseVehicles = db.vehicles.filter(
      (v) => v.status === "in-use"
    ).length;
    const maintenanceVehicles = db.vehicles.filter(
      (v) => v.status === "maintenance"
    ).length;

    const statusBreakdown = [
      { status: "available" as const, count: availableVehicles },
      { status: "in-use" as const, count: inUseVehicles },
      { status: "maintenance" as const, count: maintenanceVehicles },
    ];

    if (role === "admin") {
      return HttpResponse.json({
        totalVehicles,
        availableVehicles,
        maintenanceVehicles,
        totalEmployees: db.employees.length,
        statusBreakdown,
      });
    }
    return HttpResponse.json({
      totalVehicles,
      availableVehicles,
      maintenanceVehicles,
      statusBreakdown,
    });
  }),

  // -------- Admin: user activity logs --------
  http.get(`${BASE}/admin/user-logs`, async ({ request }) => {
    await randomDelay();
    const { userId, role } = getAuth(request);
    if (!userId) return unauthorized();
    if (role !== "admin") return forbidden();

    const url = new URL(request.url);
    const userQuery = (url.searchParams.get("userId") ?? "").toLowerCase().trim();
    const action = (url.searchParams.get("action") ?? "").trim() as ActivityAction | "";
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
    const pageSize = Math.max(
      1,
      Math.min(100, parseInt(url.searchParams.get("pageSize") ?? "20", 10))
    );

    const fromMs = from ? Date.parse(from) : null;
    const toMs = to ? Date.parse(to) : null;

    const filtered = db.activityLogs
      .filter((l) => {
        if (userQuery && !l.userName.toLowerCase().includes(userQuery)) return false;
        if (action && l.action !== action) return false;
        const ts = Date.parse(l.createdAt);
        if (fromMs !== null && !Number.isNaN(fromMs) && ts < fromMs) return false;
        if (toMs !== null && !Number.isNaN(toMs) && ts > toMs) return false;
        return true;
      })
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      data,
      total: filtered.length,
      page,
      pageSize,
    });
  }),
];
