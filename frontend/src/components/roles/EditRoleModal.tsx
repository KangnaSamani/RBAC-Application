import { useState } from "react";
import { X, Shield, Save } from "lucide-react";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
  created_at: string | null;
}

interface EditRoleModalProps {
  role: Role;
  onClose: () => void;
  onSubmit: (roleData: {
    role_name: string;
    role_description: string;
  }) => void;
  isPending: boolean;
  serverError: string;
}

function EditRoleModal({
  role,
  onClose,
  onSubmit,
  isPending,
  serverError,
}: EditRoleModalProps) {
  const [roleName, setRoleName] = useState(role.role_name);
  const [roleDescription, setRoleDescription] = useState(
    role.role_description ?? ""
  );
  const [formError, setFormError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!roleName.trim()) {
  setFormError("Role name is required.");
  return;
}

if (!/^[A-Za-z]/.test(roleName.trim())) {
  setFormError("Role name must start with an alphabet character.");
  return;
}

if (roleName.trim().length > 50) {
  setFormError("Role name cannot exceed 50 characters.");
  return;
}

    if (roleDescription.trim().length > 255) {
      setFormError("Description cannot exceed 255 characters.");
      return;
    }

    setFormError("");

    onSubmit({
      role_name: roleName.trim(),
      role_description: roleDescription.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-blue-100 p-3">
              <Shield size={22} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-800">
                Edit Role
              </h2>
              <p className="text-sm text-slate-500">
                Update role information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Role Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="Enter role name"
              maxLength={50}
              disabled={isPending}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Role Description
            </label>
            <textarea
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              placeholder="Describe the responsibilities of this role..."
              rows={3}
              maxLength={255}
              disabled={isPending}
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {roleDescription.length}/255
            </p>
          </div>

          {(formError || serverError) && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {formError || serverError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRoleModal;
