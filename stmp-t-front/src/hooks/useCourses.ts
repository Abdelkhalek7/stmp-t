import { useState, useEffect, useCallback } from "react";
import { coursesService } from "@/services";
import type { Course } from "@/types";

// Hook to fetch all courses
export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await coursesService.getAll();
      setCourses(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch courses";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  return { courses, loading, error, refetch: fetchCourses };
}

// Hook to fetch my courses
export function useMyCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMyCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await coursesService.getMyCourses();
      setCourses(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch courses";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyCourses();
  }, [fetchMyCourses]);

  return { courses, loading, error, refetch: fetchMyCourses };
}

// Hook for course mutations
export function useCourseMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCourse = async (data: {
    name: string;
    description?: string;
    teacher: string;
    students?: string[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      const course = await coursesService.create(data);
      return course;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create course";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCourse = async (
    id: string,
    data: { name?: string; description?: string }
  ) => {
    try {
      setLoading(true);
      setError(null);
      const course = await coursesService.update(id, data);
      return course;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update course";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addStudent = async (courseId: string, studentId: string) => {
    try {
      setLoading(true);
      setError(null);
      const course = await coursesService.addStudent(courseId, studentId);
      return course;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to add student";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeStudent = async (courseId: string, studentId: string) => {
    try {
      setLoading(true);
      setError(null);
      const course = await coursesService.removeStudent(courseId, studentId);
      return course;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to remove student";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await coursesService.delete(id);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to delete course";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createCourse,
    updateCourse,
    addStudent,
    removeStudent,
    deleteCourse,
    loading,
    error,
  };
}
