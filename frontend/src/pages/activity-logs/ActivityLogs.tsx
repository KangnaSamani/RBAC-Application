
import { useQuery } from "@tanstack/react-query";
import { getActivityLogs } from "../../services/activityLogService";

interface ActivityLog {
  activity_log_id: number;
  performed_by: number | null;
  performed_by_name: string;
  action: string;
  module: string;
  record_id: number | null;
  description: string | null;
  created_at: string | null;
}

const ActivityLogs = () => {
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["activityLogs"],
    queryFn: getActivityLogs,
  });

  const logs: ActivityLog[] = data?.activity_logs || [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Activity Logs
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor activities performed by users in the system.
        </p>
      </div>

      {isLoading && (
        <p className="text-gray-500">Loading activity logs...</p>
      )}

      {isError && (
        <p className="text-red-600">
          Failed to load activity logs. Please try again.
        </p>
      )}

      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">ID</th>
                <th className="px-5 py-4">Performed By</th>
                <th className="px-5 py-4">Action</th>
                <th className="px-5 py-4">Module</th>
                <th className="px-5 py-4">Record ID</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Date & Time</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {logs.length > 0 ? (
                logs.map((log) => (
                  <tr
                    key={log.activity_log_id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      {log.activity_log_id}
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {log.performed_by_name}
                    </td>

                    <td className="px-5 py-4">
                      {log.action}
                    </td>

                    <td className="px-5 py-4">
                      {log.module}
                    </td>

                    <td className="px-5 py-4">
                      {log.record_id ?? "-"}
                    </td>

                    <td className="px-5 py-4">
                      {log.description || "-"}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
