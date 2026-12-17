
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import MainLayout from "./components/layout/MainLayout";
import UsersPage from "./pages/users/Users";
import RolesPage from "./pages/roles/Roles";
import PermissionsPage from "./pages/permissions/permissions";
import RoleAssignmentsPage from "./pages/role-assignments/RoleAssignments";
import ActivityLogsPage from "./pages/activity-logs/ActivityLogs";
import NotificationsPage from "./pages/notifications/Notifications";
import MyProfile from "./pages/profile/MyProfile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected Application Routes */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute pageName="Dashboard">
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute pageName="Notifications">
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute pageName="User Management">
                <UsersPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/roles"
            element={
              <ProtectedRoute pageName="Role Management">
                <RolesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/permissions"
            element={
              <ProtectedRoute pageName="Permission Management">
                <PermissionsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/role-assignment"
            element={
              <ProtectedRoute pageName="Role Assignment">
                <RoleAssignmentsPage />
              </ProtectedRoute>
            }
          />

          {/* My Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute pageName="My Profile">
                <MyProfile />
              </ProtectedRoute>
            }
          />

          {/* Activity Logs */}
          <Route
            path="/activity-logs"
            element={
              <ProtectedRoute pageName="Activity Logs">
                <ActivityLogsPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
