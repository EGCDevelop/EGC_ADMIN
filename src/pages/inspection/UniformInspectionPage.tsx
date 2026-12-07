import { useEffect, useState } from "react";
import { useForm } from "../../hooks/useForm";
import { useGeneralStore } from "../../hooks/useGeneralStore";
import CustomFilter from "../components/CustomFilter";
import { CustomInput } from "../components/CustomInput";
import { CustomSelect } from "../components/CustomSelect";
import styles from "./styles/UniformInspection.module.css";
import { CustomLoader } from "../components/CustomLoader";
import DeliveryState from "../../interfaces/uniform/DeliveryState.types";
import { useDebounce } from "../../hooks/useDebounce";
import { useOrderStore } from "../../hooks/useOrderStore";
import ErrorData from "../../interfaces/ErrorData.types";
import { CustomAlert } from "../components/CustomAlert";
import PaymentUtils from "../../utils/paymentUtils";
import OrderByInstructorsDTO from "../../interfaces/DTOs/OrderByInstructorsDTO.types";
import DateUtils from "../../utils/dateUtils";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

type DataFilter = {
  memberName: string;
  squadId: number;
  statesDelivery: number;
};

const UniformInspectionPage = () => {
  const navigate = useNavigate();
  const {
    isLoadingOrderSlice,
    dataListOrderByInstructor,
    errorMessageOrderSlice,
    GetOrderByInstructors,
  } = useOrderStore();
  const { isLoadingGeneralSlice, squadsList, errorMessage, GetSquads } =
    useGeneralStore();

  const { formData, onChange, onSelectChange } = useForm<DataFilter>({
    memberName: "",
    squadId: 0,
    statesDelivery: 0,
  });

  const [alert, setAlert] = useState<ErrorData | null>(null);

  const debouncedName = useDebounce(formData.memberName, 500);

  const totalUniforms: number = dataListOrderByInstructor?.list.length ?? 0;

  const completeUniforms: number =
    dataListOrderByInstructor?.list.filter((d) => d.estadoEntrega === 3)
      .length ?? 0;

  const undelivered: number =
    dataListOrderByInstructor?.list.filter((d) => d.estadoEntrega === 1)
      .length ?? 0;

  const partialDelivered: number =
    dataListOrderByInstructor?.list.filter((d) => d.estadoEntrega === 2)
      .length ?? 0;

  const [page, setPage] = useState(1);
  const totalPages = dataListOrderByInstructor?.totalPages ?? 0;

  useEffect(() => {
    GetSquads();
  }, []);

  useEffect(() => {
    GetOrderByInstructors(
      debouncedName,
      formData.squadId,
      formData.statesDelivery,
      page,
    );
  }, [debouncedName, formData.squadId, formData.statesDelivery, page]);

  useEffect(() => {
    setPage(1);
  }, [debouncedName, formData.squadId, formData.statesDelivery]);

  useEffect(() => {
    if (errorMessage) {
      setAlert({
        title: "Error",
        message: errorMessage,
        status: "error",
      });
    }
  }, [errorMessage]);

  useEffect(() => {
    if (errorMessageOrderSlice) {
      setAlert({
        title: "Error",
        message: errorMessageOrderSlice,
        status: "error",
      });
    }
  }, [errorMessageOrderSlice]);

  return (
    <>
      {(isLoadingGeneralSlice || isLoadingOrderSlice) && <CustomLoader />}
      {alert && (
        <CustomAlert
          title={alert.title}
          message={alert.message}
          status={alert.status}
          onClose={() => setAlert(null)}
        />
      )}
      <main className={styles.page}>
        {/* Encabezado */}
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Administración</p>
            <h1 className={styles.title}>Control de Uniformes</h1>
            <p className={styles.subtitle}>
              Vista general del estado de pedidos, pagos y entregas.
            </p>
          </div>
          <div>{/* Insertar aquí el botón "Actualizar vista" */}</div>
        </header>

        {/* Resumen general */}
        <section>
          <h2 className={styles.sectionTitle}>Resumen general</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Uniformes</p>
              <p className={styles.statValue}>{totalUniforms}</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Uniformes completos</p>
              <p className={styles.statValue}>{completeUniforms}</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Entrega parcial</p>
              <p className={styles.statValue}>{partialDelivered}</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Sin entregar</p>
              <p className={styles.statValue}>{undelivered}</p>
            </div>
          </div>
        </section>

        {/* Estado de integrantes */}
        <section className={styles.members}>
          <div>
            <h2 className={styles.sectionTitle}>Estado de integrantes</h2>
            <p className={styles.sectionText}>
              Consulta pedidos, pagos y entregas desde una sola vista.
            </p>
          </div>

          <CustomFilter>
            <CustomInput
              key="memberName"
              type="search"
              label="Nombre"
              name="memberName"
              placeholder="Buscar por nombre..."
              value={formData.memberName}
              onChange={onChange}
            />
            <CustomSelect
              key="squadId"
              label="Escuadra"
              name="squadId"
              initValue
              value={formData.squadId}
              dataList={squadsList}
              onChange={onSelectChange}
            />
            <CustomSelect
              key="squstatesDeliveryadId"
              label="Entrega"
              name="statesDelivery"
              initValue
              value={formData.statesDelivery}
              dataList={DeliveryState}
              onChange={onSelectChange}
            />
          </CustomFilter>

          {/* Tabla / grid */}
          <div className={styles.listBox}>
            {dataListOrderByInstructor &&
              dataListOrderByInstructor.list.map(
                (item: OrderByInstructorsDTO) => (
                  <article key={item.idPedido} className={styles.row}>
                    <div>
                      <p className={styles.memberName}>
                        {item.nombres.concat(" ").concat(item.apellidos)}
                      </p>
                      <p className={styles.memberSquad}>
                        {item.nombreEscuadra}
                      </p>
                    </div>
                    <div>
                      <p className={styles.cellLabel}>Pago</p>
                      <p className={styles.cellValue}>
                        {PaymentUtils.getMoney(item.montoAbonado)} /{" "}
                        {PaymentUtils.getMoney(item.granTotal)}
                      </p>
                      <p className={styles.cellStatus}>Pendiente</p>
                    </div>
                    <div>
                      <p className={styles.cellLabel}>Creación</p>
                      <p className={styles.cellValue}>
                        {DateUtils.formatDate(item.fechaCreacion)}
                      </p>
                    </div>
                    <div>
                      <p className={styles.cellLabel}>Estado financiero</p>
                      <p className={styles.cellValue}>
                        {item.nombreEstadoFinanciero}
                      </p>
                    </div>
                    <div>
                      <button
                        className={styles.uniformButtons}
                        onClick={() =>
                          navigate(`/paymentControl/${item.idPedido}`)
                        }
                      >
                        Ver uniforme
                      </button>
                    </div>
                  </article>
                ),
              )}
          </div>
          <nav className={styles.pagination} aria-label="Paginación">
            <button
              type="button"
              className={styles.pageButton}
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <FaChevronLeft />
              Anterior
            </button>

            <span className={styles.pageInfo}>
              Página <strong>{page}</strong> de{" "}
              <strong>{totalPages || 1}</strong>
            </span>

            <button
              type="button"
              className={styles.pageButton}
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente
              <FaChevronRight />
            </button>
          </nav>
        </section>
      </main>
    </>
  );
};

export default UniformInspectionPage;
