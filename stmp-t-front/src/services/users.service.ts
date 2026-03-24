import api from "@/lib/api";
import type { User, UserRole } from "@/types";

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  teacher?: string;
  year?: number;
  term?: number;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
  teacher?: string | null;
  year?: number;
  term?: number;
  workspaces?: { year: number; term: number }[];
}

export interface UserStats {
  total: number;
  students: number;
  teachers: number;
  admins: number;
  active: number;
  inactive: number;
}

export const usersService = {
  // Get all users
  async getAll(): Promise<User[]> {
    const response = await api.get<User[]>("/users");
    return response.data;
  },

  // Get user by ID
  async getById(id: string): Promise<User> {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  // Get top students
  async getTopStudents(): Promise<(User & { avgScore: number; examCount: number })[]> {
    const response = await api.get<(User & { avgScore: number; examCount: number })[]>("/users/top-students");
    return response.data;
  },

  // Create user
  async create(data: CreateUserDto): Promise<User> {
    const response = await api.post<User>("/users", data);
    return response.data;
  },

  // Update user
  async update(id: string, data: UpdateUserDto): Promise<User> {
    const response = await api.patch<User>(`/users/${id}`, data);
    return response.data;
  },

  // Delete user
  async delete(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  // Get students assigned to the current teacher
  async getMyStudents(year?: number, term?: number): Promise<User[]> {
    const params = new URLSearchParams();
    if (year !== undefined) params.append("year", year.toString());
    if (term !== undefined) params.append("term", term.toString());
    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await api.get<User[]>(`/users/my-students${queryString}`);
    return response.data;
  },

  // Get assigned workspaces for the current teacher
  async getMyWorkspaces(): Promise<{ year: number; term: number }[]> {
    const response = await api.get<{ year: number; term: number }[]>("/users/my-workspaces");
    return response.data;
  },

  // Import students from an xlsx file (admin only)
  async importStudents(
    file: File
  ): Promise<{ created: number; failed: { row: number; email: string; reason: string }[] }> {
    const form = new FormData();
    form.append("file", file);
    const response = await api.post("/users/import-students", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  // Get user stats (computed on frontend from users list)
  computeStats(users: User[]): UserStats {
    return {
      total: users.length,
      students: users.filter((u) => u.role === "student").length,
      teachers: users.filter((u) => u.role === "teacher").length,
      admins: users.filter((u) => u.role === "admin").length,
      active: users.length,
      inactive: 0,
    };
  },
};
