import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { X, ChevronLeft, ChevronRight, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { examsService, examResultsService } from "@/services";
import type { Exam, ExamResult } from "@/types";

import { useParams, useNavigate } from "react-router-dom";

export function ExamTakingScreen() {
  const { id } = useParams<{ id: string }>();
  const examId = id as string;
  const navigate = useNavigate();

  const onCancel = useCallback(() => navigate("/student"), [navigate]);
  const onFinish = useCallback(
    (result: ExamResult) => navigate(`/student/exam/${result._id}/result`),
    [navigate]
  );
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [startError, setStartError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, string>
  >({});
  const [timeRemaining, setTimeRemaining] = useState(0);

  // Load exam and start session
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        setStartError(null);

        // Fetch exam content (no correct answers)
        const examData = await examsService.getForTaking(examId);
        setExam(examData);
        setTimeRemaining(examData.duration * 60);

        // Start the exam session
        await examResultsService.startExam({ examId });
      } catch (err: any) {
        setStartError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to start exam. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [examId]);

  // Timer countdown
  const handleTimeUp = useCallback(async () => {
    if (!exam || isSubmitting) return;
    await handleSubmit(true);
  }, [exam, isSubmitting, selectedAnswers]);

  useEffect(() => {
    if (!exam || timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [exam]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleSelectAnswer = (answerId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion]: answerId,
    }));
  };

  const handleSubmit = async (forced = false) => {
    if (!exam || isSubmitting) return;

    if (!forced) {
      const unanswered = exam.questions.length - Object.keys(selectedAnswers).length;
      if (unanswered > 0) {
        setSubmitError(
          `You have ${unanswered} unanswered question(s). Please answer all questions before submitting.`
        );
        return;
      }
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const answers = Object.entries(selectedAnswers).map(
        ([idx, selected]) => ({
          questionIndex: parseInt(idx),
          selectedAnswer: selected,
        })
      );
      const result = await examResultsService.submitExam({ examId, answers });
      onFinish(result);
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || "Failed to submit exam. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  // ── Loading state ──────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Starting exam...</p>
        </div>
      </div>
    );
  }

  // ── Start error state ──────────────────────
  if (startError || !exam) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-lg font-semibold">Cannot Start Exam</h2>
          <p className="text-muted-foreground text-sm">
            {startError || "Exam not found"}
          </p>
          <Button onClick={onCancel} variant="outline" className="w-full">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const questions = exam.questions;
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const answeredCount = Object.keys(selectedAnswers).length;

  const options = [
    { id: "a", text: question.optionA },
    { id: "b", text: question.optionB },
    { id: "c", text: question.optionC },
    { id: "d", text: question.optionD },
    ...(question.optionE ? [{ id: "e", text: question.optionE }] : []),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b shadow-lg backdrop-blur-sm">
        <div className="container mx-auto p-4 md:p-6 max-w-full md:max-w-4xl lg:max-w-6xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-lg md:text-2xl font-bold tracking-tight line-clamp-1 text-primary">
                {exam.title}
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                Question {currentQuestion + 1} of {questions.length} ·{" "}
                {answeredCount} answered
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 ml-2 transition-all"
              onClick={onCancel}
              title="Exit exam"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <div className="flex-1">
              <Progress value={progress} className="h-2.5 md:h-3" />
            </div>
            <Badge
              variant={timeRemaining < 300 ? "destructive" : "secondary"}
              className="font-mono text-sm md:text-base px-3 md:px-4 py-1.5 shadow-md shrink-0"
            >
              {formatTime(timeRemaining)}
            </Badge>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-6 max-w-full md:max-w-4xl lg:max-w-6xl">
        {/* Question Card */}
        <Card className="p-6 md:p-10 mb-6 shadow-xl border-2 border-primary/10">
          <div className="space-y-8">
            <div>
              <Badge variant="outline" className="mb-4 text-sm">
                Question {currentQuestion + 1}
              </Badge>
              <h2 className="text-xl md:text-3xl font-semibold leading-relaxed">
                {question.text}
              </h2>
            </div>

            <div className="space-y-3 md:space-y-4">
              {options.map((option) => {
                const isSelected =
                  selectedAnswers[currentQuestion] === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => handleSelectAnswer(option.id)}
                    className={`w-full p-4 md:p-6 text-left rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-lg scale-[1.02]"
                        : "border-border hover:border-primary/50 hover:bg-muted/50 hover:shadow-md"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`shrink-0 w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-all ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30 bg-background"
                        }`}
                      >
                        {option.id.toUpperCase()}
                      </div>
                      <span className="text-base md:text-lg flex-1">
                        {option.text}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Question Navigator */}
        <div className="mb-6">
          <p className="text-xs text-muted-foreground mb-2">Jump to question:</p>
          <div className="flex flex-wrap gap-2">
            {questions.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentQuestion(idx)}
                className={`w-8 h-8 rounded-md text-xs font-medium transition-all ${
                  idx === currentQuestion
                    ? "bg-primary text-primary-foreground shadow"
                    : selectedAnswers[idx] !== undefined
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Submit error */}
        {submitError && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 justify-between sticky bottom-4">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setCurrentQuestion((p) => Math.max(0, p - 1))}
            disabled={currentQuestion === 0 || isSubmitting}
            className="flex-1 md:flex-none md:min-w-32 h-12 font-semibold shadow-lg"
          >
            <ChevronLeft className="mr-2 h-5 w-5" />
            Previous
          </Button>

          {currentQuestion < questions.length - 1 ? (
            <Button
              size="lg"
              onClick={() =>
                setCurrentQuestion((p) =>
                  Math.min(questions.length - 1, p + 1)
                )
              }
              disabled={isSubmitting}
              className="flex-1 md:flex-none md:min-w-32 h-12 font-semibold shadow-lg"
            >
              Next
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={() => handleSubmit()}
              disabled={isSubmitting}
              className="flex-1 md:flex-none md:min-w-40 h-12 font-bold shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Exam"
              )}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
