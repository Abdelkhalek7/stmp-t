import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  HelpCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Loader2,
  RefreshCw,
  Database,
} from "lucide-react";
import { useQuestions, useQuestionStatsFromBank } from "@/hooks";
import type { QuestionBank as QuestionBankType } from "@/types";

const ITEMS_PER_PAGE = 10;

export function QuestionBankView() {
  // API hooks
  const { questions, loading, error, refetch } = useQuestions();
  const { totalQuestions, getByLevel } = useQuestionStatsFromBank();

  const [searchQuery, setSearchQuery] = useState("");
  const [masterTagFilter, setMasterTagFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingQuestion, setViewingQuestion] =
    useState<QuestionBankType | null>(null);

  // Get unique master tags for filter
  const masterTags = useMemo(() => {
    const uniqueTags = new Set(
      questions.map((q) => q.masterTag).filter(Boolean),
    );
    return ["All", ...Array.from(uniqueTags)];
  }, [questions]);

  // Filter questions
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const matchesSearch =
        q.text?.toLowerCase().includes(searchQuery.toLowerCase()) || false;
      const matchesMasterTag =
        masterTagFilter === "All" || q.masterTag === masterTagFilter;
      const matchesLevel =
        levelFilter === "All" || q.level === levelFilter.toLowerCase();
      return matchesSearch && matchesMasterTag && matchesLevel;
    });
  }, [questions, searchQuery, masterTagFilter, levelFilter]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, masterTagFilter, levelFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedQuestions = filteredQuestions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "easy":
      case "beginner":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "medium":
      case "intermediate":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
      case "hard":
      case "advanced":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleView = (question: QuestionBankType) => {
    setViewingQuestion(question);
    setShowViewModal(true);
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading questions...</span>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="text-center text-destructive">
            <p>Error loading questions: {error}</p>
            <Button onClick={refetch} variant="outline" className="mt-4">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Database className="h-6 w-6" />
            Question Bank
          </h2>
          <p className="text-muted-foreground">
            {totalQuestions} total questions imported
          </p>
        </div>
        <Button onClick={refetch} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {totalQuestions}
              </p>
              <p className="text-xs text-muted-foreground">Total Questions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {getByLevel("beginner")}
              </p>
              <p className="text-xs text-muted-foreground">Beginner</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {getByLevel("intermediate")}
              </p>
              <p className="text-xs text-muted-foreground">Intermediate</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">
                {getByLevel("advanced")}
              </p>
              <p className="text-xs text-muted-foreground">Advanced</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              className="px-3 py-2 border rounded-md bg-background"
              value={masterTagFilter}
              onChange={(e) => setMasterTagFilter(e.target.value)}
            >
              {masterTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
            <select
              className="px-3 py-2 border rounded-md bg-background"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Results info */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredQuestions.length} of {questions.length} questions
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {paginatedQuestions.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <HelpCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No questions found matching your criteria.</p>
            </CardContent>
          </Card>
        ) : (
          paginatedQuestions.map((question) => (
            <Card
              key={question._id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground line-clamp-2">
                      {question.text}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {question.masterTag && (
                        <Badge variant="outline" className="text-xs">
                          {question.masterTag}
                        </Badge>
                      )}
                      {question.mainTag && (
                        <Badge variant="secondary" className="text-xs">
                          {question.mainTag}
                        </Badge>
                      )}
                      <Badge
                        className={`text-xs ${getLevelColor(question.level)}`}
                      >
                        {question.level || "medium"}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleView(question)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* View Question Modal */}
      {showViewModal && viewingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto m-4">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Question Details</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowViewModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Question
                </p>
                <p className="text-lg">{viewingQuestion.text}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Category
                  </p>
                  <p>{viewingQuestion.masterTag || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Topic
                  </p>
                  <p>{viewingQuestion.mainTag || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Level
                  </p>
                  <Badge className={getLevelColor(viewingQuestion.level)}>
                    {viewingQuestion.level}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Type
                  </p>
                  <p className="capitalize">
                    {viewingQuestion.questionType || "MCQ"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Options
                </p>
                <div className="space-y-2">
                  {[
                    { label: "A", value: viewingQuestion.optionA },
                    { label: "B", value: viewingQuestion.optionB },
                    { label: "C", value: viewingQuestion.optionC },
                    { label: "D", value: viewingQuestion.optionD },
                    { label: "E", value: viewingQuestion.optionE },
                  ]
                    .filter((opt) => opt.value)
                    .map((opt) => (
                      <div
                        key={opt.label}
                        className={`p-3 rounded-lg border ${
                          viewingQuestion.correctAnswer?.toLowerCase() ===
                          opt.label.toLowerCase()
                            ? "bg-green-50 border-green-300 dark:bg-green-900/20"
                            : "bg-muted/30"
                        }`}
                      >
                        <span className="font-medium mr-2">{opt.label}.</span>
                        {opt.value}
                        {viewingQuestion.correctAnswer?.toLowerCase() ===
                          opt.label.toLowerCase() && (
                          <Badge className="ml-2 bg-green-500">Correct</Badge>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => setShowViewModal(false)}>Close</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
