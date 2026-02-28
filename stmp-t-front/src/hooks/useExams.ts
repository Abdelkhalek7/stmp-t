import { useState, useEffect, useCallback } from "react";
import { examsService } from "@/services";
import type {
  Exam,
  CreateExamDto,
  UpdateExamDto,
  QuestionStats,
} from "@/types";

export function useExams(year?: number, term?: number) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExams = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await examsService.getAll(year, term);
      setExams(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch exams");
    } finally {
      setLoading(false);
    }
  }, [year, term]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  return { exams, loading, error, refetch: fetchExams };
}

export function useExam(id: string | null) {
  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExam = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await examsService.getById(id);
      setExam(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch exam");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExam();
  }, [fetchExam]);

  return { exam, loading, error, refetch: fetchExam };
}

export function useQuestionStats(year?: number, term?: number) {
  const [stats, setStats] = useState<QuestionStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await examsService.getQuestionStats(year, term);
      setStats(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch question stats");
    } finally {
      setLoading(false);
    }
  }, [year, term]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}

export function useDashboardStats(year?: number, term?: number) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await examsService.getDashboardStats(year, term);
      setData(result);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch dashboard stats");
    } finally {
      setLoading(false);
    }
  }, [year, term]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { data, loading, error, refetch: fetchStats };
}

export function useCreateExam() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createExam = async (data: CreateExamDto): Promise<Exam | null> => {
    try {
      setLoading(true);
      setError(null);
      const exam = await examsService.create(data);
      return exam;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create exam");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { createExam, loading, error };
}

export function useUpdateExam() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateExam = async (
    id: string,
    data: UpdateExamDto
  ): Promise<Exam | null> => {
    try {
      setLoading(true);
      setError(null);
      const exam = await examsService.update(id, data);
      return exam;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update exam");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { updateExam, loading, error };
}

export function useDeleteExam() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteExam = async (id: string): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await examsService.delete(id);
      return true;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete exam");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { deleteExam, loading, error };
}

export function useRegenerateQuestions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const regenerate = async (id: string): Promise<Exam | null> => {
    try {
      setLoading(true);
      setError(null);
      const exam = await examsService.regenerateQuestions(id);
      return exam;
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to regenerate questions");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { regenerate, loading, error };
}
