type OrderSummary = {
  id: number;
  idIntegrante: number;
  implementos: number;
  fechaCreacion: string;
  estadoFinanciero: number; // 1 - awaiting payment | 2 - partial payment | 3 - canceled
  nombreEstadoFinanciero: string;
  estadoEntrega: number; // 1 - pending | 2 - partial delivered | 3 - complete
  nombreEstadoEntrega: string;
  granTotal: number;
  montoAbonado: number;
  montoPendiente: number;
  pagos: number;
};

export default OrderSummary;
