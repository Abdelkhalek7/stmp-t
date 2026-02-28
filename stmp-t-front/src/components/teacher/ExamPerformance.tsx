import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  TrendingUp,
  CheckCircle,
  XCircle,
  FileText,
} from "lucide-react";

interface ExamPerf {
  id: string;
  title: string;
  participants: number;
  totalStudents: number;
  avgScore: number;
  passed: number;
  failed: number;
  status: string;
  date: string;
}

interface ExamPerformanceProps {
  data?: ExamPerf[];
  loading?: boolean;
}

export function ExamPerformance({ data, loading }: ExamPerformanceProps) {
  const exams = data || [];

  if (!loading && exams.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Exam Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            No exams with results yet. Create and publish exams to see performance data.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg md:text-xl flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Exam Performance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 md:space-y-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-muted/30 animate-pulse"
              />
            ))
          : exams.map((exam) => {
              const passRate =
                exam.participants > 0
                  ? Math.round((exam.passed / exam.participants) * 100)
                  : 0;
              const participationRate =
                exam.totalStudents > 0
                  ? Math.round(
                      (exam.participants / exam.totalStudents) * 100
                    )
                  : 0;

              return (
                <div
                  key={exam.id}
                  className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors border border-border/50"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Left: Title and Status */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm md:text-base">
                          {exam.title}
                        </h3>
                        <Badge
                          variant={
                            exam.status === "Active" ? "default" : "secondary"
                          }
                          className={
                            exam.status === "Active"
                              ? "bg-green-500/15 text-green-700 dark:text-green-400 border-0"
                              : ""
                          }
                        >
                          {exam.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {exam.date}
                      </p>
                    </div>

                    {/* Middle: Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-bold">
                            {exam.participants}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {participationRate}% joined
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-bold">
                            {exam.avgScore}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Avg Score
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <div>
                          <p className="text-sm font-bold text-green-600 dark:text-green-400">
                            {exam.passed}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Passed
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        <div>
                          <p className="text-sm font-bold text-red-600 dark:text-red-400">
                            {exam.failed}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Failed
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right: Pass Rate */}
                    <div className="hidden lg:block w-24">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Pass Rate</span>
                        <span className="font-semibold">{passRate}%</span>
                      </div>
                      <Progress value={passRate} className="h-2" />
                    </div>
                  </div>
                </div>
              );
            })}
      </CardContent>
    </Card>
  );
}
