// Datos que se envían al cuadrar la caja de un usuario
type CloseCashRegisterPayload = {
  cierreCajaId: number;
  billetes: { denominacion: number; cantidad: number }[];
  comentario?: string;
  userCloseCashRegister: number;
};

export default CloseCashRegisterPayload;
