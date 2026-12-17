import api from "./api";

// Get the logged-in user's profile
export const getMyProfile = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};