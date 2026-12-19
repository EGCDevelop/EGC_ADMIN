import styles from "./styles/payment-control-page.module.css";
import { useEffect, useState } from "react";
import { FaArrowLeft, FaDownload } from "react-icons/fa6";
import { CustomInput } from "../components/CustomInput";
import { useForm } from "../../hooks/useForm";
import FormPaymentHistoryDTO, {
  INITIAL_FORM,
} from "../../interfaces/DTOs/FormPaymentHistoryDTO";
import { CustomDatePicker } from "../components/CustomDatePicker";
import { CustomTextarea } from "../components/CustomTextarea";
import PaymentUtils from "../../utils/paymentUtils";
import { useNavigate, useParams } from "react-router-dom";
import { usePaymentStore } from "../../hooks/usePaymentStore";
import { CustomLoader } from "../components/CustomLoader";
import ErrorData from "../../interfaces/ErrorData.types";
import { CustomAlert } from "../components/CustomAlert";
import DateUtils from "../../utils/dateUtils";
import { useAuthStore } from "../../hooks/useAuthStore";
import UniformOrder from "../../interfaces/uniform/UniformOrder.types";
import CustomModal from "../components/CustomModal";
import OrderDetailSummary from "../../interfaces/DTOs/OrderDetailSummary.types";
import { useOrderStore } from "../../hooks/useOrderStore";
import { RevertDeliveryModal } from "./components/RevertDeliveryModal";
import { MemberInformation } from "./components/MemberInformation";
import { MemberPaymentGrid } from "./components/MemberPaymentGrid";
import { MemberPaymentHistory } from "./components/MemberPaymentHistory";

const BILLS: {
  value: number;
  inKey: keyof FormPaymentHistoryDTO;
  outKey: keyof FormPaymentHistoryDTO;
}[] = [
  { value: 1, inKey: "numberOneBills", outKey: "numberOneOutputBills" },
  { value: 5, inKey: "numberFiveBills", outKey: "numberFiveOutputBills" },
  { value: 10, inKey: "numberTenBills", outKey: "numberTenOutputBills" },
  { value: 20, inKey: "numberTwentyBills", outKey: "numberTwentyOutputBills" },
  { value: 50, inKey: "numberFiftyBills", outKey: "numberFiftyOutputBills" },
  {
    value: 100,
    inKey: "numberOneHundredBills",
    outKey: "numberOneHundredOutputBills",
  },
  {
    value: 200,
    inKey: "numberTwoHundredBills",
    outKey: "numberTwoHundredOutputBills",
  },
];

export const PaymentControlPage = () => {
  const navigation = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();
  const { user, hasPermission } = useAuthStore();

  const downloadPaymentReceip = hasPermission(
    "payments.download.payment.receip",
  );

  const {
    isLoadingPaymentSlice,
    pageSummary,
    paymentMaded,
    errorMessagePaymentSlice,
    GetPaymentSummary,
    SavePayment,
    GenerateAccountStatement,
    ResetPaymentStore,
  } = usePaymentStore();

  const {
    isLoadingOrderSlice,
    errorMessageOrderSlice,
    stateUpdateDeliveryImplement,
    confirmRevertDelivery,
    UpdateDeliveryImplement,
  } = useOrderStore();

  const { formData, onChange, onCustomChange, onTextAreaChange } =
    useForm<FormPaymentHistoryDTO>(INITIAL_FORM);

  const [alert, setAlert] = useState<ErrorData | null>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [showPaymentForm, setShowPaymentForm] = useState(false);

  // Para el modal de confirmacion de entrega
  const [showConfirmDelivery, setShowConfirmDelivery] =
    useState<boolean>(false);
  const [detailConfirmDelivery, setDetailConfirmDelivery] =
    useState<OrderDetailSummary>();

  // para el modal de reversion
  const [detailRevertDelivery, setDetailRevertDelivery] =
    useState<OrderDetailSummary>();
  const [showRevertDeliveryModal, setShowRevertDeliveryModal] =
    useState<boolean>(false);

  const [isGeneratingStatement, setIsGeneratingStatement] = useState(false);

  const pending = pageSummary?.order.amountPending ?? 0;
  const amount = PaymentUtils.toNumber(formData.paidAmount);

  const sumBills = (details: Record<number, number>) =>
    BILLS.reduce((sum, b) => sum + b.value * (details[b.value] || 0), 0);

  const receivedDetails = Object.fromEntries(
    BILLS.map((b) => [b.value, PaymentUtils.toNumber(formData[b.inKey])]),
  ) as Record<number, number>;

  const changeDetails = Object.fromEntries(
    BILLS.map((b) => [b.value, PaymentUtils.toNumber(formData[b.outKey])]),
  ) as Record<number, number>;

  const receivedTotal = sumBills(receivedDetails);
  const change = Math.max(0, receivedTotal - amount);
  const changeTotal = change > 0 ? sumBills(changeDetails) : 0;

  // Validaciones en vivo
  const amountExceedsPending = amount > pending;
  const changeDifference = changeTotal - change; // >0 sobra, <0 falta

  const openConfirmDeliveryModal = (detail: OrderDetailSummary) => {
    setShowConfirmDelivery(true);
    setDetailConfirmDelivery(detail);
  };

  const openShowRevertDeliveryModal = (detail: OrderDetailSummary) => {
    setShowRevertDeliveryModal(true);
    setDetailRevertDelivery(detail);
  };

  const addPayment = () => {
    const newErrors: { [key: string]: string } = {};

    if (formData.paidAmount <= 0) {
      newErrors.paidAmount =
        "El monto del pago no puede ser menor o igual a cero";
    }

    if (!formData.paidDate.trim()) {
      newErrors.paidDate = "Debes seleccionar una fecha";
    }

    if (amountExceedsPending) {
      setAlert({
        title: "¡¡ ERROR !!",
        message: `El monto a pagar (${PaymentUtils.getMoney(Number(formData.paidAmount))}) no puede superar el saldo pendiente (${PaymentUtils.getMoney(pending)}).`,
        status: "error",
      });
      return;
    }

    if (receivedTotal <= 0) {
      setAlert({
        title: "¡¡ ERROR !!",
        message: "Registra al menos un billete en el efectivo recibido.",
        status: "error",
      });
      return;
    }

    if (receivedTotal < amount) {
      setAlert({
        title: "¡¡ ERROR !!",
        message: "El efectivo recibido es insuficiente para cubrir el pago.",
        status: "error",
      });
      return;
    }

    if (change > 0 && changeDifference > 0) {
      setAlert({
        title: "¡¡ ERROR !!",
        message: `El vuelto entregado supera el correcto por ${PaymentUtils.getMoney(changeDifference)}.`,
        status: "error",
      });
      return;
    }

    if (change > 0 && changeDifference < 0) {
      setAlert({
        title: "¡¡ ERROR !!",
        message: `Faltan ${PaymentUtils.getMoney(Math.abs(changeDifference))} por entregar de vuelto.`,
        status: "error",
      });
      return;
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const saveData = PaymentUtils.saveDataCast(
      formData,
      receivedTotal,
      change,
      orderId,
      user!.id,
      pageSummary!.order,
    );

    SavePayment(saveData);
  };

  const onConfirmDelivery = () => {
    const totalItems: number = pageSummary!.details.length;

    const updatedDetails: OrderDetailSummary[] = (
      pageSummary?.details ?? []
    ).map((item) =>
      item.id === detailConfirmDelivery!.id
        ? { ...item, estadoEntrega: 2, usuarioEntrega: user!.id }
        : item,
    );

    const searchDelivered: number = updatedDetails.filter(
      (item) => item.estadoEntrega === 2,
    ).length;

    let newDeliveryState = 0;

    if (totalItems === searchDelivered) {
      newDeliveryState = 3;
    } else if (searchDelivered !== 0) {
      newDeliveryState = 2;
    }

    const newOrder: UniformOrder = {
      ...pageSummary!.order,
      deliveryState: newDeliveryState,
      fullDeliveryDate:
        newDeliveryState === 3
          ? new Date().toISOString()
          : DateUtils.dateSerializer(pageSummary!.order.fullDeliveryDate),
    };

    const newDataUpdate: OrderDetailSummary = {
      ...detailConfirmDelivery!,
      estadoEntrega: 2,
      usuarioEntrega: user!.id,
      fechaEntrega: new Date().toISOString(),
    };

    UpdateDeliveryImplement(newDataUpdate, newOrder);
  };

  const resetForm = () => {
    (Object.keys(INITIAL_FORM) as (keyof FormPaymentHistoryDTO)[]).forEach(
      (key) => onCustomChange(key, INITIAL_FORM[key]),
    );
  };

  // Maqueta: simula la generación del PDF. Aquí iría la generación real (jsPDF).
  const downloadBlob = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const generateAccountStatement = async () => {
    setIsGeneratingStatement(true);

    const blob = await GenerateAccountStatement(Number(orderId));
    const memberData = pageSummary!.member;
    const filaName = memberData.nombres
      .concat("_")
      .concat(memberData.apellidos)
      .concat("_")
      .concat(memberData.nombreEscuadra)
      .concat("_")
      .concat(new Date().toISOString())
      .concat(".pdf");

    downloadBlob(blob!, filaName);

    setIsGeneratingStatement(false);
  };

  useEffect(() => {
    GetPaymentSummary(Number(orderId));
  }, [orderId]);

  useEffect(() => {
    if (paymentMaded) {
      GetPaymentSummary(Number(orderId));
    }
  }, [paymentMaded]);

  useEffect(() => {
    if (stateUpdateDeliveryImplement) {
      GetPaymentSummary(Number(orderId));
    }
  }, [stateUpdateDeliveryImplement]);

  useEffect(() => {
    if (confirmRevertDelivery) {
      GetPaymentSummary(Number(orderId));
    }
  }, [confirmRevertDelivery]);

  useEffect(() => {
    if (paymentMaded) {
      setAlert({
        title: "Exito",
        message: "Pago realizado exitosamente",
        status: "success",
      });

      resetForm();
      setShowPaymentForm(false);

      setTimeout(() => {
        ResetPaymentStore();
      }, 4000);
    }
  }, [paymentMaded]);

  useEffect(() => {
    if (stateUpdateDeliveryImplement) {
      setAlert({
        title: "Exito",
        message: "El implemento fue entregado exitosamente",
        status: "success",
      });

      setShowConfirmDelivery(false);
      setTimeout(() => {
        ResetPaymentStore();
      }, 4000);
    }
  }, [stateUpdateDeliveryImplement]);

  useEffect(() => {
    if (confirmRevertDelivery) {
      setAlert({
        title: "Exito",
        message: "La entrega fue revertida exitosamente",
        status: "success",
      });

      setShowRevertDeliveryModal(false);
      setTimeout(() => {
        ResetPaymentStore();
      }, 4000);
    }
  }, [confirmRevertDelivery]);

  useEffect(() => {
    if (errorMessagePaymentSlice) {
      setAlert({
        title: "Error",
        message: errorMessagePaymentSlice,
        status: "error",
      });
    }
  }, [errorMessagePaymentSlice]);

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
      {(isLoadingPaymentSlice || isLoadingOrderSlice) && <CustomLoader />}
      <CustomModal
        isOpen={showConfirmDelivery}
        onClose={() => setShowConfirmDelivery(false)}
        size="small"
        title="Confirmación de acción"
        showCloseButton
        closeOnOverlayClick
      >
        <div className={styles.containerBodyDeliveryModal}>
          <span>
            ¿Está seguro de entregar el implemento?{" "}
            <strong>{detailConfirmDelivery?.nombre}</strong>
          </span>
          <div className={styles.containerConfirmDeliveryButtons}>
            <button onClick={onConfirmDelivery}>Aceptar</button>
            <button onClick={() => setShowConfirmDelivery(false)}>
              Cancelar
            </button>
          </div>
        </div>
      </CustomModal>

      <CustomModal
        title="Confirmación de acción"
        size="small"
        isOpen={showRevertDeliveryModal}
        closeOnOverlayClick
        showCloseButton
        onClose={() => setShowRevertDeliveryModal(false)}
      >
        <RevertDeliveryModal
          detailRevertDelivery={detailRevertDelivery!}
          userId={user?.id}
          userName={user?.nombre}
          order={pageSummary?.order}
          onClose={() => setShowRevertDeliveryModal(false)}
        />
      </CustomModal>

      {alert && (
        <CustomAlert
          title={alert.title}
          message={alert.message}
          status={alert.status}
          onClose={() => setAlert(null)}
        />
      )}
      <div className={styles.page}>
        {/* Encabezado */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Control de Uniforme</h1>
            <p className={styles.subtitle}>
              Gestión de pedidos, pagos y entregas del integrante
            </p>
          </div>
          <div className={styles.headerActions}>
            {downloadPaymentReceip && (
              <button
                type="button"
                className={`${styles.button} ${styles.buttonOutline}`}
                onClick={generateAccountStatement}
                disabled={isGeneratingStatement}
              >
                <FaDownload className={styles.iconLeft} />
                {isGeneratingStatement
                  ? "Generando estado de cuenta..."
                  : "Descargar estado de cuenta"}
              </button>
            )}

            <button
              type="button"
              className={`${styles.button} ${styles.buttonOutline}`}
              onClick={() => navigation(-1)}
            >
              <FaArrowLeft className={styles.iconLeft} />
              Volver
            </button>
          </div>
        </div>

        {/* Información del integrante */}
        {pageSummary && <MemberInformation member={pageSummary.member} />}

        {/* Pedido actual + Pagos */}
        {pageSummary && (
          <MemberPaymentGrid
            details={pageSummary.details}
            order={pageSummary.order}
            showPaymentForm={showPaymentForm}
            setShowPaymentForm={() => setShowPaymentForm(!showPaymentForm)}
            openConfirmDeliveryModal={openConfirmDeliveryModal}
            openShowRevertDeliveryModal={openShowRevertDeliveryModal}
          />
        )}

        {/* Formulario completo de pago */}
        {showPaymentForm && (
          <div className={`${styles.card} ${styles.cardSpaced}`}>
            <h2 className={`${styles.cardTitle} ${styles.formTitle}`}>
              Registrar pago
            </h2>
            <div className={styles.formGrid2}>
              <CustomInput
                key="paidAmount"
                type="number"
                label="Monto del pago"
                name="paidAmount"
                request
                min={1}
                step={1}
                value={formData.paidAmount.toString()}
                onChange={onChange}
                errorMessage={errors.paidAmount}
              />
              <CustomDatePicker
                key="paidDate"
                name="paidDate"
                label="Fecha de pago"
                request
                value={formData.paidDate}
                onChange={(value) => onCustomChange("paidDate", value)}
                errorMessage={errors.paidDate}
              />
            </div>

            <div className={styles.cashSection}>
              <h3 className={styles.cashTitle}>
                Desglose de efectivo recibido
              </h3>
              <div className={styles.cashGrid}>
                {BILLS.map((b) => (
                  <CustomInput
                    key={b.inKey}
                    type="number"
                    label={`Q${b.value}`}
                    name={b.inKey}
                    min={0}
                    step={1}
                    value={String(formData[b.inKey] ?? 0)}
                    onChange={onChange}
                  />
                ))}
              </div>
              <p className={styles.cashTotal}>
                <strong>
                  Efectivo recibido: {PaymentUtils.getMoney(receivedTotal)}
                </strong>
              </p>
            </div>

            <div className={styles.summaryRow}>
              <span>
                Monto del pago:{" "}
                <strong>
                  {PaymentUtils.getMoney(Number.isFinite(amount) ? amount : 0)}
                </strong>
              </span>
              <span>
                Vuelto: <strong>{PaymentUtils.getMoney(change)}</strong>
              </span>
              {receivedTotal === amount && amount > 0 && (
                <span className={styles.textSuccess}>Pago exacto</span>
              )}
            </div>
            {amountExceedsPending && (
              <p className={styles.textDanger}>
                El monto supera el saldo pendiente (
                {PaymentUtils.getMoney(pending)}).
              </p>
            )}

            {change > 0 && (
              <div className={styles.cashSection}>
                <h3 className={styles.cashTitle}>Desglose del vuelto</h3>
                <div className={styles.cashGrid}>
                  {BILLS.map((b) => (
                    <CustomInput
                      key={b.outKey}
                      type="number"
                      label={`Q${b.value}`}
                      name={b.outKey}
                      min={0}
                      step={1}
                      value={String(formData[b.outKey] ?? 0)}
                      onChange={onChange}
                    />
                  ))}
                </div>
                <p
                  className={`${styles.cashTotal} ${changeTotal === change ? styles.textSuccess : styles.textDanger}`}
                >
                  Total vuelto entregado:{" "}
                  <strong>{PaymentUtils.getMoney(changeTotal)}</strong>
                </p>

                {changeDifference > 0 && (
                  <p className={styles.textDanger}>
                    El vuelto entregado supera al correcto por{" "}
                    {PaymentUtils.getMoney(changeDifference)}.
                  </p>
                )}
                {changeDifference < 0 && (
                  <p className={styles.textDanger}>
                    Faltan {PaymentUtils.getMoney(Math.abs(changeDifference))}{" "}
                    por entregar.
                  </p>
                )}
                {changeDifference === 0 && (
                  <p className={styles.textSuccess}>El vuelto coincide.</p>
                )}
              </div>
            )}

            <div className={styles.notesBlock}>
              <CustomTextarea
                key="observations"
                label="Observaciones"
                name="observations"
                placeholder="Observaciones..."
                value={formData.observations ?? ""}
                onChange={onTextAreaChange}
              />
            </div>
            <div className={styles.formActions}>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonOutline}`}
                onClick={() => {
                  setShowPaymentForm(false);
                  resetForm();
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={`${styles.button} ${styles.buttonPrimary}`}
                onClick={addPayment}
              >
                Registrar pago
              </button>
            </div>
          </div>
        )}

        {/* Historial de pagos */}
        {pageSummary && (
          <MemberPaymentHistory paymentHistory={pageSummary.paymentHistory} />
        )}
      </div>
    </>
  );
};
