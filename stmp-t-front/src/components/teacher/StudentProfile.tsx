import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  GraduationCap,
  Mail,
  Loader2,
  AlertCircle,
  FileText,
  Clock,
  Award,
  BarChart,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { examResultsService } from "@/services";
import type { User, ExamResult, Exam } from "@/types";
import { ExamResultView } from "@/components/ExamResultView";

interface StudentProfileProps {
  student: User;
  onBack: () => void;
}

export function StudentProfile({ student, onBack }: StudentProfileProps) {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError(null);
        // Teacher fetching specific student's results
        const data = await examResultsService.getByStudent(student._id);
        setResults(data);
      } catch (err: any) {
        setError(
          err?.response?.data?.message || err?.message || "Failed to load student statistics"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [student._id]);

  // Compute stats
  const totalExams = results.length;
  const averageScore = totalExams > 0
    ? Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / totalExams)
    : 0;
  const passedExams = results.filter((r) => r.percentage >= 60).length;

  if (selectedResultId) {
    return (
      <ExamResultView
        resultId={selectedResultId}
        onBack={() => setSelectedResultId(null)}
        isTeacherView={true}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Button>
      </div>

      <Card className="border-0 shadow-lg overflow-hidden">
        <div className="bg-linear-to-r from-primary/10 to-accent/10 p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="h-24 w-24 md:h-32 md:w-32 rounded-full bg-primary/20 flex flex-col items-center justify-center shrink-0 border-4 border-background shadow-md">
            <GraduationCap className="h-10 w-10 md:h-12 md:w-12 text-primary" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
              {student.name}
            </h2>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                {student.email}
              </span>
              <span className="hidden sm:inline">•</span>
              <Badge variant="secondary" className="capitalize px-3">
                {student.role}
              </Badge>
            </div>
          </div>
        </div>

        <CardContent className="p-6 md:p-8">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-0 shadow-md bg-muted/30">
              <CardContent className="p-6 text-center">
                <FileText className="h-8 w-8 mx-auto text-primary mb-3" />
                <p className="text-3xl font-bold">{totalExams}</p>
                <p className="text-sm text-muted-foreground mt-1">Exams Taken</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md bg-muted/30">
              <CardContent className="p-6 text-center">
                <BarChart className="h-8 w-8 mx-auto text-primary mb-3" />
                <p className="text-3xl font-bold">{averageScore}%</p>
                <p className="text-sm text-muted-foreground mt-1">Average Score</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-md bg-muted/30">
              <CardContent className="p-6 text-center">
                <Award className="h-8 w-8 mx-auto text-primary mb-3" />
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  {passedExams} <span className="text-lg text-muted-foreground">/ {totalExams}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-1">Exams Passed</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Exam Results List */}
      <h3 className="text-xl font-bold mt-8 mb-4 flex items-center gap-2">
        <FileText className="h-5 w-5 text-primary" />
        Exam History
      </h3>

      {loading ? (
        <div className="flex items-center justify-center h-48 bg-muted/10 rounded-xl border">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : results.length === 0 ? (
        <Card className="border-0 shadow-md bg-muted/20">
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
            <p className="text-muted-foreground">
              This student hasn't completed any exams yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {results.map((result) => {
            const exam = result.exam as any as Exam;
            const isPassing = result.percentage >= 60;

            return (
              <Card
                key={result._id}
                className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedResultId(result._id)}
              >
                <div className="flex flex-col sm:flex-row items-center p-4 md:p-5 gap-4">
                  <div
                    className={`shrink-0 h-10 w-10 md:h-12 md:w-12 rounded-full flex items-center justify-center ${
                      isPassing
                        ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                        : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                    }`}
                  >
                    {isPassing ? (
                      <CheckCircle2 className="h-5 w-5 md:h-6 md:w-6" />
                    ) : (
                      <XCircle className="h-5 w-5 md:h-6 md:w-6" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <h4 className="font-semibold text-base md:text-lg truncate">
                      {exam?.title || "Unknown Exam"}
                    </h4>
                    <div className="flex items-center justify-center sm:justify-start gap-3 mt-1 text-xs md:text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(result.submittedAt || result.updatedAt).toLocaleDateString()}
                      </span>
                      {exam?.category && (
                        <>
                          <span className="hidden sm:inline">•</span>
                          <span className="capitalize">{exam.category}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-center sm:text-right w-32 border-t sm:border-t-0 sm:border-l pt-3 sm:pt-0 sm:pl-4 mt-2 sm:mt-0">
                    <p className={`text-xl md:text-2xl font-bold ${
                      isPassing ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                    }`}>
                      {result.percentage}%
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      {result.score} / {result.totalPoints} pts
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
