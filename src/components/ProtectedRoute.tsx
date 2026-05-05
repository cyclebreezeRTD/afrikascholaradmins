import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("as_token");
  const admin = localStorage.getItem("as_admin");

  if (!token || !admin) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}