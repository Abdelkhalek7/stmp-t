import { Card, CardContent } from "@/components/ui/card";
import { Users, FileText, CheckCircle, TrendingUp, Award } from "lucide-react";

interface OverviewData {
  totalStudents: number;
  activeExams: number;
  completedExams: number;
  totalExams: number;
  avgScore: number;
  passRate: number;
}

interface OverviewStatsProps {
  data?: OverviewData;
  loading?: boolean;
}

export function OverviewStats({ data, loading }: OverviewStatsProps) {
  const stats = [
    {
      label: "Total Students",
      value: loading ? "—" : String(data?.totalStudents ?? 0),
      icon: Users,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Total Exams",
      value: loading ? "—" : String(data?.totalExams ?? 0),
      icon: FileText,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
    },
    {
      label: "Active Exams",
      value: loading ? "—" : String(data?.activeExams ?? 0),
      icon: CheckCircle,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Average Score",
      value: loading ? "—" : `${data?.avgScore ?? 0}%`,
      icon: TrendingUp,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      label: "Pass Rate",
      value: loading ? "—" : `${data?.passRate ?? 0}%`,
      icon: Award,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 border-0 bg-card"
        >
          <CardContent className="p-4 md:p-5">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${stat.bgColor}`}>
                <stat.icon className={`h-5 w-5 md:h-6 md:w-6 ${stat.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-2xl md:text-3xl font-bold tracking-tight ${loading ? "animate-pulse" : ""}`}>
                  {stat.value}
                </p>
                <p className="text-xs md:text-sm text-muted-foreground truncate">
                  {stat.label}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
