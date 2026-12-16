import { FaChevronRight } from "react-icons/fa6";
import styles from "./styles/cash-register-closing.module.css";
import { useCashClosingStore } from "../../hooks/useCashClosingStore";
import { useEffect, useState } from "react";
import { CustomLoader } from "../components/CustomLoader";
import CashRegisterSummary from "../../interfaces/DTOs/CashRegisterSummary";
import ErrorData from "../../interfaces/ErrorData.types";
import { CustomAlert } from "../components/CustomAlert";
import DateUtils from "../../utils/dateUtils";
import PaymentUtils from "../../utils/paymentUtils";
import { CustomSelect } from "../components/CustomSelect";
import ComboboxData from "../../interfaces/ComboboxData";
import { useForm } from "../../hooks/useForm";
import { GiTurtle } from "react-icons/gi";
import { useNavigate } from "react-router-dom";

interface DataFilter {
  year: number;
}

const CashRegisterClosing = () => {
  const navigate = useNavigate();
  const {
    isLoadingCashClosingSlice,
    dataListCashRegisterSummary,
    errorMessageCashClosingSlice,
    GetCashRegisterSummary,
  } = useCashClosingStore();

  const currentYear: number = new Date().getFullYear();

  const { formData, onSelectChange } = useForm<DataFilter>({
    year: currentYear,
  });

  const [alert, setAlert] = useState<ErrorData | null>(null);

  const totalCash: number = dataListCashRegisterSummary.reduce(
    (total: number, caja: CashRegisterSummary) => total + caja.totalRecaudado,
    0,
  );
  const totalCashRegisterClosing: number = dataListCashRegisterSummary.length;
  const totalPendingCashClosing: number = dataListCashRegisterSummary.filter(
    (item) => item.estado === 1,
  ).length;
  const totalCompletedCashClosing: number = dataListCashRegisterSummary.filter(
    (item) => item.estado === 2,
  ).length;

  const getStateDescription = (state: number): string => {
    switch (state) {
      case 1:
        return "Pendiente de cierre";
      case 2:
        return "Caja Cerrada";
      case 3:
        return "Cancelado";
      default:
        return "Pendiente de cierre";
    }
  };

  const yearList: ComboboxData[] = Array.from({ length: 3 }, (_, index) => ({
    id: currentYear - 2 + index,
    value: currentYear - 2 + index,
  }));

  useEffect(() => {
    GetCashRegisterSummary(formData.year);
  }, [formData.year]);

  useEffect(() => {
    if (errorMessageCashClosingSlice) {
      setAlert({
        title: "Error",
        message: errorMessageCashClosingSlice,
        status: "error",
      });
    }
  }, [errorMessageCashClosingSlice]);

  return (
    <>
      {isLoadingCashClosingSlice && <CustomLoader />}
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
            <p className={styles.eyebrow}>RECAUDACIÓN</p>
            <h1 className={styles.title}>Cierre de Caja</h1>
            <p className={styles.subtitle}>
              Consulta de recaudaciones y seguimiento de cierres por fecha.
            </p>
          </div>
          <div>
            <CustomSelect
              key="year"
              name="year"
              initValue={false}
              dataList={yearList}
              value={formData.year}
              onChange={onSelectChange}
            />
          </div>
        </header>

        {/* Resumen general */}
        <section>
          <h2 className={styles.sectionTitle}>Resumen general</h2>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Total recaudado</p>
              <p className={styles.statValue}>
                {PaymentUtils.getMoney(totalCash)}
              </p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Cajas totales</p>
              <p className={styles.statValue}>{totalCashRegisterClosing}</p>
            </div>
            <div
              className={`${styles.statCard} ${totalPendingCashClosing !== 0 && styles.statCardPending}`}
            >
              <p className={styles.statLabel}>Cierres Pendientes</p>
              <p className={styles.statValue}>{totalPendingCashClosing}</p>
            </div>
            <div className={styles.statCard}>
              <p className={styles.statLabel}>Cierres Completados</p>
              <p className={styles.statValue}>{totalCompletedCashClosing}</p>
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

          {/* Tabla / grid */}
          {dataListCashRegisterSummary.length !== 0 ? (
            dataListCashRegisterSummary.map((item: CashRegisterSummary) => {
              return (
                <div
                  key={item.fechaCaja + item.cantidadPagos}
                  className={styles.listBox}
                  onClick={() =>
                    navigate(`/cashRegisterClosingDetail/${item.fechaCaja}`)
                  }
                >
                  <article className={styles.row}>
                    <div>
                      <p className={styles.rowName}>
                        {DateUtils.formatDateWithoutTime(item.fechaCaja)}
                      </p>
                      <p className={styles.rowDetail}>
                        {item.cantidadPagos +
                          " pagos | " +
                          item.totalUsuarios +
                          " usuarios con cobros | " +
                          item.totalCajasCerradas +
                          " cajas cerradas"}
                      </p>
                    </div>
                    <div>
                      <p className={styles.cellLabel}>RECAUDACIÓN</p>
                      <p className={styles.cellValue}>
                        {PaymentUtils.getMoney(item.totalRecaudado)}
                      </p>
                      <p className={styles.cellStatus}>
                        {getStateDescription(item.estado)}
                      </p>
                    </div>
                    <div>
                      <div className={styles.uniformButtons}>
                        <FaChevronRight />
                      </div>
                    </div>
                  </article>
                </div>
              );
            })
          ) : (
            <div className={styles.containerEmpty}>
              <GiTurtle size={130} />
              <strong>
                No se encontraron cierres de caja para el año {formData.year}
              </strong>
            </div>
          )}

          {/* <nav className={styles.pagination} aria-label="Paginación">
            <button
              type="button"
              className={styles.pageButton}
            >
              <FaChevronLeft />
              Anterior
            </button>

            <span className={styles.pageInfo}>
              Página <strong>10</strong> de <strong>10</strong>
            </span>

            <button
              type="button"
              className={styles.pageButton}
            >
              Siguiente
              <FaChevronRight />
            </button>
          </nav> */}
        </section>
      </main>
    </>
  );
};

export default CashRegisterClosing;
