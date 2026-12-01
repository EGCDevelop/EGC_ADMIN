import PaymentHistoryDetails from "../interfaces/uniform/PaymentHistoryDetails.types";

class PaymentUtils {
  public static getMoney = (value: number): string => `Q${value.toFixed(2)}`;

  public static toNumber = (value: unknown): number => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  public static paymentStatus = (paid: number, total: number) => {
    return paid === 0
      ? "Pendiente de pago"
      : paid >= total
        ? "Pagado"
        : "Pago parcial";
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
}

export default PaymentUtils;
