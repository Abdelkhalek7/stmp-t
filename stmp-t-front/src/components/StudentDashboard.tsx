import { useState, useEffect } from "react";
import {
  LogOut,
  Clock,
  ChevronRight,
  Loader2,
  FileText,
  GraduationCap,
  HelpCircle,
  Target,
  AlertCircle,
  Award,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/contexts/AuthContext";
import { examsService, examResultsService } from "@/services";
import type { Exam, ExamResult } from "@/types";

import { useNavigate } from "react-router-dom";

export function StudentDashboard() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch both assigned exams and completed results in parallel
        const [examsData, resultsData] = await Promise.all([
          examsService.getMyExams(),
          examResultsService.getMyResults(),
        ]);

        setExams(examsData);
        setResults(resultsData);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "easy":
      case "beginner":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "medium":
      case "intermediate":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "hard":
      case "advanced":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    }
  };

  // Determine which exams are available and which are completed
  const completedExamIds = new Set(
    results.map((r) => (typeof r.exam === "string" ? r.exam : r.exam?._id)),
  );

  const availableExams = exams.filter(
    (exam) => !completedExamIds.has(exam._id),
  );
  const completedResults = results;

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
        <div className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-6xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                My Exams
              </h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1">
                Welcome back, {user?.name}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ModeToggle />
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive transition-colors"
                onClick={logout}
              >
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6 space-y-10 max-w-full lg:max-w-6xl">
        {/* Error */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          </div>
        )}

        {/* Available Exams Section */}
        {!loading && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg md:text-xl font-semibold flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Available Exams
              </h2>
              <Badge
                variant="secondary"
                className="rounded-full px-3 py-1 font-semibold"
              >
                {availableExams.length}
              </Badge>
            </div>

            {availableExams.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <h3 className="font-semibold mb-2">You're all caught up!</h3>
                  <p className="text-muted-foreground text-sm">
                    There are no new exams assigned to you at the moment.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {availableExams.map((exam) => (
                  <Card
                    key={exam._id}
                    className="border-l-4 border-l-primary shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <CardHeader className="pb-2 pt-4 px-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <div className="flex gap-2 mb-2 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {exam.type}
                            </Badge>
                            <Badge className={getLevelColor(exam.level)}>
                              {exam.level === "all" ? "All Levels" : exam.level}
                            </Badge>
                          </div>
                          <CardTitle className="text-base font-semibold leading-tight line-clamp-2">
                            {exam.title}
                          </CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-3 px-4">
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <HelpCircle className="h-3.5 w-3.5" />
                          <span>{exam.numberOfQuestions} questions</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{exam.duration} minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Target className="h-3.5 w-3.5" />
                          <span className="capitalize">{exam.category}</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 px-4 pb-4">
                      <Button
                        className="w-full font-medium shadow-sm hover:shadow-md transition-all group"
                        size="sm"
                        onClick={() =>
                          navigate(`/student/exam/${exam._id}/take`)
                        }
                      >
                        Start Exam
                        <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Completed Exams Section */}
        {!loading && completedResults.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-lg md:text-xl font-semibold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                Completed Exams
              </h2>
              <Badge
                variant="outline"
                className="rounded-full px-3 py-1 font-semibold"
              >
                {completedResults.length}
              </Badge>
            </div>

            <div className="space-y-3">
              {completedResults.map((result) => {
                const exam = result.exam as any as Exam;
                const isPassing = result.percentage >= 60;
                const canViewResult = exam?.showResults !== false;

                return (
                  <Card
                    key={result._id}
                    className="overflow-hidden border transition-all hover:shadow-md"
                  >
                    <div className="flex flex-col sm:flex-row items-center p-4 gap-4">
                      <div
                        className={`shrink-0 h-12 w-12 rounded-full flex items-center justify-center ${
                          isPassing
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        <Award className="h-6 w-6" />
                      </div>

                      <div className="flex-1 min-w-0 text-center sm:text-left">
                        <h3 className="font-semibold text-base truncate">
                          {exam?.title || "Exam"}
                        </h3>
                        <p className="text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-2 mt-1">
                          <Clock className="h-3.5 w-3.5" />
                          Submitted:{" "}
                          {new Date(
                            result.submittedAt || result.updatedAt,
                          ).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-6 shrink-0">
                        {canViewResult ? (
                          <div className="text-center sm:text-right">
                            <p
                              className={`text-xl font-bold ${
                                isPassing
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {result.percentage}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {result.score} / {result.totalPoints} pts
                            </p>
                          </div>
                        ) : (
                          <div className="text-center sm:text-right">
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Lock className="h-3.5 w-3.5" />
                              Results pending
                            </p>
                          </div>
                        )}

                        {canViewResult ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                            onClick={() =>
                              navigate(`/student/exam/${result._id}/result`)
                            }
                          >
                            View Result
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                            disabled
                          >
                            <Lock className="h-3.5 w-3.5 mr-1" />
                            Locked
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
