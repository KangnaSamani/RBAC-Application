import { Users, ShieldCheck, Plus, Trash2 } from "lucide-react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import axios from "axios";
import {
  getAssignmentUsers,
  getAssignmentRoles,
  getUserRoles,
  assignRole,
  removeRole,
} from "../../services/roleAssignmentService";

interface User {
  user_id: number;
  full_name: string;
  email: string;
}

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
}

interface AssignedRole {
  role_id: number;
  role_name: string;
  user_role_id: number;
}

function RoleAssignmentsPage() {
  const queryClient = useQueryClient();

  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  // Fetch all users
  const {
    data: usersData,
    isLoading: usersLoading,
    isError: usersError,
  } = useQuery({
    queryKey: ["assignmentUsers"],
    queryFn: getAssignmentUsers,
  });

  // Fetch all available roles
  const {
    data: rolesData,
    isLoading: rolesLoading,
    isError: rolesError,
  } = useQuery({
    queryKey: ["assignmentRoles"],
    queryFn: getAssignmentRoles,
  });

  const users: User[] = usersData?.users ?? [];
  const roles: Role[] = rolesData?.roles ?? [];

  // Fetch roles assigned to the selected user
  const {
    data: userRolesData,
    isLoading: userRolesLoading,
    isError: userRolesError,
  } = useQuery({
    queryKey: ["userRoles", selectedUserId],
    queryFn: () => getUserRoles(Number(selectedUserId)),
    enabled: Boolean(selectedUserId),
  });

  const assignedRoles: AssignedRole[] = userRolesData?.roles ?? [];

  // Assign Role Mutation
  const assignRoleMutation = useMutation({
    mutationFn: () =>
      assignRole(Number(selectedUserId), Number(selectedRoleId)),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["userRoles", selectedUserId],
      });

      setSuccessMessage(
        response.message || "Role assigned successfully."
      );
      setFormError("");
      setSelectedRoleId("");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setFormError(
          error.response?.data?.message || "Unable to assign role."
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }

      setSuccessMessage("");
    },
  });

  // Remove Role Mutation
  const removeRoleMutation = useMutation({
    mutationFn: (roleId: number) =>
      removeRole(Number(selectedUserId), roleId),

    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["userRoles", selectedUserId],
      });

      setSuccessMessage(
        response.message || "Role removed successfully."
      );
      setFormError("");
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        setFormError(
          error.response?.data?.message || "Unable to remove role."
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }

      setSuccessMessage("");
    },
  });

  // Handle Assign Role
  const handleAssignRole = () => {
    setSuccessMessage("");
    setFormError("");

    if (!selectedUserId || !selectedRoleId) {
      setFormError("Please select both a user and a role.");
      return;
    }

    assignRoleMutation.mutate();
  };

  // Handle Remove Role
  const handleRemoveRole = (roleId: number) => {
    setSuccessMessage("");
    setFormError("");

    if (window.confirm("Are you sure you want to remove this role?")) {
      removeRoleMutation.mutate(roleId);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Role Assignment
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Assign roles to users and manage their access.
        </p>
      </div>

      {/* Information Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3">
              <Users className="text-blue-600" size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Select User
              </h2>
              <p className="text-sm text-slate-500">
                Choose a user to manage their roles.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-3">
              <ShieldCheck className="text-purple-600" size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">
                Manage Roles
              </h2>
              <p className="text-sm text-slate-500">
                Assign or remove roles for the selected user.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* User Role Management */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">
          User Role Management
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select a user to view and manage their assigned roles.
        </p>

        {/* User and Role Dropdowns */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* User Dropdown */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select User
            </label>

            {usersLoading ? (
              <p className="text-sm text-slate-500">
                Loading users...
              </p>
            ) : usersError ? (
              <p className="text-sm text-red-600">
                Unable to load users. Please try again.
              </p>
            ) : (
              <select
                value={selectedUserId}
                onChange={(event) => {
                  setSelectedUserId(event.target.value);
                  setSelectedRoleId("");
                  setSuccessMessage("");
                  setFormError("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Choose a user</option>

                {users.map((user) => (
                  <option key={user.user_id} value={user.user_id}>
                    {user.full_name} ({user.email})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Role Dropdown */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select Role
            </label>

            {rolesLoading ? (
              <p className="text-sm text-slate-500">
                Loading roles...
              </p>
            ) : rolesError ? (
              <p className="text-sm text-red-600">
                Unable to load roles. Please try again.
              </p>
            ) : (
              <select
                value={selectedRoleId}
                onChange={(event) => {
                  setSelectedRoleId(event.target.value);
                  setSuccessMessage("");
                  setFormError("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Choose a role</option>

                {roles.map((role) => (
                  <option key={role.role_id} value={role.role_id}>
                    {role.role_name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Assign Role Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={handleAssignRole}
            disabled={
              !selectedUserId ||
              !selectedRoleId ||
              assignRoleMutation.isPending
            }
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            {assignRoleMutation.isPending
              ? "Assigning..."
              : "Assign Role"}
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </p>
        )}

        {/* Error Message */}
        {formError && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        {/* Currently Assigned Roles */}
        {selectedUserId && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <h3 className="text-base font-semibold text-slate-800">
              Currently Assigned Roles
            </h3>

            {userRolesLoading ? (
              <p className="mt-3 text-sm text-slate-500">
                Loading assigned roles...
              </p>
            ) : userRolesError ? (
              <p className="mt-3 text-sm text-red-600">
                Unable to load assigned roles. Please try again.
              </p>
            ) : assignedRoles.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No roles assigned to this user.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-3">
                {assignedRoles.map((role) => (
                  <div
                    key={role.role_id}
                    className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-2"
                  >
                    <span className="text-sm font-medium text-blue-700">
                      {role.role_name}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveRole(role.role_id)}
                      disabled={removeRoleMutation.isPending}
                      title={`Remove ${role.role_name} role`}
                      className="text-red-500 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default RoleAssignmentsPage;
