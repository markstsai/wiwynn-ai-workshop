import { describe, expect, it } from "vitest";
import {
  appendLog,
  db,
  findUserByCredentials,
  getUserById,
  issueToken,
  uid,
  userIdFromToken,
} from "@/mocks/db";

describe("mock db helpers", () => {
  it("findUserByCredentials returns user for correct admin credentials", () => {
    const u = findUserByCredentials("admin", "admin123");
    expect(u?.role).toBe("admin");
    expect(u?.id).toBe("u-admin");
  });

  it("findUserByCredentials returns undefined for wrong password", () => {
    expect(findUserByCredentials("admin", "wrong")).toBeUndefined();
  });

  it("issueToken / userIdFromToken round trip", () => {
    const token = issueToken("u-admin");
    expect(token.startsWith("mock-jwt-")).toBe(true);
    expect(userIdFromToken(token)).toBe("u-admin");
    expect(userIdFromToken("invalid")).toBeNull();
  });

  it("getUserById returns admin user", () => {
    expect(getUserById("u-admin")?.role).toBe("admin");
    expect(getUserById("nonexistent")).toBeNull();
  });

  it("uid produces prefix-suffix string", () => {
    const id = uid("v");
    expect(id.startsWith("v-")).toBe(true);
    expect(id.length).toBeGreaterThan(2);
  });

  it("seed db has expected counts", () => {
    expect(db.users.length).toBe(2);
    expect(db.vehicles.length).toBeGreaterThanOrEqual(12);
    expect(db.employees.length).toBeGreaterThanOrEqual(8);
  });

  it("seed activity logs has at least 30 entries spanning both users", () => {
    expect(db.activityLogs.length).toBeGreaterThanOrEqual(30);
    const userIds = new Set(db.activityLogs.map((l) => l.userId));
    expect(userIds.has("u-admin")).toBe(true);
    expect(userIds.has("u-user")).toBe(true);
  });

  it("appendLog prepends a new entry and resolves userName from db", () => {
    const before = db.activityLogs.length;
    const log = appendLog({
      userId: "u-admin",
      action: "vehicle.create",
      resourceType: "vehicle",
      resourceId: "v-test",
      detail: "test entry",
    });
    expect(db.activityLogs.length).toBe(before + 1);
    expect(db.activityLogs[0]).toBe(log);
    expect(log.userName).toBe("系統管理員");
    expect(log.id.startsWith("log-")).toBe(true);
    // cleanup
    db.activityLogs.shift();
  });
});
