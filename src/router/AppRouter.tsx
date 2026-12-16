import { useEffect } from "react";
import { useAuthStore } from "../hooks/useAuthStore";
import { Navigate, Route, Routes } from "react-router-dom";
import { Login } from "../pages/login/Login";
import { Menu } from "../pages/layout/Menu";
import { CustomLoader } from "../pages/components/CustomLoader";
import DashboardPage from "../pages/dashboard/DashboardPage";
import MemberPage from "../pages/members/MemberPage";
import ProfilePage from "../pages/profile/ProfilePage";
import InstructorsPage from "../pages/instructors/InstructorsPage";
import { ClosetOptionsPage } from "../pages/closet/ClosetOptionsPage";
import { ClosetBuilderPage } from "../pages/closet/ClosetBuilderPage";
import { UniformOrdersPage } from "../pages/closet/UniformOrdersPage";
import { PaymentControlPage } from "../pages/closet/PaymentControlPage";
import ImplementsPage from "../pages/implements/ImplementsPage";
import UniformInspectionPage from "../pages/inspection/UniformInspectionPage";
import CashRegisterClosing from "../pages/cashRegisterClosing/CashRegisterClosing";
import { CashRegisterClosingDetail } from "../pages/cashRegisterClosing/CashRegisterClosingDetail";

export const AppRouter = () => {
  const { status, user, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  if (status === "checking") return <CustomLoader />;

  return (
    <Routes>
      {status === "not-authenticated" ? (
        <>
          <Route path="/auth/*" element={<Login />} />
          <Route path="/*" element={<Navigate to="/auth/login" />} />
        </>
      ) : (
        <>
          <Route path="/" element={<Menu />}>
            {/* LÓGICA PARA ROL 1 (Admin) */}
            {user?.rol === 1 && (
              <>
                <Route index element={<Navigate to="/dashboard" />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="usuarios" element={<MemberPage />} />
                <Route path="inspection" element={<UniformInspectionPage />} />
                <Route path="instructors" element={<InstructorsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="implements" element={<ImplementsPage />} />
                <Route path="closetOptions" element={<ClosetOptionsPage />} />
                <Route
                  path="closetBuilder/:closetId"
                  element={<ClosetBuilderPage />}
                />
                <Route
                  path="uniformOrders/:userId?"
                  element={<UniformOrdersPage />}
                />
                <Route
                  path="paymentControl/:orderId?"
                  element={<PaymentControlPage />}
                />
                <Route
                  path="cashRegisterClosing"
                  element={<CashRegisterClosing />}
                />
                <Route
                  path="cashRegisterClosingDetail/:date"
                  element={<CashRegisterClosingDetail />}
                />
                <Route path="/*" element={<Navigate to="/dashboard" />} />
              </>
            )}

            {/* LÓGICA PARA ROL 2 (Usuario/Estandar) */}
            {user?.rol === 2 && (
              <>
                <Route index element={<Navigate to="/profile" />} />
                <Route path="usuarios" element={<MemberPage />} />
                <Route path="inspection" element={<UniformInspectionPage />} />
                <Route path="instructors" element={<InstructorsPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="implements" element={<ImplementsPage />} />
                <Route
                  path="uniformOrders/:userId?"
                  element={<UniformOrdersPage />}
                />
                <Route
                  path="paymentControl/:orderId?"
                  element={<PaymentControlPage />}
                />
                <Route path="/*" element={<Navigate to="/profile" />} />
              </>
            )}

            {user?.rol === 3 && (
              <>
                <Route index element={<Navigate to="/profile" />} />
                <Route path="usuarios" element={<MemberPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="/*" element={<Navigate to="/profile" />} />
              </>
            )}

            {/* Fallback por si el rol no coincide con ninguno (Seguridad extra) */}
            <Route path="*" element={<Navigate to="/profile" />} />
          </Route>
        </>
      )}
    </Routes>
  );
};
