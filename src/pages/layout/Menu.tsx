import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import "./styles/menu.css";
import { Suspense } from "react";
import { CustomLoader } from "../components/CustomLoader";

export const Menu = () => {
  return (
    <>
      <div className="layout">
        <Navbar />
        <main className="content">
          <Suspense fallback={<CustomLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </>
  );
};
