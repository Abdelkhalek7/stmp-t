import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  FileText,
  Settings,
  Check,
  Sparkles,
  Clock,
  HelpCircle,
  Zap,
  Target,
  TrendingUp,
  Layers,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Users,
  Loader2,
} from "lucide-react";
import { useCreateExam, useQuestionStats } from "@/hooks";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import type {
  CreateExamDto,
  ExamType as ApiExamType,
  ExamLevel,
  ExamCategory,
  Exam,
  User,
} from "@/types";
import { usersService } from "@/services";
import { examsService } from "@/services";

// ────────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────────

interface ExamCreationProps {
  onBack: () => void;
}

type ExamType = "comprehensive" | "customized" | null;
type Difficulty = "easy" | "medium" | "hard" | "all" | null;

/** For customised exams each unit can include grammar, vocabulary, or both */
interface UnitSelection {
  unit: number;
  grammar: boolean;
  vocabulary: boolean;
}

const MAX_CUSTOM_UNITS = 3;

// ────────────────────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────────────────────

export function ExamCreation({ onBack }: ExamCreationProps) {
  const { workspace, unitRange } = useWorkspace();

  // Wizard state
  const [step, setStep] = useState(1);
  const [examType, setExamType] = useState<ExamType>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(null);

  // Unit selection for customised exams
  const [unitSelections, setUnitSelections] = useState<UnitSelection[]>(
    unitRange.map((u) => ({ unit: u, grammar: false, vocabulary: false })),
  );

  // Chapter selection for customised exams
  const [chapterSelections, setChapterSelections] = useState<number[]>([]);

  // Config step
  const [examTitle, setExamTitle] = useState("");
  const [duration, setDuration] = useState("60");
  const [questionCount, setQuestionCount] = useState("30");
  const [numberOfNovelQuestions, setNumberOfNovelQuestions] = useState("5");

  // Generation
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [createdExam, setCreatedExam] = useState<Exam | null>(null);
  const [showQuestions, setShowQuestions] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Student assignment state
  const [myStudents, setMyStudents] = useState<User[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(
    new Set(),
  );
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // API hooks
  const { createExam, error: createError } = useCreateExam();
  const { stats: questionStats, loading: statsLoading } = useQuestionStats(
    workspace.year,
    workspace.term,
  );

  // Fetch teacher's students when completion screen shows
  useEffect(() => {
    if (isComplete && createdExam) {
      setStudentsLoading(true);
      usersService
        .getMyStudents(workspace.year, workspace.term)
        .then((students) => {
          setMyStudents(students);
          // Pre-select all students
          setSelectedStudentIds(new Set(students.map((s) => s._id)));
        })
        .catch(() => setMyStudents([]))
        .finally(() => setStudentsLoading(false));
    }
  }, [isComplete, createdExam]);

  // ── Derived helpers ──────────────────────────────────────────

  /** How many units are currently checked (grammar OR vocabulary or both) */
  const activeUnitCount = unitSelections.filter(
    (s) => s.grammar || s.vocabulary,
  ).length;

  /** Determine 'category' for the API from what's selected */
  const deriveCategory = useCallback((): ExamCategory => {
    let hasGrammar = false;
    let hasVocab = false;
    for (const s of unitSelections) {
      if (s.grammar) hasGrammar = true;
      if (s.vocabulary) hasVocab = true;
    }
    if (hasGrammar && hasVocab) return "both";
    if (hasGrammar) return "grammar";
    if (hasVocab) return "vocabulary";
    return "both";
  }, [unitSelections]);

  // ── Auto-generate title ──────────────────────────────────────

  useEffect(() => {
    if (examType && difficulty) {
      const diffText = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      const wsInfo = `Sec ${workspace.year} T${workspace.term}`;
      if (examType === "comprehensive") {
        setExamTitle(`${wsInfo} – Comprehensive ${diffText} Exam`);
      } else {
        const cat = deriveCategory();
        const catText =
          cat === "both"
            ? "Grammar & Vocabulary"
            : cat.charAt(0).toUpperCase() + cat.slice(1);
        setExamTitle(`${wsInfo} – ${catText} Exam (${diffText})`);
      }
    }
  }, [examType, difficulty, workspace.year, workspace.term, deriveCategory]);

  // ── Auto-advance: when user makes a selection, go to next step ─

  const autoAdvance = useCallback((nextStep: number, delay = 350) => {
    setTimeout(() => setStep(nextStep), delay);
  }, []);

  // ── Toggle unit checkbox ─────────────────────────────────────

  const toggleUnit = (unitNum: number, field: "grammar" | "vocabulary") => {
    setUnitSelections((prev) => {
      const copy = prev.map((s) => ({ ...s }));
      const idx = copy.findIndex((s) => s.unit === unitNum);
      if (idx === -1) return prev;

      const current = copy[idx];
      const willBeActive = !current[field];

      // If turning ON, check we haven't exceeded MAX_CUSTOM_UNITS
      if (willBeActive) {
        const unitAlreadyActive = current.grammar || current.vocabulary;
        if (!unitAlreadyActive && activeUnitCount >= MAX_CUSTOM_UNITS) {
          return prev; // block – already at max
        }
      }

      copy[idx] = { ...current, [field]: willBeActive };
      return copy;
    });
  };

  // ── Steps ────────────────────────────────────────────────────

  // Comprehensive: Step1(type) → Step2(difficulty) → Step3(config) → generate
  // Customized:    Step1(type) → Step2(difficulty) → Step3(units) → Step4(config) → generate
  const totalSteps = examType === "comprehensive" ? 3 : 4;
  const configStep = totalSteps; // last step is always config

  const canGenerate = () =>
    examTitle.trim() !== "" &&
    parseInt(duration) > 0 &&
    (parseInt(questionCount) > 0 || parseInt(numberOfNovelQuestions) > 0);

  // ── Handle "Generate Exam" ───────────────────────────────────

  const handleGenerateExam = async () => {
    setIsGenerating(true);
    setGenerationProgress(0);
    setApiError(null);

    const interval = setInterval(() => {
      setGenerationProgress((prev) =>
        prev >= 90 ? 90 : prev + Math.random() * 10 + 3,
      );
    }, 200);

    try {
      const examData: CreateExamDto = {
        title: examTitle,
        type: examType as ApiExamType,
        level: (difficulty === "all" ? "all" : difficulty) as ExamLevel,
        category: examType === "comprehensive" ? "both" : deriveCategory(),
        duration: parseInt(duration),
        numberOfQuestions: parseInt(questionCount),
        year: workspace.year,
        term: workspace.term,
      };

      // For customised exams, structure customized questions
      // For customized exams, attach unit/chapter selections
      if (examType === "customized") {
        const active = unitSelections.filter((s) => s.grammar || s.vocabulary);
        if (active.length > 0) {
          examData.units = active.map((s) => s.unit);
        }
        if (chapterSelections.length > 0) {
          examData.chapters = chapterSelections;
        }
      }
      
      // Always attach novel questions if requested (for both custom and comprehensive)
      if (parseInt(numberOfNovelQuestions) > 0) {
        examData.numberOfNovelQuestions = parseInt(numberOfNovelQuestions);
      }

      const result = await createExam(examData);
      clearInterval(interval);

      if (result) {
        setCreatedExam(result);
        setGenerationProgress(100);
        setTimeout(() => {
          setIsGenerating(false);
          setIsComplete(true);
        }, 500);
      } else {
        throw new Error(createError || "Failed to create exam");
      }
    } catch (error: any) {
      clearInterval(interval);
      setIsGenerating(false);
      setApiError(error.message || "Failed to create exam. Please try again.");
    }
  };

  // ── Total questions available (from stats) ───────────────────

  const getTotalAvailableQuestions = () => {
    if (!questionStats || questionStats.length === 0) return 0;
    return questionStats.reduce((sum, s) => sum + s.total, 0);
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDER: Completion screen
  // ═══════════════════════════════════════════════════════════════

  if (isComplete && createdExam) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-full"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#1B3C53]">
              Exam Created Successfully!
            </h2>
            <p className="text-sm text-muted-foreground">
              Your exam is ready to be assigned to students
            </p>
          </div>
        </div>

        <Card className="border-0 bg-linear-to-br from-emerald-50 via-teal-50 to-cyan-50 shadow-xl overflow-hidden">
          <CardContent className="pt-8 pb-8 relative">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="relative">
                <div className="absolute inset-0 w-24 h-24 rounded-full bg-linear-to-br from-emerald-400 to-teal-500 blur-xl opacity-40 animate-pulse" />
                <div className="relative w-24 h-24 rounded-full bg-linear-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold bg-linear-to-r from-emerald-700 to-teal-700 bg-clip-text text-transparent">
                  {createdExam.title}
                </h3>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 px-3 py-1">
                    <HelpCircle className="h-3 w-3 mr-1" />
                    {createdExam.questions?.length || questionCount} Questions
                  </Badge>
                  <Badge className="bg-teal-100 text-teal-700 border-teal-200 px-3 py-1">
                    <Clock className="h-3 w-3 mr-1" />
                    {createdExam.duration} Minutes
                  </Badge>
                  <Badge className="bg-indigo-100 text-indigo-700 border-indigo-200 px-3 py-1">
                    <GraduationCap className="h-3 w-3 mr-1" />
                    Sec {createdExam.year} · Term {createdExam.term}
                  </Badge>
                  <Badge
                    className={`px-3 py-1 ${
                      createdExam.level === "easy"
                        ? "bg-green-100 text-green-700 border-green-200"
                        : createdExam.level === "medium"
                          ? "bg-amber-100 text-amber-700 border-amber-200"
                          : createdExam.level === "hard"
                            ? "bg-red-100 text-red-700 border-red-200"
                            : "bg-purple-100 text-purple-700 border-purple-200"
                    }`}
                  >
                    <Target className="h-3 w-3 mr-1" />
                    {createdExam.level === "all"
                      ? "All Levels"
                      : createdExam.level}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => setShowQuestions(!showQuestions)}
                variant="outline"
                className="border-emerald-200 hover:bg-emerald-50"
              >
                <FileText className="h-4 w-4 mr-2" />
                {showQuestions ? "Hide Questions" : "View Questions"}
              </Button>
              <Button
                className="bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 px-6"
                onClick={() => setShowStudentPicker(true)}
              >
                <GraduationCap className="h-4 w-4 mr-2" />
                Assign to Students
              </Button>
              <Button
                variant="outline"
                onClick={onBack}
                className="border-emerald-200 hover:bg-emerald-50"
              >
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Questions Preview */}
        {showQuestions &&
          createdExam.questions &&
          createdExam.questions.length > 0 && (
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Exam Questions ({createdExam.questions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {createdExam.questions.map((question, index) => (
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
                            <div className="mt-2 flex gap-2">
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
                                  variant="outline"
                                  className={`text-xs ${
                                    question.level === "easy" ||
                                    question.level === "beginner"
                                      ? "text-green-600"
                                      : question.level === "medium" ||
                                          question.level === "intermediate"
                                        ? "text-amber-600"
                                        : "text-red-600"
                                  }`}
                                >
                                  {question.level}
                                </Badge>
                              )}
                              {question.chapter && (
                                <Badge
                                  variant="outline"
                                  className="text-xs text-indigo-600 border-indigo-200"
                                >
                                  Ch {question.chapter}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        {/* Student Picker Modal */}
        {showStudentPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-lg shadow-2xl max-h-[80vh] flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between pb-2 shrink-0">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  {publishSuccess
                    ? "Published Successfully!"
                    : "Assign Exam to Students"}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowStudentPicker(false);
                    setPublishSuccess(false);
                  }}
                >
                  <AlertCircle className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto">
                {publishSuccess ? (
                  <div className="flex flex-col items-center gap-4 py-8">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    </div>
                    <p className="text-center text-sm text-muted-foreground">
                      Exam has been published and assigned to{" "}
                      <strong>{selectedStudentIds.size}</strong> student(s).
                    </p>
                    <Button
                      onClick={() => {
                        setShowStudentPicker(false);
                        setPublishSuccess(false);
                      }}
                    >
                      Done
                    </Button>
                  </div>
                ) : studentsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : myStudents.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">
                      No students are assigned to you yet.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ask the admin to assign students to your account.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Select controls */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {selectedStudentIds.size} of {myStudents.length}{" "}
                        selected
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

                    {/* Student list */}
                    <div className="divide-y rounded-lg border">
                      {myStudents.map((student) => {
                        const isSelected = selectedStudentIds.has(student._id);
                        return (
                          <label
                            key={student._id}
                            className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30 transition-colors ${
                              isSelected ? "bg-primary/5" : ""
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${
                                isSelected
                                  ? "bg-primary border-primary"
                                  : "border-gray-300"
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
                          </label>
                        );
                      })}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setShowStudentPicker(false)}
                        disabled={isPublishing}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        disabled={selectedStudentIds.size === 0 || isPublishing}
                        onClick={async () => {
                          if (!createdExam) return;
                          setIsPublishing(true);
                          setApiError(null);
                          try {
                            await examsService.publish(createdExam._id, {
                              studentIds: Array.from(selectedStudentIds),
                            });
                            setPublishSuccess(true);
                          } catch (err: any) {
                            setApiError(
                              err?.response?.data?.message ||
                                err?.message ||
                                "Failed to publish exam",
                            );
                          } finally {
                            setIsPublishing(false);
                          }
                        }}
                      >
                        {isPublishing ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <GraduationCap className="h-4 w-4 mr-2" />
                        )}
                        Publish & Assign ({selectedStudentIds.size})
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER: Generation screen
  // ═══════════════════════════════════════════════════════════════

  if (isGenerating) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-[#234C6A]/10 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-[#234C6A] animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#1B3C53]">
              Generating Your Exam
            </h2>
            <p className="text-sm text-muted-foreground">
              Pulling questions for Sec {workspace.year} · Term {workspace.term}
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-4 border-[#D2C1B6]/30" />
                  <div
                    className="absolute inset-0 rounded-full border-4 border-[#234C6A] border-t-transparent animate-spin"
                    style={{ animationDuration: "1.5s" }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-[#234C6A]">
                      {Math.min(Math.round(generationProgress), 100)}%
                    </span>
                  </div>
                </div>
              </div>
              <Progress value={generationProgress} className="h-2" />
              <div className="text-center space-y-2">
                <p className="text-[#234C6A] font-medium">
                  {generationProgress < 30 && "Querying question bank..."}
                  {generationProgress >= 30 &&
                    generationProgress < 60 &&
                    "Selecting questions..."}
                  {generationProgress >= 60 &&
                    generationProgress < 85 &&
                    "Balancing difficulty..."}
                  {generationProgress >= 85 && "Finalizing exam..."}
                </p>
                <p className="text-sm text-muted-foreground">
                  This may take a few moments
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER: Wizard steps
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="space-y-6">
      {/* Error */}
      {apiError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{apiError}</AlertDescription>
        </Alert>
      )}

      {/* Question bank info */}
      {!statsLoading && questionStats && questionStats.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-blue-600" />
          <span className="text-sm text-blue-700 dark:text-blue-300">
            <strong>{getTotalAvailableQuestions()}</strong> questions available
            in the question bank
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={step === 1 ? onBack : () => setStep(step - 1)}
          className="rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-bold text-[#1B3C53]">
            Create New Exam
          </h2>
          <p className="text-sm text-muted-foreground">
            Sec {workspace.year} · Term {workspace.term} — Step {step} of{" "}
            {totalSteps}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex gap-2">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i + 1 <= step ? "bg-[#234C6A]" : "bg-[#D2C1B6]/30"
            }`}
          />
        ))}
      </div>

      {/* ═══════ STEP 1: Exam Type ═══════ */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Select Exam Type
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose how you want to create your exam
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Comprehensive */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                examType === "comprehensive"
                  ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => {
                setExamType("comprehensive");
                autoAdvance(2);
              }}
            >
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center ${
                      examType === "comprehensive"
                        ? "bg-[#234C6A]"
                        : "bg-[#234C6A]/10"
                    }`}
                  >
                    <FileText
                      className={`h-8 w-8 ${
                        examType === "comprehensive"
                          ? "text-white"
                          : "text-[#234C6A]"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Comprehensive Exam</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      All units in this term with balanced distribution
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Units {unitRange[0]}–{unitRange[unitRange.length - 1]}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Balanced
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Auto-generated
                    </Badge>
                  </div>
                  {examType === "comprehensive" && (
                    <div className="flex items-center gap-2 text-[#234C6A]">
                      <Check className="h-5 w-5" />
                      <span className="font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Customized */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                examType === "customized"
                  ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => {
                setExamType("customized");
                autoAdvance(2);
              }}
            >
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center ${
                      examType === "customized"
                        ? "bg-[#234C6A]"
                        : "bg-[#234C6A]/10"
                    }`}
                  >
                    <Settings
                      className={`h-8 w-8 ${
                        examType === "customized"
                          ? "text-white"
                          : "text-[#234C6A]"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Customized Exam</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Pick up to {MAX_CUSTOM_UNITS} specific units & categories
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Max {MAX_CUSTOM_UNITS} Units
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Grammar / Vocab
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Flexible
                    </Badge>
                  </div>
                  {examType === "customized" && (
                    <div className="flex items-center gap-2 text-[#234C6A]">
                      <Check className="h-5 w-5" />
                      <span className="font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ═══════ STEP 2: Difficulty ═══════ */}
      {step === 2 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Select Difficulty Level
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose the difficulty for your exam questions
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(
              [
                {
                  key: "easy",
                  label: "Easy",
                  sub: "Basic concepts",
                  icon: Zap,
                  color: "green",
                  dots: [true, false, false],
                },
                {
                  key: "medium",
                  label: "Medium",
                  sub: "Balanced mix",
                  icon: Target,
                  color: "amber",
                  dots: [true, true, false],
                },
                {
                  key: "hard",
                  label: "Hard",
                  sub: "Advanced level",
                  icon: TrendingUp,
                  color: "red",
                  dots: [true, true, true],
                },
                {
                  key: "all",
                  label: "All Levels",
                  sub: "Mixed difficulty",
                  icon: Layers,
                  color: "violet",
                  dots: [true, true, true],
                },
              ] as const
            ).map((d) => (
              <Card
                key={d.key}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  difficulty === d.key
                    ? `ring-2 ring-${d.color}-500 bg-${d.color}-50`
                    : "hover:bg-muted/50"
                }`}
                onClick={() => {
                  setDifficulty(d.key as Difficulty);
                  // auto-advance: comprehensive → config, customized → units
                  autoAdvance(examType === "comprehensive" ? 3 : 3);
                }}
              >
                <CardContent className="pt-6 pb-4">
                  <div className="flex flex-col items-center text-center space-y-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        difficulty === d.key
                          ? `bg-${d.color}-500`
                          : `bg-${d.color}-100`
                      }`}
                    >
                      <d.icon
                        className={`h-6 w-6 ${
                          difficulty === d.key
                            ? "text-white"
                            : `text-${d.color}-600`
                        }`}
                      />
                    </div>
                    <div>
                      <h4 className={`font-bold text-${d.color}-700`}>
                        {d.label}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {d.sub}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {d.key === "all" ? (
                        <>
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                          <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        </>
                      ) : (
                        d.dots.map((on, i) => (
                          <div
                            key={i}
                            className={`w-2.5 h-2.5 rounded-full ${
                              on ? `bg-${d.color}-500` : "bg-gray-200"
                            }`}
                          />
                        ))
                      )}
                    </div>
                    {difficulty === d.key && (
                      <div
                        className={`flex items-center gap-1 text-${d.color}-600`}
                      >
                        <Check className="h-4 w-4" />
                        <span className="text-sm font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ═══════ STEP 3 (customized): Unit + Category Selection ═══════ */}
      {step === 3 && examType === "customized" && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mt-8 mb-4">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Select Chapters (Novel Questions)
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose up to <strong>3</strong> chapters from the novel.
            </p>
          </div>

          <div className="flex items-center justify-between mb-4">
            <Badge
              variant={
                chapterSelections.length >= 3 ? "destructive" : "secondary"
              }
              className="text-sm px-3 py-1"
            >
              {chapterSelections.length} / 3 chapters selected
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => setChapterSelections([])}
            >
              Clear All
            </Button>
          </div>

          {/* Chapter rows */}
          <Card>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Array.from({ length: 6 }, (_, i) =>
                  workspace.term === 1 ? i + 1 : i + 7,
                ).map((chapterNum) => {
                  const isSelected = chapterSelections.includes(chapterNum);
                  const isDisabled =
                    !isSelected && chapterSelections.length >= 3;

                  return (
                    <div
                      key={chapterNum}
                      className={`flex items-center justify-center py-3 px-4 rounded-md border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#234C6A] text-white border-[#234C6A]"
                          : isDisabled
                            ? "opacity-50 cursor-not-allowed bg-muted"
                            : "hover:bg-muted/50"
                      }`}
                      onClick={() => {
                        if (isDisabled && !isSelected) return;
                        setChapterSelections((prev) =>
                          isSelected
                            ? prev.filter((c) => c !== chapterNum)
                            : [...prev, chapterNum],
                        );
                      }}
                    >
                      <span className="font-semibold text-sm">
                        Chapter {chapterNum}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Select Units & Categories
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose up to <strong>{MAX_CUSTOM_UNITS}</strong> units. Check{" "}
              <em>Grammar</em>, <em>Vocabulary</em>, or both for each.
            </p>
          </div>

          {/* Active count badge */}
          <div className="flex items-center justify-between">
            <Badge
              variant={
                activeUnitCount >= MAX_CUSTOM_UNITS
                  ? "destructive"
                  : "secondary"
              }
              className="text-sm px-3 py-1"
            >
              {activeUnitCount} / {MAX_CUSTOM_UNITS} units selected
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() =>
                setUnitSelections((prev) =>
                  prev.map((s) => ({
                    ...s,
                    grammar: false,
                    vocabulary: false,
                  })),
                )
              }
            >
              Clear All
            </Button>
          </div>

          {/* Unit rows */}
          <Card>
            <CardContent className="pt-4">
              <div className="divide-y">
                {unitRange.map((unitNum) => {
                  const sel = unitSelections.find((s) => s.unit === unitNum);
                  const isActive = sel ? sel.grammar || sel.vocabulary : false;
                  const isDisabled =
                    !isActive && activeUnitCount >= MAX_CUSTOM_UNITS;

                  return (
                    <div
                      key={unitNum}
                      className={`flex items-center justify-between py-3.5 px-2 rounded-md transition-colors ${
                        isActive
                          ? "bg-[#234C6A]/5"
                          : isDisabled
                            ? "opacity-40"
                            : ""
                      }`}
                    >
                      {/* Unit label */}
                      <div className="flex items-center gap-3 min-w-[120px]">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${
                            isActive
                              ? "bg-[#234C6A] text-white"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {unitNum}
                        </div>
                        <span className="font-semibold text-sm">
                          Unit {unitNum}
                        </span>
                      </div>

                      {/* Checkboxes */}
                      <div className="flex items-center gap-6">
                        {/* Vocabulary */}
                        <label
                          className={`flex items-center gap-2 cursor-pointer select-none ${
                            isDisabled && !sel?.vocabulary
                              ? "pointer-events-none"
                              : ""
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              sel?.vocabulary
                                ? "bg-purple-600 border-purple-600"
                                : "border-gray-300 hover:border-purple-400"
                            }`}
                            onClick={() => toggleUnit(unitNum, "vocabulary")}
                          >
                            {sel?.vocabulary && (
                              <Check className="h-3.5 w-3.5 text-white" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-purple-700">
                            Vocabulary
                          </span>
                        </label>

                        {/* Grammar */}
                        <label
                          className={`flex items-center gap-2 cursor-pointer select-none ${
                            isDisabled && !sel?.grammar
                              ? "pointer-events-none"
                              : ""
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              sel?.grammar
                                ? "bg-[#234C6A] border-[#234C6A]"
                                : "border-gray-300 hover:border-[#234C6A]/60"
                            }`}
                            onClick={() => toggleUnit(unitNum, "grammar")}
                          >
                            {sel?.grammar && (
                              <Check className="h-3.5 w-3.5 text-white" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-[#234C6A]">
                            Grammar
                          </span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Next */}
          <div className="flex justify-between pt-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              onClick={() => setStep(4)}
              disabled={activeUnitCount === 0 && chapterSelections.length === 0}
              className="bg-[#234C6A] hover:bg-[#1B3C53]"
            >
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* ═══════ CONFIG STEP (last step for both types) ═══════ */}
      {step === configStep && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Configure Exam
            </h3>
            <p className="text-sm text-muted-foreground">
              Set the final details for your exam
            </p>
          </div>

          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Exam Title</Label>
                <Input
                  id="title"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="Enter exam title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration" className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Duration (minutes)
                  </Label>
                  <Input
                    id="duration"
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    min="10"
                    max="180"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="questions"
                    className="flex items-center gap-2"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Questions
                  </Label>
                  <Input
                    id="questions"
                    type="number"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(e.target.value)}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="novelQuestions"
                    className="flex items-center gap-2"
                  >
                    <Layers className="h-4 w-4" />
                    Novel Questions
                  </Label>
                  <Input
                    id="novelQuestions"
                    type="number"
                    value={numberOfNovelQuestions}
                    onChange={(e) => setNumberOfNovelQuestions(e.target.value)}
                    min="0"
                    max="20"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                <h4 className="font-semibold text-sm">Exam Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Workspace:</span>
                    <span className="ml-2 font-medium">
                      Sec {workspace.year} · Term {workspace.term}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <span className="ml-2 font-medium capitalize">
                      {examType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Difficulty:</span>
                    <span className="ml-2 font-medium capitalize">
                      {difficulty === "all" ? "All Levels" : difficulty}
                    </span>
                  </div>
                  {examType === "customized" && (
                    <>
                      <div>
                        <span className="text-muted-foreground">Category:</span>
                        <span className="ml-2 font-medium capitalize">
                          {deriveCategory() === "both"
                            ? "Grammar & Vocab"
                            : deriveCategory()}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Units:</span>
                        <span className="ml-2 font-medium">
                          {unitSelections
                            .filter((s) => s.grammar || s.vocabulary)
                            .map((s) => s.unit)
                            .join(", ") || "None"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Novel Chapters:
                        </span>
                        <span className="ml-2 font-medium">
                          {chapterSelections.length > 0
                            ? chapterSelections.join(", ")
                            : "None"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Novel Qs:</span>
                        <span className="ml-2 font-medium">
                          {numberOfNovelQuestions} (from total {questionCount})
                        </span>
                      </div>
                    </>
                  )}
                  {examType === "comprehensive" && (
                    <>
                      <div>
                        <span className="text-muted-foreground">Units:</span>
                        <span className="ml-2 font-medium">
                          {unitRange[0]}–{unitRange[unitRange.length - 1]} (all)
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Novel Qs:</span>
                        <span className="ml-2 font-medium">
                          {numberOfNovelQuestions} (from total {questionCount})
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              Back
            </Button>
            <Button
              onClick={handleGenerateExam}
              disabled={!canGenerate()}
              className="bg-[#234C6A] hover:bg-[#1B3C53]"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Exam
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
