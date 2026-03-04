import api from "@/lib/api";
import type { ExamResult, Answer } from "@/types";

export interface StartExamDto {
  examId: string;
}

export interface SubmitExamDto {
  examId: string;
  answers: Answer[];
}

export const examResultsService = {
  // Start an exam
  async startExam(data: StartExamDto): Promise<ExamResult> {
    const response = await api.post<ExamResult>("/exam-results/start", data);
    return response.data;
  },

  // Submit an exam
  async submitExam(data: SubmitExamDto): Promise<ExamResult> {
    const response = await api.post<ExamResult>("/exam-results/submit", data);
    return response.data;
  },

  // Get student's exam results
  async getMyResults(): Promise<ExamResult[]> {
    const response = await api.get<ExamResult[]>("/exam-results/my-results");
    return response.data;
  },

  // Get results by exam (for teachers)
  async getByExam(examId: string): Promise<ExamResult[]> {
    const response = await api.get<ExamResult[]>(
      `/exam-results/exam/${examId}`,
    );
    return response.data;
  },

  // Get results by student (for teachers/admins)
  async getByStudent(studentId: string): Promise<ExamResult[]> {
    const response = await api.get<ExamResult[]>(
      `/exam-results/student/${studentId}`,
    );
    return response.data;
  },

  // Get single result
  async getById(id: string): Promise<ExamResult> {
    const response = await api.get<ExamResult>(`/exam-results/${id}`);
    return response.data;
  },

  // Get roster stats for multiple students (batch)
  async getRosterStats(
    studentIds: string[],
  ): Promise<{ studentId: string; avgScore: number; examCount: number }[]> {
    const response = await api.post<
      { studentId: string; avgScore: number; examCount: number }[]
    >("/exam-results/roster-stats", { studentIds });
    return response.data;
  },
};
