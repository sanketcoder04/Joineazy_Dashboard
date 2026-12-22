import { Navigate } from "react-router-dom";
import { useApp } from "../../hooks/useApp";

const RoleRedirect = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={currentUser.role === "ADMIN" ? "/admin" : "/student"}
      replace
    />
  );
};

export default RoleRedirect;
