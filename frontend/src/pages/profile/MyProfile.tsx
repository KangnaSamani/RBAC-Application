
import { useQuery } from "@tanstack/react-query";
import { User, Mail, Hash, Shield, CalendarDays } from "lucide-react";
import { getMyProfile } from "../../services/ProfileService";

interface ProfileData {
  user_id: number;
  full_name: string;
  email: string;
  roles: string[];
  created_at: string | null;
}

interface ProfileResponse {
  status: string;
  message: string;
  user: ProfileData;
}

const MyProfile = () => {
  const {
    data,
    isLoading,
    isError,
  } = useQuery<ProfileResponse>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
  });

  if (isLoading) {
    return (
      <div className="p-6 text-gray-500">
        Loading your profile...
      </div>
    );
  }

  if (isError || !data?.user) {
    return (
      <div className="p-6 text-red-500">
        Unable to load your profile. Please try again.
      </div>
    );
  }

  const user = data.user;

  const formattedDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="space-y-6 p-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View your personal and account information.
        </p>
      </div>

      {/* Profile Card */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* Profile Header */}
        <div className="flex flex-col items-center gap-4 border-b border-gray-200 bg-gray-50 p-8 sm:flex-row">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <User size={38} />
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-semibold text-gray-800">
              {user.full_name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {user.email}
            </p>
          </div>
        </div>

        {/* Profile Details */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">

          {/* Full Name */}
          <div className="flex items-start gap-3">
            <User className="mt-1 text-indigo-500" size={20} />
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-medium text-gray-800">
                {user.full_name}
              </p>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-start gap-3">
            <Mail className="mt-1 text-indigo-500" size={20} />
            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 break-all font-medium text-gray-800">
                {user.email}
              </p>
            </div>
          </div>

          {/* User ID */}
          <div className="flex items-start gap-3">
            <Hash className="mt-1 text-indigo-500" size={20} />
            <div>
              <p className="text-sm text-gray-500">User ID</p>
              <p className="mt-1 font-medium text-gray-800">
                {user.user_id}
              </p>
            </div>
          </div>

          {/* Account Creation Date */}
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-1 text-indigo-500" size={20} />
            <div>
              <p className="text-sm text-gray-500">
                Account Created
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {formattedDate}
              </p>
            </div>
          </div>

          {/* Assigned Roles */}
          <div className="flex items-start gap-3 md:col-span-2">
            <Shield className="mt-1 text-indigo-500" size={20} />
            <div>
              <p className="text-sm text-gray-500">Assigned Roles</p>

              <div className="mt-2 flex flex-wrap gap-2">
                {user.roles.length > 0 ? (
                  user.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700"
                    >
                      {role}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">
                    No active roles assigned
                  </span>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MyProfile;
