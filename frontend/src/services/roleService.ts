import api from "./api";

// Get All Roles
export const getRoles = async () => {
  const response = await api.get("/roles/");
  return response.data;
};

// Add New Role
export const addRole = async (roleData: {
  role_name: string;
  role_description: string;
}) => {
  const response = await api.post("/roles/", roleData);
  return response.data;
};

// Update Role
export const updateRole = async (
  roleId: number,
  roleData: {
    role_name: string;
    role_description: string;
  }
) => {
  const response = await api.put(`/roles/${roleId}`, roleData);
  return response.data;
};

// Delete Role
export const deleteRole = async (roleId: number) => {
  const response = await api.delete(`/roles/${roleId}`);
  return response.data;
};
