import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Auth from "../../interfaces/Auth";
import PermissionsDTO from "../../interfaces/DTOs/PermissionsDTO.types";

interface AuthState {
  isLoadingAuth: boolean;
  status: "checking" | "authenticated" | "not-authenticated";
  user?: Auth;
  errorAuthMessage?: string;
  viewsPermissions: PermissionsDTO[];
}

const initialState: AuthState = {
  isLoadingAuth: false,
  status: "checking", // estado inicial
  user: {
    id: 0,
    nombre: "",
    apellido: "",
    telefono: undefined,
    correo: undefined,
    idPuesto: 0,
    token: "",
    username: "",
    area: "",
    rol: 0,
    squadIdList: [],
  },
  errorAuthMessage: undefined,
  viewsPermissions: [],
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    onChecking: (state) => {
      state.status = "checking";
      state.isLoadingAuth = true;
      state.errorAuthMessage = undefined;
    },

    onLoadingAuth: (state) => {
      state.isLoadingAuth = true;
      state.user = undefined;
      state.status = "not-authenticated";
      state.errorAuthMessage = undefined;
    },

    onLogin: (state, action: PayloadAction<Auth>) => {
      state.isLoadingAuth = false;
      state.status = "authenticated";
      state.user = action.payload;
      state.errorAuthMessage = undefined;
    },

    onLogout: (state) => {
      state.isLoadingAuth = false;
      state.status = "not-authenticated";
      state.user = undefined;
      state.errorAuthMessage = undefined;
      state.viewsPermissions = [];
    },

    onSetErrorAuthMessage: (state, action: PayloadAction<string>) => {
      state.isLoadingAuth = false;
      state.errorAuthMessage = action.payload;
      state.status = "not-authenticated";
    },

    onSetviewsPermissionsInstructors: (
      state,
      action: PayloadAction<PermissionsDTO[]>,
    ) => {
      state.isLoadingAuth = false;
      state.viewsPermissions = action.payload;
    },
  },
});

export const {
  onLoadingAuth,
  onLogin,
  onLogout,
  onSetErrorAuthMessage,
  onSetviewsPermissionsInstructors,
  onChecking,
} = authSlice.actions;

export default authSlice.reducer;
