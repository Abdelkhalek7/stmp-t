import { useState } from "react";
import { StudentDashboard } from "./components/StudentDashboard";
import { Login } from "./components/Login";
import { ExamTakingScreen } from "./components/ExamTakingScreen";
import { ThemeProvider } from "./components/theme-provider";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

type View = "dashboard" | "exam";

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState<View>("dashboard");

  if (!isAuthenticated) {
    return <Login />;
  }

  if (currentView === "exam") {
    return <ExamTakingScreen onFinish={() => setCurrentView("dashboard")} />;
  }

  return <StudentDashboard onStartExam={() => setCurrentView("exam")} />;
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
