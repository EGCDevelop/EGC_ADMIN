type OrderByInstructorsDTO = {
  idPedido: number;
  granTotal: number;
  montoAbonado: number;
  montoPendiente: number;
  fechaCreacion: string;
  fechaEntregaCompleta: string | null;
  idInstructor: number;
  nombreInstructor: string;
  apellidoInstructor: string;
  /** 1 - Pendiente Pago | 2 - Pago Parcial | 3 - Pagado */
  estadoFinanciero: number;
  nombreEstadoFinanciero: string;
  /** 1 - Pendiente Entrega | 2 - Entrega Parcial | 3 - Completado */
  estadoEntrega: number;
  nombreEstadoEntrega: string;
  idIntegrante: number;
  nombres: string;
  apellidos: string;
  esNuevo: number;
  idEscuadra: number;
  nombreEscuadra: string;
};

export default OrderByInstructorsDTO;
