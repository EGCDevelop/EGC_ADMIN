import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./styles/custom-date-selector.module.css";

interface CustomDateSelectorProps {
  label?: string;
  request?: boolean;
  name: string;
  value?: string;
  disabled?: boolean;
  placeholder?: string;
  errorMessage?: string;
  ariaLabel?: string;
  onChange?: (value: string) => void;

  startYear: number;
  endYear: number;
  maxYearIsCurrent?: boolean;
  size?: "small" | "medium" | "large";
  shoCalendarIcon?: boolean;
}

interface DateParts {
  day: number;
  month: number;
  year: number;
}

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const parseDate = (value?: string): DateParts | null => {
  if (!value || !/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return null;
  }

  const [day, month, year] = value.split("/").map(Number);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return { day, month: month - 1, year };
};

const formatDate = ({ day, month, year }: DateParts): string => {
  const formattedDay = String(day).padStart(2, "0");
  const formattedMonth = String(month + 1).padStart(2, "0");

  return `${formattedDay}/${formattedMonth}/${year}`;
};

const getDaysInMonth = (month: number, year: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

const getCurrentDate = (): DateParts => {
  const now = new Date();

  return {
    day: now.getDate(),
    month: now.getMonth(),
    year: now.getFullYear(),
  };
};

const clampDate = (
  date: DateParts,
  minYear: number,
  maxYear: number,
): DateParts => {
  const year = Math.min(Math.max(date.year, minYear), maxYear);
  const day = Math.min(date.day, getDaysInMonth(date.month, year));

  return {
    day,
    month: date.month,
    year,
  };
};

export const CustomDateSelector = ({
  label,
  request = false,
  name,
  value = "",
  disabled = false,
  placeholder = "dd/mm/aaaa",
  errorMessage,
  ariaLabel,
  onChange,
  startYear,
  endYear,
  maxYearIsCurrent = false,
  size = "medium",
  shoCalendarIcon = true,
}: CustomDateSelectorProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const dayListRef = useRef<HTMLDivElement>(null);
  const monthListRef = useRef<HTMLDivElement>(null);
  const yearListRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const currentYear = new Date().getFullYear();

  const minYear = startYear;
  const maxYear = maxYearIsCurrent ? Math.min(endYear, currentYear) : endYear;

  const validRange =
    Number.isInteger(minYear) &&
    Number.isInteger(maxYear) &&
    minYear <= maxYear;

  const selectedDate = useMemo(() => parseDate(value), [value]);

  const initialDate = useMemo(() => {
    const fallback = getCurrentDate();

    return clampDate(
      selectedDate || fallback,
      minYear,
      validRange ? maxYear : minYear,
    );
  }, [selectedDate, minYear, maxYear, validRange]);

  const [draftDate, setDraftDate] = useState<DateParts>(initialDate);

  const years = useMemo(() => {
    if (!validRange) return [];

    return Array.from(
      { length: maxYear - minYear + 1 },
      (_, index) => minYear + index,
    );
  }, [minYear, maxYear, validRange]);

  const availableDays = useMemo(() => {
    return Array.from(
      { length: getDaysInMonth(draftDate.month, draftDate.year) },
      (_, index) => index + 1,
    );
  }, [draftDate.month, draftDate.year]);

  const hasError = Boolean(errorMessage);

  // Synchronize the draft with the external value.
  useEffect(() => {
    if (isOpen) return;

    setDraftDate(initialDate);
  }, [initialDate, isOpen]);

  const scrollToSelected = useCallback(() => {
    const scrollToItem = (
      container: HTMLDivElement | null,
      selector: string,
    ) => {
      const selected = container?.querySelector<HTMLElement>(selector);

      if (!selected || !container) return;

      container.scrollTo({
        top:
          selected.offsetTop -
          container.offsetTop -
          container.clientHeight / 2 +
          selected.clientHeight / 2,
        behavior: "smooth",
      });
    };

    scrollToItem(dayListRef.current, '[aria-pressed="true"]');
    scrollToItem(monthListRef.current, '[aria-pressed="true"]');
    scrollToItem(yearListRef.current, '[aria-pressed="true"]');
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(scrollToSelected, 50);

    return () => window.clearTimeout(timer);
  }, [isOpen, scrollToSelected]);

  // Close modal with Escape.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Prevent background scrolling while the modal is open.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleOpen = () => {
    if (disabled || !validRange) return;

    setDraftDate(initialDate);
    setIsOpen(true);
  };

  const handleSelectDay = (day: number) => {
    setDraftDate((previous) => ({
      ...previous,
      day,
    }));
  };

  const handleSelectMonth = (month: number) => {
    setDraftDate((previous) => {
      const maxDay = getDaysInMonth(month, previous.year);

      return {
        ...previous,
        month,
        day: Math.min(previous.day, maxDay),
      };
    });
  };

  const handleSelectYear = (year: number) => {
    setDraftDate((previous) => {
      const maxDay = getDaysInMonth(previous.month, year);

      return {
        ...previous,
        year,
        day: Math.min(previous.day, maxDay),
      };
    });
  };

  const handleConfirm = () => {
    if (!validRange) return;

    onChange?.(formatDate(draftDate));
    setIsOpen(false);
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setIsOpen(false);
    }
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleOpen();
    }
  };

  return (
    <div className={styles.container}>
      {label && (
        <label htmlFor={name} className={styles.label}>
          {label}
          {request && <span className={styles.required}> *</span>}
        </label>
      )}

      <div
        id={name}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={ariaLabel || label || "Select date"}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-disabled={disabled}
        onClick={handleOpen}
        onKeyDown={handleTriggerKeyDown}
        className={[
          styles.inputWrapper,
          hasError ? styles.inputError : "",
          disabled ? styles.disabled : "",
        ].join(" ")}
      >
        <span className={value ? styles.textValue : styles.placeholder}>
          {value || placeholder}
        </span>

        {shoCalendarIcon && (
          <svg
            className={styles.calendarIcon}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 11h18" />
          </svg>
        )}
      </div>

      {hasError && <span className={styles.errorText}>{errorMessage}</span>}

      {isOpen && (
        <div className={styles.backdrop} onMouseDown={handleBackdropClick}>
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Date selector"
            className={`${styles.modal} ${styles[size]}`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>Seleccionar fecha</h2>

                <p className={styles.modalSubtitle}>Elige el día, mes y año</p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
                aria-label="Close modal"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className={styles.selectorContainer}>
              {/* DAY SELECTOR */}
              <div className={styles.selectorColumn}>
                <span className={styles.selectorLabel}>Día</span>

                <div
                  ref={dayListRef}
                  className={styles.selectorList}
                  role="listbox"
                  aria-label="Days"
                >
                  {availableDays.map((day) => (
                    <button
                      key={day}
                      type="button"
                      role="option"
                      aria-selected={draftDate.day === day}
                      aria-pressed={draftDate.day === day}
                      onClick={() => handleSelectDay(day)}
                      className={`${styles.selectorItem} ${
                        draftDate.day === day ? styles.selectedItem : ""
                      }`}
                    >
                      {String(day).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </div>

              {/* MONTH SELECTOR */}
              <div className={styles.selectorColumn}>
                <span className={styles.selectorLabel}>Mes</span>

                <div
                  ref={monthListRef}
                  className={styles.selectorList}
                  role="listbox"
                  aria-label="Months"
                >
                  {MONTH_NAMES.map((month, index) => (
                    <button
                      key={month}
                      type="button"
                      role="option"
                      aria-selected={draftDate.month === index}
                      aria-pressed={draftDate.month === index}
                      onClick={() => handleSelectMonth(index)}
                      className={`${styles.selectorItem} ${
                        draftDate.month === index ? styles.selectedItem : ""
                      }`}
                    >
                      {month}
                    </button>
                  ))}
                </div>
              </div>

              {/* YEAR SELECTOR */}
              <div className={styles.selectorColumn}>
                <span className={styles.selectorLabel}>Año</span>

                <div
                  ref={yearListRef}
                  className={styles.selectorList}
                  role="listbox"
                  aria-label="Years"
                >
                  {years.map((year) => (
                    <button
                      key={year}
                      type="button"
                      role="option"
                      aria-selected={draftDate.year === year}
                      aria-pressed={draftDate.year === year}
                      onClick={() => handleSelectYear(year)}
                      className={`${styles.selectorItem} ${
                        draftDate.year === year ? styles.selectedItem : ""
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.selectedDate}>
              <span className={styles.selectedDateLabel}>
                Fecha seleccionada
              </span>

              <strong>{formatDate(draftDate)}</strong>
            </div>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setIsOpen(false)}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.confirmButton}
                onClick={handleConfirm}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
