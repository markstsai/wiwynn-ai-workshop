import { Badge } from "@/components/ui/badge";
import type { VehicleStatus, Role } from "@/lib/types";

const vehicleLabel: Record<VehicleStatus, string> = {
  available: "可用",
  "in-use": "使用中",
  maintenance: "保養中",
};

const vehicleVariant: Record<
  VehicleStatus,
  "success" | "info" | "warning"
> = {
  available: "success",
  "in-use": "info",
  maintenance: "warning",
};

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  return (
    <Badge variant={vehicleVariant[status]}>{vehicleLabel[status]}</Badge>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  return (
    <Badge variant={role === "admin" ? "purple" : "secondary"}>
      {role === "admin" ? "管理員" : "一般使用者"}
    </Badge>
  );
}
