import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  FileText,
  Settings,
  BookOpen,
  Check,
  Sparkles,
  Clock,
  HelpCircle,
  Zap,
  Target,
  TrendingUp,
  Languages,
  Type,
  Layers,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface ExamCreationProps {
  onBack: () => void;
}

type ExamType = "comprehensive" | "customized" | null;
type Difficulty = "easy" | "medium" | "hard" | "all" | null;
type Category = "grammar" | "vocabulary" | "both" | null;

interface Unit {
  id: number;
  name: string;
  questions: number;
  topics: string[];
}

// Grammar units
const grammarUnits: Unit[] = [
  {
    id: 1,
    name: "Unit 1: Present Tenses",
    questions: 25,
    topics: ["Simple Present", "Present Continuous", "Present Perfect"],
  },
  {
    id: 2,
    name: "Unit 2: Past Tenses",
    questions: 30,
    topics: ["Simple Past", "Past Continuous", "Past Perfect"],
  },
  {
    id: 3,
    name: "Unit 3: Future Forms",
    questions: 20,
    topics: ["Will vs Going to", "Future Continuous", "Future Perfect"],
  },
  {
    id: 4,
    name: "Unit 4: Conditionals",
    questions: 25,
    topics: [
      "Zero Conditional",
      "First Conditional",
      "Second Conditional",
      "Third Conditional",
    ],
  },
  {
    id: 5,
    name: "Unit 5: Passive Voice",
    questions: 20,
    topics: ["Present Passive", "Past Passive", "Future Passive"],
  },
  {
    id: 6,
    name: "Unit 6: Reported Speech",
    questions: 22,
    topics: ["Statements", "Questions", "Commands"],
  },
  {
    id: 7,
    name: "Unit 7: Relative Clauses",
    questions: 18,
    topics: ["Defining", "Non-defining", "Relative Pronouns"],
  },
  {
    id: 8,
    name: "Unit 8: Modal Verbs",
    questions: 28,
    topics: ["Ability", "Permission", "Obligation", "Probability"],
  },
];

// Vocabulary units
const vocabularyUnits: Unit[] = [
  {
    id: 9,
    name: "Unit 1: Daily Life",
    questions: 30,
    topics: ["Routines", "Hobbies", "Food & Cooking"],
  },
  {
    id: 10,
    name: "Unit 2: Travel & Places",
    questions: 28,
    topics: ["Transportation", "Accommodation", "Directions"],
  },
  {
    id: 11,
    name: "Unit 3: Work & Career",
    questions: 25,
    topics: ["Jobs", "Office Life", "Interviews"],
  },
  {
    id: 12,
    name: "Unit 4: Health & Body",
    questions: 22,
    topics: ["Body Parts", "Illnesses", "Medical Care"],
  },
  {
    id: 13,
    name: "Unit 5: Environment",
    questions: 24,
    topics: ["Nature", "Climate", "Conservation"],
  },
  {
    id: 14,
    name: "Unit 6: Technology",
    questions: 26,
    topics: ["Devices", "Internet", "Social Media"],
  },
  {
    id: 15,
    name: "Unit 7: Emotions & Relationships",
    questions: 20,
    topics: ["Feelings", "Family", "Friendship"],
  },
  {
    id: 16,
    name: "Unit 8: Education & Learning",
    questions: 23,
    topics: ["School", "Subjects", "Skills"],
  },
];

export function ExamCreation({ onBack }: ExamCreationProps) {
  const [step, setStep] = useState(1);
  const [examType, setExamType] = useState<ExamType>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(null);
  const [category, setCategory] = useState<Category>(null);
  const [selectedGrammarUnits, setSelectedGrammarUnits] = useState<number[]>(
    []
  );
  const [selectedVocabUnits, setSelectedVocabUnits] = useState<number[]>([]);
  const [examTitle, setExamTitle] = useState("");
  const [duration, setDuration] = useState("60");
  const [questionCount, setQuestionCount] = useState("30");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Auto-generate title based on selections
  useEffect(() => {
    if (examType && difficulty) {
      const diffText = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
      if (examType === "comprehensive") {
        setExamTitle(`Comprehensive ${diffText} English Exam`);
      } else if (category) {
        const catText =
          category === "both"
            ? "Grammar & Vocabulary"
            : category.charAt(0).toUpperCase() + category.slice(1);
        setExamTitle(`Custom ${catText} Exam - ${diffText}`);
      }
    }
  }, [examType, difficulty, category]);

  const handleGenerateExam = () => {
    setIsGenerating(true);
    setGenerationProgress(0);

    const interval = setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          setIsComplete(true);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 300);
  };

  const toggleGrammarUnit = (unitId: number) => {
    setSelectedGrammarUnits((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  };

  const toggleVocabUnit = (unitId: number) => {
    setSelectedVocabUnits((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  };

  const selectAllGrammar = () => {
    if (selectedGrammarUnits.length === grammarUnits.length) {
      setSelectedGrammarUnits([]);
    } else {
      setSelectedGrammarUnits(grammarUnits.map((u) => u.id));
    }
  };

  const selectAllVocab = () => {
    if (selectedVocabUnits.length === vocabularyUnits.length) {
      setSelectedVocabUnits([]);
    } else {
      setSelectedVocabUnits(vocabularyUnits.map((u) => u.id));
    }
  };

  const getTotalQuestions = () => {
    const grammarTotal = selectedGrammarUnits.reduce((sum, id) => {
      const unit = grammarUnits.find((u) => u.id === id);
      return sum + (unit?.questions || 0);
    }, 0);
    const vocabTotal = selectedVocabUnits.reduce((sum, id) => {
      const unit = vocabularyUnits.find((u) => u.id === id);
      return sum + (unit?.questions || 0);
    }, 0);
    return grammarTotal + vocabTotal;
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return examType !== null;
      case 2:
        return difficulty !== null;
      case 3:
        if (examType === "comprehensive") return true;
        return category !== null;
      case 4:
        if (examType === "comprehensive") return true;
        if (category === "grammar") return selectedGrammarUnits.length > 0;
        if (category === "vocabulary") return selectedVocabUnits.length > 0;
        return selectedGrammarUnits.length > 0 || selectedVocabUnits.length > 0;
      case 5:
        return (
          examTitle.trim() !== "" &&
          parseInt(duration) > 0 &&
          parseInt(questionCount) > 0
        );
      default:
        return false;
    }
  };

  const getStepCount = () => {
    return examType === "comprehensive" ? 4 : 5;
  };

  const nextStep = () => {
    const totalSteps = getStepCount();
    if (step < totalSteps) {
      // For comprehensive, skip unit selection step
      if (examType === "comprehensive" && step === 3) {
        setStep(step + 2);
      } else {
        setStep(step + 1);
      }
    }
  };

  const prevStep = () => {
    if (step > 1) {
      // For comprehensive, skip back over unit selection step
      if (examType === "comprehensive" && step === 5) {
        setStep(step - 2);
      } else {
        setStep(step - 1);
      }
    }
  };

  // Completion screen
  if (isComplete) {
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

        <Card className="border-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 shadow-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-teal-500/5"></div>
          <CardContent className="pt-8 pb-8 relative">
            {/* Success Icon with Animation */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="relative">
                <div className="absolute inset-0 w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 blur-xl opacity-40 animate-pulse"></div>
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-teal-700 bg-clip-text text-transparent">
                  {examTitle}
                </h3>
                <div className="flex items-center justify-center gap-3">
                  <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 px-3 py-1">
                    <HelpCircle className="h-3 w-3 mr-1" />
                    {questionCount} Questions
                  </Badge>
                  <Badge className="bg-teal-100 text-teal-700 border-teal-200 px-3 py-1">
                    <Clock className="h-3 w-3 mr-1" />
                    {duration} Minutes
                  </Badge>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-sm border border-emerald-100/50 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-gradient-to-br from-[#234C6A] to-[#456882] flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Type
                </p>
                <p className="font-bold text-[#1B3C53] capitalize">
                  {examType}
                </p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-sm border border-emerald-100/50 hover:shadow-md transition-shadow">
                <div
                  className={`w-10 h-10 mx-auto mb-2 rounded-lg flex items-center justify-center ${
                    difficulty === "easy"
                      ? "bg-gradient-to-br from-green-400 to-green-600"
                      : difficulty === "medium"
                      ? "bg-gradient-to-br from-amber-400 to-amber-600"
                      : difficulty === "hard"
                      ? "bg-gradient-to-br from-red-400 to-red-600"
                      : "bg-gradient-to-br from-violet-400 to-violet-600"
                  }`}
                >
                  <Target className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Difficulty
                </p>
                <p
                  className={`font-bold capitalize ${
                    difficulty === "easy"
                      ? "text-green-600"
                      : difficulty === "medium"
                      ? "text-amber-600"
                      : difficulty === "hard"
                      ? "text-red-600"
                      : "text-violet-600"
                  }`}
                >
                  {difficulty === "all" ? "All Levels" : difficulty}
                </p>
              </div>
              {examType === "customized" && (
                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-sm border border-emerald-100/50 hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                    <Layers className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                    Category
                  </p>
                  <p className="font-bold text-purple-600 capitalize">
                    {category === "both" ? "Grammar & Vocab" : category}
                  </p>
                </div>
              )}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 text-center shadow-sm border border-emerald-100/50 hover:shadow-md transition-shadow">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Units
                </p>
                <p className="font-bold text-cyan-600">
                  {examType === "comprehensive"
                    ? grammarUnits.length + vocabularyUnits.length
                    : selectedGrammarUnits.length + selectedVocabUnits.length}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Button className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 px-6">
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
      </div>
    );
  }

  // Generation screen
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
              AI is creating questions based on your selections
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-4 border-[#D2C1B6]/30"></div>
                  <div
                    className="absolute inset-0 rounded-full border-4 border-[#234C6A] border-t-transparent animate-spin"
                    style={{ animationDuration: "1.5s" }}
                  ></div>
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
                  {generationProgress < 30 && "Analyzing selected units..."}
                  {generationProgress >= 30 &&
                    generationProgress < 60 &&
                    "Generating questions..."}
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={step === 1 ? onBack : prevStep}
          className="rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl md:text-2xl font-bold text-[#1B3C53]">
            Create New Exam
          </h2>
          <p className="text-sm text-muted-foreground">
            Step {step} of {getStepCount()}
          </p>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="flex gap-2">
        {Array.from({ length: getStepCount() }, (_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i + 1 <= step ? "bg-[#234C6A]" : "bg-[#D2C1B6]/30"
            }`}
          />
        ))}
      </div>

      {/* Step 1: Exam Type Selection */}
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
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                examType === "comprehensive"
                  ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setExamType("comprehensive")}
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
                      Full coverage of all grammar and vocabulary units
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      All Units
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Balanced
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Auto-generated
                    </Badge>
                  </div>
                  {examType === "comprehensive" && (
                    <div className="w-full pt-2">
                      <div className="flex items-center justify-center gap-2 text-[#234C6A]">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Selected</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                examType === "customized"
                  ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setExamType("customized")}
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
                      Choose specific categories and units to include
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Select Units
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Grammar/Vocab
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      Flexible
                    </Badge>
                  </div>
                  {examType === "customized" && (
                    <div className="w-full pt-2">
                      <div className="flex items-center justify-center gap-2 text-[#234C6A]">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Selected</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Step 2: Difficulty Selection */}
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
            {/* Easy */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                difficulty === "easy"
                  ? "ring-2 ring-green-500 bg-green-50"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setDifficulty("easy")}
            >
              <CardContent className="pt-6 pb-4">
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      difficulty === "easy" ? "bg-green-500" : "bg-green-100"
                    }`}
                  >
                    <Zap
                      className={`h-6 w-6 ${
                        difficulty === "easy" ? "text-white" : "text-green-600"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-green-700">Easy</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Basic concepts
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
                  </div>
                  {difficulty === "easy" && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Medium */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                difficulty === "medium"
                  ? "ring-2 ring-amber-500 bg-amber-50"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setDifficulty("medium")}
            >
              <CardContent className="pt-6 pb-4">
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      difficulty === "medium" ? "bg-amber-500" : "bg-amber-100"
                    }`}
                  >
                    <Target
                      className={`h-6 w-6 ${
                        difficulty === "medium"
                          ? "text-white"
                          : "text-amber-600"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-700">Medium</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Balanced mix
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>
                  </div>
                  {difficulty === "medium" && (
                    <div className="flex items-center gap-1 text-amber-600">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Hard */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                difficulty === "hard"
                  ? "ring-2 ring-red-500 bg-red-50"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setDifficulty("hard")}
            >
              <CardContent className="pt-6 pb-4">
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      difficulty === "hard" ? "bg-red-500" : "bg-red-100"
                    }`}
                  >
                    <TrendingUp
                      className={`h-6 w-6 ${
                        difficulty === "hard" ? "text-white" : "text-red-600"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-red-700">Hard</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Advanced level
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  </div>
                  {difficulty === "hard" && (
                    <div className="flex items-center gap-1 text-red-600">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* All Levels */}
            <Card
              className={`cursor-pointer transition-all hover:shadow-lg ${
                difficulty === "all"
                  ? "ring-2 ring-violet-500 bg-violet-50"
                  : "hover:bg-muted/50"
              }`}
              onClick={() => setDifficulty("all")}
            >
              <CardContent className="pt-6 pb-4">
                <div className="flex flex-col items-center text-center space-y-2">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      difficulty === "all" ? "bg-violet-500" : "bg-violet-100"
                    }`}
                  >
                    <Layers
                      className={`h-6 w-6 ${
                        difficulty === "all" ? "text-white" : "text-violet-600"
                      }`}
                    />
                  </div>
                  <div>
                    <h4 className="font-bold text-violet-700">All Levels</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Mixed difficulty
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  </div>
                  {difficulty === "all" && (
                    <div className="flex items-center gap-1 text-violet-600">
                      <Check className="h-4 w-4" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Step 3: Category Selection (Customized only) */}
      {step === 3 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mb-6">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              {examType === "comprehensive"
                ? "Exam Overview"
                : "Select Category"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {examType === "comprehensive"
                ? "Review what will be included in your comprehensive exam"
                : "Choose which type of questions to include"}
            </p>
          </div>

          {examType === "comprehensive" ? (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-[#234C6A]/5 rounded-lg">
                    <Languages className="h-8 w-8 text-[#234C6A]" />
                    <div>
                      <p className="font-semibold">Grammar Units</p>
                      <p className="text-sm text-muted-foreground">
                        {grammarUnits.length} units included
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-[#234C6A]/5 rounded-lg">
                    <Type className="h-8 w-8 text-[#234C6A]" />
                    <div>
                      <p className="font-semibold">Vocabulary Units</p>
                      <p className="text-sm text-muted-foreground">
                        {vocabularyUnits.length} units included
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      All units will be included with balanced question
                      distribution
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Grammar Only */}
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  category === "grammar"
                    ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => {
                  setCategory("grammar");
                  setSelectedVocabUnits([]);
                }}
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center ${
                        category === "grammar"
                          ? "bg-[#234C6A]"
                          : "bg-[#234C6A]/10"
                      }`}
                    >
                      <Languages
                        className={`h-7 w-7 ${
                          category === "grammar"
                            ? "text-white"
                            : "text-[#234C6A]"
                        }`}
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Grammar Only</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Focus on grammar rules and structures
                      </p>
                    </div>
                    <Badge variant="outline">
                      {grammarUnits.length} units available
                    </Badge>
                    {category === "grammar" && (
                      <div className="flex items-center gap-2 text-[#234C6A]">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Vocabulary Only */}
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  category === "vocabulary"
                    ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => {
                  setCategory("vocabulary");
                  setSelectedGrammarUnits([]);
                }}
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center ${
                        category === "vocabulary"
                          ? "bg-[#234C6A]"
                          : "bg-[#234C6A]/10"
                      }`}
                    >
                      <Type
                        className={`h-7 w-7 ${
                          category === "vocabulary"
                            ? "text-white"
                            : "text-[#234C6A]"
                        }`}
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Vocabulary Only</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Focus on words and expressions
                      </p>
                    </div>
                    <Badge variant="outline">
                      {vocabularyUnits.length} units available
                    </Badge>
                    {category === "vocabulary" && (
                      <div className="flex items-center gap-2 text-[#234C6A]">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Both */}
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  category === "both"
                    ? "ring-2 ring-[#234C6A] bg-[#234C6A]/5"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => setCategory("both")}
              >
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center ${
                        category === "both" ? "bg-[#234C6A]" : "bg-[#234C6A]/10"
                      }`}
                    >
                      <Layers
                        className={`h-7 w-7 ${
                          category === "both" ? "text-white" : "text-[#234C6A]"
                        }`}
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">Both</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Mix of grammar and vocabulary
                      </p>
                    </div>
                    <Badge variant="outline">
                      {grammarUnits.length + vocabularyUnits.length} units
                      available
                    </Badge>
                    {category === "both" && (
                      <div className="flex items-center gap-2 text-[#234C6A]">
                        <Check className="h-5 w-5" />
                        <span className="font-medium">Selected</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Unit Selection (Customized only) */}
      {step === 4 && examType === "customized" && (
        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-[#1B3C53]">
              Select Units
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose which units to include in your exam
            </p>
          </div>

          <div className="space-y-6">
            {/* Grammar Units */}
            {(category === "grammar" || category === "both") && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Languages className="h-5 w-5 text-[#234C6A]" />
                      Grammar Units
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={selectAllGrammar}
                      className="text-xs"
                    >
                      {selectedGrammarUnits.length === grammarUnits.length
                        ? "Deselect All"
                        : "Select All"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {grammarUnits.map((unit) => (
                      <div
                        key={unit.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedGrammarUnits.includes(unit.id)
                            ? "border-[#234C6A] bg-[#234C6A]/5"
                            : "border-transparent bg-muted/30 hover:bg-muted/50"
                        }`}
                        onClick={() => toggleGrammarUnit(unit.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{unit.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {unit.questions} questions
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {unit.topics.slice(0, 2).map((topic, i) => (
                                <Badge
                                  key={i}
                                  variant="outline"
                                  className="text-xs py-0"
                                >
                                  {topic}
                                </Badge>
                              ))}
                              {unit.topics.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className="text-xs py-0"
                                >
                                  +{unit.topics.length - 2}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedGrammarUnits.includes(unit.id)
                                ? "border-[#234C6A] bg-[#234C6A]"
                                : "border-gray-300"
                            }`}
                          >
                            {selectedGrammarUnits.includes(unit.id) && (
                              <Check className="h-3 w-3 text-white" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Vocabulary Units */}
            {(category === "vocabulary" || category === "both") && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Type className="h-5 w-5 text-[#234C6A]" />
                      Vocabulary Units
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={selectAllVocab}
                      className="text-xs"
                    >
                      {selectedVocabUnits.length === vocabularyUnits.length
                        ? "Deselect All"
                        : "Select All"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {vocabularyUnits.map((unit) => (
                      <div
                        key={unit.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedVocabUnits.includes(unit.id)
                            ? "border-[#234C6A] bg-[#234C6A]/5"
                            : "border-transparent bg-muted/30 hover:bg-muted/50"
                        }`}
                        onClick={() => toggleVocabUnit(unit.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{unit.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {unit.questions} questions
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {unit.topics.slice(0, 2).map((topic, i) => (
                                <Badge
                                  key={i}
                                  variant="outline"
                                  className="text-xs py-0"
                                >
                                  {topic}
                                </Badge>
                              ))}
                              {unit.topics.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className="text-xs py-0"
                                >
                                  +{unit.topics.length - 2}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedVocabUnits.includes(unit.id)
                                ? "border-[#234C6A] bg-[#234C6A]"
                                : "border-gray-300"
                            }`}
                          >
                            {selectedVocabUnits.includes(unit.id) && (
                              <Check className="h-3 w-3 text-white" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Selection Summary */}
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#234C6A]" />
                <span className="text-sm font-medium">
                  {selectedGrammarUnits.length + selectedVocabUnits.length}{" "}
                  units selected
                </span>
              </div>
              <Badge variant="secondary">
                ~{getTotalQuestions()} questions available
              </Badge>
            </div>
          </div>
        </div>
      )}

      {/* Step 5 (or 4 for comprehensive): Exam Configuration */}
      {((step === 5 && examType === "customized") ||
        (step === 4 && examType === "comprehensive") ||
        (step === 5 && examType === "comprehensive")) && (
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
                    min="5"
                    max="100"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                <h4 className="font-semibold text-sm">Exam Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <span className="ml-2 font-medium capitalize">
                      {examType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Difficulty:</span>
                    <span className="ml-2 font-medium capitalize">
                      {difficulty}
                    </span>
                  </div>
                  {examType === "customized" && (
                    <>
                      <div>
                        <span className="text-muted-foreground">Category:</span>
                        <span className="ml-2 font-medium capitalize">
                          {category === "both" ? "Grammar & Vocab" : category}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Units:</span>
                        <span className="ml-2 font-medium">
                          {selectedGrammarUnits.length +
                            selectedVocabUnits.length}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={step === 1 ? onBack : prevStep}>
          {step === 1 ? "Cancel" : "Back"}
        </Button>

        {step === getStepCount() ||
        (examType === "comprehensive" && step === 3) ? (
          <Button
            onClick={handleGenerateExam}
            disabled={!canProceed()}
            className="bg-[#234C6A] hover:bg-[#1B3C53]"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Exam
          </Button>
        ) : (
          <Button
            onClick={nextStep}
            disabled={!canProceed()}
            className="bg-[#234C6A] hover:bg-[#1B3C53]"
          >
            Continue
          </Button>
        )}
      </div>
    </div>
  );
}
