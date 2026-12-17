
import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../../services/notificationService";

interface Notification {
  notification_id: number;
  user_id: number;
  title: string;
  message: string;
  created_at: string | null;
}

const Notifications = () => {
  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
  });

  const notifications: Notification[] = data?.notifications || [];

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View your latest notifications and updates.
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-gray-500">Loading notifications...</p>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-red-600">
            Unable to load notifications. Please try again.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && notifications.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
            <Bell size={26} className="text-blue-600" />
          </div>

          <h2 className="text-lg font-semibold text-gray-800">
            No notifications yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            You're all caught up! New notifications will appear here.
          </p>
        </div>
      )}

      {/* Notification List */}
      {!isLoading && !isError && notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.notification_id}
              className="flex gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50">
                <Bell size={20} className="text-blue-600" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800">
                  {notification.title}
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  {notification.message}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {notification.created_at
                    ? new Date(notification.created_at).toLocaleString()
                    : "Date unavailable"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
