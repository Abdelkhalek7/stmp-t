import api from "@/lib/api";
import type { QuestionBank, QuestionStats, Tags } from "@/types";

export const questionsService = {
  // Get all questions
  async getAll(): Promise<QuestionBank[]> {
    const response = await api.get<QuestionBank[]>("/questions");
    return response.data;
  },

  // Get single question
  async getById(id: string): Promise<QuestionBank> {
    const response = await api.get<QuestionBank>(`/questions/${id}`);
    return response.data;
  },

  // Get question count
  async getCount(): Promise<number> {
    const response = await api.get<number>("/questions/count");
    return response.data;
  },

  // Get all distinct tags
  async getTags(): Promise<Tags> {
    const response = await api.get<Tags>("/questions/tags");
    return response.data;
  },

  // Get statistics by category
  async getStats(): Promise<QuestionStats[]> {
    const response = await api.get<QuestionStats[]>("/questions/stats");
    return response.data;
  },
};
