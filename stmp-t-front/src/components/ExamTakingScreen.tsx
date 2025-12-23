import { useState, useEffect, useCallback } from "react";
import { Clock, ChevronRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

// Mock Exam Data
const mockExam = {
  id: 1,
  title: "Midterm Examination",
  durationMinutes: 90,
  questions: [
    {
      id: 1,
      text: "What is the derivative of f(x) = x²?",
      options: [
        { id: "a", text: "x" },
        { id: "b", text: "2x" },
        { id: "c", text: "2" },
        { id: "d", text: "x²" },
      ],
    },
    {
      id: 2,
      text: "Which of the following is a prime number?",
      options: [
        { id: "a", text: "4" },
        { id: "b", text: "9" },
        { id: "c", text: "11" },
        { id: "d", text: "15" },
      ],
    },
    {
      id: 3,
      text: "Solve for x: 2x + 5 = 15",
      options: [
        { id: "a", text: "5" },
        { id: "b", text: "10" },
        { id: "c", text: "2.5" },
        { id: "d", text: "7.5" },
      ],
    },
    {
      id: 4,
      text: "What is the value of π (pi) to two decimal places?",
      options: [
        { id: "a", text: "3.12" },
        { id: "b", text: "3.14" },
        { id: "c", text: "3.16" },
        { id: "d", text: "3.18" },
      ],
    },
  ],
};

interface ExamTakingScreenProps {
  onFinish: () => void;
}

export function ExamTakingScreen({ onFinish }: ExamTakingScreenProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, string>
  >({});
  const [timeLeft, setTimeLeft] = useState(mockExam.durationMinutes * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = mockExam.questions[currentQuestionIndex];
  const progress =
    ((currentQuestionIndex + 1) / mockExam.questions.length) * 100;

  const handleFinish = useCallback(() => {
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      onFinish();
    }, 1500);
  }, [onFinish]);

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [handleFinish]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? `${h}:` : ""}${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  };

  const handleOptionSelect = (optionId: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < mockExam.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  if (isSubmitting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <h2 className="text-xl font-semibold">Submitting your exam...</h2>
        <p className="text-muted-foreground">
          Please wait while we save your answers.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header - Fixed */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b shadow-sm">
        <div className="container max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h1 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                {mockExam.title}
              </h1>
              <div className="flex items-center gap-2 text-xl font-bold font-mono text-primary">
                <Clock className="h-5 w-5" />
                {formatTime(timeLeft)}
              </div>
            </div>
            <Badge
              variant={timeLeft < 300 ? "destructive" : "outline"}
              className="animate-pulse"
            >
              {timeLeft < 300 ? "Ending Soon" : "In Progress"}
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                Question {currentQuestionIndex + 1} of{" "}
                {mockExam.questions.length}
              </span>
              <span>{Math.round(progress)}% completed</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </header>

      {/* Main Content - Scrollable */}
      <main className="flex-1 container max-w-3xl mx-auto p-4 pb-24">
        <Card className="border-none shadow-none bg-transparent">
          <CardHeader className="px-0 pt-4">
            <h2 className="text-xl sm:text-2xl font-semibold leading-relaxed">
              {currentQuestion.text}
            </h2>
          </CardHeader>
          <CardContent className="px-0 space-y-3">
            {currentQuestion.options.map((option) => {
              const isSelected =
                selectedAnswers[currentQuestion.id] === option.id;
              return (
                <Button
                  key={option.id}
                  variant={isSelected ? "default" : "outline"}
                  className={`w-full justify-start h-auto py-4 px-5 text-left text-base whitespace-normal transition-all ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover:border-primary/50 hover:bg-accent"
                  }`}
                  onClick={() => handleOptionSelect(option.id)}
                >
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full border mr-4 shrink-0 ${
                      isSelected
                        ? "bg-background text-primary border-background font-bold"
                        : "border-muted-foreground/30 text-muted-foreground"
                    }`}
                  >
                    {option.id.toUpperCase()}
                  </div>
                  <span className={isSelected ? "font-medium" : ""}>
                    {option.text}
                  </span>
                  {isSelected && <CheckCircle2 className="ml-auto h-5 w-5" />}
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </main>

      {/* Footer - Fixed */}
      <footer className="fixed bottom-0 left-0 right-0 bg-background border-t p-4">
        <div className="container max-w-3xl mx-auto flex justify-between items-center gap-4">
          <Button
            variant="ghost"
            disabled={currentQuestionIndex === 0}
            onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
          >
            Previous
          </Button>

          <Button
            className="w-full sm:w-auto min-w-[140px]"
            size="lg"
            onClick={handleNext}
            disabled={!selectedAnswers[currentQuestion.id]}
          >
            {currentQuestionIndex === mockExam.questions.length - 1
              ? "Submit Exam"
              : "Next Question"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
