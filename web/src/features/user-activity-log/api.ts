import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { ActivityAction, ActivityLog, Paged } from "@/lib/types";

export interface UserLogsParams {
  userId?: string;
  action?: ActivityAction | "";
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export const userLogKeys = {
  all: ["user-logs"] as const,
  list: (params: UserLogsParams) => [...userLogKeys.all, "list", params] as const,
};

export function useUserLogs(params: UserLogsParams = {}) {
  const search = new URLSearchParams();
  if (params.userId) search.set("userId", params.userId);
  if (params.action) search.set("action", params.action);
  if (params.from) search.set("from", params.from);
  if (params.to) search.set("to", params.to);
  search.set("page", String(params.page ?? 1));
  search.set("pageSize", String(params.pageSize ?? 20));

  return useQuery<Paged<ActivityLog>>({
    queryKey: userLogKeys.list(params),
    queryFn: () => apiFetch<Paged<ActivityLog>>(`/api/admin/user-logs?${search}`),
    placeholderData: (prev) => prev,
  });
}
