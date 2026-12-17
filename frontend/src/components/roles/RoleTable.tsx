
import { Shield, Search, Pencil, Trash2 } from "lucide-react";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
  created_at: string | null;
}

interface RoleTableProps {
  roles: Role[];
  isLoading: boolean;
  isError: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
  canUpdate: boolean;
  canDelete: boolean;
}

function RoleTable({
  roles,
  isLoading,
  isError,
  search,
  onSearchChange,
  onEdit,
  onDelete,
  canUpdate,
  canDelete,
}: RoleTableProps) {
  const filteredRoles = roles.filter(
    (role) =>
      role.role_name.toLowerCase().includes(search.toLowerCase()) ||
      (role.role_description ?? "")
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Search Bar */}
      <div className="border-b border-slate-200 p-5">
        <div className="relative max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search roles..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Roles Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-6 py-4 font-semibold">Role</th>
              <th className="px-6 py-4 font-semibold">Description</th>
              <th className="px-6 py-4 font-semibold">Created On</th>
              <th className="px-6 py-4 text-center font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="px-6 py-16 text-center text-slate-500">
                  Loading roles...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={4} className="px-6 py-16 text-center text-red-500">
                  Unable to load roles. Please try again.
                </td>
              </tr>
            ) : filteredRoles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-3 rounded-full bg-blue-50 p-4">
                      <Shield size={28} className="text-blue-500" />
                    </div>

                    <h3 className="text-base font-semibold text-slate-700">
                      No roles to display
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {search
                        ? "No roles match your search."
                        : "Application roles will appear here."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRoles.map((role) => (
                <tr
                  key={role.role_id}
                  className="border-t border-slate-100 transition hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-800">
                      {role.role_name}
                    </div>
                    
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {role.role_description || "—"}
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    {role.created_at
                      ? new Date(role.created_at).toLocaleDateString()
                      : "—"}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      {canUpdate && (
                        <button
                          onClick={() => onEdit(role)}
                          title="Edit Role"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          onClick={() => onDelete(role)}
                          title="Delete Role"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}

                      {!canUpdate && !canDelete && (
                        <span className="text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RoleTable;
