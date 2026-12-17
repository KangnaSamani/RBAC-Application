
import { Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import {
  getUsers,
  getAvailableRoles,
  addUser,
  updateUser,
  deleteUser,
} from "../../services/userService";
import UserTable from "../../components/users/UserTable";
import AddUserModal from "../../components/users/AddUserModal";
import EditUserModal from "../../components/users/EditUserModal";
import DeleteUserModal from "../../components/users/DeleteUserModal";

interface User {
  user_id: number;
  full_name: string;
  email: string;
  created_at: string | null;
}

function UsersPage() {
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();

  const canAdd = hasPermission("User Management", "add");
  const canUpdate = hasPermission("User Management", "update");
  const canDelete = hasPermission("User Management", "delete");

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedDeleteUser, setSelectedDeleteUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [formError, setFormError] = useState("");
  const [editError, setEditError] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  // Fetch roles only when the user has Add permission.
  const {
    data: rolesData,
    isLoading: rolesLoading,
  } = useQuery({
    queryKey: ["available-roles"],
    queryFn: getAvailableRoles,
    enabled: canAdd && showAddModal,
  });

  const users = data?.data ?? [];
  const roles = rolesData?.data ?? [];

  // Add User Mutation
  const addUserMutation = useMutation({
    mutationFn: addUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setShowAddModal(false);
      setFormError("");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setFormError(error.response?.data?.message || "Unable to create user.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    },
  });

  // Edit User Mutation
  const editUserMutation = useMutation({
    mutationFn: (userData: {
      user_id: number;
      full_name: string;
      email: string;
    }) =>
      updateUser(userData.user_id, {
        full_name: userData.full_name,
        email: userData.email,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setSelectedUser(null);
      setEditError("");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setEditError(error.response?.data?.message || "Unable to update user.");
      } else {
        setEditError("Something went wrong. Please try again.");
      }
    },
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setSelectedDeleteUser(null);
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        console.error(error.response?.data?.message || "Unable to delete user.");
      } else {
        console.error("Something went wrong.");
      }
    },
  });

  const closeAddModal = () => {
    setShowAddModal(false);
    setFormError("");
    addUserMutation.reset();
  };

  const closeEditModal = () => {
    setSelectedUser(null);
    setEditError("");
    editUserMutation.reset();
  };

  const closeDeleteModal = () => {
    setSelectedDeleteUser(null);
    deleteUserMutation.reset();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor all registered users.
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add User
          </button>
        )}
      </div>

      <UserTable
        users={users}
        isLoading={isLoading}
        isError={isError}
        search={search}
        onSearchChange={setSearch}
        onEdit={setSelectedUser}
        onDelete={setSelectedDeleteUser}
        canUpdate={canUpdate}
        canDelete={canDelete}
      />

      {showAddModal && canAdd && (
        <AddUserModal
          onClose={closeAddModal}
          onSubmit={(userData) => {
            setFormError("");
            addUserMutation.mutate(userData);
          }}
          roles={roles}
          rolesLoading={rolesLoading}
          isPending={addUserMutation.isPending}
          serverError={formError}
        />
      )}

      {selectedUser && canUpdate && (
        <EditUserModal
          user={selectedUser}
          onClose={closeEditModal}
          onSubmit={(userData) => {
            setEditError("");
            editUserMutation.mutate({
              user_id: selectedUser.user_id,
              ...userData,
            });
          }}
          isPending={editUserMutation.isPending}
          serverError={editError}
        />
      )}

      {selectedDeleteUser && canDelete && (
        <DeleteUserModal
          user={selectedDeleteUser}
          onClose={closeDeleteModal}
          onConfirm={() =>
            deleteUserMutation.mutate(selectedDeleteUser.user_id)
          }
          isPending={deleteUserMutation.isPending}
        />
      )}
    </div>
  );
}

export default UsersPage;
