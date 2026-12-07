import {
  FaArrowLeft,
  FaArrowRight,
  FaDownload,
  FaFileArchive,
  FaPlus,
  FaSearch,
  FaTrash,
} from "react-icons/fa";
import {
  FaBriefcaseMedical,
  FaCube,
  FaFileExcel,
  FaLock,
  FaPenToSquare,
} from "react-icons/fa6";
import { useEffect, useState } from "react";
import { MemberModal } from "./components/MemberModal";
import { CancelMemberModal } from "./components/CancelMemberModal";
import { CustomInput } from "../components/CustomInput";
import { CustomSelect } from "../components/CustomSelect";
import { CustomAlert } from "../components/CustomAlert";
import { useGeneralStore } from "../../hooks/useGeneralStore";
import { CustomLoader } from "../components/CustomLoader";
import Utils from "../../utils/Utils";
import { useForm } from "../../hooks/useForm";
import { useMemberStore } from "../../hooks/useMemberStore";
import { useDebounce } from "../../hooks/useDebounce";
import MemberDTO from "../../interfaces/MemberDTO";
import "./styles/member-page.css";
import { exportMembersToExcel } from "../../utils/exportMembersToExcel";
import JSZip from "jszip";
import logo from "../../assets/egc.jpeg";
import saveAs from "file-saver";
import generateQRBlob from "../../utils/generateQRBlob";
import { useNavigate } from "react-router-dom";

interface DataFilter {
  name: string;
  establishment: number;
  career: number;
  squad: number;
  position: number;
  isNew: number;
}

const resetMemberData: MemberDTO = {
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
};

export const MemberPage = () => {
  const navigate = useNavigate();
  const {
    isLoadingMemberSlice,
    memberDataList,
    lastCreate,
    lastUpdate,
    changeMemberState,
    errorMemberSliceMessage,
    changeMemberPassword,
    GetMemberForInstructor,
    MemberChangePassword,
    ResetState,
  } = useMemberStore();
  const {
    isLoadingGeneralSlice,
    establishmentList,
    careerList,
    squadsList,
    positionList,
    errorMessage,
    GetEstablishment,
    GetCareer,
    GetSquads,
    GetPosition,
  } = useGeneralStore();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [memberDataUpdate, setMemberDataUpdate] =
    useState<MemberDTO>(resetMemberData);
  const [openCancelModal, setOpenCancelModal] = useState<boolean>(false);
  const { formData, onChange, onSelectChange } = useForm<DataFilter>({
    name: "",
    establishment: 0,
    career: 0,
    squad: 0,
    position: 0,
    isNew: 2,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;
  const totalPage = Math.max(Math.ceil(memberDataList.length / pageSize), 1);
  const [alert, setAlert] = useState<{
    title: string;
    message: string;
    status: "success" | "error";
  } | null>(null);

  const paginatedData = memberDataList.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const debouncedName = useDebounce(formData.name, 500);

  const handleDownload = () => {
    if (paginatedData.length === 0) {
      window.alert("No hay datos para mostrar");
      return;
    }

    exportMembersToExcel(memberDataList);
  };

  const getBase64Image = async (url: string): Promise<string> => {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  };

  const formatFileName = (nombre: string, apellido: string) => {
    const nombreCompleto = `${nombre} ${apellido}`.trim();
    // Eliminamos caracteres que no sean letras, números, espacios o guiones
    return nombreCompleto.replace(/[^a-z0-9áéíóúñü\s-]/gi, "");
  };

  const downloadAllQRs = async () => {
    if (memberDataList.length === 0) return;

    setIsGenerating(true);
    const zip = new JSZip();

    try {
      // 1. Convertimos el logo a Base64 UNA SOLA VEZ
      const logoBase64 = await getBase64Image(logo);

      // 2. Mapeamos los datos usando la función de utilidad
      const qrPromises = memberDataList.map(async (member) => {
        const idStr = member.intIdIntegrante?.toString() || "0";

        const nombreArchivo = formatFileName(
          member.intNombres || "SinNombre",
          member.intApellidos || "",
        );

        // Llamamos a nuestra función reutilizable
        const blob = await generateQRBlob(idStr, logoBase64);

        if (blob) {
          zip.file(`${nombreArchivo}.png`, blob);
        }
      });

      // 3. Esperamos a que terminen todas las promesas
      await Promise.all(qrPromises);

      // 4. Generamos y guardamos el ZIP
      const zipContent = await zip.generateAsync({ type: "blob" });
      saveAs(
        zipContent,
        `qrs_integrantes_${new Date().toLocaleDateString()}.zip`,
      );
    } catch (error) {
      setAlert({
        message: `Error al procesar el ZIP:", ${error}`,
        status: "error",
        title: "Error",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (openModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [openModal]);

  useEffect(() => {
    if (openCancelModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [openCancelModal]);

  useEffect(() => {
    GetEstablishment();
    GetCareer();
    GetSquads();
    GetPosition();
  }, []);

  useEffect(() => {
    if (errorMessage || errorMemberSliceMessage) {
      const validateMessage = errorMessage
        ? errorMessage
        : errorMemberSliceMessage;
      setAlert({
        title: "Error",
        message: validateMessage!,
        status: "error",
      });
    }
  }, [errorMessage]);

  useEffect(() => {
    if (lastCreate) {
      setAlert({
        title: "Exito",
        message: "Integrante creado exitosamente",
        status: "success",
      });
      setOpenModal(false);
    }
  }, [lastCreate]);

  useEffect(() => {
    if (lastUpdate) {
      setAlert({
        title: "Exito",
        message: "Integrante modificado exitosamente",
        status: "success",
      });
      setOpenModal(false);
    }
  }, [lastUpdate]);

  useEffect(() => {
    if (changeMemberState) {
      setAlert({
        title: "Exito",
        message: "Integrante dado de baja",
        status: "success",
      });
      setOpenCancelModal(false);
    }
    ResetState();
  }, [changeMemberState]);

  useEffect(() => {
    if (changeMemberPassword) {
      setAlert({
        title: "Exito",
        message: "Contraseña modificada exitosamente",
        status: "success",
      });
      ResetState();
    }
  }, [changeMemberPassword]);

  useEffect(() => {
    GetMemberForInstructor(
      debouncedName,
      formData.squad,
      formData.establishment,
      formData.isNew,
      1,
      formData.career,
      formData.position,
    );
  }, [
    debouncedName,
    formData.establishment,
    formData.career,
    formData.squad,
    formData.position,
    formData.isNew,
    lastCreate,
    lastUpdate,
    changeMemberState,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [memberDataList.length]);

  return (
    <>
      {(isLoadingGeneralSlice || isLoadingMemberSlice || isGenerating) && (
        <CustomLoader />
      )}
      {alert && (
        <CustomAlert
          title={alert.title}
          message={alert.message}
          status={alert.status}
          onClose={() => setAlert(null)}
        />
      )}
      {openModal && (
        <MemberModal
          member={memberDataUpdate}
          onClose={() => setOpenModal(false)}
        />
      )}
      {openCancelModal && (
        <CancelMemberModal
          member={memberDataUpdate}
          onClose={() => setOpenCancelModal(false)}
        />
      )}
      <div className="member-page-main-container">
        <div className="member-page-header">
          <div className="member-page-header-content">
            <strong>Gestión de Usuarios</strong>
            <p>Administra los integrantes del sistema de manera eficiente</p>
          </div>
          <div className="member-page-header-content">
            <div className="member-page-general-acount">
              <p>Total de usuarios</p>
              <span>{memberDataList.length}</span>
            </div>
            <button
              type="button"
              className="member-page-export-button"
              onClick={handleDownload}
            >
              <FaFileExcel />
              Excel
            </button>
            <button
              onClick={downloadAllQRs}
              disabled={isGenerating || paginatedData.length === 0}
              className="btn-descarga-masiva"
            >
              <FaFileArchive style={{ marginRight: "8px" }} />
              QRs
            </button>
            <button
              type="button"
              className="member-page-add-button"
              onClick={() => {
                setMemberDataUpdate(resetMemberData);
                setOpenModal(true);
              }}
            >
              <FaPlus />
              Nuevo
            </button>
          </div>
        </div>

        <div className="member-page-filter-container">
          <div className="content-search-member-page">
            <CustomInput
              type="search"
              name="name"
              placeholder="Buscar por nombre"
              value={formData.name}
              onChange={onChange}
              icon={<FaSearch />}
            />
          </div>
        </div>

        <div className="member-page-filter-container">
          <strong>Filtros</strong>
          <div className="member-page-combobox-filter">
            <CustomSelect
              dataList={establishmentList}
              name="establishment"
              initValue
              label="Establecimiento"
              value={formData.establishment}
              onChange={onSelectChange}
            />

            <CustomSelect
              dataList={careerList}
              name="career"
              initValue
              label="Carrera"
              value={formData.career}
              onChange={onSelectChange}
            />

            <CustomSelect
              dataList={squadsList}
              name="squad"
              initValue
              label="Escuadra"
              value={formData.squad}
              onChange={onSelectChange}
            />

            <CustomSelect
              label="Puesto"
              dataList={positionList}
              name="position"
              initValue
              value={formData.position}
              onChange={onSelectChange}
            />

            <CustomSelect
              label="Estado"
              dataList={Utils.stateDataList()}
              name="isNew"
              initValue
              value={formData.isNew}
              onChange={onSelectChange}
            />
          </div>
        </div>

        <div className="member-page-table-container">
          <div className="member-page-table-header">
            <strong>Lista de usuarios</strong>
            <p>Gestiona la información de todos los integrantes</p>
          </div>
          <div className="member-page-table-wrapper">
            {/* Encabezados */}
            <div className="member-page-table-row header">
              <div className="cell header">NOMBRE COMPLETO</div>
              <div className="cell header">ESTABLECIMIENTO</div>
              <div className="cell header">ESCUADRA</div>
              <div className="cell header">CARRERA</div>
              <div className="cell header">ESTADO</div>
              <div className="cell header">PUESTO</div>
              <div className="cell header">ACCIONES</div>
            </div>

            {/* Filas */}
            {paginatedData.map((data) => (
              <div className="member-page-table-row" key={data.intIdIntegrante}>
                <div className="cell">
                  {data.intNombres.concat(" ").concat(data.intApellidos)}
                  {data.complicacionMedica === 1 && (
                    <FaBriefcaseMedical className="medical-icon" />
                  )}
                </div>
                <div className="cell">{data.estNombreEstablecimiento}</div>
                <div className="cell">
                  <p className="cell-squad">{data.escNombre}</p>
                </div>
                <div className="cell">{data.carNombreCarrera}</div>
                <div className="cell">
                  <p
                    className={`${
                      data.intEsNuevo
                        ? "cell-state-inactive"
                        : "cell-state-active"
                    }`}
                  >
                    {data.intEsNuevo ? "Nuevo" : "Antiguo"}
                  </p>
                </div>
                <div className="cell">{data.puNombre}</div>
                <div className="cell actions">
                  <div className="action-menu">
                    <button className="action-btn">⋮</button>
                    <div className="dropdown">
                      <button
                        type="button"
                        onClick={() => {
                          setMemberDataUpdate(data);
                          setOpenModal(true);
                        }}
                      >
                        <FaPenToSquare /> Editar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          Utils.downloadQR(
                            data.intIdIntegrante.toString(),
                            "png",
                          )
                        }
                      >
                        <FaDownload /> Descargar QR
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMemberDataUpdate(data);
                          setOpenCancelModal(true);
                        }}
                      >
                        <FaTrash /> Dar baja
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/paymentControl/${data.intIdIntegrante}`)
                        }
                      >
                        <FaCube /> Uniforme
                      </button>
                      <button
                        type="button"
                        onClick={() => MemberChangePassword(data)}
                      >
                        <FaLock /> Change Pass
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="member-page-filter-container member-page-nav-table">
          <span>
            Página {currentPage} de {totalPage}
          </span>
          <div className="member-page-nav-container-button">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              <FaArrowLeft /> Anterior
            </button>
            <button
              disabled={currentPage === totalPage}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPage))}
            >
              Siguiente <FaArrowRight />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default MemberPage;
