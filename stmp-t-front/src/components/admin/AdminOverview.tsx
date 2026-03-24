import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  HelpCircle,
  TrendingUp,
  Activity,
  Shield,
  Loader2,
  AlertCircle,
  Smartphone,
  EyeOff,
} from "lucide-react";
import { useUsers } from "@/hooks/useUsers";
import { useCourses } from "@/hooks/useCourses";
import { useQuestions, useExams } from "@/hooks";
import { settingsService } from "@/services";
import { Button } from "@/components/ui/button";

export function AdminOverview() {
  const { users, loading: usersLoading, error: usersError, stats: userStats } = useUsers();
  const { courses, loading: coursesLoading, error: coursesError } = useCourses();
  const { questions, loading: questionsLoading } = useQuestions();
  const { exams, loading: examsLoading } = useExams();

  const [deviceBindingEnabled, setDeviceBindingEnabled] = useState(false);
  const [antiCheatEnabled, setAntiCheatEnabled] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);

  useEffect(() => {
    settingsService.getGlobalSettings()
      .then((data) => {
        setDeviceBindingEnabled(data.requireDeviceBinding);
        setAntiCheatEnabled(data.requireAntiCheat);
      })
      .catch((err) => console.error("Failed to load settings", err))
      .finally(() => setSettingsLoading(false));
  }, []);

  const loading = usersLoading || coursesLoading || questionsLoading || examsLoading || settingsLoading;
  const error = usersError || coursesError;

  const handleToggleBinding = async () => {
    const newValue = !deviceBindingEnabled;
    setDeviceBindingEnabled(newValue);
    try {
      await settingsService.updateGlobalSettings({ requireDeviceBinding: newValue });
    } catch (err) {
      console.error(err);
      setDeviceBindingEnabled(!newValue);
    }
  };

  const handleToggleAntiCheat = async () => {
    const newValue = !antiCheatEnabled;
    setAntiCheatEnabled(newValue);
    try {
      await settingsService.updateGlobalSettings({ requireAntiCheat: newValue });
    } catch (err) {
      console.error(err);
      setAntiCheatEnabled(!newValue);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  const stats = [
    {
      label: "Total Users",
      value: userStats.total.toLocaleString(),
      change: `${userStats.active} active`,
      icon: Users,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Students",
      value: userStats.students.toLocaleString(),
      change: `${Math.round((userStats.students / Math.max(userStats.total, 1)) * 100)}%`,
      icon: GraduationCap,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    },
    {
      label: "Teachers",
      value: userStats.teachers.toLocaleString(),
      change: `${Math.round((userStats.teachers / Math.max(userStats.total, 1)) * 100)}%`,
      icon: BookOpen,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      label: "Admins",
      value: userStats.admins.toLocaleString(),
      change: "System",
      icon: Shield,
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-100 dark:bg-red-900/30",
    },
    {
      label: "Courses",
      value: courses.length.toLocaleString(),
      change: "Active",
      icon: FileText,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
    },
    {
      label: "Total Questions",
      value: questions.length.toLocaleString(),
      change: "In Bank",
      icon: HelpCircle,
      color: "text-pink-600 dark:text-pink-400",
      bgColor: "bg-pink-100 dark:bg-pink-900/30",
    },
    {
      label: "Exams Created",
      value: exams.length.toLocaleString(),
      change: `${exams.filter((e) => e.status === "active").length} active`,
      icon: TrendingUp,
      color: "text-cyan-600 dark:text-cyan-400",
      bgColor: "bg-cyan-100 dark:bg-cyan-900/30",
    },
    {
      label: "Active Sessions",
      value: "0",
      change: "Live",
      icon: Activity,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      isLive: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold mb-2">
          Dashboard Overview
        </h2>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening in your platform.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 border-0"
          >
            <CardContent className="p-4 md:p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-xl ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    stat.isLive
                      ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 animate-pulse"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl md:text-3xl font-bold tracking-tight">
                {stat.value}
              </p>
              <p className="text-xs md:text-sm text-muted-foreground mt-1">
                {stat.label}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Security & Global Settings */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-3 border-b border-border/50">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-indigo-500" />
            Global Security Policies
          </CardTitle>
          <CardDescription>
            Manage instance-wide security rules and anti-cheat mechanisms.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                <Smartphone className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h4 className="font-semibold text-base mb-1">Strict Device Binding</h4>
                <p className="text-sm text-muted-foreground w-4/5">
                  When enabled, students will be permanently locked to the specific hardware / browser they use for their first login. Any login attempts from new devices or browsers will be strictly rejected.
                </p>
              </div>
            </div>
            
            <Button 
              onClick={handleToggleBinding}
              variant={deviceBindingEnabled ? "default" : "outline"}
              className={`shrink-0 min-w-36 transition-all ${
                deviceBindingEnabled 
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
                  : "text-muted-foreground border-dashed"
              }`}
            >
              {deviceBindingEnabled ? (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Enforced Enabled
                </>
              ) : (
                "Disabled"
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 mt-4 bg-muted/30 rounded-lg border border-border/50">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 rounded-xl">
                <EyeOff className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              </div>
              <div>
                <h4 className="font-semibold text-base mb-1">Aggressive Anti-Cheating Mode</h4>
                <p className="text-sm text-muted-foreground w-4/5">
                  When enabled, actively blocks students from copying, pasting, or right-clicking during exams. Intercepts screenshot attempts and instantly obscures the viewport if the tab loses focus.
                </p>
              </div>
            </div>
            
            <Button 
              onClick={handleToggleAntiCheat}
              variant={antiCheatEnabled ? "default" : "outline"}
              className={`shrink-0 min-w-36 transition-all ${
                antiCheatEnabled 
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
                  : "text-muted-foreground border-dashed"
              }`}
            >
              {antiCheatEnabled ? (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Enforced Enabled
                </>
              ) : (
                "Disabled"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Section */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Recent Users</h3>
            {users.slice(0, 5).map((user) => (
              <div
                key={user._id}
                className="flex items-center gap-3 py-2 border-b last:border-0"
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    user.role === "admin"
                      ? "bg-red-100 dark:bg-red-900/30"
                      : user.role === "teacher"
                      ? "bg-purple-100 dark:bg-purple-900/30"
                      : "bg-blue-100 dark:bg-blue-900/30"
                  }`}
                >
                  {user.role === "admin" ? (
                    <Shield className="h-4 w-4 text-red-600 dark:text-red-400" />
                  ) : user.role === "teacher" ? (
                    <BookOpen className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  ) : (
                    <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground capitalize">
                  {user.role}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Recent Exams</h3>
            {exams.slice(0, 5).map((exam) => (
              <div
                key={exam._id}
                className="flex items-center gap-3 py-2 border-b last:border-0"
              >
                <div className="h-8 w-8 rounded-full bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{exam.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {exam.numberOfQuestions} questions • {exam.duration} mins
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    exam.status === "active"
                      ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                      : exam.status === "draft"
                      ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400"
                  }`}
                >
                  {exam.status}
                </span>
              </div>
            ))}
            {exams.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No exams created yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
