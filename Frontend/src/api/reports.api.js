import { apiClient } from "./apiClient.js";
import { endpoints } from "./endpoints.js";

export const reportsApi = {
  getOverview() { return apiClient.get(endpoints.reports.overview); },
  getRequestSummary() { return apiClient.get(endpoints.reports.requests); },
  getResourceReport() { return apiClient.get(endpoints.reports.resources); },
  getVolunteerReport() { return apiClient.get(endpoints.reports.volunteers); }
};
