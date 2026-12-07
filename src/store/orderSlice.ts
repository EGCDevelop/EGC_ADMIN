import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import MemberDTO from "../interfaces/MemberDTO";
import UniformOrder from "../interfaces/uniform/UniformOrder.types";
import OrderSummary from "../interfaces/DTOs/OrderSummary";
import OrderByInstructorsDTO from "../interfaces/DTOs/OrderByInstructorsDTO.types";

type OrderSliceDataList = {
  ok: boolean;
  member: MemberDTO;
  data: UniformOrder[];
};

type OrderSummarySliceDataList = {
  ok: boolean;
  member: MemberDTO;
  data: OrderSummary[];
};

type FetchOrderByInstructorsDTO = {
  ok: boolean;
  list: OrderByInstructorsDTO[];
  page: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
};

interface OrderSlice {
  isLoadingOrderSlice: boolean;
  dataListOrderSlice?: OrderSliceDataList | null;
  dataSummaryListOrderSlice?: OrderSummarySliceDataList | null;
  //dataListOrderByInstructor: OrderByInstructorsDTO[];
  dataListOrderByInstructor: FetchOrderByInstructorsDTO | null;
  orderCreated: boolean;
  stateUpdateDeliveryImplement: boolean;
  confirmRevertDelivery: boolean;
  errorMessageOrderSlice?: string | undefined;
}

const initialState: OrderSlice = {
  isLoadingOrderSlice: false,
  dataListOrderSlice: null,
  dataSummaryListOrderSlice: null,
  dataListOrderByInstructor: null,
  orderCreated: false,
  stateUpdateDeliveryImplement: false,
  confirmRevertDelivery: false,
  errorMessageOrderSlice: undefined,
};

export const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    onLoadingOrderSlice: (state) => {
      state.isLoadingOrderSlice = true;
      state.errorMessageOrderSlice = undefined;
    },

    onSetDataListOrderSlice: (
      state,
      action: PayloadAction<OrderSliceDataList | undefined>,
    ) => {
      state.isLoadingOrderSlice = false;
      state.dataListOrderSlice = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onSetSummaryDataListOrderSlice: (
      state,
      action: PayloadAction<OrderSummarySliceDataList | undefined>,
    ) => {
      state.isLoadingOrderSlice = false;
      state.dataSummaryListOrderSlice = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onSetDataListOrderByInstructor: (
      state,
      action: PayloadAction<FetchOrderByInstructorsDTO | null>,
    ) => {
      state.isLoadingOrderSlice = false;
      state.dataListOrderByInstructor = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onSetOrderCreated: (state, action: PayloadAction<boolean>) => {
      state.isLoadingOrderSlice = false;
      state.orderCreated = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onSetUpdateDeliveryImplement: (state, action: PayloadAction<boolean>) => {
      state.isLoadingOrderSlice = false;
      state.stateUpdateDeliveryImplement = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onSetRevertDeliveryImplement: (state, action: PayloadAction<boolean>) => {
      state.isLoadingOrderSlice = false;
      state.confirmRevertDelivery = action.payload;
      state.errorMessageOrderSlice = undefined;
    },

    onErrorOrderSlice: (state, action: PayloadAction<string | undefined>) => {
      state.isLoadingOrderSlice = false;
      state.errorMessageOrderSlice = action.payload;
    },

    onResetSave: (state) => {
      state.isLoadingOrderSlice = false;
      state.orderCreated = false;
      state.stateUpdateDeliveryImplement = false;
      state.confirmRevertDelivery = false;
    },
  },
});

export const {
  onLoadingOrderSlice,
  onSetDataListOrderSlice,
  onSetSummaryDataListOrderSlice,
  onSetOrderCreated,
  onSetUpdateDeliveryImplement,
  onSetRevertDeliveryImplement,
  onSetDataListOrderByInstructor,
  onErrorOrderSlice,
  onResetSave,
} = orderSlice.actions;
export default orderSlice.reducer;
