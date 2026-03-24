import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { usersService } from "@/services";
import type { User } from "@/types";

export function TopStudentsLeaderboard() {
  const [topStudents, setTopStudents] = useState<(User & { avgScore: number; examCount: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopStudents = async () => {
      try {
        setLoading(true);
        const data = await usersService.getTopStudents();
        setTopStudents(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || err.message || "Failed to load top students");
      } finally {
        setLoading(false);
      }
    };
    fetchTopStudents();
  }, []);

  if (loading) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="flex flex-col items-center justify-center p-8 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading top students...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (topStudents.length === 0) {
    return (
      <Card className="border-0 shadow-md">
        <CardContent className="p-8 text-center text-muted-foreground text-sm">
          No students have completed exams yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {topStudents.map((student, index) => {
        let badgeColor = "bg-muted text-muted-foreground";
        let cardBorder = "border-l-muted";
        let bgStyle = "bg-card";

        if (index === 0) {
          badgeColor = "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400";
          cardBorder = "border-l-yellow-400";
          bgStyle = "bg-yellow-50/50 dark:bg-yellow-900/10";
        } else if (index === 1) {
          badgeColor = "bg-gray-200 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400";
          cardBorder = "border-l-gray-400";
          bgStyle = "bg-gray-50/50 dark:bg-gray-800/20";
        } else if (index === 2) {
          badgeColor = "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400";
          cardBorder = "border-l-orange-400";
          bgStyle = "bg-orange-50/50 dark:bg-orange-900/10";
        } else {
          badgeColor = "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400";
          cardBorder = "border-l-blue-400";
          bgStyle = "bg-blue-50/50 dark:bg-blue-900/10";
        }

        return (
          <Card 
            key={student._id} 
            className={`border-l-4 ${cardBorder} ${bgStyle} shadow-md hover:shadow-lg transition-all`}
          >
            <CardContent className="p-4 flex flex-col items-center text-center gap-2">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-base ${badgeColor}`}>
                #{index + 1}
              </div>
              <div className="min-w-0 w-full space-y-1">
                <p className="font-semibold text-sm truncate" title={student.name}>{student.name}</p>
                <div className="flex justify-between items-center w-full px-2 text-xs text-muted-foreground">
                  <span>{student.examCount} exams</span>
                  <span className="font-bold text-primary">{student.avgScore}%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
