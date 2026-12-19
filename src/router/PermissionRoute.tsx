import { Navigate } from "react-router-dom";
import { usePermissions } from "../interfaces/usePermissions";

interface PermissionRouteProps {
  permission: string;
  children: React.ReactNode;
}

export const PermissionRoute = ({
  permission,
  children,
}: PermissionRouteProps) => {
  const { hasPermission } = usePermissions();

  if (!hasPermission(permission)) {
    return <Navigate to="/profile" replace />;
  }

  return <>{children}</>;
};
