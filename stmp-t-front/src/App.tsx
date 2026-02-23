import { useState } from "react";
import { StudentDashboard } from "./components/StudentDashboard";
import { TeacherDashboard } from "./components/teacher";
import { AdminDashboard } from "./components/admin";
import { Login } from "./components/Login";
import { ExamTakingScreen } from "./components/ExamTakingScreen";
import { ExamResultView } from "./components/ExamResultView";
import { ThemeProvider } from "./components/theme-provider";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { WorkspaceProvider } from "./contexts/WorkspaceContext";

type View = "dashboard" | "exam" | "result";

function AppContent() {
  const { isAuthenticated, user } = useAuth();
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);

  if (!isAuthenticated) {
    return <Login />;
  }

  // Admin view
  if (user?.role === "admin") {
    return <AdminDashboard />;
  }

  // Teacher view
  if (user?.role === "teacher") {
    return <TeacherDashboard />;
  }

  // Student views
  if (currentView === "exam" && selectedExamId) {
    return (
      <ExamTakingScreen
        examId={selectedExamId}
        onFinish={() => {
          setCurrentView("dashboard");
          setSelectedExamId(null);
        }}
      />
    );
  }

  if (currentView === "result") {
    return <ExamResultView onBack={() => setCurrentView("dashboard")} />;
  }

  return (
    <StudentDashboard
      onStartExam={(examId: string) => {
        setSelectedExamId(examId);
        setCurrentView("exam");
      }}
      onViewResult={() => setCurrentView("result")}
    />
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="eduportal-theme">
      <AuthProvider>
        <WorkspaceProvider>
          <AppContent />
        </WorkspaceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
