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
      gradient: "from-blue-500 to-indigo-600",
      shadow: "hover:shadow-blue-500/15",
    },
    {
      label: "Total Exams",
      value: loading ? "—" : String(data?.totalExams ?? 0),
      icon: FileText,
      gradient: "from-orange-500 to-amber-600",
      shadow: "hover:shadow-orange-500/15",
    },
    {
      label: "Active Exams",
      value: loading ? "—" : String(data?.activeExams ?? 0),
      icon: CheckCircle,
      gradient: "from-emerald-500 to-green-600",
      shadow: "hover:shadow-emerald-500/15",
    },
    {
      label: "Average Score",
      value: loading ? "—" : `${data?.avgScore ?? 0}%`,
      icon: TrendingUp,
      gradient: "from-violet-500 to-purple-600",
      shadow: "hover:shadow-violet-500/15",
    },
    {
      label: "Pass Rate",
      value: loading ? "—" : `${data?.passRate ?? 0}%`,
      icon: Award,
      gradient: "from-rose-500 to-pink-600",
      shadow: "hover:shadow-rose-500/15",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className={`shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-0 bg-card ${stat.shadow}`}
        >
          <CardContent className="p-4 md:p-5">
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-sm shrink-0`}
              >
                <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-2xl md:text-3xl font-bold tracking-tight stat-value ${loading ? "opacity-40" : ""
                    }`}
                >
                  {stat.value}
                </p>
                <p className="text-xs md:text-sm text-muted-foreground truncate mt-0.5">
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
