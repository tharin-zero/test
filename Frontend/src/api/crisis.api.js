import { apiClient } from "./apiClient.js";
import { endpoints } from "./endpoints.js";

export const crisisApi = {
  getAll() { return apiClient.get(endpoints.crises.collection); }
};
