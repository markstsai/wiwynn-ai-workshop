import { describe, expect, it } from "vitest";
import {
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
});
