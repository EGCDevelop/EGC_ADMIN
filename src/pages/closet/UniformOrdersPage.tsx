import { useEffect, useState } from "react";
import styles from "./styles/uniform-orders-page.module.css";
import { FaPlus } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "../../hooks/useForm";
import { CustomSelect } from "../components/CustomSelect";
import FinancialState from "../../interfaces/uniform/FinancialState.types";
import DeliveryState from "../../interfaces/uniform/DeliveryState.types";
import { useOrderStore } from "../../hooks/useOrderStore";
import UniformOrder from "../../interfaces/uniform/UniformOrder.types";
import PaymentUtils from "../../utils/paymentUtils";
import { CustomLoader } from "../components/CustomLoader";
import CustomModal from "../components/CustomModal";
import ErrorData from "../../interfaces/ErrorData.types";
import { CustomAlert } from "../components/CustomAlert";
import { useClosetStore } from "../../hooks/useClosetStore";
import { getSquadId } from "../../utils/getSquadId";
import ClosetDTO from "../../interfaces/DTOs/ClosetDTO.types";
import { useAuthStore } from "../../hooks/useAuthStore";
import UniformOrderDetails from "../../interfaces/uniform/UniformOrderDetails.types";
import SaveOrdenDTO from "../../interfaces/DTOs/SaveOrdenDTO.types";
import OrderSummary from "../../interfaces/DTOs/OrderSummary";
import DateUtils from "../../utils/dateUtils";

interface DataSearch {
  orderPaymentState: number;
  orderDeliveryState: number;
}

export const UniformOrdersPage = () => {
  const { user, hasPermission } = useAuthStore();
  const canCreate: boolean = hasPermission("uniformOrders.create");

  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();

  const {
    isLoadingOrderSlice,
    dataSummaryListOrderSlice,
    orderCreated,
    errorMessageOrderSlice,
    GetOrderSummary,
    SaveOrder,
    ResetSave,
  } = useOrderStore();

  const {
    isLoadingClosetSlice,
    dtoDataListClosetSlice,
    errorMessageClosetSlice,
    GetClosetDto,
  } = useClosetStore();

  const { formData, onSelectChange } = useForm<DataSearch>({
    orderPaymentState: 0,
    orderDeliveryState: 0,
  });

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [alert, setAlert] = useState<ErrorData | null>();
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<ClosetDTO[]>([]);

  const pageSize = 8;
  const totalPage: number =
    dataSummaryListOrderSlice !== null && dataSummaryListOrderSlice
      ? Math.ceil(dataSummaryListOrderSlice!.data.length / pageSize)
      : 0;

  const paginatedData = dataSummaryListOrderSlice?.data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const openNewOrder = () => {
    setSelectedItemIds([]);
    setShowNewOrderForm(true);
  };
  const toggleItem = (id: ClosetDTO) =>
    setSelectedItemIds((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id],
    );

  const createOrder = () => {
    const grandTotal: number = selectedItemIds.reduce(
      (sum, item) => sum + Number(item.price ?? 0),
      0,
    );

    const dataOrder: UniformOrder = {
      id: 0,
      grandTotal: grandTotal,
      amountPaid: 0,
      amountPending: grandTotal,
      memberId: Number(userId),
      creationDate: new Date().toISOString(),
      fullDeliveryDate: null,
      instructorId: user!.id,
      financialState: 1,
      deliveryState: 1,
    };

    const orderDetails: UniformOrderDetails[] = selectedItemIds.map(
      (item: ClosetDTO) => ({
        id: 0,
        orderId: 0,
        uniformId: item.uniformId,
        deliveryState: 1,
        userDelivery: 0,
        stateActive: 1,
        deliveryDate: null,
        deliveryReversalComments: null,
      }),
    );

    const saveData: SaveOrdenDTO = {
      uniform: dataOrder,
      details: orderDetails,
    };

    SaveOrder(saveData);
    setShowNewOrderForm(false);
  };

  useEffect(() => {
    GetOrderSummary(
      Number(userId),
      formData.orderPaymentState,
      formData.orderDeliveryState,
    );
  }, [formData.orderPaymentState, formData.orderDeliveryState, orderCreated]);

  useEffect(() => {
    if (dataSummaryListOrderSlice?.member) {
      const squad = getSquadId(
        dataSummaryListOrderSlice?.member.intescIdEscuadra,
      );
      GetClosetDto(Number(squad), dataSummaryListOrderSlice.member.escNombre);
    }
  }, [dataSummaryListOrderSlice]);

  useEffect(() => {
    if (errorMessageOrderSlice) {
      setAlert({
        title: "Error",
        message: errorMessageOrderSlice,
        status: "error",
      });
    }

    if (errorMessageClosetSlice) {
      setAlert({
        title: "Error",
        message: errorMessageClosetSlice,
        status: "error",
      });
    }
  }, [errorMessageOrderSlice, errorMessageClosetSlice]);

  useEffect(() => {
    if (orderCreated) {
      setAlert({
        title: "Exito",
        message: "Pedido creado exitosamente",
        status: "success",
      });

      setTimeout(() => {
        ResetSave();
      }, 4000);
    }
  }, [orderCreated]);

  return (
    <>
      {(isLoadingOrderSlice || isLoadingClosetSlice) && <CustomLoader />}
      {alert && (
        <CustomAlert
          title={alert.title}
          message={alert.message}
          status={alert.status}
          onClose={() => setAlert(null)}
        />
      )}
      <CustomModal
        title="Nuevo pedido"
        size="small"
        isOpen={showNewOrderForm}
        onClose={() => setShowNewOrderForm(false)}
      >
        <p className={styles.modalText}>
          Se creará un pedido independiente para{" "}
          <b>
            {dataSummaryListOrderSlice?.member.intNombres}{" "}
            {dataSummaryListOrderSlice?.member.intApellidos}.
          </b>
        </p>
        <div className={styles.checklist}>
          {dtoDataListClosetSlice.map((item: ClosetDTO) => {
            return (
              <label key={item.id} className={styles.checkRow}>
                <span>
                  {item.name} · Q{item.price.toFixed(2)}
                </span>
                <input
                  type="checkbox"
                  checked={selectedItemIds.includes(item)}
                  onChange={() => toggleItem(item)}
                />
              </label>
            );
          })}
        </div>
        <div className={styles.modalActions}>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonOutline}`}
            onClick={() => setShowNewOrderForm(false)}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.buttonPrimary}`}
            onClick={createOrder}
          >
            Crear pedido
          </button>
        </div>
      </CustomModal>
      <main className={styles.page}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Uniformes</p>
            <h1 className={styles.title}>Pedidos de Uniforme</h1>
            <p className={styles.subtitle}>
              Consulta y administra los pedidos de uniforme de este integrante.
            </p>
            <div className={styles.memberBox}>
              <strong>
                {dataSummaryListOrderSlice?.member.intNombres}{" "}
                {dataSummaryListOrderSlice?.member.intApellidos}
              </strong>
            </div>
          </div>
          {canCreate && (
            <button
              type="button"
              className={`${styles.button} ${styles.buttonPrimary}`}
              onClick={openNewOrder}
            >
              <FaPlus className={styles.iconLeft} />
              Nuevo pedido
            </button>
          )}
        </header>

        <section className={styles.filters}>
          <div className={styles.filtersGrid}>
            <CustomSelect
              key="orderPaymentState"
              name="orderPaymentState"
              label="Pagado"
              initValue
              value={formData.orderPaymentState}
              dataList={FinancialState}
              onChange={onSelectChange}
            />
            <CustomSelect
              key="orderDeliveryState"
              name="orderDeliveryState"
              label="Entrega"
              initValue
              value={formData.orderDeliveryState}
              dataList={DeliveryState}
              onChange={onSelectChange}
            />
          </div>
        </section>

        <section className={styles.orders}>
          {paginatedData !== null && paginatedData?.length ? (
            paginatedData.map((item: OrderSummary) => {
              return (
                <article key={item.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <div>
                      <div className={styles.cardTitleRow}>
                        <h2 className={styles.cardTitle}>Pedido {item.id}</h2>
                        <span
                          className={`${styles.pill} ${item.estadoFinanciero === 3 ? styles.pillCancelled : styles.pillNeutral}`}
                        >
                          {item.nombreEstadoFinanciero}
                        </span>
                      </div>
                      <p className={styles.cardText}>
                        Creado: {DateUtils.formatDate(item.fechaCreacion)}
                      </p>
                    </div>
                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={`${styles.button} ${styles.buttonSm} ${styles.buttonOutline}`}
                        onClick={() => navigate(`/paymentControl/${item.id}`)}
                      >
                        Ver pedido
                      </button>
                      {/* {!cancelled && (
                    <button
                      type="button"
                      className={`${styles.button} ${styles.buttonSm} ${styles.buttonGhost} ${styles.buttonDangerText}`}
                      onClick={() => setCancelId(order.id)}
                    >
                      Cancelar pedido
                    </button>
                  )} */}
                    </div>
                  </div>

                  <div className={styles.summary}>
                    <div>
                      <p className={styles.summaryLabel}>Total</p>
                      <p className={styles.summaryValue}>
                        {PaymentUtils.getMoney(item.granTotal)}
                      </p>
                    </div>
                    <div>
                      <p className={styles.summaryLabel}>Pagado</p>
                      <p className={styles.summaryValue}>
                        {PaymentUtils.getMoney(item.montoAbonado)}
                      </p>
                    </div>
                    <div>
                      <p className={styles.summaryLabel}>Saldo</p>
                      <p className={styles.summaryValue}>
                        {PaymentUtils.getMoney(item.montoPendiente)}
                      </p>
                    </div>
                    <div>
                      <p className={styles.summaryLabel}>Implementos</p>
                      <p className={styles.summaryValue}>{item.implementos}</p>
                    </div>
                    <div>
                      <p className={styles.summaryLabel}>Entrega</p>
                      <p className={styles.summaryValue}>
                        {item.nombreEstadoEntrega}
                      </p>
                    </div>
                  </div>

                  <div className={styles.tags}>
                    <span className={styles.tag}>Pagos: {item.pagos}</span>
                  </div>
                </article>
              );
            })
          ) : (
            <div className={styles.empty}>
              No hay pedidos que coincidan con los filtros.
            </div>
          )}
        </section>

        <footer className={styles.pagination}>
          <span className={styles.paginationText}>
            Página {currentPage} de {totalPage}
          </span>
          <div className={styles.paginationActions}>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSm} ${styles.buttonOutline}`}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              Anterior
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSm} ${styles.buttonOutline}`}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPage))}
            >
              Siguiente
            </button>
          </div>
        </footer>
      </main>
    </>
  );
};
