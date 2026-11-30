import { apiClient } from "./apiClient.js";
import { endpoints } from "./endpoints.js";

export const reportsApi = {
  getOverview() { return apiClient.get(endpoints.reports.overview); },
  getRequestSummary({ fromUtc, toUtc } = {}) {
    const params = new URLSearchParams();
    if (fromUtc) params.set("fromUtc", fromUtc);
    if (toUtc) params.set("toUtc", toUtc);
    return apiClient.get(`${endpoints.reports.requests}${params.size ? `?${params}` : ""}`);
  },
  getResourceReport() { return apiClient.get(endpoints.reports.resources); },
  getVolunteerReport() { return apiClient.get(endpoints.reports.volunteers); }
};
