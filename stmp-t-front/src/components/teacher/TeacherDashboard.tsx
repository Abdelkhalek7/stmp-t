import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/contexts/AuthContext";
import { OverviewStats } from "./OverviewStats";
import { ExamPerformance } from "./ExamPerformance";
import { WeaknessAnalysis } from "./WeaknessAnalysis";
import { PerformanceDistribution } from "./PerformanceDistribution";
import { RecentActivity } from "./RecentActivity";
import { QuickActions } from "./QuickActions";
import { ExamCreation } from "./ExamCreation";

type TeacherView = "dashboard" | "create-exam";

export function TeacherDashboard() {
  const { logout, user } = useAuth();
  const [currentView, setCurrentView] = useState<TeacherView>("dashboard");

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  // Render Exam Creation view
  if (currentView === "create-exam") {
    return (
      <div className="min-h-screen bg-background pb-8">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
          <div className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary">
                  English Course
                </h1>
                <p className="text-sm md:text-base text-muted-foreground">
                  Create a new exam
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
                </Button>
              </div>
            </div>
          </div>
        </header>
        <main className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
          <ExamCreation onBack={() => setCurrentView("dashboard")} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header Section */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
        <div className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary">
                  English Course
                </h1>
              </div>
              <p className="text-sm md:text-base text-muted-foreground">
                {getGreeting()}, {user?.name} 👋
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

      <main className="container mx-auto p-4 md:p-6 space-y-6 md:space-y-8 max-w-full lg:max-w-7xl">
        {/* Quick Actions */}
        <QuickActions onCreateExam={() => setCurrentView("create-exam")} />

        {/* Overview Statistics */}
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold">📊 Overview</h2>
          <OverviewStats />
        </section>

        <Separator />

        {/* Two Column Layout for Desktop */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Performance Distribution */}
          <PerformanceDistribution />

          {/* Weakness Analysis */}
          <WeaknessAnalysis />
        </div>

        <Separator />

        {/* Exam Performance */}
        <ExamPerformance />

        <Separator />

        {/* Recent Activity */}
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold">
            🕐 Recent Activity
          </h2>
          <RecentActivity />
        </section>
      </main>
    </div>
  );
}
