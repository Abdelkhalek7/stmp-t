import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3, Star, ThumbsUp, Minus, AlertCircle } from "lucide-react";

interface DistBucket {
  level: string;
  range: string;
  count: number;
  percentage: number;
}

interface PerformanceDistributionProps {
  data?: DistBucket[];
  loading?: boolean;
}

const iconMap: Record<string, any> = {
  Excellent: Star,
  Good: ThumbsUp,
  Average: Minus,
  Weak: AlertCircle,
};

const colorMap: Record<
  string,
  { color: string; bgColor: string; progressColor: string }
> = {
  Excellent: {
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    progressColor: "bg-emerald-500",
  },
  Good: {
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    progressColor: "bg-blue-500",
  },
  Average: {
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-100 dark:bg-orange-900/30",
    progressColor: "bg-orange-500",
  },
  Weak: {
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    progressColor: "bg-red-500",
  },
};

export function PerformanceDistribution({
  data,
  loading,
}: PerformanceDistributionProps) {
  const distribution = data || [];
  const totalStudents = distribution.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg md:text-xl flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Student Performance Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            <div className="h-4 rounded bg-muted animate-pulse" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Visual Bar Summary */}
            <div className="mb-6">
              <div className="flex rounded-lg overflow-hidden h-4">
                {distribution.map((d) => {
                  const colors = colorMap[d.level] || colorMap.Weak;
                  return (
                    <div
                      key={d.level}
                      className={`${colors.progressColor} transition-all hover:opacity-80`}
                      style={{ width: `${d.percentage}%` }}
                      title={`${d.level}: ${d.count} students (${d.percentage}%)`}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>{totalStudents} Total Results</span>
                <span>Based on overall performance</span>
              </div>
            </div>

            {/* Detailed Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {distribution.map((d) => {
                const Icon = iconMap[d.level] || AlertCircle;
                const colors = colorMap[d.level] || colorMap.Weak;

                return (
                  <div
                    key={d.level}
                    className={`p-4 rounded-xl ${colors.bgColor} transition-all hover:scale-[1.02]`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`h-5 w-5 ${colors.color}`} />
                      <span className={`font-semibold text-sm ${colors.color}`}>
                        {d.level}
                      </span>
                    </div>
                    <p className="text-2xl md:text-3xl font-bold mb-1">
                      {d.count}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {d.range}
                      </span>
                      <span className={`text-xs font-semibold ${colors.color}`}>
                        {d.percentage}%
                      </span>
                    </div>
                    <Progress value={d.percentage} className="h-1.5 mt-2" />
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
