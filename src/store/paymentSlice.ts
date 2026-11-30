import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import MemberDTO from "../interfaces/MemberDTO";
import UniformOrder from "../interfaces/uniform/UniformOrder.types";

type PaymentPageSummary = {
  ok: boolean;
  member: MemberDTO;
  order: UniformOrder;
};

interface PaymentSlice {
  isLoadingPaymentSlice: boolean;
  pageSummary: PaymentPageSummary | null;
  errorMessagePaymentSlice?: string | undefined;
}

const initialState: PaymentSlice = {
  isLoadingPaymentSlice: false,
  pageSummary: null,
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

    onErrorMessagePaymentSlice: (
      state,
      action: PayloadAction<string | undefined>,
    ) => {
      state.isLoadingPaymentSlice = false;
      state.errorMessagePaymentSlice = action.payload;
    },
  },
});

export const {
  onLoadingPaymentSlice,
  onSetPageSummaryPaymentSlice,
  onErrorMessagePaymentSlice,
} = paymentSlice.actions;

export default paymentSlice.reducer;
