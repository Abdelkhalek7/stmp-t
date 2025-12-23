import { useState } from "react";
import { StudentDashboard } from "./components/StudentDashboard";
import { Login } from "./components/Login";
import { ExamTakingScreen } from "./components/ExamTakingScreen";
import { ThemeProvider } from "./components/theme-provider";

type AppState = "login" | "dashboard" | "exam";

function App() {
  const [appState, setAppState] = useState<AppState>("login");

  const renderContent = () => {
    switch (appState) {
      case "login":
        return <Login onLogin={() => setAppState("dashboard")} />;
      case "dashboard":
        return (
          <StudentDashboard
            onLogout={() => setAppState("login")}
            onStartExam={() => setAppState("exam")}
          />
        );
      case "exam":
        return <ExamTakingScreen onFinish={() => setAppState("dashboard")} />;
      default:
        return <Login onLogin={() => setAppState("dashboard")} />;
    }
  };

  return (
    <ThemeProvider defaultTheme="system" storageKey="eduportal-theme">
      {renderContent()}
    </ThemeProvider>
  );
}

export default App;
