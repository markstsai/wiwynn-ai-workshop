import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth, ApiError } from "@/lib/auth";
import {
  useCreateEmployee,
  useUpdateEmployee,
  type EmployeeInput,
} from "@/features/employees/api";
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
import type { Employee } from "@/lib/types";

const employeeSchema = z.object({
  empNo: z.string().min(1, "員工編號為必填"),
  name: z.string().min(1, "姓名為必填"),
  email: z.string().min(1, "Email 為必填").email("Email 格式不正確"),
  department: z.string().min(1, "部門為必填"),
  role: z.enum(["admin", "user"]),
});

type EmployeeFormValues = z.infer<typeof employeeSchema>;

interface EmployeeFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Employee | null;
}

export function EmployeeForm({
  open,
  onOpenChange,
  initial,
}: EmployeeFormProps) {
  const { user } = useAuth();
  const createMut = useCreateEmployee();
  const updateMut = useUpdateEmployee();
  const isEdit = Boolean(initial);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      empNo: "",
      name: "",
      email: "",
      department: "",
      role: "user",
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (initial) {
      reset({
        empNo: initial.empNo,
        name: initial.name,
        email: initial.email,
        department: initial.department,
        role: initial.role,
      });
    } else {
      reset({
        empNo: "",
        name: "",
        email: "",
        department: "",
        role: "user",
      });
    }
  }, [initial, open, reset]);

  const role = watch("role");
  const isSelf = isEdit && initial?.id === user?.id;

  const onSubmit = async (values: EmployeeFormValues) => {
    setServerError(null);

    if (isSelf && initial?.role === "admin" && values.role !== "admin") {
      setError("role", { message: "無法降級自己的權限" });
      return;
    }

    const input: EmployeeInput = {
      empNo: values.empNo,
      name: values.name,
      email: values.email,
      department: values.department,
      role: values.role,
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
        if (err.code === "EMP_NO_DUPLICATED") {
          setError("empNo", { message: "此員工編號已存在" });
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "編輯員工" : "新增員工"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "修改員工資訊後儲存" : "填寫員工資訊以新增至系統"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="empNo"
              label="員工編號"
              required
              error={errors.empNo?.message}
            >
              <Input
                id="empNo"
                placeholder="E001"
                {...register("empNo")}
              />
            </FormField>
            <FormField
              id="name"
              label="姓名"
              required
              error={errors.name?.message}
            >
              <Input id="name" {...register("name")} />
            </FormField>
          </div>

          <FormField
            id="email"
            label="Email"
            required
            error={errors.email?.message}
          >
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              {...register("email")}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="department"
              label="部門"
              required
              error={errors.department?.message}
            >
              <Input id="department" {...register("department")} />
            </FormField>
            <FormField
              id="role"
              label="角色"
              required
              error={errors.role?.message}
              hint={isSelf ? "請小心：你正在編輯自己的帳號" : undefined}
            >
              <Select
                value={role}
                onValueChange={(v) =>
                  setValue("role", v as EmployeeFormValues["role"], {
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">一般使用者</SelectItem>
                  <SelectItem value="admin">管理員</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>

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
