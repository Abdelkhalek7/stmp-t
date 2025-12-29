import { useState } from "react";
import { StudentDashboard } from "./components/StudentDashboard";
import { TeacherDashboard } from "./components/teacher";
import { AdminDashboard } from "./components/admin";
import { Login } from "./components/Login";
import { ExamTakingScreen } from "./components/ExamTakingScreen";
import { ExamResultView } from "./components/ExamResultView";
import { ThemeProvider } from "./components/theme-provider";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

type View = "dashboard" | "exam" | "result";

function AppContent() {
  const { isAuthenticated, user } = useAuth();
  const [currentView, setCurrentView] = useState<View>("dashboard");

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
  if (currentView === "exam") {
    return <ExamTakingScreen onFinish={() => setCurrentView("dashboard")} />;
  }

  if (currentView === "result") {
    return <ExamResultView onBack={() => setCurrentView("dashboard")} />;
  }

  return (
    <StudentDashboard
      onStartExam={() => setCurrentView("exam")}
      onViewResult={() => setCurrentView("result")}
    />
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="eduportal-theme">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
