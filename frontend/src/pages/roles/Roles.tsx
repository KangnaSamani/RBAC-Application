
import { Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import {
  getRoles,
  addRole,
  updateRole,
  deleteRole,
} from "../../services/roleService";
import RoleTable from "../../components/roles/RoleTable";
import AddRoleModal from "../../components/roles/AddRoleModal";
import EditRoleModal from "../../components/roles/EditRoleModal";
import DeleteRoleModal from "../../components/roles/DeleteRoleModal";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
  created_at: string | null;
}

function RolesPage() {
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();

  // Check role management permissions
  const canAdd = hasPermission("Role Management", "add");
  const canUpdate = hasPermission("Role Management", "update");
  const canDelete = hasPermission("Role Management", "delete");

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedDeleteRole, setSelectedDeleteRole] = useState<Role | null>(null);
  const [search, setSearch] = useState("");
  const [formError, setFormError] = useState("");
  const [editError, setEditError] = useState("");

  // Fetch Roles
  const { data, isLoading, isError } = useQuery({
    queryKey: ["roles"],
    queryFn: getRoles,
  });

  const roles = data?.data ?? [];

  // Add Role Mutation
  const addRoleMutation = useMutation({
    mutationFn: addRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setShowAddModal(false);
      setFormError("");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setFormError(error.response?.data?.message || "Unable to create role.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    },
  });

  // Edit Role Mutation
  const editRoleMutation = useMutation({
    mutationFn: (roleData: {
      role_id: number;
      role_name: string;
      role_description: string;
    }) =>
      updateRole(roleData.role_id, {
        role_name: roleData.role_name,
        role_description: roleData.role_description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setSelectedRole(null);
      setEditError("");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setEditError(error.response?.data?.message || "Unable to update role.");
      } else {
        setEditError("Something went wrong. Please try again.");
      }
    },
  });

  // Delete Role Mutation
  const deleteRoleMutation = useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setSelectedDeleteRole(null);
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        console.error(error.response?.data?.message || "Unable to delete role.");
      } else {
        console.error("Something went wrong.");
      }
    },
  });

  // Close Add Modal
  const closeAddModal = () => {
    setShowAddModal(false);
    setFormError("");
    addRoleMutation.reset();
  };

  // Close Edit Modal
  const closeEditModal = () => {
    setSelectedRole(null);
    setEditError("");
    editRoleMutation.reset();
  };

  // Close Delete Modal
  const closeDeleteModal = () => {
    setSelectedDeleteRole(null);
    deleteRoleMutation.reset();
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Role Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor all application roles.
          </p>
        </div>

        {/* Show Add button only if Add permission is available */}
        {canAdd && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Role
          </button>
        )}
      </div>

      {/* Roles Table */}
      <RoleTable
        roles={roles}
        isLoading={isLoading}
        isError={isError}
        search={search}
        onSearchChange={setSearch}
        onEdit={setSelectedRole}
        onDelete={setSelectedDeleteRole}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />

      {/* Add Role Modal */}
      {showAddModal && canAdd && (
        <AddRoleModal
          onClose={closeAddModal}
          onSubmit={(roleData) => {
            setFormError("");
            addRoleMutation.mutate(roleData);
          }}
          isPending={addRoleMutation.isPending}
          serverError={formError}
        />
      )}

      {/* Edit Role Modal */}
      {selectedRole && canUpdate && (
        <EditRoleModal
          role={selectedRole}
          onClose={closeEditModal}
          onSubmit={(roleData) => {
            setEditError("");
            editRoleMutation.mutate({
              role_id: selectedRole.role_id,
              ...roleData,
            });
          }}
          isPending={editRoleMutation.isPending}
          serverError={editError}
        />
      )}

      {/* Delete Role Modal */}
      {selectedDeleteRole && canDelete && (
        <DeleteRoleModal
          role={selectedDeleteRole}
          onClose={closeDeleteModal}
          onConfirm={() =>
            deleteRoleMutation.mutate(selectedDeleteRole.role_id)
          }
          isPending={deleteRoleMutation.isPending}
        />
      )}
    </div>
  );
}

export default RolesPage;
