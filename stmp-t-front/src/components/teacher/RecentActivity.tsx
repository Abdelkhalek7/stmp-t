import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  User,
  ChevronRight,
} from "lucide-react";

const recentSubmissions = [
  {
    id: 1,
    student: "Ahmed Al-Rashid",
    exam: "Chapter 4 Quiz",
    score: 85,
    time: "5 mins ago",
  },
  {
    id: 2,
    student: "Sarah Johnson",
    exam: "Weekly Assessment #12",
    score: 92,
    time: "12 mins ago",
  },
  {
    id: 3,
    student: "Mohammed Ali",
    exam: "Chapter 4 Quiz",
    score: 78,
    time: "18 mins ago",
  },
];

const improvedStudents = [
  {
    id: 1,
    name: "Emily Chen",
    improvement: "+15%",
    from: "62%",
    to: "77%",
  },
  {
    id: 2,
    name: "James Wilson",
    improvement: "+12%",
    from: "58%",
    to: "70%",
  },
  {
    id: 3,
    name: "Fatima Hassan",
    improvement: "+18%",
    from: "55%",
    to: "73%",
  },
];

const needsFollowUp = [
  {
    id: 1,
    name: "David Brown",
    reason: "3 consecutive low scores",
    avgScore: 45,
  },
  {
    id: 2,
    name: "Maria Garcia",
    reason: "Missed 2 recent exams",
    avgScore: 52,
  },
  {
    id: 3,
    name: "Kevin Lee",
    reason: "Declining performance",
    avgScore: 48,
  },
];

export function RecentActivity() {
  return (
    <div className="grid md:grid-cols-3 gap-4 md:gap-6">
      {/* Recent Submissions */}
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Recent Submissions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{sub.student}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {sub.exam}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-bold ${
                    sub.score >= 80
                      ? "text-green-600 dark:text-green-400"
                      : sub.score >= 60
                      ? "text-orange-600 dark:text-orange-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {sub.score}%
                </p>
                <p className="text-xs text-muted-foreground">{sub.time}</p>
              </div>
            </div>
          ))}
          <Button variant="ghost" size="sm" className="w-full text-primary">
            View All Submissions
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Improved Students */}
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Top Improvers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {improvedStudents.map((student) => (
            <div
              key={student.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <div className="h-9 w-9 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{student.name}</p>
                <p className="text-xs text-muted-foreground">
                  {student.from} → {student.to}
                </p>
              </div>
              <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-0 shrink-0">
                {student.improvement}
              </Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" className="w-full text-green-600">
            View All Improvers
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {/* Needs Follow-up */}
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Needs Follow-up
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {needsFollowUp.map((student) => (
            <div
              key={student.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <div className="h-9 w-9 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{student.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {student.reason}
                </p>
              </div>
              <Badge
                variant="outline"
                className="text-red-600 dark:text-red-400 border-red-300 dark:border-red-700 shrink-0"
              >
                {student.avgScore}%
              </Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" className="w-full text-red-600">
            View All At-Risk
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
