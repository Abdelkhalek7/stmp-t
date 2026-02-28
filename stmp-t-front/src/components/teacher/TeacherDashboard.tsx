import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { useDashboardStats } from "@/hooks";
import { WorkspaceSelector } from "./WorkspaceSelector";
import { OverviewStats } from "./OverviewStats";
import { ExamPerformance } from "./ExamPerformance";
import { WeaknessAnalysis } from "./WeaknessAnalysis";
import { PerformanceDistribution } from "./PerformanceDistribution";
import { RecentActivity } from "./RecentActivity";
import { QuickActions } from "./QuickActions";
import { ExamCreation } from "./ExamCreation";
import { ExamList } from "./ExamList";
import { MyStudents } from "./MyStudents";

type TeacherView = "dashboard" | "create-exam" | "view-exams" | "my-students";

export function TeacherDashboard() {
  const { logout, user } = useAuth();
  const { label, workspace } = useWorkspace();
  const [currentView, setCurrentView] = useState<TeacherView>("dashboard");
  const { data: dashboardData, loading: dashboardLoading } = useDashboardStats(workspace.year, workspace.term);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  // Shared header component
  const Header = ({ subtitle }: { subtitle?: string }) => (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 shadow-sm">
      <div className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary">
                English Course
              </h1>
              <span className="text-muted-foreground text-lg hidden md:inline">·</span>
              <span className="text-sm md:text-base font-medium text-muted-foreground hidden md:inline">
                {label}
              </span>
            </div>
            <p className="text-sm md:text-base text-muted-foreground">
              {subtitle
                ? subtitle
                : `${getGreeting()}, ${user?.name} 👋`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <WorkspaceSelector />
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
  );

  // Render Exam Creation view
  if (currentView === "create-exam") {
    return (
      <div className="min-h-screen bg-background pb-8">
        <Header subtitle="Create a new exam" />
        <main className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
          <ExamCreation onBack={() => setCurrentView("dashboard")} />
        </main>
      </div>
    );
  }

  // Render Exam List view
  if (currentView === "view-exams") {
    return (
      <div className="min-h-screen bg-background pb-8">
        <Header subtitle="Manage your exams" />
        <main className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
          <ExamList onBack={() => setCurrentView("dashboard")} />
        </main>
      </div>
    );
  }

  // Render My Students view
  if (currentView === "my-students") {
    return (
      <div className="min-h-screen bg-background pb-8">
        <Header subtitle="My Students" />
        <main className="container mx-auto p-4 md:p-6 max-w-full lg:max-w-7xl">
          <MyStudents onBack={() => setCurrentView("dashboard")} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      <Header />

      <main className="container mx-auto p-4 md:p-6 space-y-6 md:space-y-8 max-w-full lg:max-w-7xl">
        {/* Quick Actions */}
        <QuickActions
          onCreateExam={() => setCurrentView("create-exam")}
          onManageExams={() => setCurrentView("view-exams")}
          onViewStudents={() => setCurrentView("my-students")}
        />

        {/* Overview Statistics */}
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold">📊 Overview</h2>
          <OverviewStats data={dashboardData?.overview} loading={dashboardLoading} />
        </section>

        <Separator />

        {/* Two Column Layout for Desktop */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Performance Distribution */}
          <PerformanceDistribution
            data={dashboardData?.performanceDistribution}
            loading={dashboardLoading}
          />

          {/* Weakness Analysis */}
          <WeaknessAnalysis
            data={dashboardData?.weaknessAnalysis}
            loading={dashboardLoading}
          />
        </div>

        <Separator />

        {/* Exam Performance */}
        <ExamPerformance
          data={dashboardData?.examPerformance}
          loading={dashboardLoading}
        />

        <Separator />

        {/* Recent Activity */}
        <section className="space-y-4">
          <h2 className="text-lg md:text-xl font-semibold">
            🕐 Recent Activity
          </h2>
          <RecentActivity
            data={dashboardData?.recentSubmissions}
            loading={dashboardLoading}
          />
        </section>
      </main>
    </div>
  );
}
