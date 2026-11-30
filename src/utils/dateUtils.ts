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
}

export default DateUtils;
