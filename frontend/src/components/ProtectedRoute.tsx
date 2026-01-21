import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "user" | "policymaker" | "admin";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      navigate("/auth");
      return;
    }

    // Check role requirements
    if (requiredRole === "user" && user.role !== "user") {
      // If user is not a regular user, redirect to appropriate dashboard
      if (user.role === "policymaker") {
        navigate("/policymaker/dashboard");
      } else {
        navigate("/auth");
      }
      return;
    }

    if (requiredRole === "policymaker" && user.role !== "policymaker") {
      // If user is not a policymaker, redirect to user dashboard
      navigate("/user/dashboard");
      return;
    }
  }, [isAuthenticated, user, requiredRole, navigate]);

  // If all checks pass, render children
  return <>{children}</>;
};

export default ProtectedRoute;