import PaymentHistoryDetails from "../uniform/PaymentHistoryDetails.types";

type PaymentHistoryDTO = {
  id: number;
  montoPagado: number;
  efectivoRecibido: number;
  vuelto: number;
  fechaPagado: string;
  numeroPago: number;
  observaciones?: string;
  pedidoId: number;
  usuarioRecibo: number;
  nombreInstructorEntrega: string;
  details: PaymentHistoryDetails[];
};

export default PaymentHistoryDTO;
