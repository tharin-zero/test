import { apiClient } from "./apiClient.js";
import { endpoints } from "./endpoints.js";

export const reportsApi = {
  getOverview() { return apiClient.get(endpoints.reports.overview); },
  getRequestSummary() { return apiClient.get(endpoints.reports.requests); }
};
