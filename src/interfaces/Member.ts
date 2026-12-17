interface Member {
  idIntegrante: number | null;
  nombres: string;
  apellidos: string;
  edad: number | null;
  telefono: string;
  idEstablecimiento: number;
  establecimientoNombre: string | null;
  idCarrera: number;
  carreraNombre: string | null;
  idGrado: number;
  gradoNombre: string | null;
  seccion: string;
  idEscuadra: number;
  idPuesto: number;
  esNuevo: number;
  usuario: string | null;
  estadoIntegrante: number;
  nombreEncargado: string;
  telefonoEncargado: string;
  complicacionMedica: number;
  descripcionComplicacionMedica: string | null;
  perteneceALinea: number;
  tipoLinea?: number | null;
  encargadoLinea?: number | null;
  categoria: number;
  fechaNacimiento?: string | null;
}

export const MEMBER_INIT_DATA: Member = {
  idIntegrante: 0,
  nombres: "",
  apellidos: "",
  edad: 1,
  telefono: "",
  idEstablecimiento: 0,
  establecimientoNombre: "",
  idCarrera: 0,
  carreraNombre: "",
  idGrado: 0,
  gradoNombre: "",
  seccion: "",
  idEscuadra: 0,
  idPuesto: 8,
  esNuevo: 3,
  usuario: "",
  estadoIntegrante: 1,
  nombreEncargado: "",
  telefonoEncargado: "",
  complicacionMedica: 2,
  descripcionComplicacionMedica: "",
  perteneceALinea: 2,
  encargadoLinea: null,
  tipoLinea: null,
  categoria: 2,
  fechaNacimiento: null
};

export default Member;
