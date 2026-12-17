
import api from "./api";

// Get notifications for the logged-in user
export const getNotifications = async () => {
  const response = await api.get("/notifications/");
  return response.data;
};
