type CashRegisterClosingByInstructorDTO = {
  cierreCajaId: number;
  usuarioRecibo: number;
  nombreInstructor: string;
  montoPagado: number;
  hppuId: number;
  nombreIntegrante: string;
  nombreEscuadra: string;
  estadoCaja: number;
  nombreEstadoCaja: string;
  observaciones?: string;
};

export default CashRegisterClosingByInstructorDTO;
