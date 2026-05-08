import { Car, CheckCircle2, Users, Wrench } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { useDashboardSummary } from "@/features/dashboard/api";
import type { VehicleStatus } from "@/lib/types";

const statusLabel: Record<VehicleStatus, string> = {
  available: "可用",
  "in-use": "使用中",
  maintenance: "保養中",
};

const statusColor: Record<VehicleStatus, string> = {
  available: "hsl(var(--chart-1))",
  "in-use": "hsl(var(--chart-2))",
  maintenance: "hsl(var(--chart-3))",
};

interface MetricCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  iconClassName: string;
  isLoading: boolean;
  delay?: number;
}

function MetricCard({
  title,
  value,
  icon: Icon,
  iconClassName,
  isLoading,
  delay = 0,
}: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full ${iconClassName}`}
        >
          <Icon className="h-5 w-5" />
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-9 w-24" />
        ) : (
          <div className="text-3xl font-bold tracking-tight">
            <NumberTicker value={value} delay={delay} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useDashboardSummary();

  if (isError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">載入失敗，請稍後再試</p>
        <Button onClick={() => refetch()}>重試</Button>
      </div>
    );
  }

  const breakdown =
    data?.statusBreakdown.map((b) => ({
      ...b,
      label: statusLabel[b.status],
      fill: statusColor[b.status],
    })) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">儀表板</h1>
        <p className="text-sm text-muted-foreground">
          車隊概況與關鍵指標一覽
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="車輛總數"
          value={data?.totalVehicles ?? 0}
          icon={Car}
          iconClassName="bg-blue-100 text-blue-700"
          isLoading={isLoading}
          delay={0}
        />
        <MetricCard
          title="可用車輛"
          value={data?.availableVehicles ?? 0}
          icon={CheckCircle2}
          iconClassName="bg-emerald-100 text-emerald-700"
          isLoading={isLoading}
          delay={120}
        />
        <MetricCard
          title="保養中車輛"
          value={data?.maintenanceVehicles ?? 0}
          icon={Wrench}
          iconClassName="bg-amber-100 text-amber-700"
          isLoading={isLoading}
          delay={240}
        />
        {data?.totalEmployees !== undefined && (
          <MetricCard
            title="員工總數"
            value={data.totalEmployees}
            icon={Users}
            iconClassName="bg-purple-100 text-purple-700"
            isLoading={isLoading}
            delay={360}
          />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>車輛狀態分佈</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={breakdown}
                  margin={{ top: 16, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip
                    cursor={{ fill: "hsl(var(--muted))" }}
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--background))",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {breakdown.map((entry) => (
                      <Cell key={entry.status} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
