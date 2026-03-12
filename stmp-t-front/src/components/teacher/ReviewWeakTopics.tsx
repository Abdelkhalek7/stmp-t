import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    ArrowLeft,
    AlertTriangle,
    Users,
    Loader2,
    AlertCircle,
    ChevronRight,
    Trophy,
    BookOpen,
    Tag,
    Layers,
    BarChart3,
} from "lucide-react";
import { usersService } from "@/services";
import { examResultsService } from "@/services/exam-results.service";
import type { User, ExamResult, ExamQuestion } from "@/types";
import { useWorkspace } from "@/contexts/WorkspaceContext";

interface ReviewWeakTopicsProps {
    onBack: () => void;
}

interface WrongAnswerTag {
    masterTag: string;
    mainTag: string;
    subTag: string;
    level: string;
    count: number;
}

interface StudentWeakness {
    student: User;
    wrongTags: WrongAnswerTag[];
    totalWrong: number;
    topSubTag: string | null;
    loading: boolean;
    loaded: boolean;
    error: string | null;
}

function stableId(seed: string): string {
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
        h = (h * 31 + seed.charCodeAt(i)) | 0;
    }
    return `#${1000 + Math.abs(h % 9000)}`;
}

function getSeverityColor(count: number, max: number) {
    const ratio = max > 0 ? count / max : 0;
    if (ratio >= 0.6) return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    if (ratio >= 0.3) return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
    return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400";
}

function analyzeResults(results: ExamResult[]): WrongAnswerTag[] {
    const tagMap: Record<string, WrongAnswerTag> = {};

    for (const result of results) {
        const exam = result.exam as any;
        if (!exam || !exam.questions) continue;

        for (const answer of result.answers) {
            if (answer.isCorrect) continue;
            const q: ExamQuestion = exam.questions[answer.questionIndex];
            if (!q) continue;

            const key = `${q.masterTag ?? ""}|${q.mainTag ?? ""}|${q.subTag ?? ""}|${q.level ?? ""}`;
            if (!tagMap[key]) {
                tagMap[key] = {
                    masterTag: q.masterTag ?? "—",
                    mainTag: q.mainTag ?? "—",
                    subTag: q.subTag ?? "—",
                    level: q.level ?? "—",
                    count: 0,
                };
            }
            tagMap[key].count++;
        }
    }

    return Object.values(tagMap).sort((a, b) => b.count - a.count);
}

export function ReviewWeakTopics({ onBack }: ReviewWeakTopicsProps) {
    const { workspace } = useWorkspace();
    const [students, setStudents] = useState<User[]>([]);
    const [loadingStudents, setLoadingStudents] = useState(true);
    const [studentsError, setStudentsError] = useState<string | null>(null);
    const [weaknessMap, setWeaknessMap] = useState<Record<string, StudentWeakness>>({});
    const [selectedId, setSelectedId] = useState<string | null>(null);

    // Load students
    useEffect(() => {
        (async () => {
            try {
                setLoadingStudents(true);
                setStudentsError(null);
                const data = await usersService.getMyStudents(workspace.year, workspace.term);
                setStudents(data);
                const init: Record<string, StudentWeakness> = {};
                for (const s of data) {
                    init[s._id] = {
                        student: s,
                        wrongTags: [],
                        totalWrong: 0,
                        topSubTag: null,
                        loading: false,
                        loaded: false,
                        error: null,
                    };
                }
                setWeaknessMap(init);
            } catch (err: any) {
                setStudentsError(err?.response?.data?.message || "Failed to load students");
            } finally {
                setLoadingStudents(false);
            }
        })();
    }, [workspace.year, workspace.term]);

    // Load weakness for a specific student (lazy)
    const loadStudentWeakness = useCallback(
        async (studentId: string) => {
            if (weaknessMap[studentId]?.loaded || weaknessMap[studentId]?.loading) return;

            setWeaknessMap((prev) => ({
                ...prev,
                [studentId]: { ...prev[studentId], loading: true, error: null },
            }));

            try {
                // We need full exam data (with questions). getByStudent populates only basic exam fields,
                // so we fetch each result individually with getById to get full question tags.
                const basicResults = await examResultsService.getByStudent(studentId);
                const fullResults: ExamResult[] = await Promise.all(
                    basicResults.map((r) => examResultsService.getById(r._id))
                );

                const wrongTags = analyzeResults(fullResults);
                const topTag = wrongTags.length > 0 ? wrongTags[0] : null;
                const topSubTag = topTag
                    ? topTag.subTag !== "—"
                        ? `${topTag.mainTag} - ${topTag.subTag}`
                        : topTag.mainTag
                    : null;
                const totalWrong = wrongTags.reduce((acc, t) => acc + t.count, 0);

                setWeaknessMap((prev) => ({
                    ...prev,
                    [studentId]: {
                        ...prev[studentId],
                        wrongTags,
                        totalWrong,
                        topSubTag,
                        loading: false,
                        loaded: true,
                        error: null,
                    },
                }));
            } catch (err: any) {
                setWeaknessMap((prev) => ({
                    ...prev,
                    [studentId]: {
                        ...prev[studentId],
                        loading: false,
                        loaded: false,
                        error: err?.response?.data?.message || "Failed to load data",
                    },
                }));
            }
        },
        [weaknessMap]
    );

    // When a student is selected, load their data
    const handleSelectStudent = (studentId: string) => {
        setSelectedId(studentId);
        loadStudentWeakness(studentId);
    };

    // Global top 3 (mainTag - subTag format) from all loaded students
    const globalTop5 = useMemo(() => {
        const globalMap: Record<string, number> = {};
        for (const sw of Object.values(weaknessMap)) {
            for (const tag of sw.wrongTags) {
                const key = tag.subTag !== "—"
                    ? `${tag.mainTag} - ${tag.subTag}`
                    : tag.mainTag;
                globalMap[key] = (globalMap[key] ?? 0) + tag.count;
            }
        }
        return Object.entries(globalMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name, count]) => ({ name, count }));
    }, [weaknessMap]);

    const selectedWeakness = selectedId ? weaknessMap[selectedId] : null;
    const maxCount = selectedWeakness
        ? Math.max(...selectedWeakness.wrongTags.map((t) => t.count), 1)
        : 1;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={onBack} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <AlertTriangle className="h-6 w-6 text-orange-500" />
                        Review Weak Topics
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Click a student to see their detailed mistake analysis
                    </p>
                </div>
            </div>

            {studentsError && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{studentsError}</AlertDescription>
                </Alert>
            )}

            {/* Global Top 3 SubTags */}
            {globalTop5.length > 0 && (
                <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-500/10 via-red-500/5 to-rose-500/10">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-orange-500" />
                            Top 3 Most Missed Topics (All Students)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {globalTop5.map((item, i) => (
                                <div
                                    key={item.name}
                                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/60 dark:bg-white/5 border border-orange-200/50 dark:border-orange-700/30 shadow-sm"
                                >
                                    <span
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${i === 0
                                            ? "bg-red-500"
                                            : i === 1
                                                ? "bg-orange-500"
                                                : i === 2
                                                    ? "bg-amber-500"
                                                    : "bg-yellow-500"
                                            }`}
                                    >
                                        {i + 1}
                                    </span>
                                    <span className="text-sm font-medium">{item.name}</span>
                                    <Badge variant="secondary" className="text-xs">
                                        {item.count} errors
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Main Content: Student List + Detail */}
            <div className="grid lg:grid-cols-[320px_1fr] gap-6">
                {/* Student List */}
                <div className="space-y-3">
                    <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                        <Users className="h-4 w-4" /> Students ({students.length})
                    </h3>

                    {loadingStudents ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                        </div>
                    ) : students.length === 0 ? (
                        <Card className="border-0 shadow-md">
                            <CardContent className="p-8 text-center text-muted-foreground text-sm">
                                No students assigned yet.
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-2">
                            {students.map((student) => {
                                const sw = weaknessMap[student._id];
                                const isSelected = selectedId === student._id;

                                return (
                                    <button
                                        key={student._id}
                                        onClick={() => handleSelectStudent(student._id)}
                                        className={`w-full text-left p-3 rounded-xl border transition-all duration-200 group ${isSelected
                                            ? "bg-primary text-primary-foreground border-primary shadow-lg scale-[1.01]"
                                            : "bg-card hover:bg-muted/50 border-border/50 hover:border-primary/30 hover:shadow-md"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${isSelected
                                                    ? "bg-primary-foreground/20 text-primary-foreground"
                                                    : "bg-gradient-to-br from-orange-400 to-red-500 text-white"
                                                    }`}
                                            >
                                                {student.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-sm truncate">{student.name}</p>
                                                <p
                                                    className={`text-xs truncate ${isSelected ? "text-primary-foreground/70" : "text-muted-foreground"
                                                        }`}
                                                >
                                                    {stableId(student._id)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1 shrink-0">
                                                {sw?.loading && (
                                                    <Loader2 className="h-3.5 w-3.5 animate-spin opacity-60" />
                                                )}
                                                {sw?.loaded && sw.totalWrong > 0 && (
                                                    <Badge
                                                        className={`text-xs border-0 ${isSelected
                                                            ? "bg-primary-foreground/20 text-primary-foreground"
                                                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                            }`}
                                                    >
                                                        {sw.totalWrong} wrong
                                                    </Badge>
                                                )}
                                                <ChevronRight
                                                    className={`h-4 w-4 transition-transform ${isSelected
                                                        ? "text-primary-foreground rotate-90"
                                                        : "text-muted-foreground group-hover:translate-x-0.5"
                                                        }`}
                                                />
                                            </div>
                                        </div>
                                        {/* Quick card: top subtag (when loaded) */}
                                        {sw?.loaded && sw.topSubTag && !isSelected && (
                                            <div className="mt-2 ml-12 text-xs text-muted-foreground flex items-center gap-1">
                                                <Tag className="h-3 w-3 text-orange-400" />
                                                <span className="truncate">
                                                    Most missed:{" "}
                                                    <span className="font-semibold text-orange-600 dark:text-orange-400">
                                                        {sw.topSubTag}
                                                    </span>
                                                </span>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Detail Panel */}
                <div>
                    {!selectedId ? (
                        <Card className="border-0 shadow-md border-dashed h-full">
                            <CardContent className="flex flex-col items-center justify-center h-64 gap-4 text-muted-foreground">
                                <div className="p-4 rounded-full bg-muted/30">
                                    <AlertTriangle className="h-10 w-10 text-orange-300" />
                                </div>
                                <div className="text-center">
                                    <p className="font-medium">Select a student</p>
                                    <p className="text-sm">
                                        Click any student on the left to see their weakness analysis
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : selectedWeakness?.loading ? (
                        <Card className="border-0 shadow-md">
                            <CardContent className="flex items-center justify-center h-64">
                                <div className="text-center space-y-3">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                                    <p className="text-sm text-muted-foreground">
                                        Analyzing exam data for {selectedWeakness.student.name}...
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : selectedWeakness?.error ? (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{selectedWeakness.error}</AlertDescription>
                        </Alert>
                    ) : selectedWeakness?.loaded ? (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-400">
                            {/* Student Header */}
                            <Card className="border-0 shadow-lg overflow-hidden">
                                <div className="bg-gradient-to-r from-orange-500/15 to-red-500/10 p-5 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                                            {selectedWeakness.student.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{selectedWeakness.student.name}</h3>
                                            <p className="text-sm text-muted-foreground">
                                                {selectedWeakness.student.email}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                                            {selectedWeakness.totalWrong}
                                        </p>
                                        <p className="text-xs text-muted-foreground">total wrong answers</p>
                                    </div>
                                </div>

                                {/* Quick Summary Card — top subtag */}
                                {selectedWeakness.topSubTag && (
                                    <CardContent className="pt-4 pb-3">
                                        <div className="flex items-center gap-3 p-3 rounded-xl bg-orange-50 dark:bg-orange-900/10 border border-orange-200/50 dark:border-orange-700/30">
                                            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
                                                <Tag className="h-5 w-5 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                                                    Most frequent mistake
                                                </p>
                                                <p className="text-base font-bold text-orange-700 dark:text-orange-400">
                                                    {selectedWeakness.topSubTag}
                                                </p>
                                            </div>
                                        </div>
                                    </CardContent>
                                )}
                            </Card>

                            {/* Tag Breakdown Table */}
                            {selectedWeakness.wrongTags.length === 0 ? (
                                <Card className="border-0 shadow-md">
                                    <CardContent className="p-10 text-center text-muted-foreground">
                                        <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-40" />
                                        <p>No wrong answers found for this student.</p>
                                        <p className="text-sm mt-1">
                                            They may not have taken any exams yet, or they got everything right! 🎉
                                        </p>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-base flex items-center gap-2">
                                            <Layers className="h-4 w-4 text-primary" />
                                            Full Mistake Breakdown by Tag &amp; Level
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b bg-muted/40">
                                                        <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">
                                                            Master Tag
                                                        </th>
                                                        <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">
                                                            Main Tag
                                                        </th>
                                                        <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">
                                                            Sub Tag
                                                        </th>
                                                        <th className="text-left text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">
                                                            Level
                                                        </th>
                                                        <th className="text-right text-xs font-semibold text-muted-foreground px-4 py-3 uppercase tracking-wider">
                                                            Errors
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y">
                                                    {selectedWeakness.wrongTags.map((tag, i) => (
                                                        <tr
                                                            key={i}
                                                            className="hover:bg-muted/30 transition-colors"
                                                        >
                                                            <td className="px-4 py-3">
                                                                <span className="text-xs text-muted-foreground font-mono">
                                                                    {tag.masterTag}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span className="text-sm font-medium">{tag.mainTag}</span>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <Badge
                                                                    className={`text-xs border-0 ${getSeverityColor(tag.count, maxCount)}`}
                                                                >
                                                                    {tag.subTag}
                                                                </Badge>
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <span
                                                                    className={`text-xs px-2 py-0.5 rounded-md font-medium ${tag.level === "hard" || tag.level === "advanced"
                                                                        ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                                                                        : tag.level === "medium" ||
                                                                            tag.level === "intermediate"
                                                                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                                                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                                                        }`}
                                                                >
                                                                    {tag.level}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <div className="h-1.5 rounded-full bg-muted overflow-hidden w-20 hidden sm:block">
                                                                        <div
                                                                            className="h-full rounded-full bg-red-500 transition-all duration-500"
                                                                            style={{
                                                                                width: `${(tag.count / maxCount) * 100}%`,
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <span className="text-sm font-bold text-red-600 dark:text-red-400 tabular-nums">
                                                                        {tag.count}
                                                                    </span>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Global comparison card */}
                            {globalTop5.length > 0 && (
                                <Card className="border-0 shadow-md bg-muted/20">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm flex items-center gap-2">
                                            <BarChart3 className="h-4 w-4 text-primary" />
                                            Class-Wide Top Mistakes (for context)
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {globalTop5.map((item, i) => {
                                                const isStudentTop =
                                                    selectedWeakness.topSubTag === item.name;
                                                return (
                                                    <span
                                                        key={item.name}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${isStudentTop
                                                            ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
                                                            : "bg-muted text-muted-foreground border-border/50"
                                                            }`}
                                                    >
                                                        #{i + 1} {item.name}
                                                        {isStudentTop && " ← this student"}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
