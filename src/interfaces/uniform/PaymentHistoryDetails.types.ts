type PaymentHistoryDetails = {
  id: number;
  paymentHistoryId: number;
  /** 1 - entrada | 2 - salida */
  typeMovement: number;
  numberOneBills: number;
  numberFiveBills: number;
  numberTenBills: number;
  numberTwentyBills: number;
  numberFiftyBills: number;
  numberOneHundredBills: number;
  twoHundredBills: number;
};

export default PaymentHistoryDetails;
