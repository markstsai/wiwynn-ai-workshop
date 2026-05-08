import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth, ApiError } from "@/lib/auth";
import {
  useCreateVehicle,
  useUpdateVehicle,
  type VehicleInput,
} from "@/features/vehicles/api";
import { useEmployees } from "@/features/employees/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Vehicle } from "@/lib/types";

const currentYear = new Date().getFullYear();

const vehicleSchema = z.object({
  plateNo: z
    .string()
    .min(1, "車牌為必填")
    .regex(/^[A-Z0-9-]{2,10}$/, "車牌格式不正確"),
  brand: z.string().min(1, "廠牌為必填"),
  model: z.string().min(1, "型號為必填"),
  year: z
    .coerce.number({ invalid_type_error: "請輸入有效年份" })
    .int()
    .min(1980, "年份過早")
    .max(currentYear + 1, "年份過大"),
  status: z.enum(["available", "in-use", "maintenance"]),
  assigneeId: z.string().optional(),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

interface VehicleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Vehicle | null;
}

export function VehicleForm({ open, onOpenChange, initial }: VehicleFormProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const createMut = useCreateVehicle();
  const updateMut = useUpdateVehicle();
  const isEdit = Boolean(initial);
  const [serverError, setServerError] = useState<string | null>(null);

  const employeesQuery = useEmployees({
    pageSize: 100,
    enabled: isAdmin && open,
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      plateNo: "",
      brand: "",
      model: "",
      year: currentYear,
      status: "available",
      assigneeId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (initial) {
      reset({
        plateNo: initial.plateNo,
        brand: initial.brand,
        model: initial.model,
        year: initial.year,
        status: initial.status,
        assigneeId: initial.assigneeId ?? "",
      });
    } else {
      reset({
        plateNo: "",
        brand: "",
        model: "",
        year: currentYear,
        status: "available",
        assigneeId: "",
      });
    }
  }, [initial, open, reset]);

  const status = watch("status");
  const assigneeId = watch("assigneeId");

  const onSubmit = async (values: VehicleFormValues) => {
    setServerError(null);
    const input: VehicleInput = {
      plateNo: values.plateNo,
      brand: values.brand,
      model: values.model,
      year: values.year,
      status: values.status,
      assigneeId: values.assigneeId ? values.assigneeId : null,
    };
    try {
      if (isEdit && initial) {
        await updateMut.mutateAsync({ id: initial.id, input });
        toast.success("更新成功");
      } else {
        await createMut.mutateAsync(input);
        toast.success("新增成功");
      }
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "PLATE_NO_DUPLICATED") {
          setError("plateNo", { message: "此車牌已存在" });
          return;
        }
        setServerError(err.message);
        toast.error(err.message);
        return;
      }
      const msg = "操作失敗，請稍後再試";
      setServerError(msg);
      toast.error(msg);
    }
  };

  const employees = employeesQuery.data?.data ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "編輯車輛" : "新增車輛"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "修改車輛資訊後儲存" : "填寫車輛資訊以新增至系統"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField
            id="plateNo"
            label="車牌"
            required
            error={errors.plateNo?.message}
            hint="格式：英數與連字號，例如 ABC-001"
          >
            <Input
              id="plateNo"
              placeholder="ABC-001"
              {...register("plateNo")}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="brand"
              label="廠牌"
              required
              error={errors.brand?.message}
            >
              <Input id="brand" placeholder="Toyota" {...register("brand")} />
            </FormField>
            <FormField
              id="model"
              label="型號"
              required
              error={errors.model?.message}
            >
              <Input id="model" placeholder="Camry" {...register("model")} />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="year"
              label="出廠年"
              required
              error={errors.year?.message}
            >
              <Input
                id="year"
                type="number"
                inputMode="numeric"
                {...register("year")}
              />
            </FormField>
            <FormField id="status" label="狀態" required error={errors.status?.message}>
              <Select
                value={status}
                onValueChange={(v) =>
                  setValue("status", v as VehicleFormValues["status"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="選擇狀態" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">可用</SelectItem>
                  <SelectItem value="in-use">使用中</SelectItem>
                  <SelectItem value="maintenance">保養中</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>

          {isAdmin && (
            <FormField id="assigneeId" label="指派員工">
              <Select
                value={assigneeId || "__none"}
                onValueChange={(v) =>
                  setValue("assigneeId", v === "__none" ? "" : v, {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="assigneeId">
                  <SelectValue placeholder="未指派" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">未指派</SelectItem>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}（{e.empNo}）
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          )}

          {serverError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {serverError}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "儲存中…" : "儲存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
