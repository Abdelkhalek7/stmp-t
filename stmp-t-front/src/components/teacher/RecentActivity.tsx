import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, User } from "lucide-react";

interface Submission {
  id: string;
  student: string;
  exam: string;
  score: number;
  time: string;
}

interface RecentActivityProps {
  data?: Submission[];
  loading?: boolean;
}

export function RecentActivity({ data, loading }: RecentActivityProps) {
  const submissions = data || [];

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-500" />
          Recent Submissions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-16 rounded-lg bg-muted/30 animate-pulse"
            />
          ))
        ) : submissions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No submissions yet. Results will appear here once students take exams.
          </p>
        ) : (
          submissions.map((sub) => (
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
          ))
        )}
      </CardContent>
    </Card>
  );
}
