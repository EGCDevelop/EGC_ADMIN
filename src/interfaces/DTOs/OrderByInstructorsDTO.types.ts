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
  estadoFinanciero: number;
  nombreEstadoFinanciero: string;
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
