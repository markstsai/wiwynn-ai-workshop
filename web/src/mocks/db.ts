import type { Employee, Vehicle } from "@/lib/types";
import { seedEmployees, seedUsers, seedVehicles, type SeedUser } from "./seed";

interface MockDb {
  users: SeedUser[];
  vehicles: Vehicle[];
  employees: Employee[];
  tokenIndex: Map<string, string>;
}

export const db: MockDb = {
  users: [...seedUsers],
  vehicles: [...seedVehicles],
  employees: [...seedEmployees],
  tokenIndex: new Map(),
};

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isoNow(): string {
  return new Date().toISOString();
}

export function findUserByCredentials(
  username: string,
  password: string
): SeedUser | undefined {
  return db.users.find(
    (u) => u.username === username && u.password === password
  );
}

export function issueToken(userId: string): string {
  const token = `mock-jwt-${uid(userId)}`;
  db.tokenIndex.set(token, userId);
  return token;
}

export function userIdFromToken(token: string | null): string | null {
  if (!token) return null;
  return db.tokenIndex.get(token) ?? null;
}

export function getUserById(id: string | null): SeedUser | null {
  if (!id) return null;
  return db.users.find((u) => u.id === id) ?? null;
}
