import api from "./api";

// Get all users
export const getAssignmentUsers = async () => {
  const response = await api.get("/role-assignments/users");
  return response.data;
};

// Get all roles
export const getAssignmentRoles = async () => {
  const response = await api.get("/role-assignments/roles");
  return response.data;
};

// Get roles assigned to a selected user
export const getUserRoles = async (userId: number) => {
  const response = await api.get(`/role-assignments/user/${userId}`);
  return response.data;
};

// Assign a role to a user
export const assignRole = async (userId: number, roleId: number) => {
  const response = await api.post(`/role-assignments/user/${userId}`, {
    role_id: roleId,
  });
  return response.data;
};

// Remove a role from a user
export const removeRole = async (userId: number, roleId: number) => {
  const response = await api.delete(
    `/role-assignments/user/${userId}/${roleId}`
  );
  return response.data;
};
