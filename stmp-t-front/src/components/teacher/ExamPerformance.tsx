import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  TrendingUp,
  CheckCircle,
  XCircle,
  ChevronRight,
  FileText,
} from "lucide-react";

const recentExams = [
  {
    id: 1,
    title: "Midterm Examination",
    participants: 124,
    totalStudents: 127,
    avgScore: 78,
    passed: 104,
    failed: 20,
    status: "Closed",
    date: "Dec 20, 2025",
  },
  {
    id: 2,
    title: "Chapter 4 Quiz",
    participants: 118,
    totalStudents: 127,
    avgScore: 82,
    passed: 109,
    failed: 9,
    status: "Active",
    date: "Dec 22, 2025",
  },
  {
    id: 3,
    title: "Pop Quiz - Algebra",
    participants: 95,
    totalStudents: 127,
    avgScore: 71,
    passed: 72,
    failed: 23,
    status: "Closed",
    date: "Dec 18, 2025",
  },
  {
    id: 4,
    title: "Weekly Assessment #12",
    participants: 120,
    totalStudents: 127,
    avgScore: 85,
    passed: 115,
    failed: 5,
    status: "Active",
    date: "Dec 21, 2025",
  },
];

export function ExamPerformance() {
  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Exam Performance
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-primary">
            View All
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 md:space-y-4">
        {recentExams.map((exam) => {
          const passRate = Math.round((exam.passed / exam.participants) * 100);
          const participationRate = Math.round(
            (exam.participants / exam.totalStudents) * 100
          );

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
                  <p className="text-xs text-muted-foreground">{exam.date}</p>
                </div>

                {/* Middle: Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
                  {/* Participants */}
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-bold">{exam.participants}</p>
                      <p className="text-xs text-muted-foreground">
                        {participationRate}% joined
                      </p>
                    </div>
                  </div>

                  {/* Average Score */}
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-bold">{exam.avgScore}%</p>
                      <p className="text-xs text-muted-foreground">Avg Score</p>
                    </div>
                  </div>

                  {/* Passed */}
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm font-bold text-green-600 dark:text-green-400">
                        {exam.passed}
                      </p>
                      <p className="text-xs text-muted-foreground">Passed</p>
                    </div>
                  </div>

                  {/* Failed */}
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <div>
                      <p className="text-sm font-bold text-red-600 dark:text-red-400">
                        {exam.failed}
                      </p>
                      <p className="text-xs text-muted-foreground">Failed</p>
                    </div>
                  </div>
                </div>

                {/* Right: Pass Rate + Action */}
                <div className="flex items-center gap-4">
                  <div className="hidden lg:block w-24">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Pass Rate</span>
                      <span className="font-semibold">{passRate}%</span>
                    </div>
                    <Progress value={passRate} className="h-2" />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    View Details
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
