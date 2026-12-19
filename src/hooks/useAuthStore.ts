import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import Config from "../utils/Config";
import {
  onChecking,
  onLoadingAuth,
  onLogin,
  onLogout,
  onSetErrorAuthMessage,
  onSetviewsPermissionsInstructors,
} from "../store/auth/authSlice";
import Auth from "../interfaces/Auth";
import PermissionsDTO from "../interfaces/DTOs/PermissionsDTO.types";

const apiUrl = Config.apiUrl;
const version = Config.appVersion;

export const useAuthStore = () => {
  const { status, isLoadingAuth, errorAuthMessage, user, viewsPermissions } =
    useSelector((state: RootState) => state.auth);

  const dispatch = useDispatch<AppDispatch>();

  const startLogin = async (username: string, password: string) => {
    dispatch(onLoadingAuth());

    try {
      const payload = {
        username,
        password,
        version: version,
      };

      const response = await fetch(`${apiUrl}/Login/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload), // Se envía como JsonObject
      });

      const data = await response.json();

      // Validamos respuesta del servidor
      if (!response.ok || !data.ok) {
        dispatch(
          onSetErrorAuthMessage(data?.message || "Credenciales incorrectas"),
        );
        localStorage.clear();
        return;
      }

      const userData: Auth = {
        id: data.id,
        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono,
        correo: data.correo,
        idPuesto: data.idPuesto,
        token: data.token,
        username: data.username,
        area: data.area,
        rol: data.rol,
        squadIdList: data.squadIdList,
      };

      //Consultar los permisos del usuario
      await GetInstructorsViewPermissions(userData.id);

      localStorage.setItem("data-egc-admin", JSON.stringify(userData));

      dispatch(onLogin(userData));
    } catch (error) {
      localStorage.clear();
      dispatch(onSetviewsPermissionsInstructors([]));
      dispatch(
        onSetErrorAuthMessage(
          "No se pudo conectar al servidor. Intenta más tarde.",
        ),
      );
    }
  };

  const startLogout = () => {
    localStorage.clear();

    // Actualizar el estado global a "not-authenticated"
    dispatch(onLogout());
  };

  /** V1 */
  // const checkAuth = () => {
  //   dispatch(onLoadingAuth());

  //   const session = localStorage.getItem("data-egc-admin");
  //   if (!session) {
  //     dispatch(onLogout());
  //     return;
  //   }

  //   const data = JSON.parse(session);

  //   const userData: Auth = {
  //     id: data.id,
  //     nombre: data.nombre,
  //     apellido: data.apellido,
  //     telefono: data.telefono,
  //     correo: data.correo,
  //     idPuesto: data.idPuesto,
  //     token: data.token,
  //     username: data.username,
  //     area: data.area,
  //     rol: data.rol,
  //     squadIdList: data.squadIdList,
  //   };
  //   dispatch(onLogin(userData));
  // };

  /**V2 */
  const checkAuth = async () => {
    dispatch(onChecking());
    //dispatch(onLoadingAuth());

    try {
      const session = localStorage.getItem("data-egc-admin");

      if (!session) {
        dispatch(onSetviewsPermissionsInstructors([]));
        dispatch(onLogout());
        return;
      }

      const data = JSON.parse(session);

      const userData: Auth = {
        id: data.id,
        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono,
        correo: data.correo,
        idPuesto: data.idPuesto,
        token: data.token,
        username: data.username,
        area: data.area,
        rol: data.rol,
        squadIdList: data.squadIdList,
      };

      // Consultar permisos nuevamente
      const permissions = await GetInstructorsViewPermissions(userData.id);

      if (!permissions) {
        throw new Error("No fue posible recuperar los permisos");
      }

      dispatch(onLogin(userData));
    } catch (error) {
      dispatch(onSetviewsPermissionsInstructors([]));
      dispatch(onLogout());
    }
  };

  const GetInstructorsViewPermissions = async (idInstructor: number) => {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("instructorId", idInstructor.toString());

      const response = await fetch(
        `${apiUrl}/Permissions/get_instructors_view_permissions?${queryParams.toString()}`,
        {
          method: "GET",
        },
      );

      if (!response.ok) {
        throw new Error(`Error al obtener permisos: ${response.statusText}`);
      }

      const json = await response.json();

      if (!response.ok) {
        dispatch(
          onSetErrorAuthMessage(
            json.message || "No se pudieron obtener los permiso ...",
          ),
        );
        return;
      }

      const permissions: PermissionsDTO[] = json.list ?? [];

      dispatch(onSetviewsPermissionsInstructors(permissions));
      return permissions;
    } catch (error) {
      dispatch(onSetviewsPermissionsInstructors([]));
      dispatch(onSetErrorAuthMessage((error as Error).message));
    }
  };

  const hasPermission = (permission: string): boolean => {
    return viewsPermissions.some((item) => item.permisoClave === permission);
  };

  return {
    // properties
    status,
    isLoadingAuth,
    errorAuthMessage,
    user,
    viewsPermissions,

    // methods
    startLogin,
    startLogout,
    checkAuth,
    GetInstructorsViewPermissions,
    hasPermission,
  };
};
