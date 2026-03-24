import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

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

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-r from-orange-500/10 via-red-500/5 to-rose-500/10 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <Trophy className="h-5 w-5 text-orange-500" />
            Top 5 Most Missed Topics
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 w-32 rounded-xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : topics.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No weakness data available yet. Data will appear once students complete exams.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {topics.map((topic, i) => (
              <div
                key={i}
                className="flex items-center flex-1 min-w-[200px] max-w-full gap-3 px-3 py-2.5 rounded-xl bg-white/60 dark:bg-white/5 border border-orange-200/50 dark:border-orange-700/30 shadow-sm transition-all hover:-translate-y-0.5"
              >
                <span
                  className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-sm font-bold text-white ${
                    i === 0
                      ? "bg-red-500"
                      : i === 1
                      ? "bg-orange-500"
                      : i === 2
                      ? "bg-amber-500"
                      : i === 3
                      ? "bg-yellow-500"
                      : "bg-lime-500"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="text-sm md:text-base font-medium leading-tight">{topic.topic}</span>
                <Badge variant="secondary" className="text-xs ml-auto shrink-0 whitespace-nowrap bg-slate-800 hover:bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900 border-0">
                  {topic.totalQuestions} errors
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
