import { useSelector } from "react-redux";
import { RootState } from "../store/store";

export const usePermissions = () => {
  const { viewsPermissions } = useSelector((state: RootState) => state.auth);

  const hasPermission = (permission: string): boolean => {
    return viewsPermissions.some((item) => item.permisoClave === permission);
  };

  return {
    viewsPermissions,
    hasPermission,
  };
};
