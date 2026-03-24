import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  Clock,
  HelpCircle,
  Calendar,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  AlertCircle,
  FileText,
  Filter,
  ArrowLeft,
  Users,
  Send,
  XCircle,
  Check,
  GraduationCap,
} from "lucide-react";
import { useExams } from "@/hooks";
import { examsService, usersService, examResultsService } from "@/services";
import type { Exam, User } from "@/types";

import { useWorkspace } from "@/contexts/WorkspaceContext";

interface ExamListProps {
  onBack: () => void;
}

const ITEMS_PER_PAGE = 6;

export function ExamList({ onBack }: ExamListProps) {
  const { workspace } = useWorkspace();
  const { exams, loading, error, refetch } = useExams(
    workspace.year,
    workspace.term,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "draft" | "published" | "active" | "completed"
  >("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Student assignment modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState<"assigned" | "uncompleted" | null>(null);
  const [myStudents, setMyStudents] = useState<User[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [assignedStudentIds, setAssignedStudentIds] = useState<Set<string>>(
    new Set(),
  );
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    new Set(),
  );

  // Stats
  const [uncompletedStudents, setUncompletedStudents] = useState<User[]>([]);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    if (selectedExam && !showAssignModal && selectedExam.status !== "draft") {
      setStatsLoading(true);
      Promise.all([
        examsService.getAssignedStudents(selectedExam._id),
        examResultsService.getByExam(selectedExam._id)
      ])
      .then(([assigned, results]) => {
         const submittedIds = new Set(results.filter(r => r.isSubmitted).map(r => (r.student as any)._id || r.student));
         const uncompleted = assigned.filter((s: User) => !submittedIds.has(s._id));
         setUncompletedStudents(uncompleted);
      })
      .catch(() => {})
      .finally(() => setStatsLoading(false));
    } else {
      setUncompletedStudents([]);
    }
  }, [selectedExam, showAssignModal]);

  // Fetch students when assign modal opens
  useEffect(() => {
    if (showAssignModal && selectedExam) {
      setStudentsLoading(true);

      Promise.all([
        usersService.getMyStudents(workspace.year, workspace.term),
        examsService.getAssignedStudents(selectedExam._id),
      ])
        .then(([students, assigned]) => {
          setMyStudents(students);
          const ids = new Set(assigned.map((s: User) => s._id));
          setAssignedStudentIds(ids);
          setSelectedStudentIds(new Set(ids));
        })
        .catch(() => {})
        .finally(() => setStudentsLoading(false));
    }
  }, [showAssignModal, selectedExam]);

  // Filter exams
  const filteredExams = exams.filter((exam) => {
    const matchesSearch = exam.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || exam.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredExams.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedExams = filteredExams.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "active":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "draft":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "completed":
        return "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400";
      default:
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    }
  };

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "easy":
      case "beginner":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400";
      case "medium":
      case "intermediate":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "hard":
      case "advanced":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
    }
  };

  // ── Publish / Unpublish ─────────────────────

  const handlePublish = async (exam: Exam) => {
    setActionLoading(exam._id);
    setActionError(null);
    try {
      await examsService.publish(exam._id, { studentIds: [] });
      refetch();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || "Failed to publish");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnpublish = async (exam: Exam) => {
    setActionLoading(exam._id);
    setActionError(null);
    try {
      await examsService.unpublish(exam._id);
      refetch();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || "Failed to unpublish");
    } finally {
      setActionLoading(null);
    }
  };

  // ── Assign students ─────────────────────────

  const handleToggleShowResults = async (exam: Exam) => {
    setActionLoading(`toggle-${exam._id}`);
    setActionError(null);
    try {
      const updated = await examsService.toggleShowResults(exam._id);
      setSelectedExam(updated);
      refetch();
    } catch (err: any) {
      setActionError(
        err?.response?.data?.message || "Failed to toggle result visibility",
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleSaveAssignment = async () => {
    if (!selectedExam) return;
    setActionLoading("assign");
    setActionError(null);

    try {
      // Compute who to add and who to remove
      const toAdd = [...selectedStudentIds].filter(
        (id) => !assignedStudentIds.has(id),
      );
      const toRemove = [...assignedStudentIds].filter(
        (id) => !selectedStudentIds.has(id),
      );

      if (toAdd.length > 0) {
        await examsService.assignStudents(selectedExam._id, {
          studentIds: toAdd,
        });
      }
      if (toRemove.length > 0) {
        await examsService.unassignStudents(selectedExam._id, {
          studentIds: toRemove,
        });
      }

      setShowAssignModal(false);
      refetch();
    } catch (err: any) {
      setActionError(
        err?.response?.data?.message || "Failed to update assignments",
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ── Exam Detail View ────────────────────────

  if (selectedExam && !showAssignModal && !showStatsModal) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => setSelectedExam(null)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Exams
        </Button>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{selectedExam.title}</CardTitle>
                {selectedExam.description && (
                  <p className="text-muted-foreground mt-2">
                    {selectedExam.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(selectedExam.status)}>
                  {selectedExam.status}
                </Badge>
                <Badge className={getLevelColor(selectedExam.level)}>
                  {selectedExam.level}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Actions */}
            <div className="flex gap-3 flex-wrap">
              {selectedExam.status === "draft" && (
                <Button
                  size="sm"
                  onClick={() => handlePublish(selectedExam)}
                  disabled={actionLoading === selectedExam._id}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {actionLoading === selectedExam._id ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  Publish
                </Button>
              )}
              {(selectedExam.status === "published" ||
                selectedExam.status === "active") && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUnpublish(selectedExam)}
                    disabled={actionLoading === selectedExam._id}
                    className="text-amber-700 border-amber-300 hover:bg-amber-50"
                  >
                    {actionLoading === selectedExam._id ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    Unpublish
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowAssignModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Manage Students
                  </Button>
                </>
              )}

              {/* Toggle show results for students */}
              {selectedExam.status !== "draft" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleShowResults(selectedExam)}
                  disabled={actionLoading === `toggle-${selectedExam._id}`}
                  className={
                    selectedExam.showResults
                      ? "text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                      : "text-gray-700 border-gray-300 hover:bg-gray-50"
                  }
                >
                  {actionLoading === `toggle-${selectedExam._id}` ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : selectedExam.showResults ? (
                    <Eye className="h-4 w-4 mr-2" />
                  ) : (
                    <EyeOff className="h-4 w-4 mr-2" />
                  )}
                  {selectedExam.showResults
                    ? "Results Visible"
                    : "Results Hidden"}
                </Button>
              )}
            </div>

            {actionError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{actionError}</AlertDescription>
              </Alert>
            )}

            {/* Exam Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <HelpCircle className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">
                  {selectedExam.numberOfQuestions}
                </p>
                <p className="text-sm text-muted-foreground">Questions</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <Clock className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold">{selectedExam.duration}</p>
                <p className="text-sm text-muted-foreground">Minutes</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 text-center">
                <FileText className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold capitalize">
                  {selectedExam.type}
                </p>
                <p className="text-sm text-muted-foreground">Type</p>
              </div>
              <div 
                className="bg-muted/50 rounded-lg p-4 text-center cursor-pointer hover:bg-muted/80 transition-colors border border-transparent hover:border-primary/50"
                onClick={() => setShowStatsModal("assigned")}
              >
                <Users className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-primary">
                  {selectedExam.assignedTo?.length || 0}
                </p>
                <p className="text-sm text-muted-foreground font-medium flex items-center justify-center gap-1">
                  Assigned <ChevronRight className="h-3 w-3" />
                </p>
              </div>
              <div 
                className="bg-muted/50 rounded-lg p-4 text-center cursor-pointer hover:bg-muted/80 transition-colors border border-transparent hover:border-red-500/50"
                onClick={() => setShowStatsModal("uncompleted")}
              >
                <XCircle className="h-6 w-6 mx-auto mb-2 text-red-500" />
                <div className="text-2xl font-bold text-red-600 flex justify-center items-center h-[32px]">
                  {statsLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : uncompletedStudents.length}
                </div>
                <p className="text-sm text-muted-foreground font-medium flex items-center justify-center gap-1">
                  Uncompleted <ChevronRight className="h-3 w-3 text-red-500" />
                </p>
              </div>
            </div>

            {/* Questions Preview */}
            <div>
              <h3 className="font-semibold mb-4">
                Questions ({selectedExam.questions.length})
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {selectedExam.questions.map((question, index) => (
                  <Card key={index} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium mb-2">{question.text}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            {["a", "b", "c", "d"].map((opt) => {
                              const key =
                                `option${opt.toUpperCase()}` as keyof typeof question;
                              return (
                                <div
                                  key={opt}
                                  className={`p-2 rounded ${
                                    question.correctAnswer?.toLowerCase() ===
                                    opt.toLowerCase()
                                      ? "bg-green-100 dark:bg-green-900/30"
                                      : "bg-muted/50"
                                  }`}
                                >
                                  <span className="font-medium">
                                    {opt.toUpperCase()}:
                                  </span>{" "}
                                  {question[key] as string}
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex gap-2 mt-2">
                            {question.masterTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.masterTag}
                              </Badge>
                            )}
                            {question.mainTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.mainTag}
                              </Badge>
                            )}
                            {question.preTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.preTag}
                              </Badge>
                            )}
                            {question.subTag && (
                              <Badge variant="outline" className="text-xs">
                                {question.subTag}
                              </Badge>
                            )}
                            {question.level && (
                              <Badge
                                className={`text-xs ${getLevelColor(
                                  question.level,
                                )}`}
                              >
                                {question.level}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Stats List Modal ────────────────────────

  if (showStatsModal && selectedExam) {
    const isAssigned = showStatsModal === "assigned";
    const title = isAssigned ? "Assigned Students" : "Uncompleted Students";
    const list = isAssigned ? (selectedExam.assignedTo as any as User[]) || [] : uncompletedStudents;

    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => setShowStatsModal(null)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Exam Details
        </Button>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isAssigned ? (
                <Users className="h-5 w-5 text-primary" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              {title} – {selectedExam.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {list.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No students found in this category.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Total: {list.length} student(s)
                  </span>
                </div>

                <div className="divide-y rounded-lg border max-h-[500px] overflow-y-auto">
                  {list.map((student) => (
                    <div
                      key={student._id}
                      className="flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {student.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {student.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Student Assignment Modal ────────────────

  if (showAssignModal && selectedExam) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => setShowAssignModal(false)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Exam Details
        </Button>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Manage Students – {selectedExam.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : myStudents.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No students are assigned to you yet.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {selectedStudentIds.size} of {myStudents.length} selected
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={() =>
                        setSelectedStudentIds(
                          new Set(myStudents.map((s) => s._id)),
                        )
                      }
                    >
                      Select All
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                      onClick={() => setSelectedStudentIds(new Set())}
                    >
                      None
                    </Button>
                  </div>
                </div>

                <div className="divide-y rounded-lg border max-h-100 overflow-y-auto">
                  {myStudents.map((student) => {
                    const isSelected = selectedStudentIds.has(student._id);
                    const wasAssigned = assignedStudentIds.has(student._id);
                    return (
                      <div
                        key={student._id}
                        className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                          isSelected ? "bg-primary/5" : ""
                        }`}
                        onClick={() => {
                          setSelectedStudentIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(student._id)) {
                              next.delete(student._id);
                            } else {
                              next.add(student._id);
                            }
                            return next;
                          });
                        }}
                      >
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${
                            isSelected
                              ? "bg-primary border-primary"
                              : "border-gray-300"
                          }`}
                        >
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {student.email}
                          </p>
                        </div>
                        {wasAssigned && (
                          <Badge
                            variant="outline"
                            className="text-xs text-blue-600 border-blue-200"
                          >
                            Assigned
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>

                {actionError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{actionError}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowAssignModal(false)}
                    disabled={actionLoading === "assign"}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                    disabled={actionLoading === "assign"}
                    onClick={handleSaveAssignment}
                  >
                    {actionLoading === "assign" ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <GraduationCap className="h-4 w-4 mr-2" />
                    )}
                    Save Assignments
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Loading & Error ─────────────────────────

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
        <AlertDescription>
          {error}
          <Button variant="link" onClick={refetch} className="ml-2">
            Try again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // ══════════════════════════════════════════════
  // Main exam list
  // ══════════════════════════════════════════════

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              All Exams
            </h2>
            <p className="text-muted-foreground text-sm">
              View and manage your exams
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={refetch} disabled={loading}>
          <RefreshCw
            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exams..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="h-10 px-3 rounded-md border border-input bg-background text-sm"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exams Grid */}
      {paginatedExams.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No exams found</h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first exam to get started"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedExams.map((exam) => (
            <Card
              key={exam._id}
              className="border-0 shadow-md hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setSelectedExam(exam)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold line-clamp-1">{exam.title}</h3>
                  <Badge className={getStatusColor(exam.status)}>
                    {exam.status}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    <span>{exam.numberOfQuestions} questions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{exam.duration} minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>
                      {exam.assignedTo?.length || 0} student(s) assigned
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(exam.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Badge className={getLevelColor(exam.level)}>
                    {exam.level}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {exam.category}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {exam.type}
                  </Badge>
                  {exam.status !== "draft" && (
                    <Badge
                      variant="outline"
                      className={
                        exam.showResults
                          ? "text-emerald-600 border-emerald-300"
                          : "text-gray-500 border-gray-300"
                      }
                    >
                      {exam.showResults ? (
                        <Eye className="h-3 w-3 mr-1" />
                      ) : (
                        <EyeOff className="h-3 w-3 mr-1" />
                      )}
                      Results
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedExam(exam);
                    }}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  {exam.status === "draft" && (
                    <Button
                      size="sm"
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      disabled={actionLoading === exam._id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePublish(exam);
                      }}
                    >
                      {actionLoading === exam._id ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 mr-1" />
                      )}
                      Publish
                    </Button>
                  )}
                  {exam.status === "published" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-amber-700 border-amber-300 hover:bg-amber-50"
                      disabled={actionLoading === exam._id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnpublish(exam);
                      }}
                    >
                      {actionLoading === exam._id ? (
                        <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      ) : (
                        <XCircle className="h-4 w-4 mr-1" />
                      )}
                      Unpublish
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1}-
            {Math.min(startIndex + ITEMS_PER_PAGE, filteredExams.length)} of{" "}
            {filteredExams.length} exams
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let page;
              if (totalPages <= 5) {
                page = i + 1;
              } else if (currentPage <= 3) {
                page = i + 1;
              } else if (currentPage >= totalPages - 2) {
                page = totalPages - 4 + i;
              } else {
                page = currentPage - 2 + i;
              }
              return (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className="w-8"
                >
                  {page}
                </Button>
              );
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
