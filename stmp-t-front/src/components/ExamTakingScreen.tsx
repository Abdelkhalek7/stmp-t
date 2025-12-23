import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

const examData = {
  title: "Midterm Examination - Advanced Mathematics",
  duration: 90,
  questions: [
    {
      id: 1,
      text: "What is the derivative of f(x) = x² + 3x + 2?",
      options: [
        { id: "a", text: "2x + 3" },
        { id: "b", text: "x² + 3" },
        { id: "c", text: "2x + 2" },
        { id: "d", text: "x + 3" },
      ],
    },
    {
      id: 2,
      text: "Which of the following is a prime number?",
      options: [
        { id: "a", text: "15" },
        { id: "b", text: "17" },
        { id: "c", text: "21" },
        { id: "d", text: "25" },
      ],
    },
  ],
};

interface ExamTakingScreenProps {
  onFinish: () => void;
}

export function ExamTakingScreen({ onFinish }: ExamTakingScreenProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, string>
  >({});
  const [timeRemaining, setTimeRemaining] = useState(examData.duration * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onFinish]);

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

  const handleNext = () => {
    if (currentQuestion < examData.questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const question = examData.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / examData.questions.length) * 100;
  const isLastQuestion = currentQuestion === examData.questions.length - 1;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-10 bg-card border-b shadow-sm">
        <div className="container mx-auto p-4 max-w-full md:max-w-4xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex-1">
              <h1 className="text-lg md:text-xl font-bold tracking-tight line-clamp-1">
                {examData.title}
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                Question {currentQuestion + 1} of {examData.questions.length}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive ml-2"
              onClick={onFinish}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Progress value={progress} className="h-2" />
            </div>
            <Badge
              variant={timeRemaining < 300 ? "destructive" : "secondary"}
              className="font-mono text-sm px-3 py-1"
            >
              {formatTime(timeRemaining)}
            </Badge>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-6 max-w-full md:max-w-4xl">
        <Card className="p-6 md:p-8 mb-6">
          <div className="space-y-6">
            <div>
              <Badge variant="outline" className="mb-4">
                Question {currentQuestion + 1}
              </Badge>
              <h2 className="text-xl md:text-2xl font-semibold leading-relaxed">
                {question.text}
              </h2>
            </div>
            <div className="space-y-3 mt-8">
              {question.options.map((option) => {
                const isSelected =
                  selectedAnswers[currentQuestion] === option.id;
                return (
                  <button
                    key={option.id}
                    onClick={() => handleSelectAnswer(option.id)}
                    className={`w-full p-4 md:p-6 text-left rounded-lg border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full border-2 flex items-center justify-center font-semibold ${
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30 bg-background"
                        }`}
                      >
                        {option.id.toUpperCase()}
                      </div>
                      <span className="text-base md:text-lg flex-1 pt-1">
                        {option.text}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="flex gap-3 justify-between sticky bottom-4">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex-1 md:flex-none"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          {isLastQuestion ? (
            <Button
              size="lg"
              onClick={onFinish}
              disabled={!selectedAnswers[currentQuestion]}
              className="flex-1 md:flex-none md:min-w-50"
            >
              Submit Exam
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleNext}
              disabled={!selectedAnswers[currentQuestion]}
              className="flex-1 md:flex-none"
            >
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
