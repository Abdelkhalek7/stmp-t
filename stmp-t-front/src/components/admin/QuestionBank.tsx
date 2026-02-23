import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  HelpCircle,
  Search,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Filter,
  Eye,
  CheckCircle,
} from "lucide-react";

// Mock questions data
const initialQuestions = [
  {
    id: 1,
    text: "What is the derivative of f(x) = x² + 3x + 2?",
    subject: "Mathematics",
    topic: "Calculus",
    difficulty: "Medium",
    type: "MCQ",
    options: ["2x + 3", "x² + 3", "2x + 2", "x + 3"],
    correctAnswer: 0,
    createdAt: "2024-12-01",
  },
  {
    id: 2,
    text: "Which of the following is a prime number?",
    subject: "Mathematics",
    topic: "Number Theory",
    difficulty: "Easy",
    type: "MCQ",
    options: ["15", "17", "21", "25"],
    correctAnswer: 1,
    createdAt: "2024-12-05",
  },
  {
    id: 3,
    text: "Solve for x: 2x + 5 = 15",
    subject: "Mathematics",
    topic: "Algebra",
    difficulty: "Easy",
    type: "MCQ",
    options: ["x = 5", "x = 10", "x = 7", "x = 3"],
    correctAnswer: 0,
    createdAt: "2024-11-28",
  },
  {
    id: 4,
    text: "What is the integral of sin(x)?",
    subject: "Mathematics",
    topic: "Calculus",
    difficulty: "Hard",
    type: "MCQ",
    options: ["-cos(x) + C", "cos(x) + C", "-sin(x) + C", "tan(x) + C"],
    correctAnswer: 0,
    createdAt: "2024-12-10",
  },
  {
    id: 5,
    text: "What is the value of π (pi) to 2 decimal places?",
    subject: "Mathematics",
    topic: "Constants",
    difficulty: "Easy",
    type: "MCQ",
    options: ["3.14", "3.16", "3.12", "3.18"],
    correctAnswer: 0,
    createdAt: "2024-11-20",
  },
  {
    id: 6,
    text: "Find the limit: lim(x→0) sin(x)/x",
    subject: "Mathematics",
    topic: "Calculus",
    difficulty: "Medium",
    type: "MCQ",
    options: ["0", "1", "∞", "undefined"],
    correctAnswer: 1,
    createdAt: "2024-12-08",
  },
  {
    id: 7,
    text: "What is the determinant of a 2x2 identity matrix?",
    subject: "Mathematics",
    topic: "Linear Algebra",
    difficulty: "Easy",
    type: "MCQ",
    options: ["0", "1", "2", "-1"],
    correctAnswer: 1,
    createdAt: "2024-12-03",
  },
  {
    id: 8,
    text: "Solve the differential equation: dy/dx = 2x",
    subject: "Mathematics",
    topic: "Differential Equations",
    difficulty: "Medium",
    type: "MCQ",
    options: ["y = x² + C", "y = 2x + C", "y = x + C", "y = 2x² + C"],
    correctAnswer: 0,
    createdAt: "2024-12-12",
  },
  {
    id: 9,
    text: "What is the Pythagorean theorem formula?",
    subject: "Mathematics",
    topic: "Geometry",
    difficulty: "Easy",
    type: "MCQ",
    options: ["a² + b² = c²", "a + b = c", "a × b = c", "a² - b² = c²"],
    correctAnswer: 0,
    createdAt: "2024-11-15",
  },
  {
    id: 10,
    text: "Calculate: log₁₀(1000)",
    subject: "Mathematics",
    topic: "Logarithms",
    difficulty: "Easy",
    type: "MCQ",
    options: ["2", "3", "4", "10"],
    correctAnswer: 1,
    createdAt: "2024-12-07",
  },
  {
    id: 11,
    text: "What is the Taylor series expansion of e^x?",
    subject: "Mathematics",
    topic: "Calculus",
    difficulty: "Hard",
    type: "MCQ",
    options: ["Σ xⁿ/n!", "Σ nxⁿ", "Σ xⁿ", "Σ x/n"],
    correctAnswer: 0,
    createdAt: "2024-12-14",
  },
  {
    id: 12,
    text: "Find the eigenvalue of matrix [[2,0],[0,3]]",
    subject: "Mathematics",
    topic: "Linear Algebra",
    difficulty: "Medium",
    type: "MCQ",
    options: ["2 and 3", "5 and 6", "0 and 1", "1 and 2"],
    correctAnswer: 0,
    createdAt: "2024-12-11",
  },
];

const subjects = [
  "All Subjects",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
];
const topics = [
  "All Topics",
  "Calculus",
  "Algebra",
  "Geometry",
  "Number Theory",
  "Linear Algebra",
  "Differential Equations",
  "Logarithms",
  "Constants",
];
const difficulties = ["All Difficulties", "Easy", "Medium", "Hard"];

const ITEMS_PER_PAGE = 5;

export function QuestionBank() {
  const [questions, setQuestions] = useState(initialQuestions);
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All Subjects");
  const [topicFilter, setTopicFilter] = useState("All Topics");
  const [difficultyFilter, setDifficultyFilter] = useState("All Difficulties");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingQuestion, setViewingQuestion] = useState<
    (typeof initialQuestions)[0] | null
  >(null);
  const [editingQuestion, setEditingQuestion] = useState<
    (typeof initialQuestions)[0] | null
  >(null);
  const [formData, setFormData] = useState({
    text: "",
    subject: "Mathematics",
    topic: "Calculus",
    difficulty: "Medium",
    type: "MCQ",
    options: ["", "", "", ""],
    correctAnswer: 0,
  });

  // Filter questions
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.text
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesSubject =
      subjectFilter === "All Subjects" || q.subject === subjectFilter;
    const matchesTopic =
      topicFilter === "All Topics" || q.topic === topicFilter;
    const matchesDifficulty =
      difficultyFilter === "All Difficulties" ||
      q.difficulty === difficultyFilter;
    return matchesSearch && matchesSubject && matchesTopic && matchesDifficulty;
  });

  // Pagination
  const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedQuestions = filteredQuestions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "Medium":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
      case "Hard":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "";
    }
  };

  const handleCreate = () => {
    setEditingQuestion(null);
    setFormData({
      text: "",
      subject: "Mathematics",
      topic: "Calculus",
      difficulty: "Medium",
      type: "MCQ",
      options: ["", "", "", ""],
      correctAnswer: 0,
    });
    setShowModal(true);
  };

  const handleEdit = (question: (typeof initialQuestions)[0]) => {
    setEditingQuestion(question);
    setFormData({
      text: question.text,
      subject: question.subject,
      topic: question.topic,
      difficulty: question.difficulty,
      type: question.type,
      options: [...question.options],
      correctAnswer: question.correctAnswer,
    });
    setShowModal(true);
  };

  const handleView = (question: (typeof initialQuestions)[0]) => {
    setViewingQuestion(question);
    setShowViewModal(true);
  };

  const handleDelete = (id: number) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleSave = () => {
    if (editingQuestion) {
      setQuestions(
        questions.map((q) =>
          q.id === editingQuestion.id
            ? { ...q, ...formData, createdAt: q.createdAt }
            : q
        )
      );
    } else {
      const newQuestion = {
        id: Math.max(...questions.map((q) => q.id)) + 1,
        ...formData,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setQuestions([...questions, newQuestion]);
    }
    setShowModal(false);
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-primary" />
            Question Bank
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage and organize exam questions
          </p>
        </div>
        <Button onClick={handleCreate} className="shadow-lg">
          <Plus className="h-4 w-4 mr-2" />
          Add Question
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
              </div>
              <select
                value={subjectFilter}
                onChange={(e) => {
                  setSubjectFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={topicFilter}
                onChange={(e) => {
                  setTopicFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 px-3 rounded-md border border-input bg-background text-sm"
              >
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <span>
              Showing {paginatedQuestions.length} of {filteredQuestions.length}{" "}
              questions
            </span>
            <Badge variant="secondary" className="font-normal">
              {questions.length} Total Questions
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {paginatedQuestions.map((question, idx) => (
              <div
                key={question.id}
                className="p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="text-sm font-bold text-muted-foreground shrink-0">
                        Q{startIndex + idx + 1}.
                      </span>
                      <p className="text-sm font-medium leading-relaxed">
                        {question.text}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 ml-8">
                      <Badge variant="outline" className="text-xs">
                        {question.subject}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {question.topic}
                      </Badge>
                      <Badge
                        className={`text-xs border-0 ${getDifficultyColor(
                          question.difficulty
                        )}`}
                      >
                        {question.difficulty}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {question.type}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-8 md:ml-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleView(question)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(question)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(question.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {currentPage} of {totalPages}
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
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let page: number;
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
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Modal */}
      {showViewModal && viewingQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                Question Details
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowViewModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{viewingQuestion.subject}</Badge>
                <Badge variant="outline">{viewingQuestion.topic}</Badge>
                <Badge
                  className={`border-0 ${getDifficultyColor(
                    viewingQuestion.difficulty
                  )}`}
                >
                  {viewingQuestion.difficulty}
                </Badge>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="font-medium">{viewingQuestion.text}</p>
              </div>
              <div className="space-y-2">
                <Label>Options:</Label>
                {viewingQuestion.options.map((option, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border-2 flex items-center gap-3 ${
                      idx === viewingQuestion.correctAnswer
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-border"
                    }`}
                  >
                    <span className="font-bold text-sm w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{option}</span>
                    {idx === viewingQuestion.correctAnswer && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Created:{" "}
                {new Date(viewingQuestion.createdAt).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>
                {editingQuestion ? "Edit Question" : "Add New Question"}
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Question Text</Label>
                <textarea
                  value={formData.text}
                  onChange={(e) =>
                    setFormData({ ...formData, text: e.target.value })
                  }
                  placeholder="Enter the question..."
                  className="w-full min-h-[80px] p-3 rounded-md border border-input bg-background resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <select
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  >
                    {subjects.slice(1).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Topic</Label>
                  <Input
                    value={formData.topic}
                    onChange={(e) =>
                      setFormData({ ...formData, topic: e.target.value })
                    }
                    placeholder="e.g., Calculus"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) =>
                      setFormData({ ...formData, difficulty: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  >
                    <option value="MCQ">Multiple Choice</option>
                    <option value="True/False">True/False</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                <Label>Answer Options</Label>
                {formData.options.map((option, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, correctAnswer: idx })
                      }
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-all ${
                        formData.correctAnswer === idx
                          ? "border-green-500 bg-green-500 text-white"
                          : "border-border hover:border-green-500"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </button>
                    <Input
                      value={option}
                      onChange={(e) => updateOption(idx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className="flex-1"
                    />
                  </div>
                ))}
                <p className="text-xs text-muted-foreground">
                  Click the letter to mark as correct answer
                </p>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button onClick={handleSave} className="flex-1">
                  {editingQuestion ? "Update" : "Create"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
