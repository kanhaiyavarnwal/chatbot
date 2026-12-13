
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/ChatContext";

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <h2>Checking authentication...</h2>;
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
