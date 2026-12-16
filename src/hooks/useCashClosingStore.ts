import { useDispatch, useSelector } from "react-redux";
import Config from "../utils/Config";
import { AppDispatch, RootState } from "../store/store";
import {
  onLoadingCashClosingSlice,
  onSaveCashRegisterClosing,
  setDataCashRegisterClosingDetail,
  setDataListCashRegisterSummary,
  setErrorMessageCashRegisterSummary,
} from "../store/cashClosingSlice";
import CloseCashRegisterPayload from "../interfaces/DTOs/CloseCashRegisterPayload.types";
import { onResetStates } from "../store/paymentSlice";

const apiUrl = Config.apiUrl;

export const useCashClosingStore = () => {
  const {
    isLoadingCashClosingSlice,
    dataListCashRegisterSummary,
    listDataCashRegisterClosing,
    saveCashClosing,
    errorMessageCashClosingSlice,
  } = useSelector((state: RootState) => state.cash);

  const dispatch = useDispatch<AppDispatch>();

  const GetCashRegisterSummary = async (year: number) => {
    dispatch(onLoadingCashClosingSlice());
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("year", year.toString());

      const response = await fetch(
        `${apiUrl}/CashClosing/get_cash_register_summary?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        dispatch(
          setErrorMessageCashRegisterSummary(
            data.message || `Error al obtener listado de cierres de caja ...`,
          ),
        );

        return;
      }

      dispatch(setDataListCashRegisterSummary(data.list ?? []));
    } catch (error) {
      dispatch(setErrorMessageCashRegisterSummary((error as Error).message));
    }
  };

  const GetCashRegisterClosingByDate = async (date: string) => {
    dispatch(onLoadingCashClosingSlice());
    try {
      const queryParams = new URLSearchParams();
      queryParams.append("date", date);

      const response = await fetch(
        `${apiUrl}/CashClosing/get_cash_register_closing_by_date?${queryParams.toString()}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        dispatch(
          setErrorMessageCashRegisterSummary(
            data.message ||
              `Error al obtener listado datos de la jornada ${date} ...`,
          ),
        );

        return;
      }

      dispatch(setDataCashRegisterClosingDetail(data));
    } catch (error) {
      dispatch(setErrorMessageCashRegisterSummary((error as Error).message));
    }
  };

  const SaveCashRegisterClosing = async (data: CloseCashRegisterPayload) => {
    dispatch(onLoadingCashClosingSlice());

    try {
      const response = await fetch(
        `${apiUrl}/CashClosing/save_cash_register_closing`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        dispatch(
          setErrorMessageCashRegisterSummary(
            result.message ?? `Error al cerrar caja ...`,
          ),
        );
        return;
      }
      dispatch(onSaveCashRegisterClosing(result.ok === true));
    } catch (error) {
      dispatch(setErrorMessageCashRegisterSummary((error as Error).message));
    }
  };

  const ResetStatesCashClosingStore = () => dispatch(onResetStates());

  return {
    isLoadingCashClosingSlice,
    dataListCashRegisterSummary,
    errorMessageCashClosingSlice,
    listDataCashRegisterClosing,
    saveCashClosing,

    GetCashRegisterSummary,
    GetCashRegisterClosingByDate,
    SaveCashRegisterClosing,
    ResetStatesCashClosingStore,
  };
};
