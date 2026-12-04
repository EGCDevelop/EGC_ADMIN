import { FaUser } from "react-icons/fa6";
import IntegranteFullDTO from "../../../interfaces/DTOs/IntegranteFullDTO.types";
import styles from "../styles/payment-control-page.module.css";

interface Props {
  member: IntegranteFullDTO;
}

export const MemberInformation = ({ member }: Props) => {
  return (
    <div className={`${styles.card} ${styles.cardSpaced}`}>
      <div className={styles.cardIconHeader}>
        <FaUser className={styles.headerIcon} />
        <h2 className={styles.cardTitle}>Información del integrante</h2>
      </div>
      <div className={styles.infoGrid}>
        <div>
          <p className={styles.infoLabel}>Nombre</p>
          <p className={styles.infoValue}>
            {member.nombres} {member.apellidos}
          </p>
        </div>
        <div>
          <p className={styles.infoLabel}>Escuadra</p>
          <p className={styles.infoValue}>{member.nombreEscuadra}</p>
        </div>
        <div>
          <p className={styles.infoLabel}>Establecimiento</p>
          <p className={styles.infoValue}>
            {member.idEstablecimiento === 3
              ? member.otroEstablecimientoNombre
              : member.nombreEstablecimiento}
          </p>
        </div>
        <div>
          <p className={styles.infoLabel}>Carrera</p>
          <p className={styles.infoValue}>
            {member.idCarrera === 6
              ? member.otroCarreraNombre
              : member.nombreCarrera}
          </p>
        </div>
        <div>
          <p className={styles.infoLabel}>Puesto</p>
          <p className={styles.infoValue}>{member.nombrePuesto}</p>
        </div>
        <div>
          <p className={styles.infoLabel}>Estado</p>
          <p className={styles.infoValue}>
            {member.esNuevo === 1 ? "Nuevo" : "Antiguo"}
          </p>
        </div>
      </div>
    </div>
  );
};
