import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/Login/LoginPage";
// import StudentDashboard from "./pages/Student/StudentDashboard";
// import MyAssignments from "./pages/Student/MyAssignments";
// import AdminDashboard from "./pages/Admin/AdminDashboard";
// import ManageAssignments from "./pages/Admin/ManageAssignments";
// import AssignmentDetails from "./pages/Admin/AssignmentDetails";
import DashboardLayout from "./components/layout/DashboardLayout";
import { ProtectedRoute } from "./routes/AppRoutes";
import { useApp } from "./hooks/useApp";
import StudentDashboard from "./pages/Student/StudentDashboard";
import MyAssignments from "./pages/Student/MyAssignments";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ManageAssignments from "./pages/Admin/ManageAssignments";
import AssignmentDetails from "./pages/Admin/AssignmentDetails";
import Students from "./pages/Admin/Students";

export default function App() {
  const { currentUser } = useApp();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser
            ? <Navigate to={
                currentUser.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"
              } replace />
            : <LoginPage />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route
            element={
              <ProtectedRoute allowedRole="STUDENT" />
            }
          >
            <Route
              path="/student/dashboard"
              element={<StudentDashboard />}
            />

            <Route
              path="/student/assignments"
              element={<MyAssignments />}
            />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRole="ADMIN" />
            }
          >
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/assignments"
              element={<ManageAssignments />}
            />

            <Route
              path="/admin/assignments/:id"
              element={<AssignmentDetails />}
            />

            <Route
              path="/students"
              element={<Students />}
            />
          </Route>
        </Route>
      </Route>

      <Route
        path="/"
        element={
          <Navigate
            to={
              currentUser
                ? currentUser.role === "ADMIN"
                  ? "/admin/dashboard"
                  : "/student/dashboard"
                : "/login"
            }
            replace
          />
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
