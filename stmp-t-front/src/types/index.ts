// Exam Types
export type ExamType = "comprehensive" | "customized";
export type ExamStatus = "draft" | "published" | "active" | "completed";
export type ExamLevel = "easy" | "medium" | "hard" | "all";
export type ExamCategory = "grammar" | "vocabulary" | "both";

// Question from Question Bank
export interface QuestionBank {
  _id: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE?: string;
  correctAnswer: string;
  questionType: "mcq" | "true_false" | "fill_blank";
  masterTag: string;
  mainTag: string;
  preTag?: string;
  subTag?: string;
  level: "easy" | "medium" | "hard" | "beginner" | "intermediate" | "advanced";
  year?: number;
  term?: number;
  unit?: number;
  chapter?: number;
  source?: string;
  grade?: number;
  hash?: string;
  createdAt: string;
  updatedAt: string;
}

// Question embedded in Exam
export interface ExamQuestion {
  questionBankId?: string;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE?: string;
  correctAnswer: string;
  questionType?: string;
  masterTag?: string;
  mainTag?: string;
  preTag?: string;
  subTag?: string;
  level?: string;
  year?: number;
  term?: number;
  unit?: number;
  chapter?: number;
  source?: string;
  grade?: number;
  points: number;
  isMultiSelect?: boolean;
}

// Exam
export interface Exam {
  _id: string;
  title: string;
  description?: string;
  type: ExamType;
  level: ExamLevel;
  category: ExamCategory;
  course?: {
    _id: string;
    name: string;
  };
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  questions: ExamQuestion[];
  duration: number;
  numberOfQuestions: number;
  startDate?: string;
  endDate?: string;
  status: ExamStatus;
  totalPoints: number;
  year?: number;
  term?: number;
  units?: number[];
  chapters?: number[];
  numberOfNovelQuestions?: number;
  assignedTo?: string[];
  publishedAt?: string;
  showResults?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Create Exam DTO
export interface CreateExamDto {
  title: string;
  description?: string;
  type: ExamType;
  level?: ExamLevel;
  category?: ExamCategory;
  course?: string;
  duration: number;
  numberOfQuestions: number;
  startDate?: string;
  endDate?: string;
  status?: ExamStatus;
  masterTag?: string;
  mainTag?: string;
  year?: number;
  term?: number;
  units?: number[];
  chapters?: number[];
  numberOfNovelQuestions?: number;
  showResults?: boolean;
}

// Publish Exam DTO
export interface PublishExamDto {
  studentIds: string[];
  startDate?: string;
  endDate?: string;
}

// Assign Students DTO
export interface AssignStudentsDto {
  studentIds: string[];
}

// Update Exam DTO
export interface UpdateExamDto extends Partial<CreateExamDto> {}

// Answer
export interface Answer {
  questionIndex: number;
  selectedAnswer: string;
  isCorrect?: boolean;
  pointsEarned?: number;
}

// Exam Result
export interface ExamResult {
  _id: string;
  exam: Exam | string;
  student: User | string;
  course?: {
    _id: string;
    name: string;
  };
  answers: Answer[];
  score: number;
  totalPoints: number;
  percentage: number;
  startedAt: string;
  submittedAt?: string;
  isSubmitted: boolean;
  createdAt: string;
  updatedAt: string;
}

// User
export type UserRole = "student" | "teacher" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  teacher?:
    | {
        _id: string;
        name: string;
        email: string;
      }
    | string;
  courses?: string[];
  year?: number;
  term?: number;
  createdAt?: string;
  updatedAt?: string;
  avgScore: number;
  examCount: number;
}

// Auth
export interface LoginDto {
  email: string;
  password: string;
  deviceId?: string;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  deviceId?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

// Course
export interface Course {
  _id: string;
  name: string;
  description?: string;
  teacher: User | string;
  students?: string[];
  createdAt: string;
  updatedAt: string;
}

// Question Stats
export interface QuestionStats {
  _id: string;
  levels: { level: string; count: number }[];
  total: number;
}

// Tags
export interface Tags {
  masterTags: string[];
  mainTags: string[];
}

// API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
