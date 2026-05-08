import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable, type ColumnDef } from "@/components/DataTable";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RoleBadge } from "@/components/StatusBadge";
import { EmployeeForm } from "./EmployeeForm";
import {
  useDeleteEmployee,
  useEmployees,
} from "@/features/employees/api";
import { useAuth, ApiError } from "@/lib/auth";
import type { Employee } from "@/lib/types";

export function EmployeesPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [q, setQ] = useState("");

  const { data, isLoading } = useEmployees({ q, page, pageSize: 10 });
  const deleteMut = useDeleteEmployee();

  const [editing, setEditing] = useState<Employee | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Employee | null>(null);

  const columns: ColumnDef<Employee>[] = [
    {
      key: "empNo",
      header: "員工編號",
      cell: (e) => <span className="font-medium">{e.empNo}</span>,
    },
    { key: "name", header: "姓名", cell: (e) => e.name },
    { key: "email", header: "Email", cell: (e) => e.email },
    { key: "department", header: "部門", cell: (e) => e.department },
    {
      key: "role",
      header: "角色",
      cell: (e) => <RoleBadge role={e.role} />,
    },
    {
      key: "createdAt",
      header: "建立時間",
      cell: (e) => new Date(e.createdAt).toLocaleDateString("zh-TW"),
    },
    {
      key: "actions",
      header: <span className="text-right block">操作</span>,
      className: "text-right w-[140px]",
      cell: (e) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditing(e);
              setFormOpen(true);
            }}
            aria-label="編輯"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleting(e)}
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

  const isSelfDeleting = deleting && deleting.id === user?.id;

  const onConfirmDelete = async () => {
    if (!deleting || isSelfDeleting) return;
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
          <h1 className="text-2xl font-semibold tracking-tight">員工管理</h1>
          <p className="text-sm text-muted-foreground">
            僅管理員可檢視、新增、編輯與刪除員工資料
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          新增員工
        </Button>
      </div>

      <form onSubmit={onSearchSubmit} className="flex gap-2 max-w-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜尋姓名／員工編號／Email"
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
        rowKey={(e) => e.id}
        page={page}
        pageSize={10}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />

      <EmployeeForm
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
        title="確認刪除員工"
        description={
          deleting
            ? `確定要刪除員工 ${deleting.name}（${deleting.empNo}）？此動作無法復原`
            : ""
        }
        confirmText="確認刪除"
        disabled={Boolean(isSelfDeleting)}
        disabledReason={isSelfDeleting ? "無法刪除自己" : undefined}
        loading={deleteMut.isPending}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
}
