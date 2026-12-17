
import { AlertTriangle, X, Trash2 } from "lucide-react";

interface DeleteUserModalProps {
  user: {
    user_id: number;
    full_name: string;
    email: string;
  };
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

function DeleteUserModal({
  user,
  onClose,
  onConfirm,
  isPending,
}: DeleteUserModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle size={22} className="text-red-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800">
              Delete User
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

        <p className="text-sm leading-6 text-slate-600">
          Are you sure you want to delete this user?
        </p>

        <div className="my-5 rounded-lg bg-slate-50 p-4">
          <p className="font-medium text-slate-800">{user.full_name}</p>
          <p className="mt-1 text-sm text-slate-500">{user.email}</p>
        </div>

        <p className="mb-6 text-sm text-slate-500">
          This user will be moved to deleted status. Their record will remain
          in the database.
        </p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 size={16} />
            {isPending ? "Deleting..." : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteUserModal;
