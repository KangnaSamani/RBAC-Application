
import { NavLink, useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Bell,
  Users,
  Shield,
  UserCog,
  User,
  Lock,
  Settings,
  Activity,
  HelpCircle,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface NavigationItem {
  name: string;
  path: string;
  icon: LucideIcon;
  page: string;
}

interface NavigationSection {
  title: string;
  items: NavigationItem[];
}

function Sidebar() {
  const { logout, hasPermission, permissions } = useAuth();

  console.log("SIDEBAR PERMISSIONS:", permissions);

console.log("Dashboard:", hasPermission("Dashboard", "view"));

console.log(
  "Permission Management:",
  hasPermission("Permission Management", "view")
);

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navigation: NavigationSection[] = [
    {
      title: "MAIN",
      items: [
        {
          name: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
          page: "Dashboard",
        },
        {
          name: "Notifications",
          path: "/notifications",
          icon: Bell,
          page: "Notifications",
        },
      ],
    },
    {
      title: "USER & ACCESS MANAGEMENT",
      items: [
        {
          name: "User Management",
          path: "/users",
          icon: Users,
          page: "User Management",
        },
        {
          name: "Role Management",
          path: "/roles",
          icon: Shield,
          page: "Role Management",
        },
        {
          name: "Permission Management",
          path: "/permissions",
          icon: ShieldCheck,
          page: "Permission Management",
        },
        {
          name: "Role Assignment",
          path: "/role-assignment",
          icon: UserCog,
          page: "Role Assignment",
        },
      ],
    },
    {
      title: "PERSONAL",
      items: [
        {
          name: "My Profile",
          path: "/profile",
          icon: User,
          page: "My Profile",
        },
        {
          name: "Change Password",
          path: "/change-password",
          icon: Lock,
          page: "Change Password",
        },
        {
          name: "Account Settings",
          path: "/settings",
          icon: Settings,
          page: "Account Settings",
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          name: "Activity Logs",
          path: "/activity-logs",
          icon: Activity,
          page: "Activity Logs",
        },
        {
          name: "Help & Support",
          path: "/help",
          icon: HelpCircle,
          page: "Help & Support",
        },
      ],
    },
  ];

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-slate-900 text-white">
      {/* Branding */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">
            AccessControl
          </h1>
          <p className="text-xs text-slate-400">
            Management Portal
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="hide-scrollbar flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {navigation.map((section) => {
          const allowedItems = section.items.filter((item) =>
            hasPermission(item.page, "view")
          );

          if (allowedItems.length === 0) {
            return null;
          }

          return (
            <div key={section.title}>
              <p className="mb-3 px-3 text-[11px] font-bold tracking-widest text-slate-500">
                {section.title}
              </p>

              <div className="space-y-1">
                {allowedItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === "/dashboard"}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                        }`
                      }
                    >
                      <Icon size={19} strokeWidth={1.8} />
                      <span>{item.name}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Logout */}
        <div className="border-t border-slate-700 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;
