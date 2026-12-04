import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import UniformOrder from "../interfaces/uniform/UniformOrder.types";
import OrderDetailSummary from "../interfaces/DTOs/OrderDetailSummary.types";
import PaymentHistoryDTO from "../interfaces/DTOs/PaymentHistoryDTO.types";
import IntegranteFullDTO from "../interfaces/DTOs/IntegranteFullDTO.types";

type PaymentPageSummary = {
  ok: boolean;
  member: IntegranteFullDTO;
  order: UniformOrder;
  details: OrderDetailSummary[];
  paymentHistory: PaymentHistoryDTO[];
};

interface PaymentSlice {
  isLoadingPaymentSlice: boolean;
  pageSummary: PaymentPageSummary | null;
  paymentMaded: boolean;
  errorMessagePaymentSlice?: string | undefined;
}

const initialState: PaymentSlice = {
  isLoadingPaymentSlice: false,
  pageSummary: null,
  paymentMaded: false,
  errorMessagePaymentSlice: undefined,
};

export const paymentSlice = createSlice({
  name: "payment",
  initialState,
  reducers: {
    onLoadingPaymentSlice: (state) => {
      state.isLoadingPaymentSlice = true;
      state.errorMessagePaymentSlice = undefined;
    },

    onSetPageSummaryPaymentSlice: (
      state,
      action: PayloadAction<PaymentPageSummary | null>,
    ) => {
      state.isLoadingPaymentSlice = false;
      state.pageSummary = action.payload;
      state.errorMessagePaymentSlice = undefined;
    },

    onSetPaymentMaded: (state, action: PayloadAction<boolean>) => {
      state.isLoadingPaymentSlice = false;
      state.paymentMaded = action.payload;
      state.errorMessagePaymentSlice = undefined;
    },

    onErrorMessagePaymentSlice: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      state.isLoadingPaymentSlice = false;
      state.errorMessagePaymentSlice = action.payload;
    },

    onResetStates: (state) => {
      state.paymentMaded = false;
    },
  },
});

export const {
  onLoadingPaymentSlice,
  onSetPageSummaryPaymentSlice,
  onSetPaymentMaded,
  onErrorMessagePaymentSlice,
  onResetStates,
} = paymentSlice.actions;

export default paymentSlice.reducer;
