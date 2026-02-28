import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, TrendingDown } from "lucide-react";

interface WeakTopic {
  topic: string;
  wrongPercentage: number;
  totalQuestions: number;
  severity: string;
}

interface WeaknessAnalysisProps {
  data?: WeakTopic[];
  loading?: boolean;
}

export function WeaknessAnalysis({ data, loading }: WeaknessAnalysisProps) {
  const topics = data || [];

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "high":
        return {
          badge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
          text: "Critical",
        };
      case "medium":
        return {
          badge:
            "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
          text: "Moderate",
        };
      default:
        return {
          badge:
            "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
          text: "Minor",
        };
    }
  };

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Student Weakness Analysis
          </CardTitle>
          {topics.some((t) => t.severity === "high") && (
            <Badge
              variant="outline"
              className="text-orange-600 dark:text-orange-400 border-orange-300 dark:border-orange-700"
            >
              Needs Attention
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-lg bg-muted/30 animate-pulse" />
          ))
        ) : topics.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No weakness data available yet. Data will appear once students complete exams.
          </p>
        ) : (
          topics.map((topic, i) => {
            const styles = getSeverityStyles(topic.severity);
            return (
              <div
                key={i}
                className="p-3 md:p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors border border-border/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <TrendingDown
                      className={`h-4 w-4 shrink-0 ${
                        topic.severity === "high"
                          ? "text-red-500"
                          : topic.severity === "medium"
                          ? "text-orange-500"
                          : "text-yellow-500"
                      }`}
                    />
                    <span className="font-medium text-sm md:text-base truncate">
                      {topic.topic}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={`text-xs border-0 ${styles.badge}`}>
                      {styles.text}
                    </Badge>
                    <span className="text-sm font-bold text-red-600 dark:text-red-400">
                      {topic.wrongPercentage}%
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <Progress value={topic.wrongPercentage} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {topic.totalQuestions} questions analyzed
                  </p>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
