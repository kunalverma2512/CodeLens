import api from "./api";

export const getDashboardSummary = async () => {
  const response = await api.get("/ai/dashboard-summary");
  return response.data;
};

export const refreshDashboardSummary = async () => {
  const response = await api.post("/ai/dashboard-summary/refresh");
  return response.data;
};
