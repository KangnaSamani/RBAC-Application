
import { useEffect, useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ShieldCheck, Save } from "lucide-react";

import {
  getPermissionRoles,
  getRolePermissions,
  saveRolePermissions,
} from "../../services/permissionService";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
}

interface Permission {
  page_id: number;
  page_name: string;
  add_allowed: boolean;
  view_allowed: boolean;
  update_allowed: boolean;
  delete_allowed: boolean;
}

function PermissionsPage() {
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [permissions, setPermissions] = useState<Permission[]>([]);

  const queryClient = useQueryClient();

  // Fetch roles for the dropdown
  const {
    data: rolesResponse,
    isLoading: rolesLoading,
    isError: rolesError,
  } = useQuery({
    queryKey: ["permissionRoles"],
    queryFn: getPermissionRoles,
  });

  const roles: Role[] = rolesResponse?.data ?? [];

  // Fetch permissions for the selected role
  const {
    data: permissionsResponse,
    isLoading: permissionsLoading,
    isError: permissionsError,
  } = useQuery({
    queryKey: ["rolePermissions", selectedRoleId],
    queryFn: () => getRolePermissions(Number(selectedRoleId)),
    enabled: Boolean(selectedRoleId),
  });

  // Copy fetched permissions into editable state
  useEffect(() => {
    if (permissionsResponse?.data) {
      setPermissions(permissionsResponse.data);
    } else if (!selectedRoleId) {
      setPermissions([]);
    }
  }, [permissionsResponse, selectedRoleId]);

  // Save permissions
  const saveMutation = useMutation({
    mutationFn: () =>
      saveRolePermissions(Number(selectedRoleId), permissions),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["rolePermissions", selectedRoleId],
      });
    },
  });

  // Update a single permission checkbox
  const handlePermissionChange = (
    pageId: number,
    field: keyof Pick<
      Permission,
      "add_allowed" | "view_allowed" | "update_allowed" | "delete_allowed"
    >,
    checked: boolean
  ) => {
    setPermissions((currentPermissions) =>
      currentPermissions.map((permission) =>
        permission.page_id === pageId
          ? { ...permission, [field]: checked }
          : permission
      )
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3">
            <ShieldCheck size={26} className="text-indigo-600" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Permission Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage page-level permissions for each role.
            </p>
          </div>
        </div>
      </div>

      {/* Role Selection */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="role"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Select Role
        </label>

        <select
          id="role"
          value={selectedRoleId}
          onChange={(e) => {
            setSelectedRoleId(e.target.value);
            setPermissions([]);
            saveMutation.reset();
          }}
          disabled={rolesLoading || rolesError}
          className="w-full max-w-md rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">Choose a role</option>

          {roles.map((role) => (
            <option key={role.role_id} value={role.role_id}>
              {role.role_name}
            </option>
          ))}
        </select>

        {rolesLoading && (
          <p className="mt-2 text-sm text-slate-500">
            Loading roles...
          </p>
        )}

        {rolesError && (
          <p className="mt-2 text-sm text-red-500">
            Unable to load roles.
          </p>
        )}
      </div>

      {/* Permissions Table */}
      {selectedRoleId && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Role Permissions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select the permissions you want to grant.
              </p>
            </div>

            <button
              onClick={() => saveMutation.mutate()}
              disabled={
                permissionsLoading ||
                permissionsError ||
                saveMutation.isPending
              }
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={17} />
              {saveMutation.isPending ? "Saving..." : "Save Permissions"}
            </button>
          </div>

          {permissionsLoading ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Loading permissions...
            </p>
          ) : permissionsError ? (
            <p className="p-8 text-center text-sm text-red-500">
              Unable to load permissions.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Page</th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Add
                    </th>
                    <th className="px-6 py-4 text-center font-semibold">
                      View
                    </th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Update
                    </th>
                    <th className="px-6 py-4 text-center font-semibold">
                      Delete
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {permissions.map((permission) => (
                    <tr key={permission.page_id}>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {permission.page_name}
                      </td>

                      {(
                        [
                          "add_allowed",
                          "view_allowed",
                          "update_allowed",
                          "delete_allowed",
                        ] as const
                      ).map((field) => (
                        <td key={field} className="px-6 py-4 text-center">
                          <input
                            type="checkbox"
                            checked={permission[field]}
                            onChange={(e) =>
                              handlePermissionChange(
                                permission.page_id,
                                field,
                                e.target.checked
                              )
                            }
                            className="h-4 w-4 cursor-pointer accent-indigo-600"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {saveMutation.isSuccess && (
            <p className="border-t border-green-100 bg-green-50 px-6 py-3 text-sm text-green-700">
              Permissions saved successfully!
            </p>
          )}

          {saveMutation.isError && (
            <p className="border-t border-red-100 bg-red-50 px-6 py-3 text-sm text-red-600">
              Unable to save permissions. Please try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default PermissionsPage;
