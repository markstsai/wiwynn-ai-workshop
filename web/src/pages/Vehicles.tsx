import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, type ColumnDef } from "@/components/DataTable";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { VehicleStatusBadge } from "@/components/StatusBadge";
import { VehicleForm } from "./VehicleForm";
import {
  useDeleteVehicle,
  useVehicles,
} from "@/features/vehicles/api";
import { useEmployees } from "@/features/employees/api";
import { useAuth, ApiError } from "@/lib/auth";
import type { Vehicle } from "@/lib/types";

export function VehiclesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");

  const { data, isLoading } = useVehicles({ q, page, pageSize: 10 });
  const employeesQuery = useEmployees({
    pageSize: 100,
    enabled: isAdmin,
  });
  const deleteMut = useDeleteVehicle();

  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Vehicle | null>(null);

  const employeeMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const e of employeesQuery.data?.data ?? []) m.set(e.id, e.name);
    return m;
  }, [employeesQuery.data]);

  const columns: ColumnDef<Vehicle>[] = [
    { key: "plateNo", header: "車牌", cell: (v) => <span className="font-medium">{v.plateNo}</span> },
    { key: "brand", header: "廠牌", cell: (v) => v.brand },
    { key: "model", header: "型號", cell: (v) => v.model },
    { key: "year", header: "出廠年", cell: (v) => v.year },
    {
      key: "status",
      header: "狀態",
      cell: (v) => <VehicleStatusBadge status={v.status} />,
    },
    {
      key: "assignee",
      header: "指派員工",
      cell: (v) =>
        v.assigneeId
          ? employeeMap.get(v.assigneeId) ?? "—"
          : <span className="text-muted-foreground">未指派</span>,
    },
    {
      key: "createdAt",
      header: "建立時間",
      cell: (v) => new Date(v.createdAt).toLocaleDateString("zh-TW"),
    },
    {
      key: "actions",
      header: <span className="text-right block">操作</span>,
      className: "text-right w-[140px]",
      cell: (v) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditing(v);
              setFormOpen(true);
            }}
            aria-label="編輯"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleting(v)}
            aria-label="刪除"
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQ(searchInput.trim());
  };

  const onConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteMut.mutateAsync(deleting.id);
      toast.success("刪除成功");
      setDeleting(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "刪除失敗";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">車輛管理</h1>
          <p className="text-sm text-muted-foreground">
            檢視、新增、編輯與刪除車輛資料
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          新增車輛
        </Button>
      </div>

      <form onSubmit={onSearchSubmit} className="flex gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜尋車牌或廠牌"
            className="pl-9"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <Button type="submit" variant="outline">
          搜尋
        </Button>
      </form>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        rowKey={(v) => v.id}
        page={page}
        pageSize={10}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />

      <VehicleForm
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
        initial={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="確認刪除車輛"
        description={
          deleting
            ? `確定要刪除車輛 ${deleting.plateNo}？此動作無法復原`
            : ""
        }
        confirmText="確認刪除"
        loading={deleteMut.isPending}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
}
