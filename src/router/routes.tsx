import React, { lazy, LazyExoticComponent } from "react";
import { FaTools } from "react-icons/fa";
import {
  FaBiohazard,
  FaBox,
  FaCashRegister,
  FaChartSimple,
  FaHammer,
  FaUserGroup,
} from "react-icons/fa6";

type JSXComponent = () => JSX.Element;

interface Route {
  to: string;
  path: string;
  component: LazyExoticComponent<JSXComponent> | JSXComponent;
  name: string;
  icon: React.JSX.Element;
  //roles: number[];
  permission: string;
}

const memberPage = lazy(() => import("../pages/members/MemberPage"));
const dashboardPage = lazy(() => import("../pages/dashboard/DashboardPage"));
const profilePage = lazy(() => import("../pages/profile/ProfilePage"));
const instructorsPage = lazy(
  () => import("../pages/instructors/InstructorsPage"),
);
const implementsPage = lazy(() => import("../pages/implements/ImplementsPage"));

const uniformInspectionPage = lazy(
  () => import("../pages/inspection/UniformInspectionPage"),
);
const cashRegisterClosing = lazy(
  () => import("../pages/cashRegisterClosing/CashRegisterClosing"),
);

// export const routes: Route[] = [
//   {
//     to: "/dashboard",
//     path: "dashboard",
//     component: dashboardPage,
//     name: "Dashboard",
//     icon: <FaChartSimple className="icon" />,
//     roles: [1],
//   },
//   {
//     to: "/usuarios",
//     path: "usuarios",
//     component: memberPage,
//     name: "Usuarios",
//     icon: <FaUserGroup className="icon" />,
//     roles: [1, 2, 3],
//   },
//   {
//     to: "/inspection",
//     path: "inspection",
//     component: uniformInspectionPage,
//     name: "Pedidos",
//     icon: <FaBox className="icon" />,
//     roles: [1, 2, 3],
//   },
//   {
//     to: "/instructors",
//     path: "instructors",
//     component: instructorsPage,
//     name: "Instructores",
//     icon: <FaBiohazard className="icon" />,
//     roles: [1, 2, 3],
//   },
//   {
//     to: "/implements",
//     path: "implements",
//     component: implementsPage,
//     name: "Implementos",
//     icon: <FaHammer className="icon" />,
//     roles: [1, 2],
//   },
//   {
//     to: "/cashRegisterClosing",
//     path: "cashRegisterClosing",
//     component: cashRegisterClosing,
//     name: "Cierre Caja",
//     icon: <FaCashRegister className="icon" />,
//     roles: [1],
//   },
//   {
//     to: "/profile",
//     path: "profile",
//     component: profilePage,
//     name: "Mi Perfil",
//     icon: <FaTools className="icon" />,
//     roles: [1, 2, 3],
//   },
// ];

export const routes: Route[] = [
  {
    to: "/dashboard",
    path: "dashboard",
    component: dashboardPage,
    name: "Dashboard",
    icon: <FaChartSimple className="icon" />,
    permission: "dashboard.view",
  },
  {
    to: "/usuarios",
    path: "usuarios",
    component: memberPage,
    name: "Usuarios",
    icon: <FaUserGroup className="icon" />,
    permission: "users.view",
  },
  {
    to: "/inspection",
    path: "inspection",
    component: uniformInspectionPage,
    name: "Pedidos",
    icon: <FaBox className="icon" />,
    permission: "inspection.view",
  },
  {
    to: "/instructors",
    path: "instructors",
    component: instructorsPage,
    name: "Instructores",
    icon: <FaBiohazard className="icon" />,
    permission: "instructors.view",
  },
  {
    to: "/implements",
    path: "implements",
    component: implementsPage,
    name: "Implementos",
    icon: <FaHammer className="icon" />,
    permission: "implements.view",
  },
  
  {
    to: "/cashRegisterClosing",
    path: "cashRegisterClosing",
    component: cashRegisterClosing,
    name: "Cierre Caja",
    icon: <FaCashRegister className="icon" />,
    permission: "cashRegisterClosing.view",
  },
  {
    to: "/profile",
    path: "profile",
    component: profilePage,
    name: "Mi Perfil",
    icon: <FaTools className="icon" />,
    permission: "profile.view",
  },
];
