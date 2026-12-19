import { FaCreditCard, FaPlus } from "react-icons/fa6";
import OrderDetailSummary from "../../../interfaces/DTOs/OrderDetailSummary.types";
import UniformOrder from "../../../interfaces/uniform/UniformOrder.types";
import DateUtils from "../../../utils/dateUtils";
import PaymentUtils from "../../../utils/paymentUtils";
import styles from "../styles/payment-control-page.module.css";
import { useAuthStore } from "../../../hooks/useAuthStore";

interface Props {
  details: OrderDetailSummary[];
  order: UniformOrder;
  showPaymentForm: boolean;
  openShowRevertDeliveryModal: (item: OrderDetailSummary) => void;
  openConfirmDeliveryModal: (item: OrderDetailSummary) => void;
  setShowPaymentForm: (showPaymentForm: boolean) => void;
}

export const MemberPaymentGrid = ({
  details,
  order,
  showPaymentForm,
  openShowRevertDeliveryModal,
  openConfirmDeliveryModal,
  setShowPaymentForm,
}: Props) => {
  const { hasPermission } = useAuthStore();

  const registerPayment = hasPermission("payments.create");
  const delivery = hasPermission("payments.delivery");
  const revertDelivery = hasPermission("payments.revert.delivery");

  return (
    <div className={`${styles.mainGrid}`}>
      <div className={`${styles.card} ${styles.orderCard}`}>
        <div className={styles.cardHeaderRow}>
          <div>
            <h2 className={styles.cardTitle}>Pedido actual</h2>
            <p className={styles.cardSub}>Implementos solicitados</p>
          </div>
        </div>

        {details.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Implemento</th>
                  <th>Precio</th>
                  <th>Entrega</th>
                  {order.amountPending === 0 && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {details.map((item) => (
                  <tr key={item.id}>
                    <td className={styles.tdName}>{item.nombre}</td>
                    <td>{PaymentUtils.getMoney(item.precio)}</td>
                    <td>
                      {item.estadoEntrega === 1 ? (
                        <span className={styles.textPending}>Pendiente</span>
                      ) : (
                        <span className={styles.textDelivered}>
                          {DateUtils.formatDate(item.fechaEntrega!)}
                        </span>
                      )}
                    </td>
                    <td>
                      {delivery &&
                        order.amountPending === 0 &&
                        item.estadoEntrega === 1 && (
                          <button
                            type="button"
                            className={`${styles.button} ${styles.buttonSm} ${styles.buttonOutline}`}
                            onClick={() => openConfirmDeliveryModal(item)}
                          >
                            Entregado
                          </button>
                        )}

                      {revertDelivery &&
                        order.amountPending === 0 &&
                        item.estadoEntrega !== 1 && (
                          <button
                            type="button"
                            className={`${styles.button} ${styles.buttonSm} ${styles.buttonOutline}`}
                            onClick={() => openShowRevertDeliveryModal(item)}
                          >
                            Revertir
                          </button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.sideHeader}>
          <FaCreditCard className={styles.headerIcon} />
          <h2 className={styles.cardTitle}>Pagos</h2>
        </div>
        <div className={styles.sideBody}>
          <div className={styles.sideRow}>
            <span className={styles.sideLabel}>Total del pedido</span>
            <strong>{PaymentUtils.getMoney(order.grandTotal ?? 0)}</strong>
          </div>
          <div className={styles.sideRow}>
            <span className={styles.sideLabel}>Total pagado</span>
            <strong>{PaymentUtils.getMoney(order.amountPaid ?? 0)}</strong>
          </div>
          <div className={`${styles.sideRow} ${styles.sideRowTotal}`}>
            <span className={styles.sideLabel}>Saldo pendiente</span>
            <strong>{PaymentUtils.getMoney(order.amountPending ?? 0)}</strong>
          </div>
          <div className={styles.statusBox}>
            <p className={styles.sideLabel}>Estado financiero</p>
            <p className={styles.statusValue}>
              {PaymentUtils.paymentStatus(order.financialState ?? 0)}
            </p>
            <p className={`${styles.sideLabel} ${styles.statusLabelSpaced}`}>
              Estado de entrega
            </p>
            <p className={styles.statusValue}>
              {PaymentUtils.paymentDeliveryState(order.deliveryState ?? 0)}
            </p>
          </div>

          {registerPayment && order.amountPending !== 0 && (
            <button
              type="button"
              className={`${styles.button} ${styles.buttonPrimary} ${styles.buttonFull}`}
              onClick={() => setShowPaymentForm(!showPaymentForm)}
            >
              <FaPlus className={styles.iconLeft} />
              Realizar pago
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
