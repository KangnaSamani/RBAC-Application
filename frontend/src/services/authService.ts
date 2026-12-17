import api from "./api";

// Registration API
export const registerUser = async (userData: {
  full_name: string;
  email: string;
  password: string;
}) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Login API
export const loginUser = async (userData: {
  email: string;
  password: string;
}) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

// Get Current Logged-in User API
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};