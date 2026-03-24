import api from "@/lib/api";
import type {
  Exam,
  CreateExamDto,
  UpdateExamDto,
  PublishExamDto,
  AssignStudentsDto,
  QuestionStats,
  User,
} from "@/types";

export const examsService = {
  // Get all exams
  async getAll(year?: number, term?: number): Promise<Exam[]> {
    const params = new URLSearchParams();
    if (year !== undefined) params.append("year", year.toString());
    if (term !== undefined) params.append("term", term.toString());

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<Exam[]>(`/exams${queryString}`);
    return response.data;
  },

  // Get single exam
  async getById(id: string): Promise<Exam> {
    const response = await api.get<Exam>(`/exams/${id}`);
    return response.data;
  },

  // Get exams by course
  async getByCourse(courseId: string): Promise<Exam[]> {
    const response = await api.get<Exam[]>(`/exams/course/${courseId}`);
    return response.data;
  },

  // Create new exam
  async create(data: CreateExamDto): Promise<Exam> {
    const response = await api.post<Exam>("/exams", data);
    return response.data;
  },

  // Update exam
  async update(id: string, data: UpdateExamDto): Promise<Exam> {
    const response = await api.patch<Exam>(`/exams/${id}`, data);
    return response.data;
  },

  // Delete exam
  async delete(id: string): Promise<void> {
    await api.delete(`/exams/${id}`);
  },

  // Regenerate questions for an exam
  async regenerateQuestions(id: string): Promise<Exam> {
    const response = await api.post<Exam>(`/exams/${id}/regenerate`);
    return response.data;
  },

  // Get question statistics for exam creation
  async getQuestionStats(
    year?: number,
    term?: number
  ): Promise<QuestionStats[]> {
    const params = new URLSearchParams();
    if (year !== undefined) params.append("year", year.toString());
    if (term !== undefined) params.append("term", term.toString());

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<QuestionStats[]>(
      `/exams/question-stats${queryString}`
    );
    return response.data;
  },

  // Get teacher dashboard statistics
  async getDashboardStats(year?: number, term?: number): Promise<any> {
    const params = new URLSearchParams();
    if (year !== undefined) params.append("year", year.toString());
    if (term !== undefined) params.append("term", term.toString());

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<any>(`/exams/dashboard-stats${queryString}`);
    return response.data;
  },

  // Get exam for taking (student view - no correct answers)
  async getForTaking(id: string): Promise<Exam> {
    const response = await api.get<Exam>(`/exams/${id}/take`);
    return response.data;
  },

  // Publish exam and assign to students
  async publish(id: string, data: PublishExamDto): Promise<Exam> {
    const response = await api.post<Exam>(`/exams/${id}/publish`, data);
    return response.data;
  },

  // Unpublish exam
  async unpublish(id: string): Promise<Exam> {
    const response = await api.post<Exam>(`/exams/${id}/unpublish`);
    return response.data;
  },

  // Assign additional students
  async assignStudents(id: string, data: AssignStudentsDto): Promise<Exam> {
    const response = await api.post<Exam>(`/exams/${id}/assign`, data);
    return response.data;
  },

  // Unassign students
  async unassignStudents(id: string, data: AssignStudentsDto): Promise<Exam> {
    const response = await api.post<Exam>(`/exams/${id}/unassign`, data);
    return response.data;
  },

  // Toggle showResults flag for an exam
  async toggleShowResults(id: string): Promise<Exam> {
    const response = await api.patch<Exam>(`/exams/${id}/toggle-results`);
    return response.data;
  },

  // Get assigned students for an exam
  async getAssignedStudents(id: string): Promise<User[]> {
    const response = await api.get<User[]>(`/exams/${id}/assigned-students`);
    return response.data;
  },

  // Get exams assigned to current student
  async getMyExams(): Promise<Exam[]> {
    const response = await api.get<Exam[]>("/exams/student/my-exams");
    return response.data;
  },

  // Get assigned exams for a specific student (Teacher view)
  async getAssignedExamsForStudent(studentId: string): Promise<Exam[]> {
    const response = await api.get<Exam[]>(`/exams/student/${studentId}/assigned-exams`);
    return response.data;
  },
};
