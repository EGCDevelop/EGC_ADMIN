import { useEffect } from "react";
import { useAuthStore } from "../hooks/useAuthStore";
import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "../pages/login/Login";
import { Menu } from "../pages/layout/Menu";
import { CustomLoader } from "../pages/components/CustomLoader";
import { ClosetOptionsPage } from "../pages/closet/ClosetOptionsPage";
import { ClosetBuilderPage } from "../pages/closet/ClosetBuilderPage";
import { UniformOrdersPage } from "../pages/closet/UniformOrdersPage";
import { PaymentControlPage } from "../pages/closet/PaymentControlPage";
import { CashRegisterClosingDetail } from "../pages/cashRegisterClosing/CashRegisterClosingDetail";
import { PermissionRoute } from "./PermissionRoute";
import { routes } from "./routes";

export const AppRouter = () => {
  const { status, checkAuth, hasPermission } = useAuthStore();
  
  useEffect(() => {
    checkAuth();
  }, []);

  if (status === "checking") {
    return <CustomLoader />;
  }

  if (status === "not-authenticated") {
    return (
      <Routes>
        <Route path="/auth/*" element={<Login />} />
        <Route path="/*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    );
  }

  const defaultRoute = hasPermission("dashboard.view")
    ? "/dashboard"
    : "/profile";

  return (
    <Routes>
      <Route path="/" element={<Menu />}>
        <Route index element={<Navigate to={defaultRoute} replace />} />

        {routes.map((route) => {
          const Component = route.component;

          return (
            <Route
              key={route.path}
              path={route.path}
              element={
                <PermissionRoute permission={route.permission}>
                  <Component />
                </PermissionRoute>
              }
            />
          );
        })}

        {/* Aqui se configuran de forma manual las rutas que no son accesibles desde el menu */}
        <Route
          path="closetBuilder/:closetId"
          element={
            <PermissionRoute permission="closetBuilder.view">
              <ClosetBuilderPage />
            </PermissionRoute>
          }
        />

        <Route
          path="uniformOrders/:userId?"
          element={
            <PermissionRoute permission="uniformOrders.view">
              <UniformOrdersPage />
            </PermissionRoute>
          }
        />
        <Route
          path="paymentControl/:orderId?"
          element={
            <PermissionRoute permission="payments.view">
              <PaymentControlPage />
            </PermissionRoute>
          }
        />
        <Route
          path="closetOptions"
          element={
            <PermissionRoute permission="closetOptions.view">
              <ClosetOptionsPage />
            </PermissionRoute>
          }
        />

        <Route
          path="cashRegisterClosingDetail/:date"
          element={
            <PermissionRoute permission="cashRegisterClosingDetail.view">
              <CashRegisterClosingDetail />
            </PermissionRoute>
          }
        />
        <Route path="/*" element={<Navigate to={defaultRoute} replace />} />
      </Route>
    </Routes>
  );
};
