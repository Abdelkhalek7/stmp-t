import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Award,
  Clock,
  Calendar,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { examResultsService } from "@/services";
import type { ExamResult, Exam } from "@/types";

import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ExamResultView() {
  const { id } = useParams<{ id: string }>();
  const resultId = id as string;
  const navigate = useNavigate();
  const { user } = useAuth();

  const isTeacherView = user?.role === "teacher";
  const onBack = () => navigate(-1);

  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await examResultsService.getById(resultId);
        setResult(data);
      } catch (err: any) {
        setError(
          err?.response?.data?.message || err?.message || "Failed to load exam results"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [resultId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading your results...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-background p-6 flex flex-col items-center justify-center">
        <Alert variant="destructive" className="max-w-md w-full mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || "Result not found"}</AlertDescription>
        </Alert>
        <Button onClick={onBack} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  // Type guard cast because the backend populates exam data
  const exam = result.exam as unknown as Exam;
  const questions = exam?.questions || [];

  const correctAnswers = result.answers.filter((a) => a.isCorrect).length;
  const incorrectAnswers = result.answers.length - correctAnswers;
  const unansweredCount = questions.length - result.answers.length;

  const getGradeBadge = () => {
    if (result.percentage >= 90) return { label: "Excellent!", grade: "A" };
    if (result.percentage >= 80) return { label: "Great Job!", grade: "B" };
    if (result.percentage >= 70) return { label: "Good", grade: "C" };
    if (result.percentage >= 60) return { label: "Passed", grade: "D" };
    return { label: "Keep Practicing", grade: "F" };
  };

  const badgeInfo = getGradeBadge();

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
        <div className="container mx-auto p-4 max-w-full md:max-w-4xl">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 -ml-2 hover:bg-muted/50"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Exam Results
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              {exam?.title || "Unknown Exam"}
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-6 space-y-6 max-w-full md:max-w-4xl">
        {/* Score Summary Card */}
        <Card className="border-2 border-primary/20 shadow-lg overflow-hidden">
          <div className="bg-linear-to-r from-primary/10 to-accent/10 p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
              <div className="text-center md:text-left">
                <div className="flex items-center gap-2 justify-center md:justify-start text-sm text-muted-foreground mb-4">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(result.submittedAt || result.updatedAt).toLocaleDateString()}
                  </span>
                  {exam?.duration && (
                    <>
                      <span className="mx-2">•</span>
                      <Clock className="h-4 w-4" />
                      <span>{exam.duration} mins max</span>
                    </>
                  )}
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-3">
                  {result.score} <span className="text-2xl md:text-3xl text-muted-foreground">/ {result.totalPoints}</span>
                </h2>
                <p className="text-lg md:text-xl text-primary font-semibold">
                  {result.percentage}% Score
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary shadow-inner">
                  <div className="text-center">
                    <Award className="h-8 w-8 md:h-12 md:w-12 mx-auto text-primary mb-1" />
                    <p className="text-3xl md:text-4xl font-black text-primary drop-shadow-sm">
                      {badgeInfo.grade}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className="text-sm md:text-base px-4 py-1.5 bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                >
                  {badgeInfo.label}
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-muted/50 border shadow-sm">
                <p className="text-2xl font-bold text-primary">
                  {questions.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Questions
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {correctAnswers}
                </p>
                <p className="text-xs text-emerald-700/70 dark:text-emerald-400/70 mt-1 font-medium">Correct</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-red-500/10 border border-red-500/20 shadow-sm">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {incorrectAnswers}
                </p>
                <p className="text-xs text-red-700/70 dark:text-red-400/70 mt-1 font-medium">Incorrect</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 shadow-sm">
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  {unansweredCount}
                </p>
                <p className="text-xs text-amber-700/70 dark:text-amber-400/70 mt-1 font-medium">Unanswered</p>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Accuracy</span>
                <span className="text-sm font-bold text-primary">
                  {result.percentage}%
                </span>
              </div>
              <Progress value={result.percentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Questions Review */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Detailed Review
            </h3>
          </div>

          <div className="space-y-4">
            {questions.map((question, index) => {
              // Find the student's answer for this question
              const studentAnswer = result.answers.find(
                (a) => a.questionIndex === index
              );
              const isCorrect = studentAnswer?.isCorrect || false;
              const hasAnswered = !!studentAnswer;

              const options = [
                { id: "a", text: question.optionA },
                { id: "b", text: question.optionB },
                { id: "c", text: question.optionC },
                { id: "d", text: question.optionD },
                ...(question.optionE ? [{ id: "e", text: question.optionE }] : []),
              ];

              return (
                <Card
                  key={index}
                  className={`border-l-4 shadow-sm overflow-hidden ${
                    !hasAnswered
                      ? "border-l-amber-500"
                      : isCorrect
                      ? "border-l-emerald-500"
                      : "border-l-red-500"
                  }`}
                >
                  <CardHeader className="bg-muted/10 pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="outline" className="font-normal bg-background">
                            Q {index + 1}
                          </Badge>
                          <Badge variant="outline" className="font-normal bg-background">
                            {question.points} {question.points === 1 ? 'pt' : 'pts'}
                          </Badge>
                          {!hasAnswered ? (
                            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-0">
                              Unanswered
                            </Badge>
                          ) : isCorrect ? (
                            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-0">
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Correct
                            </Badge>
                          ) : (
                            <Badge className="bg-red-500/15 text-red-700 dark:text-red-400 border-0">
                              <XCircle className="mr-1 h-3 w-3" />
                              Incorrect
                            </Badge>
                          )}
                        </div>
                        {isTeacherView && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {question.masterTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.masterTag}
                              </Badge>
                            )}
                            {question.mainTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.mainTag}
                              </Badge>
                            )}
                            {(
                              <Badge variant="outline" className="text-xs">
                                {question.preTag}
                              </Badge>
                            )}
                            {question.subTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.subTag}
                              </Badge>
                            )}
                            {question.level && (
                              <Badge className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                {question.level}
                              </Badge>
                            )}
                          </div>
                        )}
                        <CardTitle className="text-base md:text-lg leading-relaxed">
                          {question.text}
                        </CardTitle>
                      </div>
                      <div className="text-right text-sm font-bold shrink-0">
                        {studentAnswer?.pointsEarned || 0} / {question.points}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-3">
                    {options.map((option) => {
                      const normalizeAns = (ans: string) =>
                        (ans || "").replace(/[^a-zA-Z]/g, "").toLowerCase();

                      const isUserAnswer = studentAnswer
                        ? normalizeAns(studentAnswer.selectedAnswer).includes(option.id)
                        : false;
                      const isCorrectOption = normalizeAns(question.correctAnswer).includes(option.id);

                      let bgColor = "bg-muted/10";
                      let borderColor = "border-border/50";
                      let textColor = "text-foreground";
                      let icon = null;

                      if (isCorrectOption) {
                        bgColor = "bg-emerald-500/10";
                        borderColor = "border-emerald-500";
                        textColor = "text-emerald-700 dark:text-emerald-400 font-medium";
                        icon = <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
                      } else if (isUserAnswer && !isCorrectOption) {
                        bgColor = "bg-red-500/10";
                        borderColor = "border-red-500";
                        textColor = "text-red-700 dark:text-red-400 font-medium";
                        icon = <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
                      }

                      return (
                        <div
                          key={option.id}
                          className={`p-3 md:p-4 rounded-lg border-2 flex items-center justify-between gap-4 ${borderColor} ${bgColor} transition-colors`}
                        >
                          <div className="flex items-start gap-4 flex-1">
                            <div
                              className={`shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm shadow-sm ${
                                isCorrectOption
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : isUserAnswer
                                  ? "border-red-500 bg-red-500 text-white"
                                  : "border-muted-foreground/30 bg-background"
                              }`}
                            >
                              {option.id.toUpperCase()}
                            </div>
                            <div className="flex-1 pt-0.5">
                              <p className={`text-sm md:text-base ${textColor}`}>
                                {option.text}
                              </p>
                              {isCorrectOption && isUserAnswer && (
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                                  Your accurate answer
                                </p>
                              )}
                              {isCorrectOption && !isUserAnswer && (
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                                  Correct answer
                                </p>
                              )}
                              {isUserAnswer && !isCorrectOption && (
                                <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-semibold flex items-center gap-1">
                                  Your incorrect answer
                                </p>
                              )}
                            </div>
                          </div>
                          {icon && <div className="shrink-0">{icon}</div>}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-6 pb-12 text-center">
          <Button
            onClick={onBack}
            size="lg"
            className="w-full sm:w-auto min-w-[200px]"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Return to Dashboard
          </Button>
        </div>
      </main>
    </div>
  );
}
