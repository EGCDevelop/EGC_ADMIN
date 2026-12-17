class DateUtils {
  public static parseDateString = (dateStr: string): number | null => {
    if (!dateStr || dateStr.length !== 10) return null;

    const [d, m, y] = dateStr.split("/").map(Number);

    if (!d || !m || !y) return null;

    return new Date(y, m, 1, d).getTime();
  };

  public static formatDate = (dateString: string): string => {
    const date = new Date(dateString);

    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  /** Recibe una fecha tipo string sin fecha por ejemolo 2026-12-16 */
  public static formatDateWithoutTime = (dateString: string): string => {
    const [year, month, day] = dateString.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  public static formatDateYYYYMMDD = (
    date: Date | string | null,
    separator: "-" | "/" = "/",
  ): string => {
    if (!date) return "";

    if (typeof date === "string" && date.includes("T")) {
      return date.split("T")[0];
    }

    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}${separator}${month}${separator}${day}`;
  };

  public static formatDateDDMMYYYY = (
    date: Date | string | null,
    separator: "-" | "/" = "/",
  ): string => {
    if (!date) return "";

    if (typeof date === "string" && date.includes("T")) {
      return date.split("T")[0];
    }

    const d = typeof date === "string" ? new Date(date) : date;
    if (isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}${separator}${month}${separator}${day}`;
  };

  public static dateSerializer = (
    date: string | null | undefined,
  ): string | null => {

    if (!date) return null;

    if ((date as unknown as string) === "0001-01-01T00:00:00") {
      return null;
    }

    if ((date as unknown as string) === "0001-01-01") {
      return null;
    }

    return date;
  };

  public static toIsoDate = (value: string): string => {
    // Si ya viene como yyyy-MM-dd, se deja igual
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);

    const [day, month, year] = value.split("/");
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  /**
   * Metodo para devolver una fecha con el formato dd/MM/YYYY (28/08/1997)
   *
   * Debe enviarse una fecha con el formato YYYY-MM-dd (1997-08-28)
   *
   * Recibe y devuelve un String
   * */
  public static parseDateFormatDDMMYYYY = (date: string): string => {
    const [year, month, day] = date.split("-").map(Number);

    const formattedDay = String(day).padStart(2, "0");
    const formattedMonth = String(month).padStart(2, "0");

    return `${formattedDay}/${formattedMonth}/${year}`;
  };
}

export default DateUtils;
