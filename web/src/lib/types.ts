export type Role = "admin" | "user";

export interface AuthUser {
  id: string;
  name: string;
  role: Role;
  username: string;
}

export interface AuthState {
  token: string;
  user: AuthUser;
}

export type VehicleStatus = "available" | "in-use" | "maintenance";

export interface Vehicle {
  id: string;
  plateNo: string;
  brand: string;
  model: string;
  year: number;
  status: VehicleStatus;
  assigneeId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  empNo: string;
  name: string;
  email: string;
  department: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalVehicles: number;
  availableVehicles: number;
  maintenanceVehicles: number;
  totalEmployees?: number;
  statusBreakdown: Array<{ status: VehicleStatus; count: number }>;
}

export interface Paged<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type ActivityAction =
  | "login"
  | "logout"
  | "vehicle.create"
  | "vehicle.update"
  | "vehicle.delete"
  | "employee.create"
  | "employee.update"
  | "employee.delete";

export type ActivityResourceType = "auth" | "vehicle" | "employee";

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: ActivityAction;
  resourceType: ActivityResourceType;
  resourceId: string | null;
  detail: string;
  createdAt: string;
}
