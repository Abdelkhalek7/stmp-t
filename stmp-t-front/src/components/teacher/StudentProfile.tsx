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
  Area,
  AreaChart,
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
      return {
        name: exam?.title || `Exam ${idx + 1}`,
        score: r.percentage,
        date: new Date(r.submittedAt || r.createdAt).toLocaleDateString(
          "en-US",
          { month: "short", day: "numeric" },
        ),
      };
    });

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
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart className="h-5 w-5 text-primary" />
                Grade Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="scoreGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="hsl(var(--primary))"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      className="fill-muted-foreground"
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12 }}
                      className="fill-muted-foreground"
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="rounded-lg bg-popover border shadow-md p-3 text-sm">
                            <p className="font-semibold truncate max-w-48">
                              {d.name}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              {d.date}
                            </p>
                            <p className="mt-1 font-bold text-primary">
                              {d.score}%
                            </p>
                          </div>
                        );
                      }}
                    />
                    <ReferenceLine
                      y={60}
                      stroke="hsl(var(--destructive))"
                      strokeDasharray="4 4"
                      label={{
                        value: "Pass 60%",
                        position: "insideTopRight",
                        fontSize: 11,
                        fill: "hsl(var(--destructive))",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      fill="url(#scoreGradient)"
                      dot={{
                        r: 4,
                        fill: "hsl(var(--primary))",
                        strokeWidth: 2,
                        stroke: "hsl(var(--background))",
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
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
