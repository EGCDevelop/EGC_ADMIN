interface MemberDTO {
  intIdIntegrante: number;
  intNombres: string;
  intApellidos: string;
  intEdad: number;
  intTelefono: string;
  intestIdEstablecimiento: number;
  estNombreEstablecimiento: string;
  intEstablecimientoNombre: string;
  intcarIdCarrera: number;
  carNombreCarrera: string;
  intCarreraNombre: string;
  intgraIdGrado: number;
  graNombreGrado: string;
  intGradoNombre: string;
  intSeccion: string;
  intescIdEscuadra: number;
  escNombre: string;
  intEsNuevo: number;
  intNombreEncargado: string;
  intTelefonoEncargado: string;
  intEstadoIntegrante: number;
  intpuIdPuesto: number;
  puNombre: string;
  intUsuario?: string;
  complicacionMedica: number;
  descripcionComplicacionMedica: string | null;
  perteneceALinea: number;
  tipoLinea?: number;
  encargadoLinea?: number;
  categoria: number;
  fechaNacimiento?: string | null;
}

export const MEMBERDTO_INIT_FORM: MemberDTO = {
  intIdIntegrante: 0,
  intNombres: "",
  intApellidos: "",
  intEdad: 1,
  intTelefono: "",
  intestIdEstablecimiento: 0,
  estNombreEstablecimiento: "",
  intEstablecimientoNombre: "",
  intcarIdCarrera: 0,
  carNombreCarrera: "",
  intCarreraNombre: "",
  intgraIdGrado: 0,
  graNombreGrado: "",
  intGradoNombre: "",
  intSeccion: "",
  intescIdEscuadra: 0,
  escNombre: "",
  intEsNuevo: 3,
  intNombreEncargado: "",
  intTelefonoEncargado: "",
  intEstadoIntegrante: 1,
  intpuIdPuesto: 8,
  puNombre: "",
  intUsuario: "",
  complicacionMedica: 2,
  descripcionComplicacionMedica: "",
  perteneceALinea: 2,
  categoria: 2,
  fechaNacimiento: null,
};

export default MemberDTO;
