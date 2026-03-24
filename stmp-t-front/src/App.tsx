import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { StudentDashboard } from "./components/StudentDashboard";
import { TeacherDashboard } from "./components/teacher";
import { AdminDashboard } from "./components/admin";
import { StudentLogin } from "./components/StudentLogin";
import { StudentRegister } from "./components/StudentRegister";
import { ExamTakingScreen } from "./components/ExamTakingScreen";
import { ExamResultView } from "./components/ExamResultView";
import { ThemeProvider } from "./components/theme-provider";
import { AuthProvider } from "./contexts/AuthContext";
import { WorkspaceProvider } from "./contexts/WorkspaceContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<StudentLogin />} />
      <Route path="/register" element={<StudentRegister />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Route>

      {/* Teacher Routes */}
      <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
        <Route path="/teacher/*" element={<TeacherDashboard />} />
        <Route path="/teacher/result/:id" element={<ExamResultView />} />
      </Route>

      {/* Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route path="/student/*" element={<StudentDashboard />} />
        {/* We can place the taking and result views here, or they can be nested inside StudentDashboard */}
        <Route path="/student/exam/:id/take" element={<ExamTakingScreen />} />
        <Route path="/student/exam/:id/result" element={<ExamResultView />} />
      </Route>

      {/* Default Fallback */}
      <Route path="/" element={<ProtectedRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="eduportal-theme">
      <BrowserRouter>
        <AuthProvider>
          <WorkspaceProvider>
            <AppRoutes />
          </WorkspaceProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
