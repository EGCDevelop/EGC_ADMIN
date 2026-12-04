import PaymentHistoryDTO from "../../../interfaces/DTOs/PaymentHistoryDTO.types";
import DateUtils from "../../../utils/dateUtils";
import PaymentUtils from "../../../utils/paymentUtils";
import styles from "../styles/payment-control-page.module.css";

interface Props {
  paymentHistory: PaymentHistoryDTO[];
}

export const MemberPaymentHistory = ({ paymentHistory }: Props) => {
  return (
    <div className={styles.card}>
      <h2 className={`${styles.cardTitle} ${styles.formTitle}`}>
        Historial de pagos
      </h2>
      <div>
        {paymentHistory.map((payment) => (
          <div key={payment.id} className={styles.historyRow}>
            <div>
              <p className={styles.historyMain}>#{payment.numeroPago}</p>
              <p className={styles.historyMain}>
                {DateUtils.formatDate(payment.fechaPagado)} · Pago de{" "}
                {PaymentUtils.getMoney(payment.montoPagado)}
              </p>
              <p className={styles.historyMeta}>
                Efectivo recibido:{" "}
                {PaymentUtils.getMoney(payment.efectivoRecibido)} · Vuelto:{" "}
                {PaymentUtils.getMoney(payment.vuelto)}
              </p>
              <p className={styles.historyMeta}>
                {PaymentUtils.describeCash(payment.details)}
              </p>
            </div>
            <strong>{PaymentUtils.getMoney(payment.montoPagado)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};
