import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Users,
  TrendingUp,
  CheckCircle,
  XCircle,
  FileText,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface ExamPerf {
  id: string;
  title: string;
  participants: number;
  totalStudents: number;
  avgScore: number;
  passed: number;
  failed: number;
  status: string;
  date: string;
}

interface ExamPerformanceProps {
  data?: ExamPerf[];
  loading?: boolean;
}

export function ExamPerformance({ data, loading }: ExamPerformanceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc" | "none">("none");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const exams = data || [];

  const toggleSort = () => {
    if (sortOrder === "none") setSortOrder("desc");
    else if (sortOrder === "desc") setSortOrder("asc");
    else setSortOrder("none");
    setCurrentPage(1);
  };

  const filteredAndSortedExams = [...exams]
    .filter((exam) => exam.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortOrder === "none") return 0; // maintain default order (Active first, then date)
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });

  const totalItems = filteredAndSortedExams.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedExams = filteredAndSortedExams.slice(startIndex, startIndex + itemsPerPage);

  if (!loading && exams.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Exam Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-8">
            No exams with results yet. Create and publish exams to see performance data.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-3 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="text-lg md:text-xl flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Exam Performance
          </CardTitle>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search exams..."
                className="pl-8 bg-muted/50 border-border/50"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              className="bg-muted/50 border-border/50 shrink-0"
              onClick={toggleSort}
              title="Sort by Date"
            >
              {sortOrder === "none" ? (
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              ) : sortOrder === "desc" ? (
                <ArrowDown className="h-4 w-4 text-primary" />
              ) : (
                <ArrowUp className="h-4 w-4 text-primary" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 md:space-y-4">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl bg-muted/30 animate-pulse"
              />
            ))
          : filteredAndSortedExams.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border/50 text-sm">
                No exams match your search.
              </div>
            ) : paginatedExams.map((exam) => {
              const passRate =
                exam.participants > 0
                  ? Math.round((exam.passed / exam.participants) * 100)
                  : 0;
              const participationRate =
                exam.totalStudents > 0
                  ? Math.round(
                      (exam.participants / exam.totalStudents) * 100
                    )
                  : 0;

              return (
                <div
                  key={exam.id}
                  className="p-4 rounded-xl bg-white/60 dark:bg-white/5 border border-slate-200/60 dark:border-slate-800 shadow-sm transition-all hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Left: Title and Status */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm md:text-base">
                          {exam.title}
                        </h3>
                        <Badge
                          variant={
                            exam.status === "Active" ? "default" : "secondary"
                          }
                          className={
                            exam.status === "Active"
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-0"
                                : exam.status === "Draft" ? "bg-[#1f3a4f] text-white border-0" : ""
                          }
                        >
                          {exam.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {exam.date}
                      </p>
                    </div>

                    {/* Middle: Stats Grid */}
                    <div className="flex items-center gap-4 md:gap-8 overflow-x-auto pb-2 md:pb-0">
                      <div className="flex items-center gap-2 min-w-fit">
                        <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="text-sm font-bold">
                            {exam.participants}
                          </p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            {participationRate}% joined
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 min-w-fit">
                        <TrendingUp className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="text-sm font-bold">
                            {exam.avgScore}%
                          </p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            Avg Score
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 min-w-fit">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        <div>
                          <p className="text-sm font-bold text-green-600 dark:text-green-400">
                            {exam.passed}
                          </p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            Passed
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 min-w-fit">
                        <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        <div>
                          <p className="text-sm font-bold text-red-600 dark:text-red-400">
                            {exam.failed}
                          </p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            Failed
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right: Pass Rate */}
                    <div className="hidden lg:block w-32 shrink-0">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-muted-foreground">Pass Rate</span>
                        <span className="font-semibold">{passRate}%</span>
                      </div>
                      <Progress value={passRate} className="h-2.5 bg-slate-100 dark:bg-slate-800" indicatorClassName={passRate >= 60 ? "bg-[#0f2c41] dark:bg-slate-400" : "bg-red-500"} />
                    </div>
                  </div>
                </div>
              );
            })}
            
        {/* Pagination bar */}
        {totalItems > itemsPerPage && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 mt-2">
            <p className="text-sm text-muted-foreground font-medium">
              Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} exams
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "default" : "outline"}
                  size="sm"
                  className={`h-8 w-8 p-0 font-medium ${
                    currentPage === i + 1 
                      ? "bg-[#0f2c41] hover:bg-[#0f2c41]/90 text-white shadow-sm" 
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm text-slate-600 dark:text-slate-300"
                  }`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
