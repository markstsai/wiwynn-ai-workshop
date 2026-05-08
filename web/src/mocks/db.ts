import type { ActivityAction, ActivityLog, ActivityResourceType, Employee, Vehicle } from "@/lib/types";
import {
  seedActivityLogs,
  seedEmployees,
  seedUsers,
  seedVehicles,
  type SeedUser,
} from "./seed";

interface MockDb {
  users: SeedUser[];
  vehicles: Vehicle[];
  employees: Employee[];
  activityLogs: ActivityLog[];
  tokenIndex: Map<string, string>;
}

export const db: MockDb = {
  users: [...seedUsers],
  vehicles: [...seedVehicles],
  employees: [...seedEmployees],
  activityLogs: [...seedActivityLogs],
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

export interface AppendLogInput {
  userId: string;
  action: ActivityAction;
  resourceType: ActivityResourceType;
  resourceId: string | null;
  detail: string;
}

export function appendLog(input: AppendLogInput): ActivityLog {
  const user = getUserById(input.userId);
  const log: ActivityLog = {
    id: uid("log"),
    userId: input.userId,
    userName: user?.name ?? input.userId,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    detail: input.detail,
    createdAt: isoNow(),
  };
  db.activityLogs.unshift(log);
  return log;
}
