import { useState, useEffect, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    ArrowLeft,
    BarChart2,
    Search,
    Loader2,
    AlertCircle,
    GraduationCap,
    Mail,
    TrendingUp,
    TrendingDown,
    Minus,
    Award,
    FileText,
    BarChart,
    ChevronRight,
    Sparkles,
    Download,
    Printer,
} from "lucide-react";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    Bar,
    Cell,
    Line,
    ComposedChart,
    PieChart,
    Pie,
} from "recharts";
import { usersService } from "@/services";
import { examResultsService } from "@/services/exam-results.service";
import type { User, ExamResult, Exam, ExamQuestion } from "@/types";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import * as XLSX from "xlsx";

interface AllStatisticsProps {
    onBack: () => void;
}

function getLetterGrade(score: number): { grade: string; color: string } {
    if (score >= 90) return { grade: "A+", color: "text-emerald-600 dark:text-emerald-400" };
    if (score >= 80) return { grade: "A", color: "text-emerald-600 dark:text-emerald-400" };
    if (score >= 70) return { grade: "B", color: "text-blue-600 dark:text-blue-400" };
    if (score >= 60) return { grade: "C", color: "text-amber-600 dark:text-amber-400" };
    if (score >= 50) return { grade: "D", color: "text-orange-600 dark:text-orange-400" };
    return { grade: "F", color: "text-red-600 dark:text-red-400" };
}

interface WrongTag {
    mainTag: string;
    subTag: string;
    count: number;
}

function analyzeWeakness(results: ExamResult[]): WrongTag[] {
    const map: Record<string, WrongTag> = {};
    for (const result of results) {
        const exam = result.exam as any;
        if (!exam?.questions) continue;
        for (const answer of result.answers) {
            if (answer.isCorrect) continue;
            const q: ExamQuestion = exam.questions[answer.questionIndex];
            if (!q) continue;
            const key = `${q.mainTag ?? ""}|${q.subTag ?? ""}`;
            if (!map[key]) {
                map[key] = { mainTag: q.mainTag ?? "—", subTag: q.subTag ?? "—", count: 0 };
            }
            map[key].count++;
        }
    }
    return Object.values(map).sort((a, b) => b.count - a.count);
}

function formatWeaknessLabel(t: WrongTag) {
    return t.subTag !== "—" ? `${t.mainTag} - ${t.subTag}` : t.mainTag;
}

function generateSummary(
    results: ExamResult[],
    averageScore: number,
    studentName: string
): { text: string; icon: "up" | "down" | "stable" } {
    if (results.length === 0) {
        return {
            text: `${studentName} has not completed any exams yet. Once they start taking exams, detailed progress insights will appear here.`,
            icon: "stable",
        };
    }
    const sorted = [...results].sort(
        (a, b) =>
            new Date(a.submittedAt || a.createdAt).getTime() -
            new Date(b.submittedAt || b.createdAt).getTime()
    );
    const lastScore = sorted[sorted.length - 1]?.percentage ?? 0;
    const firstScore = sorted[0]?.percentage ?? 0;
    const trend = lastScore - firstScore;
    const passRate = results.filter((r) => r.percentage >= 60).length / results.length;

    if (trend >= 10) {
        const s1 = `${studentName} is showing strong and consistent improvement, gaining ${trend.toFixed(0)} points from their first to most recent exam.`;
        const s2 = `With an average score of ${averageScore}% and a pass rate of ${Math.round(passRate * 100)}%, this student is clearly putting in effort and progressing well.`;
        const s3 =
            averageScore >= 75
                ? "Keep encouraging this student — they're on a great trajectory and may soon reach excellence."
                : "Continue to provide positive reinforcement and targeted practice to help them push past the 75% mark.";
        return { text: `${s1} ${s2} ${s3}`, icon: "up" };
    }
    if (trend <= -10) {
        const s1 = `${studentName}'s performance has shown a concerning decline of ${Math.abs(trend).toFixed(0)} points from their first to most recent exam.`;
        const s2 = `Their current average is ${averageScore}%, and their pass rate is ${Math.round(passRate * 100)}% — both of which need attention.`;
        const s3 =
            averageScore < 60
                ? "Immediate intervention is recommended: consider additional practice sessions, reviewing weak topics together, and checking if they need extra support."
                : "Consider scheduling a one-on-one review session to understand the cause of the recent dip and provide targeted guidance.";
        return { text: `${s1} ${s2} ${s3}`, icon: "down" };
    }
    const s1 = `${studentName} is performing consistently, maintaining an average score of ${averageScore}% across ${results.length} exam${results.length !== 1 ? "s" : ""}.`;
    const s2 =
        passRate >= 0.7
            ? `They pass ${Math.round(passRate * 100)}% of their exams, which is a solid foundation — but there's room to push higher.`
            : `Their pass rate of ${Math.round(passRate * 100)}% suggests they are borderline in some areas and would benefit from focused topic review.`;
    const s3 =
        averageScore >= 70
            ? "Encourage them to challenge themselves with harder material. A slight push in effort could unlock a significant performance jump."
            : "Recommend reviewing the topics where they score lowest and building confidence through consistent, targeted practice.";
    return { text: `${s1} ${s2} ${s3}`, icon: "stable" };
}

interface StudentDetailProps {
    student: User;
    onClose: () => void;
}

function StudentDetail({ student, onClose }: StudentDetailProps) {
    const [results, setResults] = useState<ExamResult[]>([]);
    const [fullResults, setFullResults] = useState<ExamResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const basic = await examResultsService.getByStudent(student._id);
                setResults(basic);
                // Fetch full results with question tags for weakness analysis
                const full = await Promise.all(basic.map((r) => examResultsService.getById(r._id)));
                setFullResults(full);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Failed to load results");
            } finally {
                setLoading(false);
            }
        })();
    }, [student._id]);

    const totalExams = results.length;
    const averageScore =
        totalExams > 0
            ? Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / totalExams)
            : 0;
    const { grade, color: gradeColor } = getLetterGrade(averageScore);

    const chartData = [...results]
        .sort(
            (a, b) =>
                new Date(a.submittedAt || a.createdAt).getTime() -
                new Date(b.submittedAt || b.createdAt).getTime()
        )
        .map((r, idx) => {
            const exam = r.exam as any as Exam;
            return {
                index: idx + 1,
                name: exam?.title || `Exam ${idx + 1}`,
                score: r.percentage,
                date: new Date(r.submittedAt || r.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                }),
            };
        });

    const excellent = results.filter((r) => r.percentage >= 80).length;
    const good = results.filter((r) => r.percentage >= 60 && r.percentage < 80).length;
    const needsWork = results.filter((r) => r.percentage < 60).length;
    const donutData = [
        { name: "Excellent (≥80%)", value: excellent, fill: "#10b981" },
        { name: "Good (60–79%)", value: good, fill: "#f59e0b" },
        { name: "Needs Work (<60%)", value: needsWork, fill: "#ef4444" },
    ].filter((d) => d.value > 0);

    const weaknesses = analyzeWeakness(fullResults).slice(0, 3);
    const summary = generateSummary(results, averageScore, student.name.split(" ")[0]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <>
            {/* ═══════════════════════ PRINT-ONLY SECTION ═══════════════════════ */}
            <div
                ref={printRef}
                className="hidden print:block print:p-8 print:text-black print:bg-white"
            >
                {/* Print Header */}
                <div className="print:border-b print:pb-4 print:mb-6">
                    <h1 className="print:text-2xl print:font-bold">{student.name}</h1>
                    <p className="print:text-sm print:text-gray-500">{student.email}</p>
                    <p className="print:text-xs print:text-gray-400 print:mt-1">
                        Report generated: {new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                </div>

                {/* Print Stats */}
                <div className="print:grid print:grid-cols-3 print:gap-4 print:mb-6">
                    {[
                        { label: "Exams Taken", value: String(totalExams) },
                        { label: "Average Score", value: `${averageScore}%` },
                        { label: "Grade", value: grade },
                    ].map((s) => (
                        <div key={s.label} className="print:border print:rounded print:p-3 print:text-center">
                            <p className="print:text-xl print:font-bold">{s.value}</p>
                            <p className="print:text-xs print:text-gray-500">{s.label}</p>
                        </div>
                    ))}
                </div>

                {/* Print Summary */}
                <div className="print:mb-6 print:p-4 print:bg-gray-50 print:rounded print:border">
                    <h2 className="print:text-sm print:font-bold print:uppercase print:tracking-wide print:text-gray-600 print:mb-2">
                        Student Assessment
                    </h2>
                    <p className="print:text-sm print:leading-relaxed">{summary.text}</p>
                </div>

                {/* Print Exam Table */}
                {chartData.length > 0 && (
                    <div className="print:mb-6">
                        <h2 className="print:text-sm print:font-bold print:uppercase print:tracking-wide print:text-gray-600 print:mb-2">
                            Exam Results
                        </h2>
                        <table className="print:w-full print:text-sm print:border-collapse">
                            <thead>
                                <tr className="print:bg-gray-100">
                                    <th className="print:border print:p-2 print:text-left">#</th>
                                    <th className="print:border print:p-2 print:text-left">Exam</th>
                                    <th className="print:border print:p-2 print:text-left">Date</th>
                                    <th className="print:border print:p-2 print:text-right">Score</th>
                                    <th className="print:border print:p-2 print:text-right">Grade</th>
                                </tr>
                            </thead>
                            <tbody>
                                {chartData.map((d, i) => (
                                    <tr key={i} className="print:odd:bg-white print:even:bg-gray-50">
                                        <td className="print:border print:p-2">{i + 1}</td>
                                        <td className="print:border print:p-2">{d.name}</td>
                                        <td className="print:border print:p-2">{d.date}</td>
                                        <td className="print:border print:p-2 print:text-right">{d.score}%</td>
                                        <td className="print:border print:p-2 print:text-right">{getLetterGrade(d.score).grade}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Print Top 3 Weaknesses */}
                {weaknesses.length > 0 && (
                    <div>
                        <h2 className="print:text-sm print:font-bold print:uppercase print:tracking-wide print:text-gray-600 print:mb-2">
                            Top 3 Weak Topics
                        </h2>
                        <ol className="print:list-decimal print:pl-5 print:space-y-1">
                            {weaknesses.map((w, i) => (
                                <li key={i} className="print:text-sm">
                                    {formatWeaknessLabel(w)}
                                    <span className="print:text-gray-400 print:ml-2">({w.count} errors)</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
            </div>

            {/* ═══════════════════════ SCREEN SECTION ═══════════════════════ */}
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-400 print:hidden">
                {/* Student Header */}
                <Card className="border-0 shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-5 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center border-2 border-background shadow-md shrink-0">
                            <GraduationCap className="h-8 w-8 text-primary" />
                        </div>
                        <div className="flex-1 text-center sm:text-left">
                            <h3 className="text-xl font-bold">{student.name}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 justify-center sm:justify-start">
                                <Mail className="h-3.5 w-3.5" /> {student.email}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrint}
                                className="gap-2 hidden sm:flex"
                            >
                                <Printer className="h-4 w-4" />
                                Print Report
                            </Button>
                            <Button variant="ghost" size="icon" onClick={onClose}>
                                <ArrowLeft className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Score Stats */}
                    <CardContent className="p-5">
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-3 rounded-xl bg-muted/30">
                                <FileText className="h-5 w-5 mx-auto text-primary mb-1" />
                                <p className="text-2xl font-bold">{totalExams}</p>
                                <p className="text-xs text-muted-foreground">Exams Taken</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-muted/30">
                                <BarChart className="h-5 w-5 mx-auto text-primary mb-1" />
                                <p className="text-2xl font-bold">{averageScore}%</p>
                                <p className="text-xs text-muted-foreground">Average Score</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-muted/30">
                                <Award className="h-5 w-5 mx-auto text-primary mb-1" />
                                <p className={`text-2xl font-bold ${gradeColor}`}>{grade}</p>
                                <p className="text-xs text-muted-foreground">Grade</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Smart Summary */}
                <Card className="border-0 shadow-md bg-gradient-to-r from-violet-500/5 to-indigo-500/5">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-violet-500" />
                            Student Summary
                            <Badge
                                className={`ml-auto text-xs border-0 ${summary.icon === "up"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                                    : summary.icon === "down"
                                        ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                        : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                    }`}
                            >
                                {summary.icon === "up" ? (
                                    <TrendingUp className="h-3 w-3 mr-1 inline" />
                                ) : summary.icon === "down" ? (
                                    <TrendingDown className="h-3 w-3 mr-1 inline" />
                                ) : (
                                    <Minus className="h-3 w-3 mr-1 inline" />
                                )}
                                {summary.icon === "up" ? "Improving" : summary.icon === "down" ? "Declining" : "Stable"}
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-foreground/80 leading-relaxed">{summary.text}</p>
                    </CardContent>
                </Card>

                {loading ? (
                    <div className="flex items-center justify-center h-48 bg-muted/10 rounded-xl border">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                ) : chartData.length > 0 ? (
                    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
                        {/* Progress Chart */}
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <BarChart className="h-4 w-4 text-primary" />
                                    Grade Progress
                                </CardTitle>
                                <p className="text-xs text-muted-foreground">Score per exam over time</p>
                            </CardHeader>
                            <CardContent>
                                <div className="h-72 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="statBarGreen" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.9} />
                                                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.7} />
                                                </linearGradient>
                                                <linearGradient id="statBarAmber" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.9} />
                                                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.7} />
                                                </linearGradient>
                                                <linearGradient id="statBarRed" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#f87171" stopOpacity={0.9} />
                                                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0.7} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted/50" />
                                            <XAxis dataKey="index" tick={{ fontSize: 11 }} className="fill-muted-foreground" axisLine={false} tickLine={false} tickFormatter={(v) => `E${v}`} />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} className="fill-muted-foreground" tickFormatter={(v) => `${v}%`} axisLine={false} tickLine={false} />
                                            <Tooltip
                                                cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                                                content={({ active, payload }) => {
                                                    if (!active || !payload?.length) return null;
                                                    const d = payload[0].payload;
                                                    const tColor = d.score >= 80 ? "text-emerald-500" : d.score >= 60 ? "text-amber-500" : "text-red-500";
                                                    return (
                                                        <div className="rounded-xl bg-popover/95 backdrop-blur border shadow-lg p-3 text-sm min-w-40">
                                                            <p className="font-semibold truncate max-w-48">{d.name}</p>
                                                            <p className="text-muted-foreground text-xs mb-2">
                                                                Exam {d.index} &middot; {d.date}
                                                            </p>
                                                            <div className="flex items-baseline gap-1">
                                                                <span className={`text-2xl font-bold ${tColor}`}>{d.score}%</span>
                                                                <span className="text-muted-foreground text-xs">
                                                                    {d.score >= 80 ? "Excellent (" : d.score >= 60 ? "Good (" : "Needs work ("}
                                                                    {getLetterGrade(d.score).grade}
                                                                    {")"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                }}
                                            />
                                            <ReferenceLine y={60} stroke="#ef4444" strokeDasharray="6 3" strokeOpacity={0.5} label={{ value: "Pass 60%", position: "insideTopRight", fontSize: 10, fill: "#ef4444", fontWeight: 600 }} />
                                            <ReferenceLine y={80} stroke="#10b981" strokeDasharray="6 3" strokeOpacity={0.35} label={{ value: "Excellent 80%", position: "insideTopRight", fontSize: 10, fill: "#10b981", fontWeight: 600 }} />
                                            <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={48} animationDuration={800}>
                                                {chartData.map((entry, i) => (
                                                    <Cell key={i} fill={entry.score >= 80 ? "url(#statBarGreen)" : entry.score >= 60 ? "url(#statBarAmber)" : "url(#statBarRed)"} />
                                                ))}
                                            </Bar>
                                            <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2 }} animationDuration={1200} />
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Donut + Top Weaknesses */}
                        <div className="flex flex-col gap-4">
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-base">Distribution</CardTitle>
                                    <p className="text-xs text-muted-foreground">Score breakdown</p>
                                </CardHeader>
                                <CardContent className="flex flex-col items-center gap-4">
                                    <div className="h-44 w-44 relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie data={donutData} cx="50%" cy="50%" innerRadius={48} outerRadius={76} paddingAngle={4} dataKey="value" strokeWidth={0} animationDuration={800}>
                                                    {donutData.map((entry, i) => (
                                                        <Cell key={i} fill={entry.fill} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    content={({ active, payload }) => {
                                                        if (!active || !payload?.length) return null;
                                                        const d = payload[0].payload;
                                                        return (
                                                            <div className="rounded-lg bg-popover/95 backdrop-blur border shadow-lg p-2.5 text-sm">
                                                                <span className="inline-block w-2.5 h-2.5 rounded-full mr-1.5" style={{ backgroundColor: d.fill }} />
                                                                <span className="font-medium">{d.name}</span>
                                                                <span className="ml-2 font-bold">{d.value}</span>
                                                            </div>
                                                        );
                                                    }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                            <span className="text-2xl font-bold">{totalExams}</span>
                                            <span className="text-xs text-muted-foreground">exams</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 w-full">
                                        {[
                                            { label: "Excellent (≥80%)", count: excellent, color: "bg-emerald-500" },
                                            { label: "Good (60–79%)", count: good, color: "bg-amber-500" },
                                            { label: "Needs Work (<60%)", count: needsWork, color: "bg-red-500" },
                                        ].map((item) => (
                                            <div key={item.label} className="flex items-center justify-between text-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-3 h-3 rounded-full ${item.color}`} />
                                                    <span className="text-muted-foreground text-xs">{item.label}</span>
                                                </div>
                                                <span className="font-semibold">{item.count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Top 3 Weaknesses */}
                            {weaknesses.length > 0 && (
                                <Card className="border-0 shadow-md bg-orange-50/50 dark:bg-orange-900/10">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm">Top Weak Topics</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {weaknesses.map((w, i) => (
                                            <div key={i} className="flex items-center gap-2 text-xs">
                                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 ${i === 0 ? "bg-red-500" : i === 1 ? "bg-orange-500" : "bg-amber-500"}`}>
                                                    {i + 1}
                                                </span>
                                                <span className="truncate text-foreground/80">{formatWeaknessLabel(w)}</span>
                                                <Badge variant="secondary" className="ml-auto shrink-0 text-xs">{w.count}</Badge>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                ) : (
                    <Card className="border-0 shadow-md bg-muted/20">
                        <CardContent className="p-10 text-center text-muted-foreground">
                            <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                            <p>No exam results yet for this student.</p>
                        </CardContent>
                    </Card>
                )}

                {/* Mobile Print Button */}
                <div className="sm:hidden">
                    <Button variant="outline" onClick={handlePrint} className="w-full gap-2">
                        <Printer className="h-4 w-4" />
                        Print Report
                    </Button>
                </div>
            </div>
        </>
    );
}

export function AllStatistics({ onBack }: AllStatisticsProps) {
    const { workspace } = useWorkspace();
    const [students, setStudents] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await usersService.getMyStudents(workspace.year, workspace.term);
                setStudents(data);
            } catch (err: any) {
                setError(err?.response?.data?.message || "Failed to load students");
            } finally {
                setLoading(false);
            }
        })();
    }, [workspace.year, workspace.term]);

    const filtered = useMemo(
        () =>
            students.filter(
                (s) =>
                    s.name.toLowerCase().includes(search.toLowerCase()) ||
                    s.email.toLowerCase().includes(search.toLowerCase())
            ),
        [students, search]
    );

    const handleExportXLSX = async () => {
        try {
            setExporting(true);

            const rows: Record<string, string | number>[] = [];

            for (const student of students) {
                const avgScore = student.avgScore ?? 0;
                const { grade } = getLetterGrade(avgScore);

                // Fetch full results for weakness analysis
                let weakness1 = "", weakness2 = "", weakness3 = "";
                try {
                    const basic = await examResultsService.getByStudent(student._id);
                    const full = await Promise.all(basic.map((r) => examResultsService.getById(r._id)));
                    const weaknesses = analyzeWeakness(full).slice(0, 3);
                    weakness1 = weaknesses[0] ? formatWeaknessLabel(weaknesses[0]) : "";
                    weakness2 = weaknesses[1] ? formatWeaknessLabel(weaknesses[1]) : "";
                    weakness3 = weaknesses[2] ? formatWeaknessLabel(weaknesses[2]) : "";
                } catch {
                    // leave blank if fetch fails
                }

                const passRate =
                    student.examCount && student.examCount > 0
                        ? `${Math.round((avgScore / 100) * 100)}%`
                        : "—";

                rows.push({
                    Name: student.name,
                    Email: student.email,
                    "Avg Score (%)": avgScore,
                    Grade: grade,
                    "Exams Taken": student.examCount ?? 0,
                    "Pass Rate": passRate,
                    "Weakness #1": weakness1,
                    "Weakness #2": weakness2,
                    "Weakness #3": weakness3,
                });
            }

            const ws = XLSX.utils.json_to_sheet(rows);

            // Auto-width columns
            const colWidths = Object.keys(rows[0] || {}).map((key) => ({
                wch: Math.max(key.length, ...rows.map((r) => String(r[key] ?? "").length)) + 2,
            }));
            ws["!cols"] = colWidths;

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, `Sec${workspace.year} Term${workspace.term}`);

            const filename = `student_report_sec${workspace.year}_term${workspace.term}_${new Date().toISOString().slice(0, 10)}.xlsx`;
            XLSX.writeFile(wb, filename);
        } finally {
            setExporting(false);
        }
    };

    if (selectedStudent) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" onClick={() => setSelectedStudent(null)} className="gap-2">
                        <ArrowLeft className="h-4 w-4" />
                        Back to List
                    </Button>
                </div>
                <StudentDetail student={selectedStudent} onClose={() => setSelectedStudent(null)} />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center gap-4 flex-wrap">
                <Button variant="ghost" onClick={onBack} className="gap-2">
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>
                <div className="flex-1">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <BarChart2 className="h-6 w-6 text-primary" />
                        All Statistics
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Select a student to view their full performance analytics
                    </p>
                </div>
                <Button
                    variant="outline"
                    onClick={handleExportXLSX}
                    disabled={exporting || students.length === 0}
                    className="gap-2 shrink-0"
                >
                    {exporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4" />
                    )}
                    {exporting ? "Exporting…" : "Export XLSX"}
                </Button>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {/* Search Bar */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search students by name or email…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    {!loading && (
                        <p className="text-xs text-muted-foreground mt-2">
                            {filtered.length} student{filtered.length !== 1 ? "s" : ""} found
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Student Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : filtered.length === 0 ? (
                <Card className="border-0 shadow-md">
                    <CardContent className="p-12 text-center">
                        <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-40" />
                        <h3 className="font-semibold mb-2">
                            {search ? "No matching students" : "No students assigned"}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                            {search ? "Try a different search query" : "Ask the admin to assign students to your account."}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filtered.map((student) => {
                        const avgScore = student.avgScore ?? 0;
                        const { grade, color: gradeColor } = getLetterGrade(avgScore);
                        const scoreColor =
                            avgScore >= 75 ? "bg-emerald-500" : avgScore >= 60 ? "bg-amber-500" : "bg-red-500";

                        return (
                            <button
                                key={student._id}
                                onClick={() => setSelectedStudent(student)}
                                className="text-left group"
                            >
                                <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 overflow-hidden cursor-pointer">
                                    <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-4 flex items-center gap-3">
                                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/30 to-accent/40 flex items-center justify-center text-primary font-bold text-lg shadow-sm shrink-0 group-hover:scale-105 transition-transform">
                                            {student.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold truncate group-hover:text-primary transition-colors">
                                                {student.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                                    </div>
                                    <CardContent className="p-4 pt-3">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="h-1.5 w-24 rounded-full bg-muted overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-700 ${scoreColor}`}
                                                        style={{ width: `${Math.min(avgScore, 100)}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-semibold tabular-nums">
                                                    {avgScore > 0 ? `${avgScore}%` : "—"}
                                                </span>
                                            </div>
                                            <span className={`text-lg font-bold ${gradeColor}`}>
                                                {avgScore > 0 ? grade : "—"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1">
                                                <FileText className="h-3 w-3" />
                                                {student.examCount ?? 0} exams
                                            </span>
                                            {student.year && (
                                                <Badge variant="secondary" className="text-xs">
                                                    Year {student.year}
                                                </Badge>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
