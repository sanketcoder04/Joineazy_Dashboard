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

const AppRoutes = () => {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      {/* HOME REDIRECT */}
      <Route path="/" element={<RoleRedirect />} />

      {/* PROFESSOR ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/admin/assignments" element={<ManageAssignments />} />

        <Route
          path="/admin/assignments/:assignmentId"
          element={<AssignmentDetails />}
        />

        <Route path="/admin/students" element={<Students />} />
      </Route>

      {/* STUDENT ROUTES */}
      <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
        <Route path="/student" element={<StudentDashboard />} />

        <Route path="/student/assignments" element={<MyAssignments />} />
      </Route>

      {/* FALLBACK */}
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
