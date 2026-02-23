import api from "@/lib/api";
import type { Course } from "@/types";

export interface CreateCourseDto {
  name: string;
  description?: string;
  teacher: string;
  students?: string[];
}

export interface UpdateCourseDto {
  name?: string;
  description?: string;
}

export const coursesService = {
  // Get all courses
  async getAll(): Promise<Course[]> {
    const response = await api.get<Course[]>("/courses");
    return response.data;
  },

  // Get my courses
  async getMyCourses(): Promise<Course[]> {
    const response = await api.get<Course[]>("/courses/my-courses");
    return response.data;
  },

  // Get course by ID
  async getById(id: string): Promise<Course> {
    const response = await api.get<Course>(`/courses/${id}`);
    return response.data;
  },

  // Create course
  async create(data: CreateCourseDto): Promise<Course> {
    const response = await api.post<Course>("/courses", data);
    return response.data;
  },

  // Update course
  async update(id: string, data: UpdateCourseDto): Promise<Course> {
    const response = await api.patch<Course>(`/courses/${id}`, data);
    return response.data;
  },

  // Add student to course
  async addStudent(courseId: string, studentId: string): Promise<Course> {
    const response = await api.post<Course>(
      `/courses/${courseId}/students/${studentId}`
    );
    return response.data;
  },

  // Remove student from course
  async removeStudent(courseId: string, studentId: string): Promise<Course> {
    const response = await api.delete<Course>(
      `/courses/${courseId}/students/${studentId}`
    );
    return response.data;
  },

  // Delete course
  async delete(id: string): Promise<void> {
    await api.delete(`/courses/${id}`);
  },
};
