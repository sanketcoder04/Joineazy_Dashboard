import { Route, Routes } from "react-router-dom";

import LoginPage from "../pages/Login/LoginPage";
import RegisterPage from "../pages/Register/RegisterPage";

import AdminDashboard from "../pages/Admin/AdminDashboard";
import ManageAssignments from "../pages/Admin/ManageAssignments";
import AssignmentDetails from "../pages/Admin/AssignmentDetails";
import Students from "../pages/Admin/Students";

import StudentDashboard from "../pages/Student/StudentDashboard";
import MyAssignments from "../pages/Student/MyAssignments";

import ProtectedRoute from "../components/auth/ProtectedRoute";
import RoleRedirect from "../components/auth/RoleRedirect";
import DashboardLayout from "../components/layout/DashboardLayout";
import StudentGroups from "../pages/Student/StudentGroups";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Home redirect */}
      <Route path="/" element={<RoleRedirect />} />

      {/* Professor routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/assignments" element={<ManageAssignments />} />
          <Route
            path="/admin/assignments/:assignmentId"
            element={<AssignmentDetails />}
          />
          <Route path="/admin/students" element={<Students />} />
        </Route>
      </Route>

      {/* Student routes */}
      <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/assignments" element={<MyAssignments />} />
          <Route path="/student/groups" element={<StudentGroups />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
