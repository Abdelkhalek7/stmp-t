import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  Search,
  Users,
  Loader2,
  AlertCircle,
  GraduationCap,
  RefreshCw,
  Hash,
  Download,
} from "lucide-react";
import * as XLSX from "xlsx";
import { usersService } from "@/services";
import type { User } from "@/types";
import { StudentProfile } from "./StudentProfile";
import { useWorkspace } from "@/contexts/WorkspaceContext";

interface MyStudentsProps {
  onBack: () => void;
}

/** Map academic year number to a readable label. */
function getAcademicLevel(year?: number): { label: string; color: string } {
  if (!year)
    return {
      label: "N/A",
      color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };
  const colors: Record<number, string> = {
    1: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
    2: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400",
    3: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400",
    4: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
    5: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-400",
    6: "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400",
  };
  return {
    label: `Year ${year}`,
    color:
      colors[year] ||
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
  };
}

/** Generate a stable pseudo-random 4-digit ID from a string seed. */
function stableId(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  const num = 1000 + Math.abs(h % 9000);
  return `#${num}`;
}

type StatsMap = Record<string, { avgScore: number; examCount: number }>;

export function MyStudents({ onBack }: MyStudentsProps) {
  const { workspace } = useWorkspace();
  const [students, setStudents] = useState<User[]>([]);
  const [statsMap, setStatsMap] = useState<StatsMap>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  const tableContainerRef = useRef<HTMLDivElement>(null);

  const ranks = useMemo(() => {
    const scores = Object.values(statsMap).map((s) => s.avgScore);
    const uniqueScores = Array.from(new Set(scores)).sort((a, b) => b - a);
    const rankMap: Record<string, number> = {};
    for (const [id, stat] of Object.entries(statsMap)) {
      if (stat.examCount > 0) {
        rankMap[id] = uniqueScores.indexOf(stat.avgScore) + 1;
      }
    }
    return rankMap;
  }, [statsMap]);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await usersService.getMyStudents(
        workspace.year,
        workspace.term,
      );
      setStudents(data);

      // Fetch roster stats in one batch call
      if (data.length > 0) {
        const map: StatsMap = {};
        for (const d of data) {
          map[d._id] = { avgScore: d.avgScore, examCount: d.examCount };
        }
        setStatsMap(map);
      }
      console.log("🚀 ~ MyStudents ~ data:", data);
      console.log("🚀 ~ MyStudents ~ statsMap:", statsMap);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [workspace.year, workspace.term]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filteredStudents = useMemo(
    () =>
      students.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.email.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [students, searchQuery],
  );

  if (selectedStudent) {
    return (
      <StudentProfile
        student={selectedStudent}
        onBack={() => setSelectedStudent(null)}
      />
    );
  }

  const handleExportExcel = () => {
    try {
      const exportData = filteredStudents.map((student) => {
        const stat = statsMap[student._id];
        const avg = stat ? stat.avgScore : null;
        const examCount = stat ? stat.examCount : 0;
        const level = getAcademicLevel(student.year).label;
        const studentRank = ranks[student._id] || "-";

        return {
          ID: stableId(student._id),
          Name: student.name,
          Email: student.email,
          Rank: studentRank,
          "Exams Taken": examCount,
          "Avg Score": avg !== null ? `${avg}%` : "-",
          "Academic Level": level,
        };
      });

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Students");
      XLSX.writeFile(wb, `student-roster-${workspace.year}-term${workspace.term}.xlsx`);
    } catch (error) {
      console.error("Error exporting Excel:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h2 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Student Roster
            </h2>
            <p className="text-muted-foreground text-sm">
              {students.length} student{students.length !== 1 && "s"} assigned
              to you
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {!loading && filteredStudents.length > 0 && (
            <Button variant="outline" onClick={handleExportExcel}>
              <Download className="h-4 w-4 mr-2" />
              Export Excel
            </Button>
          )}
          <Button variant="outline" onClick={fetchStudents} disabled={loading}>
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button variant="link" onClick={fetchStudents} className="ml-2">
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Search */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filteredStudents.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-12 text-center">
            <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">
              {searchQuery ? "No matching students" : "No students assigned"}
            </h3>
            <p className="text-muted-foreground text-sm">
              {searchQuery
                ? "Try a different search query"
                : "Ask the admin to assign students to your account."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="overflow-x-auto" ref={tableContainerRef}>
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                    ID
                  </th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                    Student
                  </th>
                  <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3 w-20">
                    Rank
                  </th>
                  <th className="text-center text-xs font-medium text-muted-foreground px-4 py-3 w-28">
                    Exams Taken
                  </th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                    Avg Score
                  </th>
                  <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">
                    Academic Level
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredStudents.map((student) => {
                  const stat = statsMap[student._id];
                  const avg = stat ? stat.avgScore : null;
                  const level = getAcademicLevel(student.year);
                  const id = stableId(student._id);

                  return (
                    <tr
                      key={student._id}
                      onClick={() => setSelectedStudent(student)}
                      className="hover:bg-muted/50 cursor-pointer transition-colors group"
                    >
                      {/* ID */}
                      <td className="px-4 py-3">
                        <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
                          <Hash className="h-3 w-3" />
                          {id}
                        </span>
                      </td>

                      {/* Student Name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 text-white font-semibold text-xs">
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                              {student.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Rank */}
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full h-8 w-8 text-xs font-semibold">
                          {ranks[student._id] ? `#${ranks[student._id]}` : "-"}
                        </span>
                      </td>

                      {/* Exams Taken */}
                      <td className="px-4 py-3 text-center">
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {stat ? stat.examCount : 0}
                        </div>
                      </td>

                      {/* Avg Score */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-30">
                          <div className="flex-1">
                            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${avg === null
                                  ? "w-0"
                                  : avg >= 75
                                    ? "bg-emerald-500"
                                    : avg >= 60
                                      ? "bg-amber-500"
                                      : "bg-red-500"
                                  }`}
                                style={{
                                  width: avg !== null ? `${avg}%` : "0%",
                                }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-semibold tabular-nums w-10 text-right">
                            {avg !== null ? `${avg}%` : "\u2014"}
                          </span>
                        </div>
                      </td>

                      {/* Level */}
                      <td className="px-4 py-3">
                        <Badge
                          className={`text-xs font-medium px-2.5 py-0.5 border-0 ${level.color}`}
                        >
                          {level.label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
