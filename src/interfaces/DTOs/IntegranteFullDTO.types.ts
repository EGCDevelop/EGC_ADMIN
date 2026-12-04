type IntegranteFullDTO = {
  idIntegrante: number;
  nombres: string;
  apellidos: string;
  edad: number;
  telefono: string;
  idEstablecimiento: number;
  nombreEstablecimiento: string;
  otroEstablecimientoNombre: string | null;
  idCarrera: number;
  nombreCarrera: string;
  otroCarreraNombre: string | null;
  idGrado: number;
  nombreGrado: string;
  otroGradoNombre: string | null;
  seccion: string;
  idEscuadra: number;
  nombreEscuadra: string;
  /** 0 - No || 1 - SI */
  esNuevo: number;
  nombreEncargado: string;
  telefonoEncargado: string;
  idPuesto: number;
  nombrePuesto: string;
  usuario: string | null;
  /** 1 - Si | 2 - No */
  complicacionMedica: number;
  descripcionComplicacionMedica: string | null;
  perteneceALinea: number;
  /** 1 - A | 2 - B | 3 - Fabrica */
  idCategoria: number;
  nombreCategoria: string;
};

export default IntegranteFullDTO;
