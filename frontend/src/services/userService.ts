
import api from "./api";

export const getUsers = async () => {
  const response = await api.get("/users/");
  return response.data;
};

// Fetch available roles for the Add User dropdown
export const getAvailableRoles = async () => {
  const response = await api.get("/users/available-roles");
  return response.data;
};

// Add User API
export const addUser = async (userData: {
  full_name: string;
  email: string;
  password: string;
  role_id: number;
}) => {
  const response = await api.post("/users/", userData);
  return response.data;
};

// Update User API
export const updateUser = async (
  userId: number,
  userData: {
    full_name: string;
    email: string;
  }
) => {
  const response = await api.put(`/users/${userId}`, userData);
  return response.data;
};

// Delete User API
export const deleteUser = async (userId: number) => {
  const response = await api.delete(`/users/${userId}`);
  return response.data;
};
