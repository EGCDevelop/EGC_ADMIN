import { useState } from "react";
import { useForm } from "../../../hooks/useForm";
import OrderDetailSummary from "../../../interfaces/DTOs/OrderDetailSummary.types";
import { CustomTextarea } from "../../components/CustomTextarea";
import styles from "../styles/payment-control-page.module.css";
import UniformOrder from "../../../interfaces/uniform/UniformOrder.types";
import { useOrderStore } from "../../../hooks/useOrderStore";

interface Props {
  detailRevertDelivery: OrderDetailSummary;
  userId?: number;
  order?: UniformOrder;
  userName?: string;
  onClose: () => void;
}

type FormData = {
  comment: string;
};

export const RevertDeliveryModal = ({
  detailRevertDelivery,
  userId,
  userName,
  order,
  onClose,
}: Props) => {
  const { RevertDeliveryImplement } = useOrderStore();
  const { formData, onTextAreaChange } = useForm<FormData>({
    comment: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const onSave = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.comment.trim()) {
      newErrors.comment = "Debes ingresar una justificación detallada";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    const newOrder: UniformOrder = {
      ...order!,
      deliveryState: 2,
      fullDeliveryDate: null,
    };

    const newDataUpdate: OrderDetailSummary = {
      ...detailRevertDelivery!,
      comentariosReversionEntrega: formData.comment,
      estadoEntrega: 1,
      usuarioEntrega: 0,
      fechaEntrega: undefined,
    };

    console.log(`newOrder = `, newOrder);
    console.log(`newDataUpdate `, newDataUpdate);

    RevertDeliveryImplement(newDataUpdate, newOrder, userId!, userName!);
  };

  return (
    <>
      <div className={styles.containerRevertDeliveryModal}>
        <span>
          ¿Está seguro de revertir la entrega?{" "}
          <strong>{detailRevertDelivery.nombre}</strong>
        </span>
        <CustomTextarea
          key="comment"
          name="comment"
          request
          label="Justificación"
          placeholder="Ingrese una justificación para la reversión de la entrega"
          value={formData.comment}
          onChange={onTextAreaChange}
          errorMessage={errors.comment}
        />
        <div className={styles.containerConfirmDeliveryButtons}>
          <button onClick={onSave}>Aceptar</button>
          <button onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </>
  );
};
