import {
  Users,
  Shield,
  KeyRound,
  UserCheck,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getDashboardStats } from "../../services/dashboardService";

function Dashboard() {

    const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: getDashboardStats,
    });

    const stats = [
        {
          title: "Total Users",
          value: isLoading ? "..." : isError ? "!" : data?.data?.total_users ?? 0,
          description: "Registered users",
          icon: Users,
          color: "bg-blue-100 text-blue-600",
        },
        {
          title: "Total Roles",
          value: isLoading ? "..." : isError ? "!" : data?.data?.total_roles ?? 0,
          description: "Created roles",
          icon: Shield,
          color: "bg-purple-100 text-purple-600",
        },
        {
          title: "Total Permissions",
          value: isLoading ? "..." : isError ? "!" : data?.data?.total_permissions ?? 0,
          description: "Configured permissions",
          icon: KeyRound,
          color: "bg-emerald-100 text-emerald-600",
        },
        {
          title: "Role Assignments",
          value: isLoading ? "..." : isError ? "!" : data?.data?.total_assignments ?? 0,
          description: "User-role assignments",
          icon: UserCheck,
          color: "bg-orange-100 text-orange-600",
        },
];  

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here's what's happening in your AccessControl system.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-slate-800">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={25} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
