
import { AlertTriangle, X, Trash2, ShieldAlert } from "lucide-react";

interface Role {
  role_id: number;
  role_name: string;
  role_description: string | null;
  created_at: string | null;
}

interface DeleteRoleModalProps {
  role: Role;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

function DeleteRoleModal({
  role,
  onClose,
  onConfirm,
  isPending,
}: DeleteRoleModalProps) {
  // Check whether the selected role is protected
  const isProtectedRole = ["admin", "user"].includes(
    role.role_name.toLowerCase()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`rounded-full p-3 ${
              isProtectedRole ? "bg-amber-100" : "bg-red-100"
            }`}>
              {isProtectedRole ? (
                <ShieldAlert size={22} className="text-amber-600" />
              ) : (
                <AlertTriangle size={22} className="text-red-600" />
              )}
            </div>

            <h2 className="text-xl font-semibold text-slate-800">
              {isProtectedRole ? "Protected Role" : "Delete Role"}
            </h2>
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

        <div className="my-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="font-semibold text-slate-800">{role.role_name}</p>
          <p className="mt-1 text-sm text-slate-500">
            {role.role_description || "No description provided"}
          </p>
        </div>

        {isProtectedRole ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-800">
              This role cannot be deleted.
            </p>
            <p className="mt-1 text-sm text-amber-700">
              The {role.role_name} role is essential for application access
              and user management. Deleting it could affect the application's
              functionality.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this role?
            </p>

            <p className="mt-3 text-sm text-slate-500">
              This role will be moved to deleted status. Its record and
              permission history will remain in the database, and its active
              user assignments will be deactivated.
            </p>
          </>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {isProtectedRole ? "Close" : "Cancel"}
          </button>

          {!isProtectedRole && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPending}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 size={17} />
              {isPending ? "Deleting..." : "Delete Role"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default DeleteRoleModal;
