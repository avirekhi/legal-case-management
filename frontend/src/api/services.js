import api from "./axios";

// ---- Auth ----
export const loginApi = (data) => api.post("/auth/login", data);
export const registerApi = (data) => api.post("/auth/register", data);
export const getMeApi = () => api.get("/auth/me");

// ---- Dashboard ----
export const getStatsApi = () => api.get("/dashboard/stats");

// ---- Clients ----
export const getClientsApi = (search = "") =>
  api.get(`/clients${search ? `?search=${search}` : ""}`);
export const getClientApi = (id) => api.get(`/clients/${id}`);
export const createClientApi = (data) => api.post("/clients", data);
export const updateClientApi = (id, data) => api.put(`/clients/${id}`, data);
export const deleteClientApi = (id) => api.delete(`/clients/${id}`);

// ---- Lawyers ----
export const getLawyersApi = (search = "") =>
  api.get(`/lawyers${search ? `?search=${search}` : ""}`);
export const getLawyerApi = (id) => api.get(`/lawyers/${id}`);
export const createLawyerApi = (data) => api.post("/lawyers", data);
export const updateLawyerApi = (id, data) => api.put(`/lawyers/${id}`, data);
export const deleteLawyerApi = (id) => api.delete(`/lawyers/${id}`);

// ---- Cases ----
export const getCasesApi = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return api.get(`/cases${query ? `?${query}` : ""}`);
};
export const getCaseApi = (id) => api.get(`/cases/${id}`);
export const createCaseApi = (data) => api.post("/cases", data);
export const updateCaseApi = (id, data) => api.put(`/cases/${id}`, data);
export const deleteCaseApi = (id) => api.delete(`/cases/${id}`);
export const addDocumentApi = (id, data) =>
  api.post(`/cases/${id}/documents`, data);
export const deleteDocumentApi = (id, docId) =>
  api.delete(`/cases/${id}/documents/${docId}`);

// ---- Hearings ----
export const getHearingsApi = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return api.get(`/hearings${query ? `?${query}` : ""}`);
};
export const getHearingApi = (id) => api.get(`/hearings/${id}`);
export const createHearingApi = (data) => api.post("/hearings", data);
export const updateHearingApi = (id, data) => api.put(`/hearings/${id}`, data);
export const deleteHearingApi = (id) => api.delete(`/hearings/${id}`);

// ---- Users (admin only) ----
export const getUsersApi = () => api.get("/users");
export const updateUserRoleApi = (id, role) => api.put(`/users/${id}/role`, { role });
export const deleteUserApi = (id) => api.delete(`/users/${id}`);
