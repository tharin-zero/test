import { apiClient } from "./apiClient.js";
import { endpoints } from "./endpoints.js";

export const allocationsApi = {
  list(requestId) { return apiClient.get(endpoints.allocations(requestId)); },
  allocateShelter(requestId) { return apiClient.post(`${endpoints.allocations(requestId)}/shelter`); },
  allocateResource(requestId) { return apiClient.post(`${endpoints.allocations(requestId)}/resource`); }
};
