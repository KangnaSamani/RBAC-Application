
import api from "./api";

// Get roles for Permission Management dropdown
export const getPermissionRoles = async () => {
  const response = await api.get("/permissions/roles");
  return response.data;
};

// Get all available pages
export const getPages = async () => {
  const response = await api.get("/permissions/pages");
  return response.data;
};

// Get permissions for a selected role
export const getRolePermissions = async (roleId: number) => {
  const response = await api.get(`/permissions/role/${roleId}`);
  return response.data;
};

// Save permissions for a selected role
export const saveRolePermissions = async (
  roleId: number,
  permissions: {
    page_id: number;
    add_allowed: boolean;
    view_allowed: boolean;
    update_allowed: boolean;
    delete_allowed: boolean;
  }[]
) => {
  const response = await api.put(`/permissions/role/${roleId}`, {
    permissions,
  });

  return response.data;
};
