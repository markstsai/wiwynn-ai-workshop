import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/DataTable";
import { useUserLogs } from "@/features/user-activity-log/api";
import { userLogColumns } from "@/features/user-activity-log/columns";
import type { ActivityAction } from "@/lib/types";

const ACTION_OPTIONS: Array<{ value: ActivityAction | "all"; label: string }> = [
  { value: "all", label: "全部" },
  { value: "login", label: "login" },
  { value: "logout", label: "logout" },
  { value: "vehicle.create", label: "vehicle.create" },
  { value: "vehicle.update", label: "vehicle.update" },
  { value: "vehicle.delete", label: "vehicle.delete" },
  { value: "employee.create", label: "employee.create" },
  { value: "employee.update", label: "employee.update" },
  { value: "employee.delete", label: "employee.delete" },
];

const PAGE_SIZE = 20;

export function UserActivityLogsPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [action, setAction] = useState<ActivityAction | "all">("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const dateError = useMemo(() => {
    if (!fromDate || !toDate) return null;
    return fromDate > toDate ? "起始日期不可晚於結束日期" : null;
  }, [fromDate, toDate]);

  const params = useMemo(() => {
    if (dateError) return null;
    const from = fromDate ? new Date(`${fromDate}T00:00:00`).toISOString() : undefined;
    const to = toDate ? new Date(`${toDate}T23:59:59.999`).toISOString() : undefined;
    return {
      userId: userQuery || undefined,
      action: action === "all" ? undefined : action,
      from,
      to,
      page,
      pageSize: PAGE_SIZE,
    };
  }, [userQuery, action, fromDate, toDate, page, dateError]);

  const { data, isLoading } = useUserLogs(params ?? { pageSize: PAGE_SIZE });

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setUserQuery(searchInput.trim());
  };

  const onActionChange = (value: string) => {
    setPage(1);
    setAction(value as ActivityAction | "all");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">使用者紀錄</h1>
        <p className="text-sm text-muted-foreground">
          檢視所有使用者的登入登出與資料異動操作紀錄（稽核用途，唯讀）
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border bg-background p-4 sm:flex-row sm:flex-wrap sm:items-end">
        <form onSubmit={onSearchSubmit} className="flex flex-1 min-w-[220px] flex-col gap-1.5">
          <Label htmlFor="user-search">使用者姓名</Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="user-search"
                placeholder="搜尋使用者姓名"
                className="pl-9"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <Button type="submit" variant="outline">
              搜尋
            </Button>
          </div>
        </form>

        <div className="flex w-full flex-col gap-1.5 sm:w-[200px]">
          <Label>動作</Label>
          <Select value={action} onValueChange={onActionChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTION_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex w-full flex-col gap-1.5 sm:w-[170px]">
          <Label htmlFor="from-date">起始日期</Label>
          <Input
            id="from-date"
            type="date"
            value={fromDate}
            onChange={(e) => {
              setPage(1);
              setFromDate(e.target.value);
            }}
          />
        </div>

        <div className="flex w-full flex-col gap-1.5 sm:w-[170px]">
          <Label htmlFor="to-date">結束日期</Label>
          <Input
            id="to-date"
            type="date"
            value={toDate}
            onChange={(e) => {
              setPage(1);
              setToDate(e.target.value);
            }}
          />
        </div>
      </div>

      {dateError && (
        <p className="text-sm text-destructive">{dateError}</p>
      )}

      <DataTable
        columns={userLogColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        rowKey={(l) => l.id}
        page={page}
        pageSize={PAGE_SIZE}
        total={data?.total ?? 0}
        onPageChange={setPage}
        emptyMessage="目前沒有符合條件的紀錄"
      />
    </div>
  );
}
