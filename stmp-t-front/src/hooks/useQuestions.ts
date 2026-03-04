import { useState, useEffect, useCallback } from "react";
import { questionsService } from "@/services";
import type { QuestionBank, QuestionStats, Tags } from "@/types";

export function useQuestions() {
  const [questions, setQuestions] = useState<QuestionBank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await questionsService.getAll();
      setQuestions(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  return { questions, loading, error, refetch: fetchQuestions };
}

export function useQuestionCount() {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCount = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await questionsService.getCount();
      setCount(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch question count");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  return { count, loading, error, refetch: fetchCount };
}

export function useQuestionTags() {
  const [tags, setTags] = useState<Tags>({ masterTags: [], mainTags: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTags = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await questionsService.getTags();
      setTags(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch tags");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  return { tags, loading, error, refetch: fetchTags };
}

export function useQuestionStatsFromBank() {
  const [stats, setStats] = useState<QuestionStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await questionsService.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch statistics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Helper to get total questions
  const totalQuestions = stats.reduce((sum, s) => sum + s.total, 0);

  // Helper to get questions by category
  const getByCategory = (category: string) => {
    return stats.find((s) =>
      s._id?.toLowerCase().includes(category.toLowerCase()),
    );
  };

  // Helper to get questions by level (supports both old and new naming)
  const getByLevel = (level: string) => {
    // Map equivalent level names
    const equivalents: Record<string, string[]> = {
      easy: ["easy", "beginner"],
      beginner: ["easy", "beginner"],
      medium: ["medium", "intermediate"],
      intermediate: ["medium", "intermediate"],
      hard: ["hard", "advanced"],
      advanced: ["hard", "advanced"],
    };
    const targets = equivalents[level.toLowerCase()] || [level.toLowerCase()];
    return stats.reduce((sum, s) => {
      return (
        sum +
        s.levels
          .filter((l) => targets.includes(l.level?.toLowerCase()))
          .reduce((acc, l) => acc + l.count, 0)
      );
    }, 0);
  };

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
    totalQuestions,
    getByCategory,
    getByLevel,
  };
}
