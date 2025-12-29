import {
  LogOut,
  Clock,
  Calendar,
  ChevronRight,
  CheckCircle2,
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
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/contexts/AuthContext";

// Mock Data
const currentExams = [
  {
    id: 1,
    title: "Midterm Examination",
    type: "Midterm",
    duration: "90 mins",
    availability: "Available now",
    status: "Active",
  },
  {
    id: 2,
    title: "Chapter 4 Quiz",
    type: "Quiz",
    duration: "20 mins",
    availability: "Ends in 2 hours",
    status: "Active",
  },
];

const lastExams = [
  {
    id: 101,
    title: "Chapter 3 Quiz",
    date: "Oct 15, 2023",
    score: "18/20",
    status: "Completed",
  },
  {
    id: 102,
    title: "Chapter 2 Quiz",
    date: "Oct 01, 2023",
    score: "16/20",
    status: "Completed",
  },
  {
    id: 103,
    title: "Chapter 1 Quiz",
    date: "Sep 15, 2023",
    score: "20/20",
    status: "Completed",
  },
];

interface StudentDashboardProps {
  onStartExam: () => void;
  onViewResult: () => void;
}

export function StudentDashboard({
  onStartExam,
  onViewResult,
}: StudentDashboardProps) {
  const { logout, user } = useAuth();
  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header Section */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
        <div className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-6xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                Advanced Mathematics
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

      <main className="container mx-auto p-4 md:p-6 space-y-8 max-w-full lg:max-w-6xl">
        {/* Current Exams Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-semibold flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Current Exams
            </h2>
            <Badge
              variant="secondary"
              className="rounded-full px-3 py-1 font-semibold"
            >
              {currentExams.length} Active
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {currentExams.map((exam) => (
              <Card
                key={exam.id}
                className="border-l-4 border-l-primary shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-card"
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge
                        variant="outline"
                        className="mb-2 text-xs font-normal"
                      >
                        {exam.type}
                      </Badge>
                      <CardTitle className="text-base font-semibold leading-tight">
                        {exam.title}
                      </CardTitle>
                    </div>
                    <Badge className="bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/25 border-0">
                      {exam.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pb-3 px-4">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{exam.duration}</span>
                    </div>
                    <Separator orientation="vertical" className="h-3" />
                    <span className="text-xs font-medium text-orange-600 dark:text-orange-400">
                      {exam.availability}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 px-4 pb-4">
                  <Button
                    className="w-full font-medium shadow-sm hover:shadow-md transition-all"
                    size="sm"
                    onClick={onStartExam}
                  >
                    Start Exam
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        {/* Last Exams Section */}
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
            Last Exams
          </h2>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {lastExams.map((exam) => (
              <Card
                key={exam.id}
                className="bg-muted/30 border-muted shadow-sm hover:shadow-md hover:bg-muted/40 transition-all duration-200"
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{exam.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>{exam.date}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="text-sm md:text-base font-bold text-primary">
                      {exam.score}
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-7 text-xs px-3 hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={onViewResult}
                    >
                      View Result
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
