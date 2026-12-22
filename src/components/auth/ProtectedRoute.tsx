import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../../hooks/useApp";
import type { UserRole } from "../../types/user.types";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <Navigate
        to={currentUser.role === "ADMIN" ? "/admin" : "/student"}
        replace
      />
    );
  }
  return <Outlet />;
};

export default ProtectedRoute;
