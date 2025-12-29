import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Award,
  Clock,
  Calendar,
} from "lucide-react";

// Mock exam result data
const examResult = {
  examTitle: "Chapter 3 Quiz",
  subject: "Advanced Mathematics",
  date: "Oct 15, 2023",
  duration: "20 mins",
  score: 18,
  totalQuestions: 20,
  percentage: 90,
  grade: "A",
  questions: [
    {
      id: 1,
      question: "What is the derivative of f(x) = x² + 3x + 2?",
      options: [
        { id: "a", text: "2x + 3", isCorrect: true },
        { id: "b", text: "x² + 3", isCorrect: false },
        { id: "c", text: "2x + 2", isCorrect: false },
        { id: "d", text: "x + 3", isCorrect: false },
      ],
      userAnswer: "a",
      correctAnswer: "a",
      isCorrect: true,
    },
    {
      id: 2,
      question: "Which of the following is a prime number?",
      options: [
        { id: "a", text: "15", isCorrect: false },
        { id: "b", text: "17", isCorrect: true },
        { id: "c", text: "21", isCorrect: false },
        { id: "d", text: "25", isCorrect: false },
      ],
      userAnswer: "b",
      correctAnswer: "b",
      isCorrect: true,
    },
    {
      id: 3,
      question: "What is the value of π (pi) to two decimal places?",
      options: [
        { id: "a", text: "3.12", isCorrect: false },
        { id: "b", text: "3.14", isCorrect: true },
        { id: "c", text: "3.16", isCorrect: false },
        { id: "d", text: "3.18", isCorrect: false },
      ],
      userAnswer: "a",
      correctAnswer: "b",
      isCorrect: false,
    },
    {
      id: 4,
      question: "Solve for x: 2x + 5 = 15",
      options: [
        { id: "a", text: "x = 3", isCorrect: false },
        { id: "b", text: "x = 5", isCorrect: true },
        { id: "c", text: "x = 7", isCorrect: false },
        { id: "d", text: "x = 10", isCorrect: false },
      ],
      userAnswer: "b",
      correctAnswer: "b",
      isCorrect: true,
    },
  ],
};

interface ExamResultViewProps {
  onBack: () => void;
}

export function ExamResultView({ onBack }: ExamResultViewProps) {
  const correctAnswers = examResult.questions.filter((q) => q.isCorrect).length;
  const incorrectAnswers = examResult.totalQuestions - correctAnswers;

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
              {examResult.examTitle}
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
                <div className="flex items-center gap-2 justify-center md:justify-start text-sm text-muted-foreground mb-2">
                  <Calendar className="h-4 w-4" />
                  <span>{examResult.date}</span>
                  <span className="mx-2">•</span>
                  <Clock className="h-4 w-4" />
                  <span>{examResult.duration}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">
                  {examResult.score}/{examResult.totalQuestions}
                </h2>
                <p className="text-lg text-muted-foreground">
                  {examResult.percentage}% Score
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-primary/20 flex items-center justify-center border-4 border-primary">
                  <div className="text-center">
                    <Award className="h-8 w-8 md:h-12 md:w-12 mx-auto text-primary mb-1" />
                    <p className="text-2xl md:text-3xl font-bold text-primary">
                      {examResult.grade}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className="text-sm px-4 py-1 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {examResult.percentage >= 90
                    ? "Excellent!"
                    : examResult.percentage >= 70
                    ? "Good Job!"
                    : "Keep Practicing"}
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-primary">
                  {examResult.totalQuestions}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Total Questions
                </p>
              </div>
              <div className="text-center p-4 rounded-lg bg-green-500/10">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {correctAnswers}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Correct</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-red-500/10">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  {incorrectAnswers}
                </p>
                <p className="text-xs text-muted-foreground mt-1">Incorrect</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-2xl font-bold text-primary">
                  {examResult.percentage}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">Accuracy</p>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-muted-foreground">
                  {correctAnswers} of {examResult.totalQuestions}
                </span>
              </div>
              <Progress value={examResult.percentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        <Separator />

        {/* Questions Review */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            Answer Review
          </h3>

          {examResult.questions.map((question, index) => (
            <Card
              key={question.id}
              className={`border-l-4 ${
                question.isCorrect
                  ? "border-l-green-500 bg-green-500/5"
                  : "border-l-red-500 bg-red-500/5"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="font-normal">
                        Question {index + 1}
                      </Badge>
                      {question.isCorrect ? (
                        <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 border-0">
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
                    <CardTitle className="text-base md:text-lg leading-relaxed">
                      {question.question}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-2">
                {question.options.map((option) => {
                  const isUserAnswer = question.userAnswer === option.id;
                  const isCorrectOption = option.isCorrect;

                  let bgColor = "bg-muted/30";
                  let borderColor = "border-border";
                  let textColor = "text-foreground";

                  if (isCorrectOption) {
                    bgColor = "bg-green-500/10";
                    borderColor = "border-green-500";
                    textColor = "text-green-700 dark:text-green-400";
                  } else if (isUserAnswer && !isCorrectOption) {
                    bgColor = "bg-red-500/10";
                    borderColor = "border-red-500";
                    textColor = "text-red-700 dark:text-red-400";
                  }

                  return (
                    <div
                      key={option.id}
                      className={`p-3 md:p-4 rounded-lg border-2 ${borderColor} ${bgColor} transition-colors`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center font-semibold text-sm ${
                            isCorrectOption
                              ? "border-green-500 bg-green-500 text-white"
                              : isUserAnswer
                              ? "border-red-500 bg-red-500 text-white"
                              : "border-muted-foreground/30"
                          }`}
                        >
                          {option.id.toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm md:text-base ${textColor}`}>
                            {option.text}
                          </p>
                          {isCorrectOption && (
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">
                              ✓ Correct Answer
                            </p>
                          )}
                          {isUserAnswer && !isCorrectOption && (
                            <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                              ✗ Your Answer
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button
            onClick={onBack}
            variant="outline"
            className="flex-1 sm:flex-none"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <Button className="flex-1 sm:flex-none sm:ml-auto">
            Retake Exam
          </Button>
        </div>
      </main>
    </div>
  );
}
