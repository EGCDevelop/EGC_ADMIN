import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import CashRegisterSummary from "../interfaces/DTOs/CashRegisterSummary";
import CashRegisterClosingByInstructorDTO from "../interfaces/DTOs/CashRegisterClosingByInstructorDTO.types";
import CashRegisterClosingDetail from "../interfaces/DTOs/CashRegisterClosingDetail.types";

interface DataCashRegisterClosingDetail {
  summary: CashRegisterSummary[];
  detail: CashRegisterClosingByInstructorDTO[];
  closeDetails: CashRegisterClosingDetail[];
}

interface CashClosingSlice {
  isLoadingCashClosingSlice: boolean;
  dataListCashRegisterSummary: CashRegisterSummary[];
  listDataCashRegisterClosing: DataCashRegisterClosingDetail | null;
  saveCashClosing: boolean;
  errorMessageCashClosingSlice?: string;
}

const initialState: CashClosingSlice = {
  isLoadingCashClosingSlice: false,
  dataListCashRegisterSummary: [],
  listDataCashRegisterClosing: null,
  saveCashClosing: false,
  errorMessageCashClosingSlice: undefined,
};

export const cashClosingSlice = createSlice({
  name: "cash",
  initialState,
  reducers: {
    onLoadingCashClosingSlice: (state) => {
      state.isLoadingCashClosingSlice = true;
      state.errorMessageCashClosingSlice = undefined;
    },

    setDataListCashRegisterSummary: (
      state,
      action: PayloadAction<CashRegisterSummary[]>,
    ) => {
      state.isLoadingCashClosingSlice = false;
      state.dataListCashRegisterSummary = action.payload;
      state.errorMessageCashClosingSlice = undefined;
    },

    setDataCashRegisterClosingDetail: (
      state,
      action: PayloadAction<DataCashRegisterClosingDetail | null>,
    ) => {
      state.isLoadingCashClosingSlice = false;
      state.listDataCashRegisterClosing = action.payload;
      state.errorMessageCashClosingSlice = undefined;
    },

    onSaveCashRegisterClosing: (state, action: PayloadAction<boolean>) => {
      state.isLoadingCashClosingSlice = false;
      state.saveCashClosing = action.payload;
      state.errorMessageCashClosingSlice = undefined;
    },

    setErrorMessageCashRegisterSummary: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      state.isLoadingCashClosingSlice = false;
      state.errorMessageCashClosingSlice = action.payload;
    },

    onResetStates: (state) => {
      state.saveCashClosing = false;
      state.errorMessageCashClosingSlice = undefined;
      state.isLoadingCashClosingSlice = false;
    },
  },
});

export const {
  onLoadingCashClosingSlice,
  setDataListCashRegisterSummary,
  setErrorMessageCashRegisterSummary,
  onSaveCashRegisterClosing,
  setDataCashRegisterClosingDetail,
  onResetStates,
} = cashClosingSlice.actions;

export default cashClosingSlice.reducer;
