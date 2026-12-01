type OrderDetailSummary = {
  id: number;
  nombre: string;
  precio: number;
  orderId: number;
  /** 1 - pendiente | 2 - entregado */
  estadoEntrega: number;
  nombreEstadoEntrega: string;
  usuarioEntrega?: number;
  nombreInstructorEntrega?: string;
  fechaEntrega?: string;
  comentariosReversionEntrega?: string;
  estado: number;
};

export default OrderDetailSummary;
