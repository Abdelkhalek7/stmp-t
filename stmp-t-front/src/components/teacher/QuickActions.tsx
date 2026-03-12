import { Card, CardContent } from "@/components/ui/card";
import {
  PlusCircle,
  AlertTriangle,
  BarChart2,
  FileText,
  Users,
} from "lucide-react";

interface QuickActionsProps {
  onCreateExam?: () => void;
  onManageExams?: () => void;
  onViewStudents?: () => void;
  onReviewWeak?: () => void;
  onViewStats?: () => void;
}

interface ActionDef {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  primary?: boolean;
  accent?: "orange" | "blue" | "violet";
  onClick?: () => void;
}

import React from "react";

export function QuickActions({
  onCreateExam,
  onManageExams,
  onViewStudents,
  onReviewWeak,
  onViewStats,
}: QuickActionsProps) {
  const actions: ActionDef[] = [
    {
      id: "create-exam",
      label: "Create New Exam",
      description: "Design a new test or quiz",
      icon: PlusCircle,
      primary: true,
      onClick: onCreateExam,
    },
    {
      id: "review-weak",
      label: "Review Weak Topics",
      description: "Address student struggles",
      icon: AlertTriangle,
      accent: "orange",
      onClick: onReviewWeak,
    },
    {
      id: "view-stats",
      label: "View All Statistics",
      description: "Detailed analytics & reports",
      icon: BarChart2,
      accent: "violet",
      onClick: onViewStats,
    },
    {
      id: "manage-exams",
      label: "Manage Exams",
      description: "Edit or schedule exams",
      icon: FileText,
      onClick: onManageExams,
    },
    {
      id: "student-roster",
      label: "Student Roster",
      description: "View all enrolled students",
      icon: Users,
      onClick: onViewStudents,
    },
  ];

  return (
    <Card className="shadow-xl border-0 bg-gradient-to-br from-primary/5 via-background to-accent/5 overflow-hidden relative">
      {/* Decorative glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/3 to-transparent pointer-events-none" />
      <CardContent className="p-4 md:p-6 relative">
        <h3 className="text-lg md:text-xl font-semibold mb-4 flex items-center gap-2">
          ⚡ Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {actions.map((action) => {
            const accentStyles =
              action.primary
                ? {
                  wrapper:
                    "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:shadow-primary/25",
                  icon: "text-primary-foreground",
                  label: "text-primary-foreground",
                  desc: "text-primary-foreground/70",
                }
                : action.accent === "orange"
                  ? {
                    wrapper:
                      "bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 border border-orange-200/60 dark:border-orange-700/40 hover:border-orange-300 dark:hover:border-orange-600 hover:shadow-lg hover:shadow-orange-500/10",
                    icon: "text-orange-500",
                    label: "text-foreground",
                    desc: "text-muted-foreground",
                  }
                  : action.accent === "violet"
                    ? {
                      wrapper:
                        "bg-violet-50 dark:bg-violet-900/20 hover:bg-violet-100 dark:hover:bg-violet-900/30 border border-violet-200/60 dark:border-violet-700/40 hover:border-violet-300 dark:hover:border-violet-600 hover:shadow-lg hover:shadow-violet-500/10",
                      icon: "text-violet-500",
                      label: "text-foreground",
                      desc: "text-muted-foreground",
                    }
                    : {
                      wrapper:
                        "bg-card hover:bg-muted/50 border border-border/50 hover:border-primary/30 hover:shadow-md",
                      icon: "text-primary",
                      label: "text-foreground",
                      desc: "text-muted-foreground",
                    };

            return (
              <button
                key={action.id}
                onClick={action.onClick}
                disabled={!action.onClick}
                className={`group flex flex-col items-center justify-center gap-2.5 p-4 md:p-5 rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 ${accentStyles.wrapper
                  }`}
              >
                <div
                  className={`p-2.5 rounded-xl ${action.primary ? "bg-primary-foreground/15" : action.accent === "orange" ? "bg-orange-100 dark:bg-orange-900/30" : action.accent === "violet" ? "bg-violet-100 dark:bg-violet-900/30" : "bg-muted/50"} group-hover:scale-110 transition-transform duration-200`}
                >
                  <action.icon
                    className={`h-5 w-5 md:h-6 md:w-6 ${accentStyles.icon}`}
                  />
                </div>
                <div className="text-center">
                  <p className={`text-xs md:text-sm font-semibold leading-tight ${accentStyles.label}`}>
                    {action.label}
                  </p>
                  <p
                    className={`text-xs mt-0.5 hidden md:block ${accentStyles.desc}`}
                  >
                    {action.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
