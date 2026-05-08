import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Employee, Paged } from "@/lib/types";

export interface EmployeeListParams {
  q?: string;
  page?: number;
  pageSize?: number;
  enabled?: boolean;
}

export type EmployeeInput = Omit<Employee, "id" | "createdAt" | "updatedAt">;

export const employeeKeys = {
  all: ["employees"] as const,
  list: (params: Omit<EmployeeListParams, "enabled">) =>
    [...employeeKeys.all, "list", params] as const,
};

export function useEmployees(params: EmployeeListParams = {}) {
  const { enabled = true, ...rest } = params;
  const search = new URLSearchParams();
  if (rest.q) search.set("q", rest.q);
  search.set("page", String(rest.page ?? 1));
  search.set("pageSize", String(rest.pageSize ?? 10));

  return useQuery<Paged<Employee>>({
    queryKey: employeeKeys.list(rest),
    queryFn: () => apiFetch<Paged<Employee>>(`/api/employees?${search}`),
    placeholderData: (prev) => prev,
    enabled,
  });
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: EmployeeInput) =>
      apiFetch<Employee>("/api/employees", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all });
      qc.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}

export function useUpdateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: EmployeeInput }) =>
      apiFetch<Employee>(`/api/employees/${id}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}

export function useDeleteEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/employees/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all });
      qc.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}
