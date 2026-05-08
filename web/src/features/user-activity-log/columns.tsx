import { Badge } from "@/components/ui/badge";
import type { ColumnDef } from "@/components/DataTable";
import type { ActivityAction, ActivityLog } from "@/lib/types";

const actionVariant: Record<
  ActivityAction,
  "info" | "success" | "warning" | "destructive"
> = {
  login: "info",
  logout: "info",
  "vehicle.create": "success",
  "vehicle.update": "warning",
  "vehicle.delete": "destructive",
  "employee.create": "success",
  "employee.update": "warning",
  "employee.delete": "destructive",
};

export function ActionBadge({ action }: { action: ActivityAction }) {
  return <Badge variant={actionVariant[action]}>{action}</Badge>;
}

const resourceLabel: Record<ActivityLog["resourceType"], string> = {
  auth: "驗證",
  vehicle: "車輛",
  employee: "員工",
};

export const userLogColumns: ColumnDef<ActivityLog>[] = [
  {
    key: "createdAt",
    header: "時間",
    className: "w-[170px] whitespace-nowrap",
    cell: (l) => new Date(l.createdAt).toLocaleString("zh-TW", { hour12: false }),
  },
  {
    key: "userId",
    header: "帳號",
    className: "w-[110px]",
    cell: (l) => <span className="font-mono text-xs">{l.userId}</span>,
  },
  {
    key: "userName",
    header: "姓名",
    className: "w-[120px]",
    cell: (l) => l.userName,
  },
  {
    key: "action",
    header: "動作",
    className: "w-[150px]",
    cell: (l) => <ActionBadge action={l.action} />,
  },
  {
    key: "resourceType",
    header: "資源類型",
    className: "w-[90px]",
    cell: (l) => resourceLabel[l.resourceType],
  },
  {
    key: "resourceId",
    header: "資源 ID",
    className: "w-[110px]",
    cell: (l) =>
      l.resourceId ? (
        <span className="font-mono text-xs">{l.resourceId}</span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "detail",
    header: "明細",
    cell: (l) => l.detail,
  },
];
