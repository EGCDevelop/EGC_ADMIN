import { useDispatch, useSelector } from "react-redux";
import Config from "../utils/Config";
import { AppDispatch, RootState } from "../store/store";
import {
  onErrorMessagePaymentSlice,
  onLoadingPaymentSlice,
  onSetPageSummaryPaymentSlice,
} from "../store/paymentSlice";

const apiUrl = Config.apiUrl;

export const usePaymentStore = () => {
  const { isLoadingPaymentSlice, pageSummary, errorMessagePaymentSlice } =
    useSelector((state: RootState) => state.payment);

  const dispatch = useDispatch<AppDispatch>();

  const GetPaymentSummary = async (orderId: number) => {
    dispatch(onLoadingPaymentSlice());
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("orderId", orderId.toString());

      const response = await fetch(
        `${apiUrl}/Payment/get_payment_summary?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok || !data.ok) {
        dispatch(
          onErrorMessagePaymentSlice(
            data.message ||
              `Error al obtener información del pedido ${orderId}`,
          ),
        );
        return;
      }

      console.log(data);
      dispatch(onSetPageSummaryPaymentSlice(data));
    } catch (error) {
      dispatch(onErrorMessagePaymentSlice((error as Error).message));
    }
  };

  return {
    isLoadingPaymentSlice,
    pageSummary,
    errorMessagePaymentSlice,
    GetPaymentSummary,
  };
};
