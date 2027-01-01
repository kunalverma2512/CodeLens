import api from "./api.js";

export const getProfile = async () => {
  const response = await api.get("/user/profile");
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await api.put("/user/profile", data);
  return response.data;
};

export const deleteAccount = async () => {
  const response = await api.delete("/user/profile");
  return response.data;
};

export const getGoals = async () => {
  const response = await api.get("/user/goals");
  return response.data;
};

export const createGoal = async (goal) => {
  const response = await api.post("/user/goals", goal);
  return response.data;
};

export const updateGoal = async (goalId, fields) => {
  const response = await api.patch(`/user/goals/${encodeURIComponent(goalId)}`, fields);
  return response.data;
};

export const deleteGoal = async (goalId) => {
  const response = await api.delete(`/user/goals/${encodeURIComponent(goalId)}`);
  return response.data;
};

export const getAiKeyStatus = async () => {
  const response = await api.get("/user/ai-key");
  return response.data;
};

export const saveAiKey = async (apiKey) => {
  const response = await api.put("/user/ai-key", { apiKey });
  return response.data;
};

export const deleteAiKey = async () => {
  const response = await api.delete("/user/ai-key");
  return response.data;
};
