import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  GraduationCap,
  Mail,
  Loader2,
  AlertCircle,
  FileText,
  Clock,
  Award,
  BarChart,
  CheckCircle2,
  XCircle,
  Download,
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
import { examResultsService } from "@/services";
import type { User, ExamResult, Exam } from "@/types";
import { useNavigate } from "react-router-dom";

interface StudentProfileProps {
  student: User;
  onBack: () => void;
}

export function StudentProfile({ student, onBack }: StudentProfileProps) {
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await examResultsService.getByStudent(student._id);
        setResults(data);
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load student statistics",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [student._id]);

  // Compute stats
  const totalExams = results.length;
  const averageScore =
    totalExams > 0
      ? Math.round(
          results.reduce((acc, r) => acc + r.percentage, 0) / totalExams,
        )
      : 0;
  const passedExams = results.filter((r) => r.percentage >= 60).length;

  // Chart data — chronological order (oldest first)
  const chartData = [...results]
    .sort(
      (a, b) =>
        new Date(a.submittedAt || a.createdAt).getTime() -
        new Date(b.submittedAt || b.createdAt).getTime(),
    )
    .map((r, idx) => {
      const exam = r.exam as any as Exam;
      const score = r.percentage;
      return {
        name: exam?.title || `Exam ${idx + 1}`,
        score,
        date: new Date(r.submittedAt || r.createdAt).toLocaleDateString(
          "en-US",
          { month: "short", day: "numeric" },
        ),
        fill: score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444",
      };
    });

  // Score distribution for donut chart
  const excellent = results.filter((r) => r.percentage >= 80).length;
  const good = results.filter(
    (r) => r.percentage >= 60 && r.percentage < 80,
  ).length;
  const needsWork = results.filter((r) => r.percentage < 60).length;
  const donutData = [
    { name: "Excellent (≥80%)", value: excellent, fill: "#10b981" },
    { name: "Good (60–79%)", value: good, fill: "#f59e0b" },
    { name: "Needs Work (<60%)", value: needsWork, fill: "#ef4444" },
  ].filter((d) => d.value > 0);

  // PDF Export
  const handleExportPdf = useCallback(async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");

      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      // If content overflows one page, add more pages
      const pageHeight = pdf.internal.pageSize.getHeight();
      if (pdfHeight > pageHeight) {
        let remainingHeight = pdfHeight - pageHeight;
        let position = -pageHeight;
        while (remainingHeight > 0) {
          pdf.addPage();
          position -= pageHeight;
          pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
          remainingHeight -= pageHeight;
        }
      }

      pdf.save(`${student.name.replace(/\s+/g, "_")}_Report.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setExporting(false);
    }
  }, [student.name]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Button>
        <Button
          variant="outline"
          onClick={handleExportPdf}
          disabled={exporting || loading || results.length === 0}
          className="gap-2"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Export PDF
        </Button>
      </div>

      {/* ---- Printable area ---- */}
      <div ref={reportRef} className="space-y-6">
        {/* Student Header */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="bg-linear-to-r from-primary/10 to-accent/10 p-6 md:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="h-24 w-24 md:h-32 md:w-32 rounded-full bg-primary/20 flex flex-col items-center justify-center shrink-0 border-4 border-background shadow-md">
              <GraduationCap className="h-10 w-10 md:h-12 md:w-12 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                {student.name}
              </h2>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4" />
                  {student.email}
                </span>
                <span className="hidden sm:inline">&bull;</span>
                <Badge variant="secondary" className="capitalize px-3">
                  {student.role}
                </Badge>
              </div>
            </div>
          </div>

          <CardContent className="p-6 md:p-8">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-0 shadow-md bg-muted/30">
                <CardContent className="p-6 text-center">
                  <FileText className="h-8 w-8 mx-auto text-primary mb-3" />
                  <p className="text-3xl font-bold">{totalExams}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Exams Taken
                  </p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-md bg-muted/30">
                <CardContent className="p-6 text-center">
                  <BarChart className="h-8 w-8 mx-auto text-primary mb-3" />
                  <p className="text-3xl font-bold">{averageScore}%</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Average Score
                  </p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-md bg-muted/30">
                <CardContent className="p-6 text-center">
                  <Award className="h-8 w-8 mx-auto text-primary mb-3" />
                  <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                    {passedExams}{" "}
                    <span className="text-lg text-muted-foreground">
                      / {totalExams}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Exams Passed
                  </p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Grade Tracking Chart */}
        {!loading && chartData.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            {/* Main bar + trend chart */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart className="h-5 w-5 text-primary" />
                  Grade Progress
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Score per exam over time
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="barGreen"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#34d399"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="100%"
                            stopColor="#10b981"
                            stopOpacity={0.7}
                          />
                        </linearGradient>
                        <linearGradient
                          id="barAmber"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#fbbf24"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="100%"
                            stopColor="#f59e0b"
                            stopOpacity={0.7}
                          />
                        </linearGradient>
                        <linearGradient id="barRed" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="0%"
                            stopColor="#f87171"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="100%"
                            stopColor="#ef4444"
                            stopOpacity={0.7}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        className="stroke-muted/50"
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 11 }}
                        className="fill-muted-foreground"
                        tickFormatter={(v) => `${v}%`}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload;
                          const color =
                            d.score >= 80
                              ? "text-emerald-500"
                              : d.score >= 60
                                ? "text-amber-500"
                                : "text-red-500";
                          return (
                            <div className="rounded-xl bg-popover/95 backdrop-blur border shadow-lg p-3 text-sm min-w-40">
                              <p className="font-semibold truncate max-w-48">
                                {d.name}
                              </p>
                              <p className="text-muted-foreground text-xs mb-2">
                                {d.date}
                              </p>
                              <div className="flex items-baseline gap-1">
                                <span className={`text-2xl font-bold ${color}`}>
                                  {d.score}%
                                </span>
                                <span className="text-muted-foreground text-xs">
                                  {d.score >= 80
                                    ? "Excellent"
                                    : d.score >= 60
                                      ? "Good"
                                      : "Needs work"}
                                </span>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <ReferenceLine
                        y={60}
                        stroke="#ef4444"
                        strokeDasharray="6 3"
                        strokeOpacity={0.5}
                        label={{
                          value: "Pass 60%",
                          position: "insideTopRight",
                          fontSize: 10,
                          fill: "#ef4444",
                          fontWeight: 600,
                        }}
                      />
                      <ReferenceLine
                        y={80}
                        stroke="#10b981"
                        strokeDasharray="6 3"
                        strokeOpacity={0.35}
                        label={{
                          value: "Excellent 80%",
                          position: "insideTopRight",
                          fontSize: 10,
                          fill: "#10b981",
                          fontWeight: 600,
                        }}
                      />
                      <Bar
                        dataKey="score"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={48}
                        animationDuration={800}
                      >
                        {chartData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={
                              entry.score >= 80
                                ? "url(#barGreen)"
                                : entry.score >= 60
                                  ? "url(#barAmber)"
                                  : "url(#barRed)"
                            }
                          />
                        ))}
                      </Bar>
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        dot={{
                          r: 4,
                          fill: "#8b5cf6",
                          strokeWidth: 2,
                          stroke: "#fff",
                        }}
                        activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2 }}
                        animationDuration={1200}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Score distribution donut */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Distribution</CardTitle>
                <p className="text-sm text-muted-foreground">Score breakdown</p>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                <div className="h-48 w-48 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                        animationDuration={800}
                      >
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
                              <span
                                className="inline-block w-2.5 h-2.5 rounded-full mr-1.5"
                                style={{ backgroundColor: d.fill }}
                              />
                              <span className="font-medium">{d.name}</span>
                              <span className="ml-2 font-bold">{d.value}</span>
                            </div>
                          );
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center label */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-bold">{totalExams}</span>
                    <span className="text-xs text-muted-foreground">exams</span>
                  </div>
                </div>
                {/* Legend */}
                <div className="space-y-2 w-full">
                  {[
                    {
                      label: "Excellent (≥80%)",
                      count: excellent,
                      color: "bg-emerald-500",
                    },
                    {
                      label: "Good (60–79%)",
                      count: good,
                      color: "bg-amber-500",
                    },
                    {
                      label: "Needs Work (<60%)",
                      count: needsWork,
                      color: "bg-red-500",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-3 h-3 rounded-full ${item.color}`}
                        />
                        <span className="text-muted-foreground">
                          {item.label}
                        </span>
                      </div>
                      <span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Exam History */}
        <h3 className="text-xl font-bold mt-8 mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Exam History
        </h3>

        {loading ? (
          <div className="flex items-center justify-center h-48 bg-muted/10 rounded-xl border">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : results.length === 0 ? (
          <Card className="border-0 shadow-md bg-muted/20">
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
              <p className="text-muted-foreground">
                This student hasn't completed any exams yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {results.map((result) => {
              const exam = result.exam as any as Exam;
              const isPassing = result.percentage >= 60;

              return (
                <Card
                  key={result._id}
                  className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/teacher/result/${result._id}`)}
                >
                  <div className="flex flex-col sm:flex-row items-center p-4 md:p-5 gap-4">
                    <div
                      className={`shrink-0 h-10 w-10 md:h-12 md:w-12 rounded-full flex items-center justify-center ${
                        isPassing
                          ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                          : "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                      }`}
                    >
                      {isPassing ? (
                        <CheckCircle2 className="h-5 w-5 md:h-6 md:w-6" />
                      ) : (
                        <XCircle className="h-5 w-5 md:h-6 md:w-6" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <h4 className="font-semibold text-base md:text-lg truncate">
                        {exam?.title || "Unknown Exam"}
                      </h4>
                      <div className="flex items-center justify-center sm:justify-start gap-3 mt-1 text-xs md:text-sm text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(
                            result.submittedAt || result.updatedAt,
                          ).toLocaleDateString()}
                        </span>
                        {exam?.category && (
                          <>
                            <span className="hidden sm:inline">&bull;</span>
                            <span className="capitalize">{exam.category}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-center sm:text-right w-32 border-t sm:border-t-0 sm:border-l pt-3 sm:pt-0 sm:pl-4 mt-2 sm:mt-0">
                      <p
                        className={`text-xl md:text-2xl font-bold ${
                          isPassing
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {result.percentage}%
                      </p>
                      <p className="text-xs font-medium text-muted-foreground">
                        {result.score} / {result.totalPoints} pts
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      {/* ---- End printable area ---- */}
    </div>
  );
}
