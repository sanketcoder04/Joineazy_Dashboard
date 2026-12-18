import { Navigate, Outlet } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import type { UserRole } from "../types/user.types";

interface Props {
  allowedRole?: UserRole;
}

export const ProtectedRoute = ({ allowedRole }: Props) => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    return (
      <Navigate
        to={
          currentUser.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"
        }
        replace
      />
    );
  }
  return <Outlet />;
};
