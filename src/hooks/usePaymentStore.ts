import { useDispatch, useSelector } from "react-redux";
import Config from "../utils/Config";
import { AppDispatch, RootState } from "../store/store";
import {
  onErrorMessagePaymentSlice,
  onLoadingPaymentSlice,
  onResetStates,
  onSetPageSummaryPaymentSlice,
  onSetPaymentMaded,
} from "../store/paymentSlice";
import SavePaymentHistory from "../interfaces/uniform/SavePaymentHistory.types";

const apiUrl = Config.apiUrl;

export const usePaymentStore = () => {
  const {
    isLoadingPaymentSlice,
    pageSummary,
    paymentMaded,
    errorMessagePaymentSlice,
  } = useSelector((state: RootState) => state.payment);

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

      dispatch(onSetPageSummaryPaymentSlice(data));
    } catch (error) {
      dispatch(onErrorMessagePaymentSlice((error as Error).message));
    }
  };

  const SavePayment = async (data: SavePaymentHistory) => {
    dispatch(onLoadingPaymentSlice());
    try {
      const response = await fetch(`${apiUrl}/Payment/save_payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        dispatch(
          onErrorMessagePaymentSlice(
            result.message ?? `Error al registrar el pago ...`,
          ),
        );
        return;
      }
      dispatch(onSetPaymentMaded(result.ok === true));
    } catch (error) {
      dispatch(onErrorMessagePaymentSlice((error as Error).message));
    }
  };

  const GenerateAccountStatement = async (
    orderId: number,
  ): Promise<Blob | null> => {
    try {
      const response = await fetch(
        `${apiUrl}/Payment/statement_account?orderId=${orderId}`,
      );

      if (!response.ok) {
        const errorText = await response.text();
        dispatch(onErrorMessagePaymentSlice(errorText));
        return null;
      }

      return await response.blob();
    } catch (error) {
      dispatch(onErrorMessagePaymentSlice((error as Error).message));
      return null;
    }
  };

  const ResetPaymentStore = () => dispatch(onResetStates());

  return {
    isLoadingPaymentSlice,
    pageSummary,
    paymentMaded,
    errorMessagePaymentSlice,

    GetPaymentSummary,
    SavePayment,
    ResetPaymentStore,
    GenerateAccountStatement,
  };
};
