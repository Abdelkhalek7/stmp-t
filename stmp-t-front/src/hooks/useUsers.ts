import { useState, useEffect, useCallback } from "react";
import { usersService } from "@/services";
import type { User } from "@/types";

// Hook to fetch all users
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await usersService.getAll();
      setUsers(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch users";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    refetch: fetchUsers,
    stats: usersService.computeStats(users),
  };
}

// Hook to get single user
export function useUser(id: string | null) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setUser(null);
      return;
    }

    const fetchUser = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await usersService.getById(id);
        setUser(data);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to fetch user";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  return { user, loading, error };
}

// Hook for user mutations (create, update, delete)
export function useUserMutations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createUser = async (data: {
    name: string;
    email: string;
    password: string;
    role?: "student" | "teacher" | "admin";
    teacher?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const user = await usersService.create(data);
      return user;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create user";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (
    id: string,
    data: {
      name?: string;
      email?: string;
      role?: "student" | "teacher" | "admin";
      isActive?: boolean;
      teacher?: string | null;
    }
  ) => {
    try {
      setLoading(true);
      setError(null);
      const user = await usersService.update(id, data);
      return user;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update user";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await usersService.delete(id);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to delete user";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createUser,
    updateUser,
    deleteUser,
    loading,
    error,
  };
}
