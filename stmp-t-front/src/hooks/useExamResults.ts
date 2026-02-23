import { useState, useCallback } from "react";
import { examResultsService } from "@/services";
import type { ExamResult, Answer } from "@/types";

export function useExamSession() {
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startExam = useCallback(
    async (examId: string): Promise<ExamResult | null> => {
      try {
        setLoading(true);
        setError(null);
        const data = await examResultsService.startExam({ examId });
        setResult(data);
        return data;
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to start exam");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const submitExam = useCallback(
    async (examId: string, answers: Answer[]): Promise<ExamResult | null> => {
      try {
        setLoading(true);
        setError(null);
        const data = await examResultsService.submitExam({ examId, answers });
        setResult(data);
        return data;
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to submit exam");
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { result, loading, error, startExam, submitExam };
}

export function useMyResults() {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await examResultsService.getMyResults();
      setResults(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch results");
    } finally {
      setLoading(false);
    }
  }, []);

  return { results, loading, error, refetch: fetchResults };
}

export function useExamResults(examId: string | null) {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    if (!examId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await examResultsService.getByExam(examId);
      setResults(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch results");
    } finally {
      setLoading(false);
    }
  }, [examId]);

  return { results, loading, error, refetch: fetchResults };
}
