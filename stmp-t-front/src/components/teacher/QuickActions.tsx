import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  AlertTriangle,
  BarChart2,
  FileText,
  Users,
  Settings,
} from "lucide-react";

interface QuickActionsProps {
  onCreateExam?: () => void;
  onManageExams?: () => void;
  onViewStudents?: () => void;
}

const actions = [
  {
    id: "create-exam",
    label: "Create New Exam",
    description: "Design a new test or quiz",
    icon: PlusCircle,
    variant: "default" as const,
    primary: true,
  },
  {
    id: "review-weak",
    label: "Review Weak Topics",
    description: "Address student struggles",
    icon: AlertTriangle,
    variant: "outline" as const,
    primary: false,
  },
  {
    id: "view-stats",
    label: "View All Statistics",
    description: "Detailed analytics & reports",
    icon: BarChart2,
    variant: "outline" as const,
    primary: false,
  },
  {
    id: "manage-exams",
    label: "Manage Exams",
    description: "Edit or schedule exams",
    icon: FileText,
    variant: "outline" as const,
    primary: false,
  },
  {
    id: "student-roster",
    label: "Student Roster",
    description: "View all enrolled students",
    icon: Users,
    variant: "outline" as const,
    primary: false,
  },
  {
    id: "settings",
    label: "Settings",
    description: "Course & notification settings",
    icon: Settings,
    variant: "outline" as const,
    primary: false,
  },
];

export function QuickActions({
  onCreateExam,
  onManageExams,
  onViewStudents,
}: QuickActionsProps) {
  const handleClick = (actionId: string) => {
    if (actionId === "create-exam" && onCreateExam) {
      onCreateExam();
    }
    if (actionId === "manage-exams" && onManageExams) {
      onManageExams();
    }
    if (actionId === "student-roster" && onViewStudents) {
      onViewStudents();
    }
  };

  return (
    <Card className="shadow-lg border-0 bg-linear-to-br from-primary/5 to-accent/5">
      <CardContent className="p-4 md:p-6">
        <h3 className="text-lg md:text-xl font-semibold mb-4 flex items-center gap-2">
          ⚡ Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {actions.map((action) => (
            <Button
              key={action.id}
              variant={action.variant}
              onClick={() => handleClick(action.id)}
              className={`h-auto flex-col items-center justify-center p-4 md:p-5 gap-2 ${
                action.primary
                  ? "shadow-lg hover:shadow-xl"
                  : "hover:bg-primary/10 hover:border-primary"
              } transition-all`}
            >
              <action.icon
                className={`h-6 w-6 ${action.primary ? "" : "text-primary"}`}
              />
              <div className="text-center">
                <p className="text-xs md:text-sm font-semibold whitespace-nowrap">
                  {action.label}
                </p>
                <p
                  className={`text-xs mt-0.5 hidden md:block ${
                    action.primary
                      ? "text-primary-foreground/70"
                      : "text-muted-foreground"
                  }`}
                >
                  {action.description}
                </p>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
