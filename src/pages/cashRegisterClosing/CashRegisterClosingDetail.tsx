import { useParams } from "react-router-dom";
import styles from "./styles/cash-register-closing-detail.module.css";
import DateUtils from "../../utils/dateUtils";
import PaymentUtils from "../../utils/paymentUtils";
import { useCashClosingStore } from "../../hooks/useCashClosingStore";
import { useCallback, useEffect, useMemo, useState } from "react";
import ErrorData from "../../interfaces/ErrorData.types";
import { CustomAlert } from "../components/CustomAlert";
import { CustomLoader } from "../components/CustomLoader";
import CashRegisterClosingByInstructorDTO from "../../interfaces/DTOs/CashRegisterClosingByInstructorDTO.types";
import { useForm } from "../../hooks/useForm";
import CustomModal from "../components/CustomModal";
import { CustomTextarea } from "../components/CustomTextarea";
import { useAuthStore } from "../../hooks/useAuthStore";
import CloseCashRegisterPayload from "../../interfaces/DTOs/CloseCashRegisterPayload.types";

// Denominaciones disponibles para el conteo de billetes (de mayor a menor)
const DENOMINATIONS = [200, 100, 50, 20, 10, 5, 1];

// Pagos de `detail` agrupados por el usuario que los recibió
type UserGroup = {
  userId: number;
  cierreCajaId: number;
  name: string;
  payments: CashRegisterClosingByInstructorDTO[];
  expected: number;
  membersCount: number;
  comment?: string;
};

type CommentForm = {
  comment: string;
};

const INITIAL_COMMENT_FORM: CommentForm = {
  comment: "",
};

// Desglose de billetes guardado en base de datos (closeDetails)
type SavedBills = {
  numberOneBills: number;
  numberFiveBills: number;
  numberTenBills: number;
  numberTwentyBills: number;
  numberFiftyBills: number;
  numberOneHundredBills: number;
  twoHundredBills: number;
};

// Convierte el desglose guardado a { denominación: cantidad }
const toQuantities = (detail: SavedBills): Record<number, number> => ({
  1: detail.numberOneBills ?? 0,
  5: detail.numberFiveBills ?? 0,
  10: detail.numberTenBills ?? 0,
  20: detail.numberTwentyBills ?? 0,
  50: detail.numberFiftyBills ?? 0,
  100: detail.numberOneHundredBills ?? 0,
  200: detail.twoHundredBills ?? 0,
});

export const CashRegisterClosingDetail = () => {
  const { user } = useAuthStore();
  const { date } = useParams<{ date: string }>();
  const {
    isLoadingCashClosingSlice,
    listDataCashRegisterClosing,
    errorMessageCashClosingSlice,
    saveCashClosing,
    GetCashRegisterClosingByDate,
    SaveCashRegisterClosing,
    ResetStatesCashClosingStore,
  } = useCashClosingStore();

  const [alert, setAlert] = useState<ErrorData | null>(null);

  // Billetes contados por usuario: { [userId]: { [denominación]: cantidad } }
  const [counts, setCounts] = useState<Record<number, Record<number, number>>>(
    {},
  );

  const [showCommentModal, setShowCommentModal] = useState<boolean>(false);
  const [userToClose, setUserToClose] = useState<number | null>(null);

  const { formData, onTextAreaChange, resetForm } =
    useForm<CommentForm>(INITIAL_COMMENT_FORM);

  // Agrupa detail por usuarioRecibo y suma lo cobrado por cada uno
  const userGroups = useMemo<UserGroup[]>(() => {
    const detail = listDataCashRegisterClosing?.detail ?? [];
    const groups = new Map<string, UserGroup>();

    detail.forEach((payment) => {
      const key = `${payment.usuarioRecibo}-${payment.cierreCajaId}`;

      const group = groups.get(key) ?? {
        userId: payment.usuarioRecibo,
        cierreCajaId: payment.cierreCajaId,
        name: payment.nombreInstructor,
        payments: [],
        expected: 0,
        membersCount: 0,
        comment: payment.observaciones ?? "",
      };

      group.payments.push(payment);
      group.expected += payment.montoPagado;

      groups.set(key, group);
    });

    return Array.from(groups.values()).map((group) => ({
      ...group,
      membersCount: new Set(group.payments.map((payment) => payment.hppuId))
        .size,
    }));
  }, [listDataCashRegisterClosing]);

  // Contado, diferencia y estado de cada tarjeta, en tiempo real
  const userRows = useMemo(
    () =>
      userGroups.map((group) => {
        // Si la caja ya tiene desglose guardado (closingId), se usa ese conteo
        const savedDetail = listDataCashRegisterClosing?.closeDetails?.find(
          (detail) => detail.closingId === group.cierreCajaId,
        );

        const quantities: Record<number, number> = savedDetail
          ? toQuantities(savedDetail)
          : (counts[group.userId] ?? {});

        const counted = DENOMINATIONS.reduce(
          (sum, denomination) =>
            sum + denomination * (quantities[denomination] ?? 0),
          0,
        );
        const difference = counted - group.expected;
        const status: "Cuadrado" | "Sobrante" | "Faltante" =
          difference === 0
            ? "Cuadrado"
            : difference > 0
              ? "Sobrante"
              : "Faltante";

        // Tarjeta cerrada: tiene desglose guardado o ninguno de sus pagos
        // sigue pendiente (estadoCaja 1)
        const isClosed =
          Boolean(savedDetail) ||
          group.payments.every((payment) => payment.estadoCaja !== 1);
        return { ...group, quantities, counted, difference, status, isClosed };
      }),
    [userGroups, counts],
  );

  // Los totales de arriba salen de las tarjetas, así siempre coinciden con ellas
  const totalExpected = userRows.reduce((sum, row) => sum + row.expected, 0);
  const totalCounted = userRows.reduce((sum, row) => sum + row.counted, 0);
  const totalDifference = totalCounted - totalExpected;
  const totalPayments = userRows.reduce(
    (sum, row) => sum + row.payments.length,
    0,
  );

  const cashRegisterClosingGeneral =
    userRows.length ===
    userRows.filter((item) => item.isClosed === true).length;

  const statusClass = {
    Cuadrado: styles.statusSuccess,
    Sobrante: styles.statusWarning,
    Faltante: styles.statusDanger,
  };

  const updateCount = (userId: number, denomination: number, value: string) => {
    const quantity = value === "" ? 0 : Number(value);
    // Solo se aceptan cantidades enteras y no negativas
    if (!Number.isInteger(quantity) || quantity < 0) return;
    setCounts((current) => ({
      ...current,
      [userId]: { ...current[userId], [denomination]: quantity },
    }));
  };

  const openCommentModal = useCallback(
    (userId: number) => {
      setUserToClose(userId);
      resetForm();
      setShowCommentModal(true);
    },
    [resetForm],
  );

  const closeCommentModal = useCallback(() => {
    setShowCommentModal(false);
    setUserToClose(null);
    resetForm();
  }, [resetForm]);

  // Cuadre individual: arma el envío con el cierreCajaId y los billetes capturados
  const handleCloseUserCash = () => {
    const row = userRows.find((item) => item.cierreCajaId === userToClose);
    if (!row) return;

    const payload: CloseCashRegisterPayload = {
      cierreCajaId: row.cierreCajaId,
      billetes: DENOMINATIONS.map((denomination) => ({
        denominacion: denomination,
        cantidad: row.quantities[denomination] ?? 0,
      })),
      comentario: formData.comment.trim(),
      userCloseCashRegister: user!.id,
    };

    SaveCashRegisterClosing(payload);
  };

  useEffect(() => {
    GetCashRegisterClosingByDate(date!);
  }, []);

  useEffect(() => {
    if (saveCashClosing) {
      GetCashRegisterClosingByDate(date!);
    }
  }, [saveCashClosing]);

  useEffect(() => {
    if (errorMessageCashClosingSlice) {
      setAlert({
        title: "Error",
        message: errorMessageCashClosingSlice,
        status: "error",
      });
    }
  }, [errorMessageCashClosingSlice]);

  useEffect(() => {
    if (saveCashClosing) {
      setAlert({
        title: "Exito",
        message: "Caja cerrada exitosamente",
        status: "success",
      });

      closeCommentModal();

      const timer = setTimeout(() => {
        setAlert(null);
        ResetStatesCashClosingStore();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [saveCashClosing]);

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
        {/* ENCABEZADO */}
        <section className={styles.containerHeader}>
          <div className={styles.containerActionButton}>
            <div>
              <h1 className={styles.title}>Jornada actual</h1>
              <p className={styles.eyebrow}>
                El cierre normal exige diferencia Q0.00 en cada usuario, sin
                compensaciones cruzadas
              </p>
            </div>
            <div>
              <strong
                className={`${styles.closeCashButton} ${cashRegisterClosingGeneral ? styles.active : styles.inactive}`}
              >
                {cashRegisterClosingGeneral
                  ? "Caja Cerrada"
                  : "Pendiente de cierre"}
              </strong>
            </div>
          </div>
          <div className={styles.row}>
            <div>
              <p className={styles.statLabel}>Caja</p>
              <p className={styles.statValue}>
                {DateUtils.formatDateWithoutTime(date ?? "")}
              </p>
            </div>

            <div>
              <p className={styles.statLabel}>Pagos</p>
              <p className={styles.statValue}>{totalPayments}</p>
            </div>

            <div>
              <p className={styles.statLabel}>Esperado</p>
              <p className={styles.statValue}>
                {PaymentUtils.getMoney(totalExpected)}
              </p>
            </div>

            <div>
              <p className={styles.statLabel}>Contado</p>
              <p className={styles.statValue}>
                {PaymentUtils.getMoney(totalCounted)}
              </p>
            </div>

            <div>
              <p className={styles.statLabel}>Diferencia</p>
              <p className={styles.statValue}>
                {PaymentUtils.getMoney(totalDifference)}
              </p>
            </div>
          </div>
        </section>

        {/* LISTA DE CIERRES */}
        <section className={styles.container}>
          {/* CONCILIACIÓN POR USUARIO */}
          <section className={styles.card}>
            <div className={styles.sectionHeader}>
              <h2>Conciliación por usuario</h2>
              <p>
                Cada tarjeta agrupa todos los pagos registrados por el mismo ID
                de usuario.
              </p>
            </div>

            <div className={styles.userGrid}>
              {userRows.map((group) => (
                <article
                  key={`${group.userId}-${group.cierreCajaId}`}
                  className={`${styles.userCard} ${!group.isClosed && styles.userCardPending}`}
                >
                  <div className={styles.userHeader}>
                    <div>
                      <h3>{group.name}</h3>
                      <p className={styles.userId}>
                        CAJA: {group.cierreCajaId}
                      </p>
                      <p className={styles.userInfo}>
                        {group.payments.length} pagos · {group.membersCount}{" "}
                        integrantes atendidos
                      </p>
                    </div>

                    <div className={styles.expected}>
                      <span>Total esperado</span>
                      <strong>{PaymentUtils.getMoney(group.expected)}</strong>
                    </div>
                  </div>

                  <div className={styles.denominations}>
                    {DENOMINATIONS.map((denomination) => (
                      <div
                        key={denomination}
                        className={styles.denominationRow}
                      >
                        <span className={styles.denomination}>
                          Q{denomination}
                        </span>

                        <input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          //value={counts[group.userId]?.[denomination] || ""}
                          value={group.quantities[denomination] || ""}
                          onChange={(event) =>
                            updateCount(
                              group.userId,
                              denomination,
                              event.target.value,
                            )
                          }
                          disabled={group.isClosed}
                        />

                        <span className={styles.amount}>
                          {PaymentUtils.getMoney(
                            denomination *
                              (group.quantities[denomination] ?? 0),
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.userTotals}>
                    <div>
                      <span>Contado</span>
                      <strong>{PaymentUtils.getMoney(group.counted)}</strong>
                    </div>

                    <div>
                      <span>Diferencia</span>
                      <strong>{PaymentUtils.getMoney(group.difference)}</strong>
                    </div>

                    <div>
                      <span>Estado</span>
                      <strong className={statusClass[group.status]}>
                        {group.status}
                      </strong>
                    </div>

                    {group.status === "Cuadrado" && !group.isClosed && (
                      <div>
                        <span>Acción</span>
                        <button
                          className={styles.closeCashRegister}
                          onClick={() => openCommentModal(group.cierreCajaId)}
                        >
                          Cerrar
                        </button>
                      </div>
                    )}
                  </div>
                  
                  {group.comment?.trim() && (
                    <div className={styles.observations}>
                      <strong>Observaciones: </strong>
                      <span> {group.comment}</span>
                    </div>
                  )}

                  <details className={styles.details}>
                    <summary>
                      Ver detalle de pagos ({group.payments.length})
                    </summary>

                    <div className={styles.tableWrapper}>
                      <table>
                        <thead>
                          <tr>
                            <th>Integrante</th>
                            <th className={styles.textRight}>Importe</th>
                          </tr>
                        </thead>

                        <tbody>
                          {group.payments.map((payment) => (
                            <tr
                              key={`${payment.cierreCajaId}-${payment.hppuId}`}
                            >
                              <td>{payment.nombreIntegrante.trim()}</td>
                              <td className={styles.textRight}>
                                {PaymentUtils.getMoney(payment.montoPagado)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </section>
        </section>
      </main>

      <CustomModal
        title="Cierre de Caja"
        isOpen={showCommentModal}
        size="small"
        showCloseButton
        closeOnOverlayClick
        onClose={closeCommentModal}
      >
        <>
          <CustomTextarea
            name="comment"
            placeholder="Agrega un comentario para el cierre de caja"
            value={formData.comment}
            onChange={onTextAreaChange}
          />
          <div className={styles.containerActionCashClosingButtons}>
            <button
              className={styles.closeCashClosing}
              onClick={closeCommentModal}
            >
              Salir
            </button>
            <button
              className={styles.saveCashClosing}
              onClick={handleCloseUserCash}
            >
              Cerrar Caja
            </button>
          </div>
        </>
      </CustomModal>
    </>
  );
};
