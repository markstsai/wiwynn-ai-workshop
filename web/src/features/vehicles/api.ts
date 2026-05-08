import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { Paged, Vehicle } from "@/lib/types";

export interface VehicleListParams {
  q?: string;
  page?: number;
  pageSize?: number;
}

export type VehicleInput = Omit<Vehicle, "id" | "createdAt" | "updatedAt">;

export const vehicleKeys = {
  all: ["vehicles"] as const,
  list: (params: VehicleListParams) =>
    [...vehicleKeys.all, "list", params] as const,
};

export function useVehicles(params: VehicleListParams = {}) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  search.set("page", String(params.page ?? 1));
  search.set("pageSize", String(params.pageSize ?? 10));

  return useQuery<Paged<Vehicle>>({
    queryKey: vehicleKeys.list(params),
    queryFn: () => apiFetch<Paged<Vehicle>>(`/api/vehicles?${search}`),
    placeholderData: (prev) => prev,
  });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: VehicleInput) =>
      apiFetch<Vehicle>("/api/vehicles", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vehicleKeys.all });
      qc.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: VehicleInput }) =>
      apiFetch<Vehicle>(`/api/vehicles/${id}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vehicleKeys.all });
      qc.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/api/vehicles/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: vehicleKeys.all });
      qc.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}
