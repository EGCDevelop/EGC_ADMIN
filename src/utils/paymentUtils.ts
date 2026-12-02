import FormPaymentHistoryDTO from "../interfaces/DTOs/FormPaymentHistoryDTO";
import PaymentHistory from "../interfaces/uniform/PaymentHistory.types";
import PaymentHistoryDetails from "../interfaces/uniform/PaymentHistoryDetails.types";
import SavePaymentHistory from "../interfaces/uniform/SavePaymentHistory.types";
import UniformOrder from "../interfaces/uniform/UniformOrder.types";
import DateUtils from "./dateUtils";

class PaymentUtils {
  public static getMoney = (value: number): string => `Q${value.toFixed(2)}`;

  public static toNumber = (value: unknown): number => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  public static paymentStatus = (financialState: number): string => {
    switch (financialState) {
      case 1:
        return "Pendiente Pago";
      case 2:
        return "Pago Parcial";
      case 3:
        return "Cancelado";
      default:
        return "Indefinido";
    }
  };

  public static paymentDeliveryState = (deliveryState: number): string => {
    switch (deliveryState) {
      case 1:
        return "Pendiente";
      case 2:
        return "Parcial";
      case 3:
        return "Completo";
      default:
        return "No Identificado";
    }
  };

  public static describeCash = (payments: PaymentHistoryDetails[]): string => {
    const denominations = [
      { value: 1, key: "numberOneBills" },
      { value: 5, key: "numberFiveBills" },
      { value: 10, key: "numberTenBills" },
      { value: 20, key: "numberTwentyBills" },
      { value: 50, key: "numberFiftyBills" },
      { value: 100, key: "numberOneHundredBills" },
      { value: 200, key: "twoHundredBills" },
    ] as const;

    const formatMovement = (type: number): string[] => {
      const movement = payments.filter(
        (payment) => payment.typeMovement === type,
      );

      return denominations
        .map(({ value, key }) => {
          const quantity = movement.reduce(
            (total, payment) => total + payment[key],
            0,
          );

          if (quantity <= 0) return "";

          const total = quantity * value;

          return `${quantity} × Q${value} = Q${total.toFixed(2)}`;
        })
        .filter(Boolean);
    };

    const entries = formatMovement(1);
    const exits = formatMovement(2);

    return [
      ...entries,
      ...(exits.length > 0 ? ["| Vuelto entregado: " + exits.join(", ")] : []),
    ].join("\n");
  };

  public static saveDataCast = (
    formData: FormPaymentHistoryDTO,
    receivedTotal: number,
    change: number,
    orderId: string | undefined,
    userId: number,
    uniformOrder: UniformOrder,
  ): SavePaymentHistory => {
    const dataPaymentHistory: PaymentHistory = {
      id: 0,
      paidAmount: formData.paidAmount,
      cashReceived: receivedTotal,
      chancheMoney: change,
      paidDate: DateUtils.toIsoDate(formData.paidDate),
      paymentNumber: 0,
      observations: formData.observations,
      orderId: Number(orderId),
      userReceived: userId,
    };

    const dataInflow: PaymentHistoryDetails = {
      id: 0,
      paymentHistoryId: 0,
      typeMovement: 1,
      numberOneBills: formData.numberOneBills,
      numberFiveBills: formData.numberFiveBills,
      numberTenBills: formData.numberTenBills,
      numberTwentyBills: formData.numberTwentyBills,
      numberFiftyBills: formData.numberFiftyBills,
      numberOneHundredBills: formData.numberOneHundredBills,
      twoHundredBills: formData.numberTwoHundredBills,
    };

    const out = (key: keyof FormPaymentHistoryDTO) =>
      change > 0 ? Number(formData[key]) : 0;

    const dataOutflow: PaymentHistoryDetails = {
      id: 0,
      paymentHistoryId: 0,
      typeMovement: 2,
      numberOneBills: out("numberOneOutputBills"),
      numberFiveBills: out("numberFiveOutputBills"),
      numberTenBills: out("numberTenOutputBills"),
      numberTwentyBills: out("numberTwentyOutputBills"),
      numberFiftyBills: out("numberFiftyOutputBills"),
      numberOneHundredBills: out("numberOneHundredOutputBills"),
      twoHundredBills: out("numberTwoHundredOutputBills"),
    };

    const order: UniformOrder = {
      id: uniformOrder.id,
      grandTotal: uniformOrder.grandTotal,
      amountPaid: uniformOrder.amountPaid,
      amountPending: uniformOrder.amountPending,
      memberId: uniformOrder.memberId,
      creationDate: uniformOrder.creationDate,
      fullDeliveryDate: DateUtils.dateSerializer(uniformOrder.fullDeliveryDate),
      instructorId: uniformOrder.instructorId,
      financialState: uniformOrder.financialState,
      deliveryState: uniformOrder.deliveryState,
    };

    const saveData: SavePaymentHistory = {
      payment: dataPaymentHistory,
      inflow: dataInflow,
      outflow: dataOutflow,
      order: order,
    };

    return saveData;
  };
}

export default PaymentUtils;
