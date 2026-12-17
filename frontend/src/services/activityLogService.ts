
import api from "./api";

// Get all activity logs
export const getActivityLogs = async () => {
  const response = await api.get("/activity-logs/");
  return response.data;
};
